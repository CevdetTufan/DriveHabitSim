using DriveHabitSim.Domain.Enums;

namespace DriveHabitSim.Application.DTOs;

public sealed record SessionStartRequest(DriveMode Mode, TransmissionMode Transmission);
