using DriveHabitSim.Application.DTOs;
using DriveHabitSim.Domain.Enums;
using DriveHabitSim.Domain.Models;
using DriveHabitSim.Domain.Services;

namespace DriveHabitSim.Application.UseCases;

public sealed class DrivingCoachSessionService : IDisposable
{
    private readonly DrivingHabitEvaluator _evaluator = new();
    private readonly SemaphoreSlim _gate = new(1, 1);

    private HabitEvent? _latestEvent;
    private double _lastTimestampSeconds;
    private double _lastDistanceMeters;

    public async Task ResetSessionAsync(SessionStartRequest request, CancellationToken ct)
    {
        _ = request;
        await _gate.WaitAsync(ct);
        try
        {
            _evaluator.Reset();
            _latestEvent = null;
            _lastTimestampSeconds = 0.0;
            _lastDistanceMeters = 0.0;
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task<LiveCoachStateDto> IngestTelemetryAsync(TelemetrySnapshot snapshot, CancellationToken ct)
    {
        await _gate.WaitAsync(ct);
        try
        {
            _lastTimestampSeconds = Math.Max(_lastTimestampSeconds, snapshot.TimestampSeconds);
            _lastDistanceMeters = Math.Max(_lastDistanceMeters, snapshot.DistanceMeters);

            IReadOnlyList<HabitEvent> added = _evaluator.Evaluate(snapshot);
            if (added.Count > 0)
            {
                _latestEvent = added[^1];
            }

            return BuildLiveDtoUnsafe();
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task<LiveCoachStateDto> GetSnapshotAsync(CancellationToken ct)
    {
        await _gate.WaitAsync(ct);
        try
        {
            return BuildLiveDtoUnsafe();
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task<DrivingSessionSummary> BuildSummaryAsync(SessionFinishRequest request, CancellationToken ct)
    {
        await _gate.WaitAsync(ct);
        try
        {
            int score = _evaluator.ComputeOverallScore();
            string grade = DrivingHabitEvaluator.ComputeGrade(score);
            IReadOnlyList<HabitBreakdown> breakdowns = _evaluator.GetBreakdowns();
            HabitEvent[] recent = _evaluator.Events
                .OrderByDescending(e => e.TimestampSeconds)
                .Take(20)
                .ToArray();

            return new DrivingSessionSummary(
                Guid.NewGuid(),
                DateTimeOffset.UtcNow,
                request.Mode,
                request.Transmission,
                Math.Max(request.DurationSeconds, _lastTimestampSeconds),
                Math.Max(request.DistanceMeters, _lastDistanceMeters),
                score,
                grade,
                breakdowns,
                recent);
        }
        finally
        {
            _gate.Release();
        }
    }

    private LiveCoachStateDto BuildLiveDtoUnsafe()
    {
        int score = _evaluator.ComputeOverallScore();
        return new LiveCoachStateDto(
            score,
            DrivingHabitEvaluator.ComputeGrade(score),
            _latestEvent,
            _evaluator.GetBreakdowns(),
            _evaluator.Events.OrderByDescending(e => e.TimestampSeconds).Take(8).ToArray(),
            _lastTimestampSeconds,
            _lastDistanceMeters);
    }

    public void Dispose()
    {
        _gate.Dispose();
    }
}
