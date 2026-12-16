using DriveHabitSim.Domain.Enums;

namespace DriveHabitSim.Domain.Models;

public sealed record HabitEvent(
    Guid Id,
    double TimestampSeconds,
    HabitCategory Category,
    HabitSeverity Severity,
    string MessageKey,
    int ScoreDelta);
