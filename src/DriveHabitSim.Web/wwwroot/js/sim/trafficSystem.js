import * as THREE from "../../vendor/three/three.module.js";
import { cloneExteriorForTraffic } from "./carModelLoader.js";
import { sampleCatmullRom } from "./constants.js";

const CAR_COLORS = [0xe2e8f0, 0x2563eb, 0xdc2626, 0x059669, 0xf8fafc, 0x64748b, 0xd97706];

function createAiCarMesh(colorHex) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.22,
        metalness: 0.45,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
    });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.65 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.8 });
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.52, 4.18), bodyMat);
    lowerBody.position.y = 0.48;
    lowerBody.castShadow = true;

    const hoodSlope = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.16, 1.15), bodyMat);
    hoodSlope.position.set(0, 0.72, -1.42);
    hoodSlope.rotation.x = 0.12;

    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 1.85), bodyMat);
    cabinRoof.position.set(0, 1.06, 0.16);
    cabinRoof.castShadow = true;

    const glassWrap = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.40, 1.94), glassMat);
    glassWrap.position.set(0, 1.04, 0.16);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.20, 0.14), bumperMat);
    frontBumper.position.set(0, 0.28, -2.06);
    const rearBumper = frontBumper.clone();
    rearBumper.position.z = 2.06;

    const wheelGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.22, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.23, 10);
    rimGeo.rotateZ(Math.PI / 2);
    for (const [wx, wy, wz] of [[-0.86, 0.31, -1.28], [0.86, 0.31, -1.28], [-0.86, 0.31, 1.28], [0.86, 0.31, 1.28]]) {
        const w = new THREE.Mesh(wheelGeo, tireMat);
        w.position.set(wx, wy, wz);
        const r = new THREE.Mesh(rimGeo, rimMat);
        r.position.set(wx, wy, wz);
        group.add(w, r);
    }

    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x7f1d1d, emissiveIntensity: 0.7 });
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.05), headMat);
    hlL.position.set(-0.62, 0.56, -2.08);
    const hlR = hlL.clone();
    hlR.position.x = 0.62;

    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.05), tailMat);
    tlL.position.set(-0.60, 0.66, 2.08);
    const tlR = tlL.clone();
    tlR.position.x = 0.60;

    group.add(lowerBody, hoodSlope, cabinRoof, glassWrap, frontBumper, rearBumper, hlL, hlR, tlL, tlR);
    return { group, tailMat };
}

function buildCurvedPath(controlPts, rightLaneOffset = 2.4, reverse = false) {
    const basePts = reverse ? [...controlPts].reverse() : controlPts;
    const sampled = sampleCatmullRom(basePts, true, 14);
    const offsetPts = sampled.map((pt) => {
        const rx = -pt.tz;
        const rz = pt.tx;
        return [pt.x + rx * rightLaneOffset, pt.z + rz * rightLaneOffset];
    });

    const segs = [];
    let totalLen = 0;
    for (let i = 0; i < offsetPts.length; i++) {
        const a = offsetPts[i];
        const b = offsetPts[(i + 1) % offsetPts.length];
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const len = Math.hypot(dx, dz);
        if (len < 0.01) continue;
        segs.push({
            ax: a[0],
            az: a[1],
            bx: b[0],
            bz: b[1],
            tx: dx / len,
            tz: dz / len,
            len,
            startD: totalLen
        });
        totalLen += len;
    }

    return { segs, totalLen };
}

function sampleClosedPath(distMeters, path) {
    const dNorm = ((distMeters % path.totalLen) + path.totalLen) % path.totalLen;
    for (let i = 0; i < path.segs.length; i++) {
        const s = path.segs[i];
        if (dNorm <= s.startD + s.len || i === path.segs.length - 1) {
            const localT = Math.max(0, Math.min(1, (dNorm - s.startD) / s.len));
            return {
                x: s.ax + (s.bx - s.ax) * localT,
                z: s.az + (s.bz - s.az) * localT,
                tx: s.tx,
                tz: s.tz
            };
        }
    }
    return { x: 0, z: 0, tx: 1, tz: 0 };
}

function buildRoundaboutWaypoints() {
    const pts = [];
    for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        pts.push([135 + Math.cos(a) * 20.0, 108 - Math.sin(a) * 20.0]);
    }
    return pts;
}

const HOSPITAL_PTS = [[-248, -110], [-216, -162], [-145, -166], [-98, -124], [-94, -70], [-136, -24], [-164, 6], [-224, -32], [-252, -74]];
const MAIN_BRIDGES_PTS = [
    [-164, 6], [-130, -32], [-94, -70], [-56, -106], [-14, -142], [44, -154],
    [116, -146], [192, -162], [244, -114], [240, -36], [200, 38], [156, 88],
    [135, 88], [116, 94], [96, 62], [54, 14], [8, -2], [-32, 30], [-72, 60], [-126, 46]
];
const KARAKOL_PTS = [[-164, 6], [-130, -32], [-94, -70], [-64, -22], [-32, 30], [-72, 60], [-126, 46]];
const SW_RES_PTS = [[-164, 6], [-236, 56], [-244, 134], [-184, 174], [-96, 154], [-34, 176], [18, 152], [26, 100], [-32, 30], [-72, 60], [-126, 46]];

