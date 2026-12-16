using DriveHabitSim.Application.Abstractions;
using DriveHabitSim.Application.Constants;
using DriveHabitSim.Domain.Common;
using DriveHabitSim.Domain.Models;

namespace DriveHabitSim.Application.UseCases;

public sealed class CompleteSessionHandler(ISessionHistoryRepository repository)
{
    public async Task<Result<DrivingSessionSummary>> HandleAsync(
        DrivingSessionSummary summary,
        CancellationToken ct)
    {
        if (summary.DurationSeconds < 0 || summary.DistanceMeters < 0)
        {
            return Result<DrivingSessionSummary>.Failure("session.invalid_metrics", LocalizationKeys.StateErrorGeneric);
        }

        return await repository.AddAsync(summary, ct);
    }
}
