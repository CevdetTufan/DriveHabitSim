import * as THREE from "../../vendor/three/three.module.js";

function createMirrorMaterial(renderTarget) {
    const tex = renderTarget.texture;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(-1, 1);
    tex.offset.set(1, 0);
    return new THREE.MeshBasicMaterial({ map: tex });
}

export function buildMirrorSystem(vehicleCockpit) {
    const { chassisRig, interiorOnlyGroup } = vehicleCockpit;

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.3 });
    const bswOffMat = new THREE.MeshBasicMaterial({ color: 0x262626 });
    const bswOnMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    // 1. Center Interior Rear-View Mirror (mounted on sensor pod at top-right windshield)
    const centerTarget = new THREE.WebGLRenderTarget(512, 160);
    const centerCam = new THREE.PerspectiveCamera(36, 512 / 160, 0.35, 850);
    centerCam.position.set(0.0, 1.33, 0.25);
    centerCam.rotation.order = "YXZ";
    chassisRig.add(centerCam);

    const centerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.072, 0.018), frameMat);
    centerFrame.position.set(0.02, 1.38, -0.43);
    centerFrame.rotation.set(-0.04, 0.16, 0);
    const centerGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.232, 0.058), createMirrorMaterial(centerTarget));
    centerGlass.position.z = 0.010;
    centerFrame.add(centerGlass);
    interiorOnlyGroup.add(centerFrame);

    // 2. Left Wing Mirror (sleek trapezoidal frame matching exterior mirror housing)
    const leftTarget = new THREE.WebGLRenderTarget(384, 240);
    const leftCam = new THREE.PerspectiveCamera(46, 384 / 240, 0.22, 850);
    leftCam.position.set(-0.92, 1.03, -0.54);
    leftCam.rotation.order = "YXZ";
    chassisRig.add(leftCam);

    const leftGlassFrame = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.114, 0.012), frameMat);
    leftGlassFrame.position.set(-0.885, 1.03, -0.538);
    leftGlassFrame.rotation.set(0, 0.50, 0);
    const leftGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.10), createMirrorMaterial(leftTarget));
    leftGlass.position.z = 0.008;
    const leftBswDot = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), bswOffMat.clone());
    leftBswDot.position.set(-0.076, 0.036, 0.009);
    leftGlassFrame.add(leftGlass, leftBswDot);
    interiorOnlyGroup.add(leftGlassFrame);

    // 3. Right Wing Mirror
    const rightTarget = new THREE.WebGLRenderTarget(384, 240);
    const rightCam = new THREE.PerspectiveCamera(48, 384 / 240, 0.22, 850);
    rightCam.position.set(0.92, 1.03, -0.54);
    rightCam.rotation.order = "YXZ";
    chassisRig.add(rightCam);

    const rightGlassFrame = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.114, 0.012), frameMat);
    rightGlassFrame.position.set(0.885, 1.03, -0.538);
    rightGlassFrame.rotation.set(0, -0.50, 0);
    const rightGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.186, 0.104), createMirrorMaterial(rightTarget));
    rightGlass.position.z = 0.008;
    const rightBswDot = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), bswOffMat.clone());
    rightBswDot.position.set(0.076, 0.036, 0.009);
    rightGlassFrame.add(rightGlass, rightBswDot);
    interiorOnlyGroup.add(rightGlassFrame);

    const calibration = {
        leftYaw: 0,
        leftPitch: 0,
        centerYaw: 0,
        centerPitch: 0,
        rightYaw: 0,
        rightPitch: 0
    };

    function applyCalibration(cal) {
        calibration.leftYaw = cal.leftYaw ?? 0;
        calibration.leftPitch = cal.leftPitch ?? 0;
        calibration.centerYaw = cal.centerYaw ?? 0;
        calibration.centerPitch = cal.centerPitch ?? 0;
        calibration.rightYaw = cal.rightYaw ?? 0;
        calibration.rightPitch = cal.rightPitch ?? 0;

        leftCam.rotation.y = Math.PI - 0.11 + calibration.leftYaw;
        leftCam.rotation.x = -0.04 + calibration.leftPitch;

        centerCam.rotation.y = Math.PI + calibration.centerYaw;
        centerCam.rotation.x = -0.03 + calibration.centerPitch;

        rightCam.rotation.y = Math.PI + 0.13 + calibration.rightYaw;
        rightCam.rotation.x = -0.05 + calibration.rightPitch;
    }

    applyCalibration(calibration);

    let frameCounter = 0;

    function updateBlindSpotIndicators(leftOccupied, rightOccupied) {
        leftBswDot.material.color.setHex(leftOccupied ? 0xf59e0b : 0x262626);
        rightBswDot.material.color.setHex(rightOccupied ? 0xf59e0b : 0x262626);
        bswOnMat.needsUpdate = false;
    }

    function renderMirrors(renderer, scene, forceAll = false) {
        frameCounter++;
        // Hide interior cabin meshes so mirrors see cleanly past headrests/pillars while keeping exterior vehicle flanks!
        const prevVisible = interiorOnlyGroup.visible;
        interiorOnlyGroup.visible = false;

        const prevTarget = renderer.getRenderTarget();

        if (forceAll || frameCounter % 2 === 0) {
            renderer.setRenderTarget(centerTarget);
            renderer.render(scene, centerCam);
        }

        if (forceAll || frameCounter % 2 === 0 || frameCounter % 3 === 1) {
            renderer.setRenderTarget(leftTarget);
            renderer.render(scene, leftCam);
        }

        if (forceAll || frameCounter % 2 === 1) {
            renderer.setRenderTarget(rightTarget);
            renderer.render(scene, rightCam);
        }

        renderer.setRenderTarget(prevTarget);
        interiorOnlyGroup.visible = prevVisible;
    }

    function dispose() {
        centerTarget.dispose();
        leftTarget.dispose();
        rightTarget.dispose();
    }

    return {
        applyCalibration,
        updateBlindSpotIndicators,
        renderMirrors,
        dispose
    };
}
