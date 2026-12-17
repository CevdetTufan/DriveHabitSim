import {
    CIRCUIT,
    VEHICLE_SPECS,
    DESTINATION_COORDS,
    DESTINATIONS,
    DRIVE_MODES,
    HIGHWAY,
    SIGNAL_STATES,
    TRANSMISSION_MODES,
    projectToCircuit,
    projectToHighway
} from "./constants.js";

export class VehiclePhysics {
    constructor() {
        this.reset(DRIVE_MODES.FREE_DRIVE, TRANSMISSION_MODES.AUTOMATIC);
    }

    reset(driveMode = DRIVE_MODES.FREE_DRIVE, transmissionMode = TRANSMISSION_MODES.AUTOMATIC) {
        this.driveMode = driveMode;
        this.transmissionMode = transmissionMode;

        if (driveMode === DRIVE_MODES.REVERSE_PARKING) {
            // Position near South parking practice bay facing West, ready to reverse into stall
            this.x = 12;
            this.z = CIRCUIT.parkingZone.minZ + 7.2;
            this.yaw = Math.PI * 0.5;
        } else if (driveMode === DRIVE_MODES.HIGHWAY_CRUISE) {
            // Eastbound O-4 Motorway right lane heading toward OtoPetrol & East curves
            this.x = -120;
            this.z = HIGHWAY.centerZ + HIGHWAY.halfZ + HIGHWAY.cornerRadius + HIGHWAY.laneCenters[2]; // -211.0
            this.yaw = -Math.PI * 0.5;
        } else {
            // North avenue right-hand CW slow lane (Lane 3): yellow median on LEFT, curb on RIGHT
            this.x = -55;
            this.z = -(CIRCUIT.halfZ + CIRCUIT.cornerRadius - 5.25); // -98.75
            this.yaw = -Math.PI * 0.5;
        }

        this.fuelLiters = 12.5; // Starts at ~32% so learner experiences fuel consumption & station trip
        this.isNearFuelPump = false;
        this.isRefueling = false;
        this.justCompletedRefuel = false;
        this.refueledWithHandbrake = false;
        this.activeDestination = DESTINATIONS.FUEL_STATION;

        this.speedMs = 0;
        this.steeringWheelDeg = 0; // -450 (left) .. +450 (right)
        this.steeringWheelVelDeg = 0;
        this.steerHoldTimer = 0;
        this.centerDetentTimer = 0;
        this.lastSteerAxisSign = 0;
        this.frontWheelRad = 0;
        this.rpm = VEHICLE_SPECS.idleRpm;
        this.autoGear = "D";
        this.manualGearIndex = 2; // "1" -> index 2 in ['R','N','1','2','3','4','5']
        this.handbrake = false;
        this.headlightsOn = true;
        this.signalState = SIGNAL_STATES.OFF;
        this.signalArmedPeakDeg = 0;
        this.blinkerTimer = 0;
        this.blinkerOn = false;

        this.lateralG = 0;
        this.longitudinalG = 0;
        this.bodyPitch = 0;
        this.bodyRoll = 0;
        this.wheelSpinAngle = 0;

        this.elapsedSeconds = 0;
        this.distanceMeters = 0;
        this.previousLaneIndex = this.computeLaneInfo().laneIndex;
        this.justChangedLane = false;
        this.laneChangeDirection = 0;
        this.ranRedLightFlag = false;
        this.lastIntersectionCrossed = new Map();
    }

    setMode(driveMode) {
        this.reset(driveMode, this.transmissionMode);
    }

    setTransmissionMode(txMode) {
        this.transmissionMode = txMode;
        if (txMode === TRANSMISSION_MODES.AUTOMATIC) {
            this.autoGear = this.speedMs < -0.5 ? "R" : "D";
        } else {
            this.manualGearIndex = Math.abs(this.speedMs) < 1.0 ? 2 : 3;
        }
    }

    shiftManual(delta) {
        if (this.transmissionMode !== TRANSMISSION_MODES.MANUAL) return;
        const next = Math.max(0, Math.min(6, this.manualGearIndex + delta));
        this.manualGearIndex = next;
    }

    toggleAutoReverse() {
        if (this.transmissionMode !== TRANSMISSION_MODES.AUTOMATIC) return;
        if (Math.abs(this.speedMs) > 2.2) return;
        this.autoGear = this.autoGear === "R" ? "D" : "R";
    }

