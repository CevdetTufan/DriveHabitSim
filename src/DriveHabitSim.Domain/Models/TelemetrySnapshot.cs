using DriveHabitSim.Domain.Enums;

namespace DriveHabitSim.Domain.Models;

public sealed record TelemetrySnapshot
{
    public double TimestampSeconds { get; init; }
    public double SpeedKmh { get; init; }
    public double Rpm { get; init; }
    public string Gear { get; init; } = "D";
    public double SteeringWheelDegrees { get; init; }
    public double Throttle { get; init; }
    public double Brake { get; init; }
    public SignalState ActiveSignal { get; init; }
    public double LaneOffsetMeters { get; init; }
    public int CurrentLaneIndex { get; init; }
    public bool JustChangedLane { get; init; }
    public int LaneChangeDirection { get; init; }
    public int SpeedLimitKmh { get; init; } = 50;
    public double? LeadVehicleDistanceMeters { get; init; }
    public bool LeftBlindSpotOccupied { get; init; }
    public bool RightBlindSpotOccupied { get; init; }
    public MirrorFocus ActiveMirrorGlance { get; init; }
    public double SecondsSinceLastMirrorCheck { get; init; }
    public double SecondsSinceLeftMirrorCheck { get; init; }
    public double SecondsSinceRightMirrorCheck { get; init; }
    public double LateralG { get; init; }
    public double LongitudinalG { get; init; }
    public bool RanRedLight { get; init; }
    public bool CollisionOccurred { get; init; }
    public double DistanceMeters { get; init; }
    public DriveMode Mode { get; init; }

    public double FuelPercent { get; init; } = 100.0;
    public double FuelLiters { get; init; } = 39.0;
    public bool IsNearFuelPump { get; init; }
    public bool IsRefueling { get; init; }
    public bool JustCompletedRefuel { get; init; }
    public bool RefueledWithHandbrake { get; init; }
    public bool OnHighway { get; init; }
    public double PlayerX { get; init; }
    public double PlayerZ { get; init; }
    public double PlayerYaw { get; init; }
    public double? DestinationDistanceMeters { get; init; }
    public DestinationType ActiveDestination { get; init; }
}
