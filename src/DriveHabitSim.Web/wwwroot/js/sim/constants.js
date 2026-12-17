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

export function sampleCatmullRom(points, closed = false, segSamples = 14) {
    const n = points.length;
    if (n < 2) return [];

    const out = [];
    const segCount = closed ? n : n - 1;
    const getPt = (idx) => {
        if (closed) return points[((idx % n) + n) % n];
        return points[Math.max(0, Math.min(n - 1, idx))];
    };

    for (let i = 0; i < segCount; i++) {
        const p0 = getPt(i - 1);
        const p1 = getPt(i);
        const p2 = getPt(i + 1);
        const p3 = getPt(i + 2);

        const steps = i === segCount - 1 && !closed ? segSamples : segSamples - 1;
        for (let s = 0; s <= steps; s++) {
            const t = s / segSamples;
            const t2 = t * t;
            const t3 = t2 * t;

            const x = 0.5 * (
                (2 * p1[0]) +
                (-p0[0] + p2[0]) * t +
                (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
                (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
            );
            const z = 0.5 * (
                (2 * p1[1]) +
                (-p0[1] + p2[1]) * t +
                (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
                (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
            );
            out.push({ x, z, tx: 1, tz: 0, dist: 0 });
        }
    }

    let totalDist = 0;
    for (let i = 0; i < out.length; i++) {
        if (i > 0) {
            totalDist += Math.hypot(out[i].x - out[i - 1].x, out[i].z - out[i - 1].z);
        }
        out[i].dist = totalDist;

        const prev = closed ? out[(i - 1 + out.length) % out.length] : out[Math.max(0, i - 1)];
        const next = closed ? out[(i + 1) % out.length] : out[Math.min(out.length - 1, i + 1)];
        const dx = next.x - prev.x;
        const dz = next.z - prev.z;
        const len = Math.hypot(dx, dz) || 1;
        out[i].tx = dx / len;
        out[i].tz = dz / len;
    }

    return out;
}

const RAW_RIVER_POINTS = [
    [-108, -210],
    [-88, -145],
    [-66, -100],
    [-36, -55],
    [-22, -5],
    [6, 48],
    [44, 102],
    [60, 155],
    [70, 210]
];

const SAMPLED_RIVER = sampleCatmullRom(RAW_RIVER_POINTS, false, 12);

export function getRiverCenterX(z) {
    if (z <= SAMPLED_RIVER[0].z) return SAMPLED_RIVER[0].x;
    const last = SAMPLED_RIVER[SAMPLED_RIVER.length - 1];
    if (z >= last.z) return last.x;

    for (let i = 0; i < SAMPLED_RIVER.length - 1; i++) {
        const a = SAMPLED_RIVER[i];
        const b = SAMPLED_RIVER[i + 1];
        if ((z >= a.z && z <= b.z) || (z <= a.z && z >= b.z)) {
            const span = b.z - a.z;
            const t = Math.abs(span) > 1e-4 ? (z - a.z) / span : 0;
            return a.x + (b.x - a.x) * t;
        }
    }
    return 0;
}

function makeRoadDef(def) {
    const samples = sampleCatmullRom(def.points, Boolean(def.closed), def.segSamples ?? 14);
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    const pad = def.halfWidth + 5;
    for (const pt of samples) {
        if (pt.x - pad < minX) minX = pt.x - pad;
        if (pt.x + pad > maxX) maxX = pt.x + pad;
        if (pt.z - pad < minZ) minZ = pt.z - pad;
        if (pt.z + pad > maxZ) maxZ = pt.z + pad;
    }
    return {
        ...def,
        samples,
        bounds: { minX, maxX, minZ, maxZ }
    };
}

const STANDARD_LANE_CENTERS = [1.65, 4.75, -1.65, -4.75];

const ROAD_DEFS = [
    {
        id: "hospital-loop",
        points: [[-248, -110], [-216, -162], [-145, -166], [-98, -124], [-94, -70], [-136, -24], [-164, 6], [-224, -32], [-252, -74]],
        closed: true,
        halfWidth: 6.4,
        laneCenters: STANDARD_LANE_CENTERS,
        speedLimitKmh: 50
    },
    {
        id: "north-bridge-boulevard",
        points: [[-164, 6], [-130, -32], [-94, -70], [-56, -106], [-14, -142], [44, -154], [116, -146], [192, -162], [244, -114], [240, -36], [200, 38], [156, 88]],
        closed: false,
        halfWidth: 7.0,
        laneCenters: STANDARD_LANE_CENTERS,
        speedLimitKmh: 60
    },
    {
        id: "central-bridge-boulevard",
        points: [[-164, 6], [-126, 46], [-72, 60], [-32, 30], [8, -2], [54, 14], [96, 62], [118, 92]],
        closed: false,
        halfWidth: 6.8,
        laneCenters: STANDARD_LANE_CENTERS,
        speedLimitKmh: 50
    },
    {
        id: "karakol-connector",
        points: [[-94, -70], [-64, -22], [-32, 30]],
        closed: false,
        halfWidth: 6.0,
        laneCenters: [1.5, 4.3, -1.5, -4.3],
        speedLimitKmh: 50
    },
    {
        id: "inner-east-market",
        points: [[116, -146], [134, -84], [166, -24], [162, 42], [146, 84]],
        closed: false,
        halfWidth: 6.2,
        laneCenters: [1.5, 4.4, -1.5, -4.4],
        speedLimitKmh: 50
    },
    {
        id: "park-market-link",
        points: [[8, -2], [38, -48], [86, -40], [134, -84]],
        closed: false,
        halfWidth: 5.8,
        laneCenters: [1.45, 4.1, -1.45, -4.1],
        speedLimitKmh: 40
    },
    {
        id: "sw-residential-outer",
        points: [[-164, 6], [-236, 56], [-244, 134], [-184, 174], [-96, 154], [-34, 176], [18, 152], [26, 100], [-32, 30]],
        closed: false,
        halfWidth: 5.8,
        laneCenters: [1.45, 4.1, -1.45, -4.1],
        speedLimitKmh: 40
    },
    {
        id: "sw-residential-inner",
        points: [[-164, 6], [-128, 76], [-72, 114], [-18, 152]],
        closed: false,
        halfWidth: 5.5,
        laneCenters: [1.4, 3.9, -1.4, -3.9],
        speedLimitKmh: 40
    },
    {
        id: "gas-station-exit",
        points: [[158, 116], [210, 134], [266, 136]],
        closed: false,
        halfWidth: 6.4,
        laneCenters: STANDARD_LANE_CENTERS,
        speedLimitKmh: 40
    },
    // Unconnected edge spurs (blocked visually & physically with roadblock barriers for future expansion)
    {
        id: "spur-nw-north",
        points: [[-186, -162], [-186, -196]],
        closed: false,
        halfWidth: 5.6,
        laneCenters: [1.4, 3.9, -1.4, -3.9],
        speedLimitKmh: 40,
        isEdgeSpur: true
    },
    {
        id: "spur-nc-north",
        points: [[88, -148], [88, -196]],
        closed: false,
        halfWidth: 5.6,
        laneCenters: [1.4, 3.9, -1.4, -3.9],
        speedLimitKmh: 40,
        isEdgeSpur: true
    },
    {
        id: "spur-west-north",
        points: [[-248, -74], [-276, -54]],
        closed: false,
        halfWidth: 5.6,
        laneCenters: [1.4, 3.9, -1.4, -3.9],
        speedLimitKmh: 40,
        isEdgeSpur: true
    },
    {
        id: "spur-west-south",
        points: [[-164, 6], [-276, 18]],
        closed: false,
        halfWidth: 5.6,
        laneCenters: [1.4, 3.9, -1.4, -3.9],
        speedLimitKmh: 40,
        isEdgeSpur: true
    },
    {
        id: "spur-south-center",
        points: [[-34, 176], [-34, 198]],
        closed: false,
        halfWidth: 5.6,
        laneCenters: [1.4, 3.9, -1.4, -3.9],
        speedLimitKmh: 40,
        isEdgeSpur: true
    },
    {
        id: "spur-se-south",
        points: [[126, 132], [118, 198]],
        closed: false,
        halfWidth: 5.8,
        laneCenters: [1.45, 4.1, -1.45, -4.1],
        speedLimitKmh: 40,
        isEdgeSpur: true
    },
    {
        id: "spur-east-mid",
        points: [[240, -36], [276, -14]],
        closed: false,
        halfWidth: 5.6,
        laneCenters: [1.4, 3.9, -1.4, -3.9],
        speedLimitKmh: 40,
        isEdgeSpur: true
    }
].map(makeRoadDef);

const BARRIERS = [
    { id: "bar-nw-north", x: -186, z: -190, yaw: 0, width: 11.4 },
    { id: "bar-nc-north", x: 88, z: -190, yaw: 0, width: 11.4 },
    { id: "bar-west-north", x: -269, z: -59, yaw: Math.atan2(28, -20), width: 11.4 },
    { id: "bar-west-south", x: -269, z: 17, yaw: Math.atan2(112, -12), width: 11.4 },
    { id: "bar-south-center", x: -34, z: 192, yaw: Math.PI, width: 11.4 },
    { id: "bar-se-south", x: 119, z: 192, yaw: Math.PI + 0.12, width: 11.8 },
    { id: "bar-east-mid", x: 269, z: -18, yaw: Math.atan2(-36, -22), width: 11.4 },
    { id: "bar-east-gas", x: 263, z: 136, yaw: Math.PI / 2, width: 12.8 }
];

export const CITY_MAP = {
    bounds: {
        minX: -278,
        maxX: 278,
        minZ: -198,
        maxZ: 198
    },
    riverHalfWidth: 11,
    riverPoints: SAMPLED_RIVER,
    bridges: [
        { id: "bridge-north", x: -62, z: -100, yaw: -0.78, length: 34, halfWidth: 7.4 },
        { id: "bridge-central", x: -12, z: 14, yaw: -0.82, length: 34, halfWidth: 7.2 }
    ],
    roads: ROAD_DEFS,
    barriers: BARRIERS,
    roundabout: {
        x: 135,
        z: 108,
        innerRadius: 14,
        outerRadius: 26,
        laneRadii: [17.5, 22.5],
        speedLimitKmh: 30
    },
    intersections: [
        { id: "west-cross", x: -164, z: 6, phaseOffset: 0 },
        { id: "karakol-north", x: -94, z: -70, phaseOffset: 6 },
        { id: "central-south", x: -32, z: 30, phaseOffset: 11 },
        { id: "north-market", x: 116, z: -146, phaseOffset: 3 },
        { id: "school-market", x: 134, z: -84, phaseOffset: 14 }
    ],
    fuelStation: {
        minX: 186,
        maxX: 244,
        minZ: 64,
        maxZ: 112,
        pumps: [
            { id: 1, x: 206, z: 92 },
            { id: 2, x: 222, z: 92 }
        ]
    },
    parkingZone: {
        minX: 108,
        maxX: 150,
        minZ: -130,
        maxZ: -104
    },
    landmarks: {
        hospital: { x: -178, z: -94 },
        parkNorth: { x: 4, z: -84 },
        police: { x: -98, z: 2 },
        supermarket: { x: 72, z: -88 },
        school: { x: 182, z: -104 },
        postOffice: { x: 116, z: -2 },
        fireStation: { x: -24, z: 96 },
        fuelStation: { x: 214, z: 88 },
        parkingBay: { x: 128, z: -116 },
        residential: { x: -186, z: 124 }
    }
};

export const CIRCUIT = {
    parkingZone: CITY_MAP.parkingZone,
    intersections: CITY_MAP.intersections
};

export const HIGHWAY = {
    fuelStation: CITY_MAP.fuelStation
};

export const DESTINATIONS = {
    NONE: 0,
    FUEL_STATION: 1,
    HIGHWAY: 2,
    PARKING_BAY: 3,
    CITY_CENTER: 4,
    HOSPITAL: 5,
    SCHOOL: 6,
    SUPERMARKET: 7,
    POLICE_STATION: 8,
    FIRE_STATION: 9,
    POST_OFFICE: 10,
    TRAIN_STATION: 11
};

export const DESTINATION_COORDS = {
    [DESTINATIONS.FUEL_STATION]: CITY_MAP.landmarks.fuelStation,
    [DESTINATIONS.HIGHWAY]: { x: 44, z: -154 },
    [DESTINATIONS.PARKING_BAY]: CITY_MAP.landmarks.parkingBay,
    [DESTINATIONS.CITY_CENTER]: { x: CITY_MAP.roundabout.x, z: CITY_MAP.roundabout.z },
    [DESTINATIONS.HOSPITAL]: CITY_MAP.landmarks.hospital,
    [DESTINATIONS.SCHOOL]: CITY_MAP.landmarks.school,
    [DESTINATIONS.SUPERMARKET]: CITY_MAP.landmarks.supermarket,
    [DESTINATIONS.POLICE_STATION]: CITY_MAP.landmarks.police,
    [DESTINATIONS.FIRE_STATION]: CITY_MAP.landmarks.fireStation,
    [DESTINATIONS.POST_OFFICE]: CITY_MAP.landmarks.postOffice,
    [DESTINATIONS.TRAIN_STATION]: CITY_MAP.landmarks.parkNorth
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

export function projectToRoadNetwork(x, z) {
    const fs = CITY_MAP.fuelStation;
    if (x >= fs.minX && x <= fs.maxX && z >= fs.minZ && z <= fs.maxZ) {
        return {
            roadId: "fuel-station",
            laneIndex: 0,
            laneOffset: 0,
            speedLimitKmh: 20,
            inParkingLot: true,
            inFuelStation: true,
            onHighway: false,
            onRoundabout: false
        };
    }

    const pz = CITY_MAP.parkingZone;
    if (x >= pz.minX && x <= pz.maxX && z >= pz.minZ && z <= pz.maxZ) {
        return {
            roadId: "parking-bay",
            laneIndex: 0,
            laneOffset: 0,
            speedLimitKmh: 20,
            inParkingLot: true,
            inFuelStation: false,
            onHighway: false,
            onRoundabout: false
        };
    }

    // Roundabout ring projection
    const rb = CITY_MAP.roundabout;
    const rbDist = Math.hypot(x - rb.x, z - rb.z);
    if (rbDist >= rb.innerRadius - 1.5 && rbDist <= rb.outerRadius + 2.5) {
        let bestIdx = 0;
        let bestDiff = Infinity;
        for (let i = 0; i < rb.laneRadii.length; i++) {
            const diff = Math.abs(rbDist - rb.laneRadii[i]);
            if (diff < bestDiff) {
                bestDiff = diff;
                bestIdx = i;
            }
        }
        return {
            roadId: "roundabout",
            laneIndex: bestIdx,
            laneOffset: rbDist - rb.laneRadii[bestIdx],
            speedLimitKmh: rb.speedLimitKmh,
            inParkingLot: false,
            inFuelStation: false,
            onHighway: false,
            onRoundabout: true
        };
    }

    // Nearest curved spline road segment projection
    let bestRoad = null;
    let bestSignedOffset = 0;
    let bestAbsDist = Infinity;

    for (const road of CITY_MAP.roads) {
        const b = road.bounds;
        if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) continue;

        const pts = road.samples;
        const segCount = road.closed ? pts.length : pts.length - 1;
        for (let i = 0; i < segCount; i++) {
            const a = pts[i];
            const c = pts[(i + 1) % pts.length];
            const vx = c.x - a.x;
            const vz = c.z - a.z;
            const lenSq = vx * vx + vz * vz;
            if (lenSq < 1e-6) continue;

            const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / lenSq));
            const px = a.x + vx * t;
            const pzPt = a.z + vz * t;
            const dx = x - px;
            const dz = z - pzPt;
            const absD = Math.hypot(dx, dz);

            if (absD < bestAbsDist) {
                bestAbsDist = absD;
                bestRoad = road;
                const len = Math.sqrt(lenSq);
                // Right-hand perpendicular vector in XZ (+Y up): (-vz/len, vx/len)
                const rx = -vz / len;
                const rz = vx / len;
                bestSignedOffset = dx * rx + dz * rz;
            }
        }
    }

    if (!bestRoad || bestAbsDist > bestRoad.halfWidth + 5) {
        return {
            roadId: "offroad",
            laneIndex: 0,
            laneOffset: 0,
            speedLimitKmh: 50,
            inParkingLot: false,
            inFuelStation: false,
            onHighway: false,
            onRoundabout: false
        };
    }

    let bestLaneIdx = 0;
    let bestLaneDist = Infinity;
    for (let i = 0; i < bestRoad.laneCenters.length; i++) {
        const d = Math.abs(bestSignedOffset - bestRoad.laneCenters[i]);
        if (d < bestLaneDist) {
            bestLaneDist = d;
            bestLaneIdx = i;
        }
    }

    return {
        roadId: bestRoad.id,
        laneIndex: bestLaneIdx,
        laneOffset: bestSignedOffset - bestRoad.laneCenters[bestLaneIdx],
        speedLimitKmh: bestRoad.speedLimitKmh,
        inParkingLot: false,
        inFuelStation: false,
        onHighway: bestRoad.speedLimitKmh >= 60,
        onRoundabout: false,
        isSixLane: false
    };
}
