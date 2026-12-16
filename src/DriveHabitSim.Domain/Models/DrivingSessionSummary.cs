using DriveHabitSim.Domain.Enums;

namespace DriveHabitSim.Domain.Models;

public sealed record DrivingSessionSummary(
    Guid Id,
    DateTimeOffset CompletedAtUtc,
    DriveMode Mode,
    TransmissionMode Transmission,
    double DurationSeconds,
    double DistanceMeters,
    int OverallScore,
    string Grade,
    IReadOnlyList<HabitBreakdown> Breakdowns,
    IReadOnlyList<HabitEvent> RecentEvents);
