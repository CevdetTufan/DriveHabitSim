namespace DriveHabitSim.Domain.Models;

public sealed record MirrorCalibration(
    double LeftYaw = 0.0,
    double LeftPitch = 0.0,
    double CenterYaw = 0.0,
    double CenterPitch = 0.0,
    double RightYaw = 0.0,
    double RightPitch = 0.0,
    double SeatHeightOffset = 0.0);
