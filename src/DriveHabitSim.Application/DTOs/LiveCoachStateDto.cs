using DriveHabitSim.Domain.Enums;
using DriveHabitSim.Domain.Models;

namespace DriveHabitSim.Application.DTOs;

public sealed record LiveCoachStateDto(
    int OverallScore,
    string Grade,
    HabitEvent? LatestEvent,
    IReadOnlyList<HabitBreakdown> Breakdowns,
    IReadOnlyList<HabitEvent> RecentEvents,
    double DurationSeconds,
    double DistanceMeters);
