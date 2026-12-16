using DriveHabitSim.Domain.Common;
using DriveHabitSim.Domain.Models;

namespace DriveHabitSim.Application.Abstractions;

public interface ISessionHistoryRepository
{
    Task<Result<DrivingSessionSummary>> AddAsync(DrivingSessionSummary summary, CancellationToken ct);
    Task<Result<IReadOnlyList<DrivingSessionSummary>>> GetRecentAsync(int maxCount, CancellationToken ct);
}