    toggleSignal(targetState) {
        this.signalState = this.signalState === targetState ? SIGNAL_STATES.OFF : targetState;
        this.signalArmedPeakDeg = 0;
    }

    getActiveGearLabel() {
        if (this.transmissionMode === TRANSMISSION_MODES.AUTOMATIC) {
            return this.autoGear;
        }
        return ["R", "N", "1", "2", "3", "4", "5"][this.manualGearIndex];
    }

    setDestination(destId) {
        this.activeDestination = destId ?? DESTINATIONS.NONE;
    }

    triggerRefuel() {
        if (this.isNearFuelPump && Math.abs(this.speedMs) < 0.7 && this.fuelLiters < VEHICLE_SPECS.fuelTankLiters - 0.1) {
            this.isRefueling = true;
        }
    }

    getDestinationDistanceMeters() {
        const target = DESTINATION_COORDS[this.activeDestination];
        if (!target) return null;
        return Math.round(Math.hypot(target.x - this.x, target.z - this.z));
    }

    computeLaneInfo() {
        const fs = HIGHWAY.fuelStation;
        const inFuelStation =
            this.x >= fs.minX &&
            this.x <= fs.maxX &&
            this.z >= fs.minZ &&
            this.z <= fs.maxZ;

        if (inFuelStation) {
            return {
                laneIndex: 5,
                laneOffset: 0,
                speedLimitKmh: 20,
                inParkingLot: true,
                inFuelStation: true,
                onHighway: false
            };
        }

        const inParkingLot =
            this.x >= CIRCUIT.parkingZone.minX &&
            this.x <= CIRCUIT.parkingZone.maxX &&
            this.z >= CIRCUIT.parkingZone.minZ &&
            this.z <= CIRCUIT.parkingZone.maxZ;

        if (inParkingLot) {
            return {
                laneIndex: 4,
                laneOffset: 0,
                speedLimitKmh: 20,
                inParkingLot: true,
                inFuelStation: false,
                onHighway: false
            };
        }

        const onEastRamp = Math.abs(this.x - HIGHWAY.ramps.eastX) < 9.0 && this.z < -105 && this.z > -219;
        const onWestRamp = Math.abs(this.x - HIGHWAY.ramps.westX) < 9.0 && this.z < -105 && this.z > -219;
        if (onEastRamp || onWestRamp) {
            const rampCenterX = onEastRamp ? HIGHWAY.ramps.eastX : HIGHWAY.ramps.westX;
            const localX = this.x - rampCenterX;
            const laneOffset = localX >= 0 ? localX - 3.7 : localX + 3.7;
            return {
                laneIndex: localX >= 0 ? 1 : 2,
                laneOffset,
                speedLimitKmh: 70,
                inParkingLot: false,
                inFuelStation: false,
                onHighway: false,
                onRamp: true
            };
        }

        if (this.z < -185) {
            const proj = projectToHighway(this.x, this.z);
            let bestIdx = 0;
            let bestDist = Infinity;
            for (let i = 0; i < HIGHWAY.laneCenters.length; i++) {
                const d = Math.abs(proj.signedOffset - HIGHWAY.laneCenters[i]);
                if (d < bestDist) {
                    bestDist = d;
                    bestIdx = i;
                }
            }
            return {
                laneIndex: bestIdx,
                laneOffset: proj.signedOffset - HIGHWAY.laneCenters[bestIdx],
                speedLimitKmh: 120,
                inParkingLot: false,
                inFuelStation: false,
                onHighway: true
            };
        }

        const proj = projectToCircuit(this.x, this.z);
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < CIRCUIT.laneCenters.length; i++) {
            const d = Math.abs(proj.signedOffset - CIRCUIT.laneCenters[i]);
            if (d < bestDist) {
                bestDist = d;
                bestIdx = i;
            }
        }

