import * as THREE from "../../vendor/three/three.module.js";
import { VEHICLE_SPECS, MIRROR_FOCUS } from "./constants.js";
import { VehiclePhysics } from "./vehiclePhysics.js";
import { buildWorld } from "./worldBuilder.js";
import { buildVehicleCockpit } from "./vehicleCockpit.js";
import { buildMirrorSystem } from "./mirrorSystem.js";
import { TrafficSystem } from "./trafficSystem.js";
import { AudioEngine } from "./audioEngine.js";
import { InputController } from "./inputController.js";
import { loadCarFbxTemplate } from "./carModelLoader.js";

let activeInstance = null;

function createDaylightEnvMap(renderer) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    // Upper hemisphere: crisp daytime sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 128);
    skyGrad.addColorStop(0.0, "#38bdf8");
    skyGrad.addColorStop(0.55, "#bae6fd");
    skyGrad.addColorStop(1.0, "#f1f5f9");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 512, 128);

    // Lower hemisphere: road & turf ground bounce for realistic car paint undersides
    const groundGrad = ctx.createLinearGradient(0, 128, 0, 256);
    groundGrad.addColorStop(0.0, "#64748b");
    groundGrad.addColorStop(0.25, "#334155");
    groundGrad.addColorStop(1.0, "#1e293b");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, 128, 512, 128);

    // Bright horizon glint & sun disc reflection hotspot
    const sunGrad = ctx.createRadialGradient(340, 62, 2, 340, 62, 48);
    sunGrad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    sunGrad.addColorStop(0.25, "rgba(254, 249, 195, 0.85)");
    sunGrad.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(340, 62, 48, 0, Math.PI * 2);
    ctx.fill();

    const equirectTex = new THREE.CanvasTexture(canvas);
    equirectTex.mapping = THREE.EquirectangularReflectionMapping;
    equirectTex.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(equirectTex);
    equirectTex.dispose();
    pmrem.dispose();

    return {
        texture: envRT.texture,
        dispose: () => envRT.dispose()
    };
}

