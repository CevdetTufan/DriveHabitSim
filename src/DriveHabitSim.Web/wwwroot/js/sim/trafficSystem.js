import * as THREE from "../../vendor/three/three.module.js";
import { CIRCUIT, HIGHWAY } from "./constants.js";
import { cloneExteriorForTraffic } from "./carModelLoader.js";

const CAR_COLORS = [0x334155, 0xe2e8f0, 0x1e3a8a, 0x475569, 0x0f766e, 0x7c2d12, 0x64748b];

function createAiCarMesh(colorHex) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.55 });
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

    const mirrorL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.10), bodyMat);
    mirrorL.position.set(-0.96, 0.88, -0.58);
    const mirrorR = mirrorL.clone();
    mirrorR.position.x = 0.96;

    const wheelGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.22, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.23, 12);
    rimGeo.rotateZ(Math.PI / 2);
    const wheelCoords = [
        [-0.86, 0.31, -1.28],
        [0.86, 0.31, -1.28],
        [-0.86, 0.31, 1.28],
        [0.86, 0.31, 1.28]
    ];
    for (const [wx, wy, wz] of wheelCoords) {
        const w = new THREE.Mesh(wheelGeo, tireMat);
        w.position.set(wx, wy, wz);
        const r = new THREE.Mesh(rimGeo, rimMat);
        r.position.set(wx, wy, wz);
        group.add(w, r);
    }

    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
    const plateMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.05), headMat);
    hlL.position.set(-0.62, 0.56, -2.08);
    const hlR = hlL.clone();
    hlR.position.x = 0.62;

    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.05), tailMat);
    tlL.position.set(-0.60, 0.66, 2.08);
    const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.05), tailMat);
    tlR.position.set(0.60, 0.66, 2.08);

    const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.03), plateMat);
    rearPlate.position.set(0, 0.48, 2.10);
    const frontPlate = rearPlate.clone();
    frontPlate.position.z = -2.10;

    group.add(
        lowerBody, hoodSlope, cabinRoof, glassWrap,
        frontBumper, rearBumper, mirrorL, mirrorR,
        hlL, hlR, tlL, tlR, rearPlate, frontPlate
    );
    return { group, tailMat };
}

