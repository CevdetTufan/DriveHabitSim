export const VEHICLE_SPECS = {
    wheelbase: 2.583,
    trackWidth: 1.51,
    bodyLength: 4.05,
    bodyWidth: 1.798,
    maxSteeringWheelDeg: 450, // 2.5 turns lock-to-lock (-450 to +450)
    steeringRatio: 15.2,
    maxFrontWheelRad: (31 * Math.PI) / 180,
    idleRpm: 820,
    redlineRpm: 6200,
    finalDrive: 4.07,
    wheelRadius: 0.312,
    fuelTankLiters: 39.0,
    gearRatios: {
        R: -3.55,
        N: 0,
        1: 3.72,
        2: 2.05,
        3: 1.39,
        4: 1.03,
        5: 0.79
    }
};

export const CIRCUIT = {
    halfX: 115,
    halfZ: 42,
    cornerRadius: 62,
    laneWidth: 3.5,
    roadHalfWidth: 7.4,
    // Right-hand traffic: lanes 0,1 (+1.75, +5.25 outer) = CCW (dir=-1); lanes 2,3 (-1.75, -5.25 inner) = CW (dir=+1)
    laneCenters: [1.75, 5.25, -1.75, -5.25],
    parkingZone: {
        minX: -48,
        maxX: 38,
        minZ: 111.4,
        maxZ: 138
    },
    intersections: [
        { id: "north", x: 30, z: -104, axis: "x", cwDir: 1, stopX: 21, ccwStopX: 39 },
        { id: "south", x: -30, z: 104, axis: "x", cwDir: -1, stopX: -21, ccwStopX: -39 }
    ]
};

export const HIGHWAY = {
    centerX: 0,
    centerZ: -310,
    halfX: 240,
    halfZ: 20,
    cornerRadius: 70,
    laneWidth: 3.5,
    roadHalfWidth: 11.4,
    // 6-lane divided motorway: lanes 0,1,2 (+2.0,+5.5,+9.0 outer) = CCW (Eastbound on South straight); lanes 3,4,5 (-2.0,-5.5,-9.0 inner) = CW
    laneCenters: [2.0, 5.5, 9.0, -2.0, -5.5, -9.0],
    ramps: {
        eastX: 78,
        westX: -78,
        halfWidth: 7.4,
        minZ: -219,
        maxZ: -105
    },
    fuelStation: {
        minX: 112,
        maxX: 174,
        minZ: -209,
        maxZ: -174,
        pumps: [
            { id: 1, x: 136, z: -191 },
            { id: 2, x: 152, z: -191 }
        ]
    }
};

export const DESTINATIONS = {
    NONE: 0,
    FUEL_STATION: 1,
    HIGHWAY: 2,
    PARKING_BAY: 3,
    CITY_CENTER: 4
};

export const DESTINATION_COORDS = {
    [DESTINATIONS.FUEL_STATION]: { x: 144, z: -191 },
    [DESTINATIONS.HIGHWAY]: { x: 0, z: -212 },
    [DESTINATIONS.PARKING_BAY]: { x: -5, z: 125 },
    [DESTINATIONS.CITY_CENTER]: { x: 0, z: -98.75 }
};

export const DRIVE_MODES = {
    FREE_DRIVE: 0,
    LANE_CHANGE: 1,
    REVERSE_PARKING: 2,
    HIGHWAY_CRUISE: 3
};

export const TRANSMISSION_MODES = {
    AUTOMATIC: 0,
    MANUAL: 1
};

export const SIGNAL_STATES = {
    OFF: 0,
    LEFT: 1,
    RIGHT: 2,
    HAZARD: 3
};

export const MIRROR_FOCUS = {
    NONE: 0,
    LEFT: 1,
    CENTER: 2,
    RIGHT: 3
};

function projectToRoundedLoop(x, z, centerX, centerZ, halfX, halfZ, cornerRadius) {
    const lx = x - centerX;
    const lz = z - centerZ;
    const cx = Math.max(-halfX, Math.min(halfX, lx));
    const cz = Math.max(-halfZ, Math.min(halfZ, lz));

    let dx = lx - cx;
    let dz = lz - cz;
    let dist = Math.hypot(dx, dz);

    if (dist < 1e-4) {
        const toX = halfX - Math.abs(lx);
        const toZ = halfZ - Math.abs(lz);
        if (toX < toZ) {
            const sx = lx >= 0 ? 1 : -1;
            dx = lx - sx * halfX;
            dz = 0;
        } else {
            const sz = lz >= 0 ? 1 : -1;
            dx = 0;
            dz = lz - sz * halfZ;
        }
        dist = Math.hypot(dx, dz);
    }

    const nx = dist > 1e-4 ? dx / dist : 0;
    const nz = dist > 1e-4 ? dz / dist : -1;
    const signedOffset = dist - cornerRadius;

    return { signedOffset, nx, nz, tx: -nz, tz: nx };
}

export function projectToCircuit(x, z) {
    return projectToRoundedLoop(x, z, 0, 0, CIRCUIT.halfX, CIRCUIT.halfZ, CIRCUIT.cornerRadius);
}

export function projectToHighway(x, z) {
    return projectToRoundedLoop(
        x,
        z,
        HIGHWAY.centerX,
        HIGHWAY.centerZ,
        HIGHWAY.halfX,
        HIGHWAY.halfZ,
        HIGHWAY.cornerRadius
    );
}