export function initSimulator(canvasId, dotNetRef, options) {
    disposeSimulator();

    const canvas = document.getElementById(canvasId);
    if (!canvas) {
        return { ok: false, error: "Canvas element not found." };
    }

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            powerPreference: "high-performance"
        });
    } catch (err) {
        return { ok: false, error: err?.message || "WebGL initialization failed." };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xcbd5e1, 0.0022);

    const envMap = createDaylightEnvMap(renderer);
    scene.environment = envMap.texture;
    scene.environmentIntensity = 1.05;

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x475569, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff8e7, 2.2);
    sunLight.position.set(65, 110, -55);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 260;
    sunLight.shadow.camera.left = -95;
    sunLight.shadow.camera.right = 95;
    sunLight.shadow.camera.top = 95;
    sunLight.shadow.camera.bottom = -95;
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Opposite cool sky bounce so shaded flanks read with depth instead of flat dark silhouettes
    const fillLight = new THREE.DirectionalLight(0xbfdbfe, 0.65);
    fillLight.position.set(-70, 55, 75);
    scene.add(fillLight);

    // Interior ambient fill so dashboard & steering wheel read crisply
    const cabinFill = new THREE.PointLight(0xf1f5f9, 0.9, 3.2);
    cabinFill.position.set(0, 1.38, -0.15);

    const world = buildWorld(scene);
    const cockpit = buildVehicleCockpit(options?.labels || {});
    cockpit.chassisRig.add(cabinFill);
    scene.add(cockpit.carRoot);

    const mirrors = buildMirrorSystem(cockpit);
    const traffic = new TrafficSystem(scene);
    const physics = new VehiclePhysics();
    physics.reset(options?.driveMode ?? 0, options?.transmissionMode ?? 0);

    // Driver Eye Camera inside Nova V cockpit
    // Positioned at x = -0.36 (driver seat), y = 1.21, z = -0.04 so windshield, wheel, cluster, center mirror & left mirror frame naturally
    const driverCam = new THREE.PerspectiveCamera(
        76,
        (canvas.clientWidth || window.innerWidth) / Math.max(1, canvas.clientHeight || window.innerHeight),
        0.08,
        900
    );
    driverCam.rotation.order = "YXZ";
    cockpit.chassisRig.add(driverCam);

    let seatHeightOffset = 0;
    let camYaw = 0;
    let camPitch = -0.10;
    let camXOffset = 0;

    const audio = new AudioEngine();
    const input = new InputController(canvas, {
        onUserGesture: () => audio.ensureStarted(),
        onSignal: (s) => physics.toggleSignal(s),
        onShift: (d) => physics.shiftManual(d),
        onToggleReverse: () => physics.toggleAutoReverse(),
        onToggleHandbrake: () => { physics.handbrake = !physics.handbrake; },
        onToggleLights: () => { physics.headlightsOn = !physics.headlightsOn; },
        onHorn: () => audio.playHorn(),
        onToggleMap: () => {
            dotNetRef.invokeMethodAsync("OnToggleMapRequested").catch(() => {});
        },
        onMouseSteeringChanged: (enabled) => {
            dotNetRef.invokeMethodAsync("OnMouseSteeringChanged", enabled).catch(() => {});
        }
    });

    const resizeObserver = new ResizeObserver(() => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = Math.max(1, canvas.clientHeight || window.innerHeight);
        renderer.setSize(w, h, false);
        driverCam.aspect = w / h;
        driverCam.updateProjectionMatrix();
    });
    resizeObserver.observe(canvas);

    let rafId = 0;
    let lastTimeMs = performance.now();
    let lastTelemetrySentMs = 0;
    let disposed = false;
    let latchedJustRefueled = false;
    let latchedRefuelHandbrake = false;

    const telemetryIntervalMs = options?.telemetryIntervalMs ?? 250;

    function tick(nowMs) {
        if (disposed) return;
        rafId = requestAnimationFrame(tick);

        const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
        lastTimeMs = nowMs;

        world.updateTrafficLights(dt);
        const sampledInput = input.sample(dt, nowMs);
        const stepResult = physics.step(dt, sampledInput, world.trafficLights, world.obstacles, traffic.vehicles);
        const trafficInfo = traffic.update(dt, physics, world.trafficLights);
        if (stepResult?.collision) {
            audio.playCollisionThud(nowMs);
        }
        if (physics.justCompletedRefuel) {
            latchedJustRefueled = true;
            latchedRefuelHandbrake = physics.refueledWithHandbrake;
            audio.playRefuelComplete();
        }

        // Sync car root transform, keep sky centered on player & follow sun shadow frustum
        cockpit.carRoot.position.set(physics.x, 0, physics.z);
        cockpit.carRoot.rotation.y = physics.yaw;
        if (world.skyMesh) {
            world.skyMesh.position.set(physics.x, 0, physics.z);
        }
        sunLight.position.set(physics.x + 65, 110, physics.z - 55);
        sunLight.target.position.set(physics.x, 0, physics.z);

        // Smooth driver head glance animation
        const targetLook = input.getTargetCameraLook();
        const blend = Math.min(1, dt * 10);
        camYaw += (targetLook.yaw - camYaw) * blend;
        camPitch += ((targetLook.pitch - 0.10) - camPitch) * blend;
        camXOffset += (targetLook.xOff - camXOffset) * blend;

        driverCam.position.set(-0.36 + camXOffset, 1.18 + seatHeightOffset, 0.24);
        driverCam.rotation.set(camPitch, camYaw, 0);

        const speedLimit = stepResult?.laneInfo?.speedLimitKmh ?? 50;
        cockpit.updateVisuals(physics, speedLimit, traffic.vehicles, nowMs);
        mirrors.updateBlindSpotIndicators(trafficInfo.leftBlindSpotOccupied, trafficInfo.rightBlindSpotOccupied);

        // Reverse parking sensor clearance check against parking cones
        let reverseClearance = null;
        if (physics.getActiveGearLabel() === "R") {
            let minD = 99;
            for (const ob of world.obstacles) {
                if (!ob.isParkingCone) continue;
                const d = Math.hypot(physics.x - ob.x, physics.z - ob.z) - 2.1;
                if (d < minD) minD = d;
            }
            if (minD < 5.0) reverseClearance = Math.max(0.2, minD);
        }

        audio.update(
            physics.rpm,
            sampledInput.throttle,
            physics.blinkerOn,
            physics.signalState !== 0,
            reverseClearance,
            nowMs
        );

        // Render mirrors first (reusing cached shadow map), then update shadow map once for main render
        mirrors.renderMirrors(renderer, scene);
        renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, driverCam);

        // Dispatch telemetry to Blazor Habit Coach at 4 Hz
        if (nowMs - lastTelemetrySentMs >= telemetryIntervalMs) {
            lastTelemetrySentMs = nowMs;
            const snapshot = {
                timestampSeconds: physics.elapsedSeconds,
                speedKmh: Math.round(Math.abs(physics.speedMs) * 3.6 * 10) / 10,
                rpm: Math.round(physics.rpm),
                gear: physics.getActiveGearLabel(),
                steeringWheelDegrees: Math.round(physics.steeringWheelDeg * 10) / 10,
                throttle: sampledInput.throttle,
                brake: sampledInput.brake,
                activeSignal: physics.signalState,
                laneOffsetMeters: Math.round((stepResult?.laneInfo?.laneOffset ?? 0) * 100) / 100,
                currentLaneIndex: stepResult?.laneInfo?.laneIndex ?? 0,
                justChangedLane: physics.justChangedLane,
                laneChangeDirection: physics.laneChangeDirection,
                speedLimitKmh: speedLimit,
                leadVehicleDistanceMeters: trafficInfo.leadVehicleDistance,
                leftBlindSpotOccupied: trafficInfo.leftBlindSpotOccupied,
                rightBlindSpotOccupied: trafficInfo.rightBlindSpotOccupied,
                activeMirrorGlance: input.activeMirrorGlance,
                secondsSinceLastMirrorCheck: Math.round(input.secondsSinceLastMirrorCheck * 10) / 10,
                secondsSinceLeftMirrorCheck: Math.round(input.secondsSinceLeftMirrorCheck * 10) / 10,
                secondsSinceRightMirrorCheck: Math.round(input.secondsSinceRightMirrorCheck * 10) / 10,
                lateralG: Math.round(physics.lateralG * 100) / 100,
                longitudinalG: Math.round(physics.longitudinalG * 100) / 100,
                ranRedLight: physics.ranRedLightFlag,
                collisionOccurred: Boolean(stepResult?.collision || trafficInfo.playerCollision),
                distanceMeters: Math.round(physics.distanceMeters * 10) / 10,
                mode: physics.driveMode,
                fuelPercent: Math.round((physics.fuelLiters / VEHICLE_SPECS.fuelTankLiters) * 1000) / 10,
                fuelLiters: Math.round(physics.fuelLiters * 10) / 10,
                isNearFuelPump: physics.isNearFuelPump,
                isRefueling: physics.isRefueling,
                justCompletedRefuel: latchedJustRefueled,
                refueledWithHandbrake: latchedRefuelHandbrake,
                onHighway: Boolean(stepResult?.laneInfo?.onHighway),
                playerX: Math.round(physics.x * 10) / 10,
                playerZ: Math.round(physics.z * 10) / 10,
                playerYaw: Math.round(physics.yaw * 1000) / 1000,
                destinationDistanceMeters: physics.getDestinationDistanceMeters(),
                activeDestination: physics.activeDestination
            };
            latchedJustRefueled = false;
            latchedRefuelHandbrake = false;
            dotNetRef.invokeMethodAsync("OnTelemetryReceived", snapshot).catch(() => {});
        }
    }

    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, driverCam);
    mirrors.renderMirrors(renderer, scene, true);
    rafId = requestAnimationFrame(tick);

    loadCarFbxTemplate("/models/car.fbx")
        .then((template) => {
            if (disposed || !template) return;
            traffic.upgradeToFbxModels(template);
            renderer.shadowMap.needsUpdate = true;
            mirrors.renderMirrors(renderer, scene, true);
        })
        .catch((err) => {
            console.warn("[DriveHabitSim] Failed to load AI car.fbx, using procedural fallback:", err);
        });

    activeInstance = {
        setMode: (mode) => physics.setMode(mode),
        setTransmissionMode: (txMode) => physics.setTransmissionMode(txMode),
        setMuted: (muted) => audio.setMuted(muted),
        setMouseSteering: (enabled) => input.setMouseSteering(enabled),
        glanceMirror: (focus) => input.triggerMirrorGlance(focus ?? MIRROR_FOCUS.NONE, 1600),
        setDestination: (destId) => physics.setDestination(destId),
        triggerRefuel: () => physics.triggerRefuel(),
        applyCalibration: (cal) => {
            seatHeightOffset = cal?.seatHeightOffset ?? 0;
            mirrors.applyCalibration(cal || {});
        },
        resetCar: () => physics.reset(physics.driveMode, physics.transmissionMode),
        dispose: () => {
            disposed = true;
            cancelAnimationFrame(rafId);
            resizeObserver.disconnect();
            input.dispose();
            audio.dispose();
            traffic.dispose();
            mirrors.dispose();
            envMap.dispose();
            renderer.dispose();
        }
    };

    return { ok: true };
}

export function setMode(mode) { activeInstance?.setMode(mode); }
export function setTransmissionMode(txMode) { activeInstance?.setTransmissionMode(txMode); }
export function setMuted(muted) { activeInstance?.setMuted(muted); }
export function setMouseSteering(enabled) { activeInstance?.setMouseSteering(enabled); }
export function glanceMirror(focus) { activeInstance?.glanceMirror(focus); }
export function setDestination(destId) { activeInstance?.setDestination(destId); }
export function triggerRefuel() { activeInstance?.triggerRefuel(); }
export function applyCalibration(cal) { activeInstance?.applyCalibration(cal); }
export function resetCar() { activeInstance?.resetCar(); }
export function disposeSimulator() {
    if (activeInstance) {
        activeInstance.dispose();
        activeInstance = null;
    }
}