        const speedLimitKmh = Math.abs(this.x) < 70 && this.z < -85 ? 70 : 50;
        return {
            laneIndex: bestIdx,
            laneOffset: proj.signedOffset - CIRCUIT.laneCenters[bestIdx],
            speedLimitKmh,
            inParkingLot: false,
            inFuelStation: false,
            onHighway: false
        };
    }

    step(dt, input, trafficLightStates, obstacles, aiVehicles) {
        if (dt <= 0) return;
        const clampedDt = Math.min(dt, 0.05);
        this.elapsedSeconds += clampedDt;

        // Fuel pump proximity & refueling state
        this.justCompletedRefuel = false;
        let nearPump = false;
        for (const p of HIGHWAY.fuelStation.pumps) {
            if (Math.hypot(this.x - p.x, this.z - p.z) < 4.5) {
                nearPump = true;
                break;
            }
        }
        this.isNearFuelPump = nearPump;

        if (nearPump && Math.abs(this.speedMs) < 0.7 && input.refuelHeld && this.fuelLiters < VEHICLE_SPECS.fuelTankLiters - 0.05) {
            this.isRefueling = true;
        }
        if (!nearPump || Math.abs(this.speedMs) >= 0.9) {
            this.isRefueling = false;
        }
        if (this.isRefueling) {
            this.fuelLiters = Math.min(VEHICLE_SPECS.fuelTankLiters, this.fuelLiters + 11.5 * clampedDt);
            if (this.fuelLiters >= VEHICLE_SPECS.fuelTankLiters - 0.01) {
                this.fuelLiters = VEHICLE_SPECS.fuelTankLiters;
                this.isRefueling = false;
                this.justCompletedRefuel = true;
                this.refueledWithHandbrake = this.handbrake;
            }
        }

        // Blinker oscillator (1.45 Hz)
        if (this.signalState !== SIGNAL_STATES.OFF) {
            this.blinkerTimer += clampedDt;
            this.blinkerOn = Math.floor(this.blinkerTimer * 2.9) % 2 === 0;
        } else {
            this.blinkerTimer = 0;
            this.blinkerOn = false;
        }

        // 1. Realistic Stick-Slip Caster, On-Center Alignment & 0° Center Detent (-450 .. +450 deg)
        const absSpeedKmh = Math.abs(this.speedMs) * 3.6;
        if (input.directWheelDeg !== null) {
            // Direct mouse or hardware wheel mapping
            const diff = input.directWheelDeg - this.steeringWheelDeg;
            this.steeringWheelDeg += diff * Math.min(1, clampedDt * 14);
            this.steeringWheelVelDeg = 0;
            this.steerHoldTimer = 0;
            this.centerDetentTimer = 0;
            this.lastSteerAxisSign = 0;
        } else if (Math.abs(input.steerAxis) > 0.01) {
            const axisSign = Math.sign(input.steerAxis);
            if (axisSign !== this.lastSteerAxisSign) {
                this.centerDetentTimer = 0;
                this.lastSteerAxisSign = axisSign;
            }

            if (this.centerDetentTimer > 0) {
                // Brief 0° center catch so tapping back toward straight stops cleanly at 0.0°
                this.centerDetentTimer = Math.max(0, this.centerDetentTimer - clampedDt);
                this.steeringWheelDeg = 0;
                this.steeringWheelVelDeg = 0;
            } else {
                const returningTowardCenter = axisSign === -Math.sign(this.steeringWheelDeg);
                const baseRate = absSpeedKmh < 18
                    ? 420
                    : Math.max(160, 420 - absSpeedKmh * 2.4);
                const turnRateDegPerSec = returningTowardCenter ? baseRate * 1.2 : baseRate;
                const targetVel = input.steerAxis * turnRateDegPerSec;
                this.steeringWheelVelDeg += (targetVel - this.steeringWheelVelDeg) * Math.min(1, clampedDt * 18);

                const prevDeg = this.steeringWheelDeg;
                const nextDeg = prevDeg + this.steeringWheelVelDeg * clampedDt;
                if (Math.abs(prevDeg) > 1.5 && Math.sign(nextDeg) !== Math.sign(prevDeg)) {
                    this.steeringWheelDeg = 0;
                    this.steeringWheelVelDeg = 0;
                    this.centerDetentTimer = 0.18;
                } else {
                    this.steeringWheelDeg = nextDeg;
                }
            }
            this.steerHoldTimer = 0.14;
        } else {
            this.centerDetentTimer = 0;
            this.lastSteerAxisSign = 0;

            // Released steering: settle hand velocity first, then apply forward alignment / caster
            if (this.steerHoldTimer > 0) {
                this.steeringWheelVelDeg *= Math.max(0, 1 - clampedDt * 22);
                this.steerHoldTimer = Math.max(0, this.steerHoldTimer - clampedDt);
                this.steeringWheelDeg += this.steeringWheelVelDeg * clampedDt;
            } else {
                const vFwd = Math.max(0, this.speedMs);
                const absDeg = Math.abs(this.steeringWheelDeg);
                if (vFwd >= 1.5 && absDeg > 0 && absDeg <= 18) {
                    // Forward pneumatic-trail on-center stability gently settles small angles to exact 0°
                    const alignRate = Math.min(70, (12 + vFwd * 2.2) * (absDeg / 10 + 0.35));
                    const stepBack = alignRate * clampedDt;
                    if (absDeg <= Math.max(0.5, stepBack)) {
                        this.steeringWheelDeg = 0;
                        this.steeringWheelVelDeg = 0;
                    } else {
                        this.steeringWheelDeg -= Math.sign(this.steeringWheelDeg) * stepBack;
                        this.steeringWheelVelDeg = -Math.sign(this.steeringWheelDeg) * alignRate;
                    }
                } else if (vFwd >= 0.8 && absDeg >= 0.4) {
                    const absWheelRad = (absDeg / VEHICLE_SPECS.maxSteeringWheelDeg) * VEHICLE_SPECS.maxFrontWheelRad;
                    const casterTorque = vFwd * (1.0 + input.throttle * 0.75) * Math.sin(absWheelRad) * 150;
                    const friction = Math.abs(this.steeringWheelVelDeg) < 12
                        ? 85
                        : 8 * Math.min(1, absDeg / 18);
                    const netTorque = casterTorque - friction;

                    if (netTorque > 0) {
                        const targetUnwindVel = -Math.sign(this.steeringWheelDeg) * Math.min(310, netTorque * 0.85);
                        this.steeringWheelVelDeg += (targetUnwindVel - this.steeringWheelVelDeg) * Math.min(1, clampedDt * 6.5);
                    } else {
                        this.steeringWheelVelDeg *= Math.max(0, 1 - clampedDt * 14);
                    }

                    const nextDeg = this.steeringWheelDeg + this.steeringWheelVelDeg * clampedDt;
                    if (
                        Math.sign(nextDeg) !== Math.sign(this.steeringWheelDeg) ||
                        (Math.abs(nextDeg) < 1.5 && Math.abs(this.steeringWheelVelDeg) > 10)
                    ) {
                        this.steeringWheelDeg = 0;
                        this.steeringWheelVelDeg = 0;
                    } else {
                        this.steeringWheelDeg = nextDeg;
                    }
                } else {
                    // Stationary, reverse, or already centered: column holds exact lock angle
                    this.steeringWheelVelDeg *= Math.max(0, 1 - clampedDt * 18);
                    if (absDeg < 0.05) {
                        this.steeringWheelVelDeg = 0;
                    }
                }
            }
        }

        if (this.steeringWheelDeg > VEHICLE_SPECS.maxSteeringWheelDeg) {
            this.steeringWheelDeg = VEHICLE_SPECS.maxSteeringWheelDeg;
            if (this.steeringWheelVelDeg > 0) this.steeringWheelVelDeg = 0;
        } else if (this.steeringWheelDeg < -VEHICLE_SPECS.maxSteeringWheelDeg) {
            this.steeringWheelDeg = -VEHICLE_SPECS.maxSteeringWheelDeg;
            if (this.steeringWheelVelDeg < 0) this.steeringWheelVelDeg = 0;
        }

        // Mechanical turn-signal auto-cancel after completing turn
        if (this.signalState === SIGNAL_STATES.LEFT) {
            if (this.steeringWheelDeg < -65) {
                this.signalArmedPeakDeg = Math.min(this.signalArmedPeakDeg, this.steeringWheelDeg);
            } else if (this.signalArmedPeakDeg <= -65 && this.steeringWheelDeg > -14) {
                this.signalState = SIGNAL_STATES.OFF;
                this.signalArmedPeakDeg = 0;
            }
        } else if (this.signalState === SIGNAL_STATES.RIGHT) {
            if (this.steeringWheelDeg > 65) {
                this.signalArmedPeakDeg = Math.max(this.signalArmedPeakDeg, this.steeringWheelDeg);
            } else if (this.signalArmedPeakDeg >= 65 && this.steeringWheelDeg < 14) {
                this.signalState = SIGNAL_STATES.OFF;
                this.signalArmedPeakDeg = 0;
            }
        }

        // Convert steering wheel angle to front road wheel angle (right turn = negative yaw delta)
        const wheelNorm = this.steeringWheelDeg / VEHICLE_SPECS.maxSteeringWheelDeg;
        this.frontWheelRad = -wheelNorm * VEHICLE_SPECS.maxFrontWheelRad;

        // 2. Longitudinal Force & Transmission (Compact 1.0 Turbo feel)
        let throttle = this.isRefueling ? 0 : input.throttle;
        let brake = input.brake;

        // Fuel consumption & empty-tank sputter
        if (!this.isRefueling && this.fuelLiters > 0) {
            const burnRate = 0.008 + throttle * 0.058 + (this.rpm / VEHICLE_SPECS.redlineRpm) * 0.028;
            this.fuelLiters = Math.max(0, this.fuelLiters - burnRate * clampedDt);
        }
        if (this.fuelLiters <= 0.01) {
            throttle = Math.min(throttle, 0.14); // Limp/crawl speed when empty
        }

        // Smart Automatic Reverse on S when stationary
        if (this.transmissionMode === TRANSMISSION_MODES.AUTOMATIC) {
            if (this.autoGear === "D" && this.speedMs < 0.3 && input.brake > 0.2 && input.throttle === 0) {
                // Hold briefly, stay in D unless user holds reverse or toggles X
                if (input.reverseHoldTimer > 0.45) {
                    this.autoGear = "R";
                }
            } else if (this.autoGear === "R" && this.speedMs > -0.3 && input.throttle > 0.2) {
                this.autoGear = "D";
            }
        }

        const activeGear = this.getActiveGearLabel();
        let driveAccel = 0;

        if (activeGear === "R") {
            const driveInput = this.transmissionMode === TRANSMISSION_MODES.AUTOMATIC
                ? (input.brake > 0 ? input.brake : input.throttle)
                : input.throttle;
            const brakeInput = this.transmissionMode === TRANSMISSION_MODES.AUTOMATIC
                ? (input.throttle > 0 && this.speedMs < -0.2 ? input.throttle : 0)
                : input.brake;
            throttle = driveInput;
            brake = brakeInput;

            if (this.speedMs > -8.5) {
                driveAccel = -driveInput * 3.6;
                // Gentle automatic creep in R
                if (this.transmissionMode === TRANSMISSION_MODES.AUTOMATIC && driveInput === 0 && brakeInput === 0 && !this.handbrake) {
                    driveAccel = -0.65;
                }
            }
        } else if (activeGear === "N" || activeGear === "P") {
            driveAccel = 0;
        } else {
            // Forward gears
            const gearNum = this.transmissionMode === TRANSMISSION_MODES.AUTOMATIC
                ? this.pickAutoForwardGear(absSpeedKmh)
                : Number(activeGear);

            const maxSpeedForGearMs = [0, 12.5, 22, 32, 42, 50][gearNum] || 46;
            const ratioFactor = VEHICLE_SPECS.gearRatios[gearNum] / 2.2;
            if (this.speedMs < maxSpeedForGearMs) {
                driveAccel = throttle * Math.min(4.5, 2.3 * ratioFactor);
            }

            if (this.transmissionMode === TRANSMISSION_MODES.AUTOMATIC && throttle === 0 && brake === 0 && !this.handbrake && this.speedMs < 2.2) {
                driveAccel = 0.75; // realistic automatic creep
            }
        }

        // Aerodynamic drag + rolling resistance
        const drag = -0.00055 * this.speedMs * Math.abs(this.speedMs) - 0.14 * Math.sign(this.speedMs);
        const brakeDecel = brake * 8.8 + (this.handbrake ? 10.5 : 0);

        const prevSpeed = this.speedMs;
        let nextSpeed = this.speedMs + (driveAccel + (Math.abs(this.speedMs) > 0.04 ? drag : 0)) * clampedDt;

        if (brakeDecel > 0) {
            const drop = brakeDecel * clampedDt;
            if (Math.abs(nextSpeed) <= drop) {
                nextSpeed = 0;
            } else {
                nextSpeed -= Math.sign(nextSpeed) * drop;
            }
        }

        // Prevent unintended roll direction reversal from engine braking
        if (Math.abs(nextSpeed) < 0.02 && throttle === 0) {
            nextSpeed = 0;
        }

        this.speedMs = Math.max(-11, Math.min(46, nextSpeed));
        const accelMs2 = (this.speedMs - prevSpeed) / clampedDt;
        this.longitudinalG = accelMs2 / 9.81;

        // 3. Engine RPM Simulation
        const wheelRps = Math.abs(this.speedMs) / (2 * Math.PI * VEHICLE_SPECS.wheelRadius);
        let targetRpm = VEHICLE_SPECS.idleRpm + throttle * 1800;
        if (activeGear !== "N" && activeGear !== "P") {
            const gKey = this.transmissionMode === TRANSMISSION_MODES.AUTOMATIC && activeGear === "D"
                ? this.pickAutoForwardGear(absSpeedKmh)
                : activeGear;
            const ratio = Math.abs(VEHICLE_SPECS.gearRatios[gKey] || 1.5);
            const coupledRpm = wheelRps * 60 * ratio * VEHICLE_SPECS.finalDrive;
            targetRpm = Math.max(VEHICLE_SPECS.idleRpm + throttle * 450, coupledRpm);
        }
        targetRpm = Math.min(VEHICLE_SPECS.redlineRpm, targetRpm);
        this.rpm += (targetRpm - this.rpm) * Math.min(1, clampedDt * 10);

        // 4. Ackermann Bicycle Kinematics
        const forwardX = -Math.sin(this.yaw);
        const forwardZ = -Math.cos(this.yaw);
        let angularVel = 0;
        if (Math.abs(this.speedMs) > 0.02 && Math.abs(this.frontWheelRad) > 1e-4) {
            angularVel = (this.speedMs / VEHICLE_SPECS.wheelbase) * Math.tan(this.frontWheelRad);
            this.yaw += angularVel * clampedDt;
        }

        let nextX = this.x + forwardX * this.speedMs * clampedDt;
        let nextZ = this.z + forwardZ * this.speedMs * clampedDt;

        // Check static world boundaries, obstacle collisions & solid AI vehicle-to-vehicle collisions
        let collision = false;
        if (Math.abs(nextX) > 350 || nextZ > 148 || nextZ < -428) {
            collision = true;
            nextX = Math.max(-350, Math.min(350, nextX));
            nextZ = Math.max(-428, Math.min(148, nextZ));
            this.speedMs *= -0.15;
        }

        if (obstacles && obstacles.length > 0) {
            for (let i = 0; i < obstacles.length; i++) {
                const ob = obstacles[i];
                const dx = nextX - ob.x;
                const dz = nextZ - ob.z;
                const d = Math.hypot(dx, dz);
                const minDist = ob.radius + 1.05;
                if (d < minDist) {
                    collision = true;
                    const nx = d > 1e-4 ? dx / d : 1;
                    const nz = d > 1e-4 ? dz / d : 0;
                    nextX += nx * (minDist - d + 0.02);
                    nextZ += nz * (minDist - d + 0.02);
                    this.speedMs *= -0.12;
                }
            }
        }

        // Solid 2-circle capsule collision against every AI vehicle (never pass through cars)
        if (aiVehicles && aiVehicles.length > 0) {
            const pCircles = [
                { x: nextX + forwardX * 1.08, z: nextZ + forwardZ * 1.08 },
                { x: nextX - forwardX * 1.08, z: nextZ - forwardZ * 1.08 }
            ];
            const minCarDist = 1.88; // 0.94 + 0.94 combined radius

            for (let i = 0; i < aiVehicles.length; i++) {
                const v = aiVehicles[i];
                if (Math.abs(nextX - v.x) > 6 || Math.abs(nextZ - v.z) > 6) continue;

                const vfX = -Math.sin(v.yaw);
                const vfZ = -Math.cos(v.yaw);
                const vCircles = [
                    { x: v.x + vfX * 1.12, z: v.z + vfZ * 1.12 },
                    { x: v.x - vfX * 1.12, z: v.z - vfZ * 1.12 }
                ];

                for (const pc of pCircles) {
                    for (const vc of vCircles) {
                        const dx = pc.x - vc.x;
                        const dz = pc.z - vc.z;
                        const dist = Math.hypot(dx, dz);
                        if (dist < minCarDist) {
                            collision = true;
                            const nx = dist > 1e-4 ? dx / dist : -forwardX;
                            const nz = dist > 1e-4 ? dz / dist : -forwardZ;
                            const push = minCarDist - dist + 0.03;
                            nextX += nx * push;
                            nextZ += nz * push;
                            pc.x += nx * push;
                            pc.z += nz * push;

                            // Damp/stop velocity directed into the struck car
                            const velIntoCar = (forwardX * this.speedMs) * (-nx) + (forwardZ * this.speedMs) * (-nz);
                            if (velIntoCar > 0) {
                                this.speedMs *= -0.1;
                            }
                        }
                    }
                }
            }
        }

        const stepDist = Math.hypot(nextX - this.x, nextZ - this.z);
        if (!collision) {
            this.distanceMeters += stepDist;
        }
        this.x = nextX;
        this.z = nextZ;

        this.wheelSpinAngle += (this.speedMs / VEHICLE_SPECS.wheelRadius) * clampedDt;

        // Lateral G & suspension pitch/roll
        const latAccel = this.speedMs * angularVel;
        this.lateralG = latAccel / 9.81;

        const targetPitch = Math.max(-0.032, Math.min(0.026, -this.longitudinalG * 0.035));
        const targetRoll = Math.max(-0.04, Math.min(0.04, this.lateralG * 0.055));
        this.bodyPitch += (targetPitch - this.bodyPitch) * Math.min(1, clampedDt * 9);
        this.bodyRoll += (targetRoll - this.bodyRoll) * Math.min(1, clampedDt * 9);

        // 5. Lane Change Detection
        const laneInfo = this.computeLaneInfo();
        this.justChangedLane = false;
        this.laneChangeDirection = 0;

        if (!laneInfo.inParkingLot && !laneInfo.onRamp && laneInfo.laneIndex !== this.previousLaneIndex) {
            const prev = this.previousLaneIndex;
            const curr = laneInfo.laneIndex;
            if (laneInfo.onHighway) {
                const sameHwyCCW = (prev <= 2 && curr <= 2);
                const sameHwyCW = (prev >= 3 && curr >= 3 && prev <= 5 && curr <= 5);
                if (sameHwyCCW || sameHwyCW) {
                    this.justChangedLane = true;
                    this.laneChangeDirection = curr > prev ? 1 : -1;
                }
            } else {
                const sameSideCCW = (prev <= 1 && curr <= 1);
                const sameSideCW = (prev >= 2 && curr >= 2 && prev < 4 && curr < 4);
                if (sameSideCCW || sameSideCW) {
                    this.justChangedLane = true;
                    this.laneChangeDirection = curr > prev ? 1 : -1;
                }
            }
            this.previousLaneIndex = curr;
        } else if (laneInfo.laneIndex !== this.previousLaneIndex) {
            this.previousLaneIndex = laneInfo.laneIndex;
        }

        // 6. Traffic Light Violation Detection
        this.ranRedLightFlag = false;
        if (trafficLightStates && Math.abs(this.speedMs) > 1.5) {
            for (const light of trafficLightStates) {
                const distZ = Math.abs(this.z - light.z);
                if (distZ < 9.0 && Math.abs(this.x - light.stopX) < 1.8) {
                    const lastTick = this.lastIntersectionCrossed.get(light.id) || -10;
                    if (light.state === "red" && (this.elapsedSeconds - lastTick) > 6) {
                        this.ranRedLightFlag = true;
                    }
                    this.lastIntersectionCrossed.set(light.id, this.elapsedSeconds);
                }
            }
        }

        return {
            collision,
            laneInfo
        };
    }

    pickAutoForwardGear(speedKmh) {
        if (speedKmh < 18) return 1;
        if (speedKmh < 38) return 2;
        if (speedKmh < 62) return 3;
        if (speedKmh < 92) return 4;
        return 5;
    }
}