const TRAFFIC_PATHS = {
    hospitalCw: buildCurvedPath(HOSPITAL_PTS, 2.2, false),
    hospitalCcw: buildCurvedPath(HOSPITAL_PTS, 2.2, true),
    mainBridgesCw: buildCurvedPath(MAIN_BRIDGES_PTS, 2.6, false),
    mainBridgesCcw: buildCurvedPath(MAIN_BRIDGES_PTS, 2.6, true),
    karakolCw: buildCurvedPath(KARAKOL_PTS, 2.2, false),
    swResCcw: buildCurvedPath(SW_RES_PTS, 2.0, true),
    roundaboutCcw: buildCurvedPath(buildRoundaboutWaypoints(), 0, false)
};

export class TrafficSystem {
    constructor(scene) {
        this.scene = scene;
        this.vehicles = [];
        this.spawnVehicles();
    }

    upgradeToFbxModels(fbxTemplate) {
        if (!fbxTemplate) return;
        this.vehicles.forEach((v, idx) => {
            const replacement = cloneExteriorForTraffic(fbxTemplate, CAR_COLORS[idx % CAR_COLORS.length]);
            if (!replacement) return;
            while (v.group.children.length > 0) {
                v.group.remove(v.group.children[0]);
            }
            v.group.add(replacement.group);
            v.tailMat = replacement.tailMat;
        });
    }

    spawnVehicles() {
        const specs = [
            // Hospital Oval Loop (4 cars)
            { pathKey: "hospitalCw", frac: 0.12, speed: 11.2 },
            { pathKey: "hospitalCw", frac: 0.62, speed: 11.5 },
            { pathKey: "hospitalCcw", frac: 0.35, speed: 11.0 },
            { pathKey: "hospitalCcw", frac: 0.85, speed: 11.4 },

            // Main Twin-Bridge & School Ring Boulevard (8 cars)
            { pathKey: "mainBridgesCw", frac: 0.04, speed: 13.5 },
            { pathKey: "mainBridgesCw", frac: 0.28, speed: 14.0 },
            { pathKey: "mainBridgesCw", frac: 0.52, speed: 13.2 },
            { pathKey: "mainBridgesCw", frac: 0.76, speed: 12.8 },
            { pathKey: "mainBridgesCcw", frac: 0.14, speed: 13.8 },
            { pathKey: "mainBridgesCcw", frac: 0.39, speed: 13.4 },
            { pathKey: "mainBridgesCcw", frac: 0.65, speed: 14.2 },
            { pathKey: "mainBridgesCcw", frac: 0.90, speed: 13.0 },

            // Karakol Loop (4 cars)
            { pathKey: "karakolCw", frac: 0.10, speed: 11.0 },
            { pathKey: "karakolCw", frac: 0.35, speed: 11.2 },
            { pathKey: "karakolCw", frac: 0.60, speed: 10.8 },
            { pathKey: "karakolCw", frac: 0.85, speed: 11.4 },

            // SW Residential & Fire Station Loop (4 cars)
            { pathKey: "swResCcw", frac: 0.08, speed: 10.5 },
            { pathKey: "swResCcw", frac: 0.33, speed: 10.8 },
            { pathKey: "swResCcw", frac: 0.58, speed: 10.2 },
            { pathKey: "swResCcw", frac: 0.83, speed: 10.6 },

            // SE Roundabout Circulation (2 cars)
            { pathKey: "roundaboutCcw", frac: 0.15, speed: 7.8 },
            { pathKey: "roundaboutCcw", frac: 0.65, speed: 7.8 }
        ];

        specs.forEach((s, idx) => {
            const path = TRAFFIC_PATHS[s.pathKey];
            const distM = s.frac * path.totalLen;
            const pos = sampleClosedPath(distM, path);
            const { group, tailMat } = createAiCarMesh(CAR_COLORS[idx % CAR_COLORS.length]);

            group.position.set(pos.x, 0, pos.z);
            group.rotation.y = Math.atan2(-pos.tx, -pos.tz);
            this.scene.add(group);

            this.vehicles.push({
                id: `ai-${idx}`,
                pathKey: s.pathKey,
                path,
                distM,
                targetSpeed: s.speed,
                speed: s.speed,
                x: pos.x,
                z: pos.z,
                yaw: group.rotation.y,
                group,
                tailMat
            });
        });
    }

