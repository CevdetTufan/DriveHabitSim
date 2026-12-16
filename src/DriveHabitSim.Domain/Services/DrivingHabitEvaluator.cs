using DriveHabitSim.Domain.Enums;
using DriveHabitSim.Domain.Models;

namespace DriveHabitSim.Domain.Services;

public sealed class DrivingHabitEvaluator
{
    private const int InitialCategoryScore = 90;
    private const double MirrorRecentWindowSeconds = 6.0;
    private const double MirrorNeglectThresholdSeconds = 14.0;
    private const double HeadwayThresholdSeconds = 1.6;
    private const double LaneDriftThresholdMeters = 0.45;

    private static readonly IReadOnlyDictionary<HabitCategory, double> CategoryWeights =
        new Dictionary<HabitCategory, double>
        {
            [HabitCategory.LaneDiscipline] = 0.16,
            [HabitCategory.SignalDiscipline] = 0.16,
            [HabitCategory.MirrorAwareness] = 0.20,
            [HabitCategory.FollowingDistance] = 0.14,
            [HabitCategory.SpeedCompliance] = 0.14,
            [HabitCategory.SmoothControl] = 0.10,
            [HabitCategory.TrafficLightCompliance] = 0.10
        };

    private readonly Dictionary<HabitCategory, int> _scores = new();
    private readonly Dictionary<HabitCategory, int> _positiveCounts = new();
    private readonly Dictionary<HabitCategory, int> _violationCounts = new();
    private readonly Dictionary<string, double> _cooldowns = new();
    private readonly List<HabitEvent> _events = new();

    private MirrorFocus _previousMirrorFocus = MirrorFocus.None;
    private double _lastPositiveMirrorCheckTime = -10.0;

    public DrivingHabitEvaluator()
    {
        Reset();
    }

    public IReadOnlyList<HabitEvent> Events => _events;

    public void Reset()
    {
        _scores.Clear();
        _positiveCounts.Clear();
        _violationCounts.Clear();
        _cooldowns.Clear();
        _events.Clear();
        _previousMirrorFocus = MirrorFocus.None;
        _lastPositiveMirrorCheckTime = -10.0;

        foreach (var category in Enum.GetValues<HabitCategory>())
        {
            _scores[category] = InitialCategoryScore;
            _positiveCounts[category] = 0;
            _violationCounts[category] = 0;
        }
    }

    public IReadOnlyList<HabitEvent> Evaluate(TelemetrySnapshot snapshot)
    {
        var newlyGenerated = new List<HabitEvent>();

        EvaluateLaneChangeMsm(snapshot, newlyGenerated);
        EvaluateLaneDrift(snapshot, newlyGenerated);
        EvaluateSpeedCompliance(snapshot, newlyGenerated);
        EvaluateFollowingDistance(snapshot, newlyGenerated);
        EvaluateMirrorAwareness(snapshot, newlyGenerated);
        EvaluateSmoothControl(snapshot, newlyGenerated);
        EvaluateTrafficLightAndCollision(snapshot, newlyGenerated);
        EvaluateFuelStatus(snapshot, newlyGenerated);

        _previousMirrorFocus = snapshot.ActiveMirrorGlance;
        return newlyGenerated;
    }

    public IReadOnlyList<HabitBreakdown> GetBreakdowns()
    {
        return Enum.GetValues<HabitCategory>()
            .Select(category => new HabitBreakdown(
                category,
                _scores[category],
                _positiveCounts[category],
                _violationCounts[category]))
            .ToArray();
    }

    public int ComputeOverallScore()
    {
        double weighted = 0.0;
        foreach (var (category, weight) in CategoryWeights)
        {
            weighted += _scores[category] * weight;
        }

        return Math.Clamp((int)Math.Round(weighted), 0, 100);
    }

    public static string ComputeGrade(int overallScore) => overallScore switch
    {
        >= 92 => "A+",
        >= 85 => "A",
        >= 75 => "B",
        >= 60 => "C",
        _ => "D"
    };

