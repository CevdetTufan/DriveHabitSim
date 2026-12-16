using DriveHabitSim.Domain.Enums;

namespace DriveHabitSim.Domain.Models;

public sealed record HabitBreakdown(
    HabitCategory Category,
    int Score,
    int PositiveCount,
    int ViolationCount);
