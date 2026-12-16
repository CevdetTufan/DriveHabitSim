using DriveHabitSim.Domain.Enums;

namespace DriveHabitSim.Application.DTOs;

public sealed record SessionFinishRequest(
    DriveMode Mode,
    TransmissionMode Transmission,
    double DurationSeconds,
    double DistanceMeters);
