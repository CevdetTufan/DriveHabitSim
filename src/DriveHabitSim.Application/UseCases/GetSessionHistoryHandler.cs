using DriveHabitSim.Application.Abstractions;
using DriveHabitSim.Application.Constants;
using DriveHabitSim.Domain.Common;
using DriveHabitSim.Domain.Models;

namespace DriveHabitSim.Application.UseCases;

public sealed class GetSessionHistoryHandler(ISessionHistoryRepository repository)
{
    public async Task<Result<IReadOnlyList<DrivingSessionSummary>>> HandleAsync(
        int maxCount,
        CancellationToken ct)
    {
        int boundedCount = Math.Clamp(maxCount, 1, SimulationDefaults.MaxHistoryCount);
        return await repository.GetRecentAsync(boundedCount, ct);
    }
}