    private void EvaluateLaneChangeMsm(TelemetrySnapshot s, List<HabitEvent> output)
    {
        if (!s.JustChangedLane || s.LaneChangeDirection == 0)
        {
            return;
        }

        bool movingLeft = s.LaneChangeDirection < 0;
        bool blindSpotOccupied = movingLeft ? s.LeftBlindSpotOccupied : s.RightBlindSpotOccupied;
        SignalState expectedSignal = movingLeft ? SignalState.Left : SignalState.Right;
        double sideMirrorElapsed = movingLeft ? s.SecondsSinceLeftMirrorCheck : s.SecondsSinceRightMirrorCheck;

        if (blindSpotOccupied)
        {
            Record(s.TimestampSeconds, "msm.blind_spot", 3.0, HabitCategory.MirrorAwareness, HabitSeverity.Critical, "coach.msm.blind_spot", -15, output);
            return;
        }

        if (s.ActiveSignal != expectedSignal)
        {
            Record(s.TimestampSeconds, "msm.no_signal", 2.0, HabitCategory.SignalDiscipline, HabitSeverity.Warning, "coach.msm.no_signal", -8, output);
            return;
        }

        if (sideMirrorElapsed > MirrorRecentWindowSeconds && s.SecondsSinceLastMirrorCheck > MirrorRecentWindowSeconds)
        {
            Record(s.TimestampSeconds, "msm.no_mirror", 2.0, HabitCategory.MirrorAwareness, HabitSeverity.Warning, "coach.msm.no_mirror", -6, output);
            return;
        }

        Record(s.TimestampSeconds, "msm.good_signal", 2.0, HabitCategory.SignalDiscipline, HabitSeverity.Positive, "coach.msm.good", 5, output);
        ApplyScoreDelta(HabitCategory.MirrorAwareness, 4, isPositive: true);
    }

    private void EvaluateLaneDrift(TelemetrySnapshot s, List<HabitEvent> output)
    {
        if (s.Mode == DriveMode.ReverseParkingDrill || s.SpeedKmh <= 20.0)
        {
            return;
        }

        if (Math.Abs(s.LaneOffsetMeters) > LaneDriftThresholdMeters && s.ActiveSignal == SignalState.Off)
        {
            Record(s.TimestampSeconds, "lane.drift", 5.0, HabitCategory.LaneDiscipline, HabitSeverity.Warning, "coach.lane.drift", -4, output);
        }
    }

    private void EvaluateSpeedCompliance(TelemetrySnapshot s, List<HabitEvent> output)
    {
        double excess = s.SpeedKmh - s.SpeedLimitKmh;
        if (excess > 15.0)
        {
            Record(s.TimestampSeconds, "speed.critical", 5.0, HabitCategory.SpeedCompliance, HabitSeverity.Critical, "coach.speed.critical", -8, output);
        }
        else if (excess > 6.0)
        {
            Record(s.TimestampSeconds, "speed.warning", 5.0, HabitCategory.SpeedCompliance, HabitSeverity.Warning, "coach.speed.warning", -4, output);
        }
    }

    private void EvaluateFollowingDistance(TelemetrySnapshot s, List<HabitEvent> output)
    {
        if (s.SpeedKmh <= 25.0 || !s.LeadVehicleDistanceMeters.HasValue)
        {
            return;
        }

        double speedMetersPerSec = s.SpeedKmh / 3.6;
        double headwaySeconds = s.LeadVehicleDistanceMeters.Value / Math.Max(speedMetersPerSec, 0.1);
        if (headwaySeconds < HeadwayThresholdSeconds)
        {
            Record(s.TimestampSeconds, "follow.close", 5.0, HabitCategory.FollowingDistance, HabitSeverity.Warning, "coach.follow.too_close", -6, output);
        }
    }