export class TrafficSystem {
    constructor(scene) {
        this.scene = scene;
        this.vehicles = [];
        this.spawnCityVehicles();
        this.spawnHighwayVehicles();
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

    spawnCityVehicles() {
        const specs = [
            { lane: 0, angle: 0.3, speed: 15.5 },
            { lane: 0, angle: 2.2, speed: 16.0 },
            { lane: 0, angle: 4.4, speed: 15.0 },
            { lane: 1, angle: 1.0, speed: 12.2 },
            { lane: 1, angle: 3.2, speed: 12.8 },
            { lane: 1, angle: 5.3, speed: 12.0 },
            { lane: 2, angle: 0.24, speed: 15.5 },
            { lane: 2, angle: 2.7, speed: 15.0 },
            { lane: 2, angle: 4.9, speed: 15.8 },
            { lane: 3, angle: 0.72, speed: 12.5 },
            { lane: 3, angle: 3.7, speed: 12.0 },
            { lane: 3, angle: 5.8, speed: 12.4 }
        ];

        specs.forEach((s, idx) => {
            const { group, tailMat } = createAiCarMesh(CAR_COLORS[idx % CAR_COLORS.length]);
            const laneOffset = CIRCUIT.laneCenters[s.lane];
            const dir = s.lane <= 1 ? -1 : 1;
            const pos = this.paramToLoop(s.angle, laneOffset, CIRCUIT, 0, 0);

            group.position.set(pos.x, 0, pos.z);
            group.rotation.y = Math.atan2(-pos.tx * dir, -pos.tz * dir);
            this.scene.add(group);

            this.vehicles.push({
                id: `city-${idx}`,
                network: "city",
                loopCfg: CIRCUIT,
                centerX: 0,
                centerZ: 0,
                lane: s.lane,
                laneOffset,
                dir,
                sParam: s.angle,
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

    spawnHighwayVehicles() {
        // 6-lane O-4 Motorway: lanes 0,1,2 outer = CCW (-1, Eastbound on South straight); lanes 3,4,5 inner = CW (+1)
        const specs = [
            { lane: 0, angle: 4.4, speed: 31.5 }, // fast lane Eastbound
            { lane: 0, angle: 1.4, speed: 32.0 },
            { lane: 1, angle: 3.6, speed: 27.5 }, // middle lane Eastbound
            { lane: 1, angle: 5.4, speed: 27.0 },
            { lane: 2, angle: 3.2, speed: 23.0 }, // slow lane Eastbound
            { lane: 2, angle: 0.7, speed: 23.5 },
            { lane: 3, angle: 0.4, speed: 31.5 }, // fast lane CW
            { lane: 4, angle: 2.3, speed: 27.5 },
            { lane: 4, angle: 4.8, speed: 27.0 },
            { lane: 5, angle: 1.1, speed: 22.8 }
        ];

        specs.forEach((s, idx) => {
            const { group, tailMat } = createAiCarMesh(CAR_COLORS[(idx + 2) % CAR_COLORS.length]);
            const laneOffset = HIGHWAY.laneCenters[s.lane];
            const dir = s.lane <= 2 ? -1 : 1;
            const pos = this.paramToLoop(s.angle, laneOffset, HIGHWAY, HIGHWAY.centerX, HIGHWAY.centerZ);

            group.position.set(pos.x, 0, pos.z);
            group.rotation.y = Math.atan2(-pos.tx * dir, -pos.tz * dir);
            this.scene.add(group);

            this.vehicles.push({
                id: `hwy-${idx}`,
                network: "highway",
                loopCfg: HIGHWAY,
                centerX: HIGHWAY.centerX,
                centerZ: HIGHWAY.centerZ,
                lane: s.lane,
                laneOffset,
                dir,
                sParam: s.angle,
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

    paramToLoop(theta, laneOffset, cfg, centerX, centerZ) {
        const t = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const straightX = cfg.halfX * 2;
        const straightZ = cfg.halfZ * 2;
        const r = cfg.cornerRadius + laneOffset;
        const arcLen = 0.5 * Math.PI * r;
        const totalLen = 2 * straightX + 2 * straightZ + 4 * arcLen;
        let d = (t / (Math.PI * 2)) * totalLen;

        if (d < straightX) {
            return { x: centerX - cfg.halfX + d, z: centerZ - (cfg.halfZ + r), tx: 1, tz: 0, totalLen };
        }
        d -= straightX;

        if (d < arcLen) {
            const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
            return {
                x: centerX + cfg.halfX + Math.cos(a) * r,
                z: centerZ - cfg.halfZ + Math.sin(a) * r,
                tx: -Math.sin(a),
                tz: Math.cos(a),
                totalLen
            };
        }
        d -= arcLen;

        if (d < straightZ) {
            return { x: centerX + cfg.halfX + r, z: centerZ - cfg.halfZ + d, tx: 0, tz: 1, totalLen };
        }
        d -= straightZ;

        if (d < arcLen) {
            const a = (d / arcLen) * (Math.PI / 2);
            return {
                x: centerX + cfg.halfX + Math.cos(a) * r,
                z: centerZ + cfg.halfZ + Math.sin(a) * r,
                tx: -Math.sin(a),
                tz: Math.cos(a),
                totalLen
            };
        }
        d -= arcLen;

        if (d < straightX) {
            return { x: centerX + cfg.halfX - d, z: centerZ + cfg.halfZ + r, tx: -1, tz: 0, totalLen };
        }
        d -= straightX;

        if (d < arcLen) {
            const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
            return {
                x: centerX - cfg.halfX + Math.cos(a) * r,
                z: centerZ + cfg.halfZ + Math.sin(a) * r,
                tx: -Math.sin(a),
                tz: Math.cos(a),
                totalLen
            };
        }
        d -= arcLen;

        if (d < straightZ) {
            return { x: centerX - (cfg.halfX + r), z: centerZ + cfg.halfZ - d, tx: 0, tz: -1, totalLen };
        }
        d -= straightZ;

        const a = Math.PI + (d / arcLen) * (Math.PI / 2);
        return {
            x: centerX - cfg.halfX + Math.cos(a) * r,
            z: centerZ - cfg.halfZ + Math.sin(a) * r,
            tx: -Math.sin(a),
            tz: Math.cos(a),
            totalLen
        };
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

            if (v.network === "city") {
                for (const tl of trafficLights) {
                    if (tl.state === "red" || tl.state === "amber") {
                        const dz = Math.abs(v.z - tl.z);
                        if (dz < 8.5) {
                            const stopLineX = v.dir === 1 ? tl.stopX : (tl.ccwStopX ?? tl.stopX);
                            const dxToStop = (stopLineX - v.x) * v.dir * tl.cwDir;
                            if (dxToStop > 1.0 && dxToStop < 20.0) {
                                desiredSpeed = 0;
                            }
                        }
                    }
                }
            }

            const relToPlayerX = player.x - v.x;
            const relToPlayerZ = player.z - v.z;
            const vfX = -Math.sin(v.yaw);
            const vfZ = -Math.cos(v.yaw);
            const aheadPlayer = relToPlayerX * vfX + relToPlayerZ * vfZ;
            const lateralPlayer = Math.abs(relToPlayerX * vfZ - relToPlayerZ * vfX);
            let hardStopForPlayer = false;
            if (aheadPlayer > 0 && aheadPlayer < 24 && lateralPlayer < 2.4) {
                desiredSpeed = Math.min(desiredSpeed, Math.max(0, Math.abs(player.speedMs) - 1.5));
                if (aheadPlayer < 5.6 && lateralPlayer < 2.2) {
                    desiredSpeed = 0;
                    hardStopForPlayer = true;
                }
            }

            for (const other of this.vehicles) {
                if (other.id === v.id || other.network !== v.network || other.lane !== v.lane) continue;
                const ox = other.x - v.x;
                const oz = other.z - v.z;
                const forwardD = ox * vfX + oz * vfZ;
                if (forwardD > 0 && forwardD < 20) {
                    desiredSpeed = Math.min(desiredSpeed, other.speed * 0.85);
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

            const sample = this.paramToLoop(v.sParam, v.laneOffset, v.loopCfg, v.centerX, v.centerZ);
            const dParam = ((v.speed * clampedDt) / sample.totalLen) * Math.PI * 2 * v.dir;
            v.sParam = ((v.sParam + dParam) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);

            const nextPos = this.paramToLoop(v.sParam, v.laneOffset, v.loopCfg, v.centerX, v.centerZ);
            v.x = nextPos.x;
            v.z = nextPos.z;
            v.yaw = Math.atan2(-nextPos.tx * v.dir, -nextPos.tz * v.dir);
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
