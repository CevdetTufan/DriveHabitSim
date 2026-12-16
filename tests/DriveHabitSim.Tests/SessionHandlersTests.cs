using DriveHabitSim.Application.UseCases;
using DriveHabitSim.Domain.Enums;
using DriveHabitSim.Domain.Models;
using DriveHabitSim.Infrastructure.Persistence;

namespace DriveHabitSim.Tests;

public sealed class SessionHandlersTests
{
    [Fact]
    public async Task CompleteAndGetHistory_PersistsAndOrdersByNewestFirst()
    {
        var repo = new InMemorySessionHistoryRepository();
        var completeHandler = new CompleteSessionHandler(repo);
        var historyHandler = new GetSessionHistoryHandler(repo);

        var older = new DrivingSessionSummary(
            Guid.NewGuid(),
            DateTimeOffset.UtcNow.AddMinutes(-10),
            DriveMode.FreeDriveCity,
            TransmissionMode.Automatic,
            120,
            840,
            86,
            "A",
            [],
            []);

        var newer = new DrivingSessionSummary(
            Guid.NewGuid(),
            DateTimeOffset.UtcNow,
            DriveMode.ReverseParkingDrill,
            TransmissionMode.Manual,
            95,
            160,
            93,
            "A+",
            [],
            []);

        var r1 = await completeHandler.HandleAsync(older, CancellationToken.None);
        var r2 = await completeHandler.HandleAsync(newer, CancellationToken.None);
        var history = await historyHandler.HandleAsync(10, CancellationToken.None);

        Assert.True(r1.IsSuccess);
        Assert.True(r2.IsSuccess);
        Assert.True(history.IsSuccess);
        Assert.Equal(2, history.Value.Count);
        Assert.Equal(newer.Id, history.Value[0].Id);
        Assert.Equal(older.Id, history.Value[1].Id);
    }
}
