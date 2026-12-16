using System.Collections.Concurrent;
using DriveHabitSim.Application.Abstractions;
using DriveHabitSim.Domain.Common;
using DriveHabitSim.Domain.Models;

namespace DriveHabitSim.Infrastructure.Persistence;

public sealed class InMemorySessionHistoryRepository : ISessionHistoryRepository
{
    private readonly ConcurrentDictionary<Guid, DrivingSessionSummary> _sessions = new();

    public Task<Result<DrivingSessionSummary>> AddAsync(DrivingSessionSummary summary, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        _sessions[summary.Id] = summary;
        return Task.FromResult(Result<DrivingSessionSummary>.Success(summary));
    }

    public Task<Result<IReadOnlyList<DrivingSessionSummary>>> GetRecentAsync(int maxCount, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        IReadOnlyList<DrivingSessionSummary> ordered = _sessions.Values
            .OrderByDescending(s => s.CompletedAtUtc)
            .Take(maxCount)
            .ToArray();

        return Task.FromResult(Result<IReadOnlyList<DrivingSessionSummary>>.Success(ordered));
    }
}