    update(dt, player, trafficLights) {
        const clampedDt = Math.min(dt, 0.05);
        const pfX = -Math.sin(player.yaw);
        const pfZ = -Math.cos(player.yaw);
        const prX = Math.cos(player.yaw);
        const prZ = -Math.sin(player.yaw);

        let leadVehicleDistance = null;
        let leftBlindSpotOccupied = false;
        let rightBlindSpotOccupied = false;
        let playerCollision = false;

        for (const v of this.vehicles) {
            let desiredSpeed = v.targetSpeed;
            const vfX = -Math.sin(v.yaw);
            const vfZ = -Math.cos(v.yaw);

            for (const tl of trafficLights) {
                if (tl.state === "red" || tl.state === "amber") {
                    const dx = tl.x - v.x;
                    const dz = tl.z - v.z;
                    const fwdDist = dx * vfX + dz * vfZ;
                    const sideDist = Math.abs(dx * vfZ - dz * vfX);
                    if (sideDist < 9.0 && fwdDist > 9.0 && fwdDist < 22.0) {
                        desiredSpeed = 0;
                    }
                }
            }

            const relToPlayerX = player.x - v.x;
            const relToPlayerZ = player.z - v.z;
            const aheadPlayer = relToPlayerX * vfX + relToPlayerZ * vfZ;
            const lateralPlayer = Math.abs(relToPlayerX * vfZ - relToPlayerZ * vfX);
            let hardStopForPlayer = false;
            if (aheadPlayer > 0 && aheadPlayer < 22 && lateralPlayer < 2.4) {
                desiredSpeed = Math.min(desiredSpeed, Math.max(0, Math.abs(player.speedMs) - 1.5));
                if (aheadPlayer < 5.6 && lateralPlayer < 2.2) {
                    desiredSpeed = 0;
                    hardStopForPlayer = true;
                }
            }

            for (const other of this.vehicles) {
                if (other.id === v.id) continue;
                const ox = other.x - v.x;
                const oz = other.z - v.z;
                if (Math.abs(ox) > 22 || Math.abs(oz) > 22) continue;
                const forwardD = ox * vfX + oz * vfZ;
                const lateralD = Math.abs(ox * vfZ - oz * vfX);
                if (forwardD > 0 && forwardD < 18 && lateralD < 2.2) {
                    desiredSpeed = Math.min(desiredSpeed, forwardD < 6.5 ? 0 : other.speed * 0.85);
                }
            }

            const braking = desiredSpeed < v.speed - 0.5 || hardStopForPlayer;
            if (hardStopForPlayer) {
                v.speed = 0;
            } else {
                v.speed += (desiredSpeed - v.speed) * Math.min(1, clampedDt * (braking ? 3.8 : 1.5));
            }
            const isBraking = braking || v.speed < 0.5;
            v.tailMat.color.setHex(isBraking ? 0xef4444 : 0x7f1d1d);
            if ("emissiveIntensity" in v.tailMat) {
                v.tailMat.emissiveIntensity = isBraking ? 2.2 : 0.65;
            }

            v.distM = ((v.distM + v.speed * clampedDt) % v.path.totalLen + v.path.totalLen) % v.path.totalLen;
            const nextPos = sampleClosedPath(v.distM, v.path);
            v.x = nextPos.x;
            v.z = nextPos.z;
            v.yaw = Math.atan2(-nextPos.tx, -nextPos.tz);
            v.group.position.set(v.x, 0, v.z);
            v.group.rotation.y = v.yaw;

            const dx = v.x - player.x;
            const dz = v.z - player.z;
            const forwardDist = dx * pfX + dz * pfZ;
            const rightDist = dx * prX + dz * prZ;

            if (Math.abs(rightDist) < 1.85 && forwardDist > 2.0 && forwardDist < 65.0) {
                if (leadVehicleDistance === null || forwardDist < leadVehicleDistance) {
                    leadVehicleDistance = forwardDist - 4.0;
                }
            }

            if (forwardDist > -7.5 && forwardDist < 1.8) {
                if (rightDist < -1.9 && rightDist > -5.0) {
                    leftBlindSpotOccupied = true;
                } else if (rightDist > 1.9 && rightDist < 5.0) {
                    rightBlindSpotOccupied = true;
                }
            }

            if (Math.abs(forwardDist) < 3.8 && Math.abs(rightDist) < 1.75) {
                playerCollision = true;
            }
        }

        return {
            leadVehicleDistance: leadVehicleDistance !== null ? Math.max(0.5, leadVehicleDistance) : null,
            leftBlindSpotOccupied,
            rightBlindSpotOccupied,
            playerCollision
        };
    }

    dispose() {
        for (const v of this.vehicles) {
            this.scene.remove(v.group);
        }
        this.vehicles = [];
    }
}
