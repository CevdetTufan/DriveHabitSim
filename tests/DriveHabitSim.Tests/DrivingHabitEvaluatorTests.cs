using DriveHabitSim.Domain.Enums;
using DriveHabitSim.Domain.Models;
using DriveHabitSim.Domain.Services;

namespace DriveHabitSim.Tests;

public sealed class DrivingHabitEvaluatorTests
{
    [Fact]
    public void Evaluate_SafeMsmLaneChange_ProducesPositiveSignalAndIncreasesScore()
    {
        var evaluator = new DrivingHabitEvaluator();
        var snapshot = new TelemetrySnapshot
        {
            TimestampSeconds = 12.0,
            SpeedKmh = 48.0,
            JustChangedLane = true,
            LaneChangeDirection = -1,
            ActiveSignal = SignalState.Left,
            LeftBlindSpotOccupied = false,
            SecondsSinceLeftMirrorCheck = 1.8,
            SecondsSinceLastMirrorCheck = 1.8,
            SpeedLimitKmh = 50
        };

        IReadOnlyList<HabitEvent> events = evaluator.Evaluate(snapshot);

        Assert.Contains(events, e => e.Severity == HabitSeverity.Positive && e.MessageKey == "coach.msm.good");
        Assert.True(evaluator.ComputeOverallScore() >= 90);
    }

    [Fact]
    public void Evaluate_LaneChangeWithoutSignal_ProducesWarning()
    {
        var evaluator = new DrivingHabitEvaluator();
        var snapshot = new TelemetrySnapshot
        {
            TimestampSeconds = 10.0,
            SpeedKmh = 45.0,
            JustChangedLane = true,
            LaneChangeDirection = 1,
            ActiveSignal = SignalState.Off,
            RightBlindSpotOccupied = false,
            SecondsSinceRightMirrorCheck = 1.0,
            SpeedLimitKmh = 50
        };

        IReadOnlyList<HabitEvent> events = evaluator.Evaluate(snapshot);

        Assert.Contains(events, e => e.Category == HabitCategory.SignalDiscipline && e.Severity == HabitSeverity.Warning);
    }

    [Fact]
    public void Evaluate_LaneChangeIntoBlindSpot_ProducesCriticalAlert()
    {
        var evaluator = new DrivingHabitEvaluator();
        var snapshot = new TelemetrySnapshot
        {
            TimestampSeconds = 10.0,
            SpeedKmh = 50.0,
            JustChangedLane = true,
            LaneChangeDirection = -1,
            ActiveSignal = SignalState.Left,
            LeftBlindSpotOccupied = true,
            SecondsSinceLeftMirrorCheck = 1.0,
            SpeedLimitKmh = 50
        };

        IReadOnlyList<HabitEvent> events = evaluator.Evaluate(snapshot);

        Assert.Contains(events, e => e.Category == HabitCategory.MirrorAwareness && e.Severity == HabitSeverity.Critical);
    }

    [Fact]
    public void Evaluate_FollowingTooClose_ProducesFollowingDistanceWarning()
    {
        var evaluator = new DrivingHabitEvaluator();
        var snapshot = new TelemetrySnapshot
        {
            TimestampSeconds = 8.0,
            SpeedKmh = 54.0, // 15 m/s -> 12m is 0.8s headway (< 1.6s)
            LeadVehicleDistanceMeters = 12.0,
            SpeedLimitKmh = 70
        };

        IReadOnlyList<HabitEvent> events = evaluator.Evaluate(snapshot);

        Assert.Contains(events, e => e.Category == HabitCategory.FollowingDistance && e.Severity == HabitSeverity.Warning);
    }

    [Fact]
    public void Evaluate_SpeedingAndRedLight_ProducesViolationsAndLowersGrade()
    {
        var evaluator = new DrivingHabitEvaluator();
        var snapshot = new TelemetrySnapshot
        {
            TimestampSeconds = 15.0,
            SpeedKmh = 80.0,
            SpeedLimitKmh = 50,
            RanRedLight = true,
            SecondsSinceLastMirrorCheck = 18.0
        };

        IReadOnlyList<HabitEvent> events = evaluator.Evaluate(snapshot);

        Assert.Contains(events, e => e.Category == HabitCategory.SpeedCompliance && e.Severity == HabitSeverity.Critical);
        Assert.Contains(events, e => e.Category == HabitCategory.TrafficLightCompliance && e.Severity == HabitSeverity.Critical);
        Assert.True(evaluator.ComputeOverallScore() < 90);
    }

    [Theory]
    [InlineData(95, "A+")]
    [InlineData(88, "A")]
    [InlineData(78, "B")]
    [InlineData(64, "C")]
    [InlineData(52, "D")]
    public void ComputeGrade_MapsScoreToExpectedLetter(int score, string expected)
    {
        Assert.Equal(expected, DrivingHabitEvaluator.ComputeGrade(score));
    }

    [Fact]
    public void Evaluate_LowFuel_ProducesInfoReminderWithoutScorePenalty()
    {
        var evaluator = new DrivingHabitEvaluator();
        int initialScore = evaluator.ComputeOverallScore();
        var snapshot = new TelemetrySnapshot
        {
            TimestampSeconds = 5.0,
            SpeedKmh = 90.0,
            SpeedLimitKmh = 120,
            FuelPercent = 14.0,
            FuelLiters = 5.5,
            OnHighway = true
        };

        IReadOnlyList<HabitEvent> events = evaluator.Evaluate(snapshot);

        Assert.Contains(events, e => e.Severity == HabitSeverity.Info && e.MessageKey == "coach.fuel.low" && e.ScoreDelta == 0);
        Assert.Equal(initialScore, evaluator.ComputeOverallScore());
    }

    [Fact]
    public void Evaluate_RefuelWithHandbrake_ProducesSafeRefuelPositiveBonus()
    {
        var evaluator = new DrivingHabitEvaluator();
        var snapshot = new TelemetrySnapshot
        {
            TimestampSeconds = 20.0,
            SpeedKmh = 0.0,
            SpeedLimitKmh = 20,
            JustCompletedRefuel = true,
            RefueledWithHandbrake = true,
            FuelPercent = 100.0,
            FuelLiters = 39.0
        };

        IReadOnlyList<HabitEvent> events = evaluator.Evaluate(snapshot);

        Assert.Contains(events, e => e.Severity == HabitSeverity.Positive && e.MessageKey == "coach.fuel.refueled_safe" && e.ScoreDelta == 4);
    }
}