    private void EvaluateMirrorAwareness(TelemetrySnapshot s, List<HabitEvent> output)
    {
        if (s.SpeedKmh > 20.0 && s.SecondsSinceLastMirrorCheck > MirrorNeglectThresholdSeconds)
        {
            Record(s.TimestampSeconds, "mirror.neglect", 8.0, HabitCategory.MirrorAwareness, HabitSeverity.Info, "coach.mirror.check_reminder", -3, output);
        }

        bool startedGlance = s.ActiveMirrorGlance != MirrorFocus.None && _previousMirrorFocus == MirrorFocus.None;
        if (startedGlance && s.SpeedKmh > 12.0 && (s.TimestampSeconds - _lastPositiveMirrorCheckTime) > 4.0)
        {
            _lastPositiveMirrorCheckTime = s.TimestampSeconds;
            Record(s.TimestampSeconds, "mirror.good_glance", 8.0, HabitCategory.MirrorAwareness, HabitSeverity.Positive, "coach.mirror.good_check", 2, output);
        }
    }

    private void EvaluateSmoothControl(TelemetrySnapshot s, List<HabitEvent> output)
    {
        if (Math.Abs(s.LongitudinalG) > 0.78)
        {
            Record(s.TimestampSeconds, "control.harsh_brake", 4.0, HabitCategory.SmoothControl, HabitSeverity.Warning, "coach.smooth.harsh_brake", -4, output);
        }
        else if (Math.Abs(s.LateralG) > 0.65)
        {
            Record(s.TimestampSeconds, "control.harsh_turn", 4.0, HabitCategory.SmoothControl, HabitSeverity.Warning, "coach.smooth.harsh_turn", -4, output);
        }
    }

    private void EvaluateTrafficLightAndCollision(TelemetrySnapshot s, List<HabitEvent> output)
    {
        if (s.RanRedLight)
        {
            Record(s.TimestampSeconds, "traffic.red_light", 4.0, HabitCategory.TrafficLightCompliance, HabitSeverity.Critical, "coach.traffic.red_light", -15, output);
        }

        if (s.CollisionOccurred)
        {
            Record(s.TimestampSeconds, "smooth.collision", 3.0, HabitCategory.SmoothControl, HabitSeverity.Critical, "coach.collision", -18, output);
        }
    }

    private void EvaluateFuelStatus(TelemetrySnapshot s, List<HabitEvent> output)
    {
        if (s.JustCompletedRefuel)
        {
            if (s.RefueledWithHandbrake)
            {
                Record(s.TimestampSeconds, "fuel.refuel", 3.0, HabitCategory.SmoothControl, HabitSeverity.Positive, "coach.fuel.refueled_safe", 4, output);
            }
            else
            {
                Record(s.TimestampSeconds, "fuel.refuel", 3.0, HabitCategory.SmoothControl, HabitSeverity.Positive, "coach.fuel.refueled", 2, output);
            }
            return;
        }

        if (s.FuelPercent < 20.0 && !s.IsRefueling)
        {
            Record(s.TimestampSeconds, "fuel.low", 25.0, HabitCategory.SmoothControl, HabitSeverity.Info, "coach.fuel.low", 0, output);
        }
    }

    private void Record(
        double timestampSeconds,
        string cooldownKey,
        double cooldownSeconds,
        HabitCategory category,
        HabitSeverity severity,
        string messageKey,
        int scoreDelta,
        List<HabitEvent> output)
    {
        if (_cooldowns.TryGetValue(cooldownKey, out double lastTime) &&
            (timestampSeconds - lastTime) < cooldownSeconds)
        {
            return;
        }

        _cooldowns[cooldownKey] = timestampSeconds;
        ApplyScoreDelta(category, scoreDelta, severity == HabitSeverity.Positive);

        var evt = new HabitEvent(
            Guid.NewGuid(),
            timestampSeconds,
            category,
            severity,
            messageKey,
            scoreDelta);

        _events.Add(evt);
        output.Add(evt);
    }

    private void ApplyScoreDelta(HabitCategory category, int delta, bool isPositive)
    {
        _scores[category] = Math.Clamp(_scores[category] + delta, 0, 100);
        if (isPositive)
        {
            _positiveCounts[category]++;
        }
        else if (delta < 0)
        {
            _violationCounts[category]++;
        }
    }
}
