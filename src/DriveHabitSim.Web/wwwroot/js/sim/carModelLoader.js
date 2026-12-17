import * as THREE from "../../vendor/three/three.module.js";
import { FBXLoader } from "../../vendor/three/FBXLoader.js";
import { VEHICLE_SPECS } from "./constants.js";

const templateCache = new Map();

function createPbrMaterialFromName(matName) {
    switch (matName) {
        case "NovaV_Paint_FlameRed":
            return new THREE.MeshPhysicalMaterial({
                color: 0xc81e28,
                roughness: 0.22,
                metalness: 0.42,
                clearcoat: 1.0,
                clearcoatRoughness: 0.08,
                envMapIntensity: 1.35
            });
        case "NovaV_GlossBlack":
            return new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.14, metalness: 0.35, envMapIntensity: 1.25 });
        case "NovaV_MatteTrim":
            return new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.84, metalness: 0.04, envMapIntensity: 0.35 });
        case "NovaV_TireRubber":
            return new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.90, metalness: 0.02, envMapIntensity: 0.25 });
        case "NovaV_AlloyRim":
            return new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.18, metalness: 0.88, envMapIntensity: 1.30 });
        case "NovaV_AlloyDark":
            return new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: 0.34, metalness: 0.72, envMapIntensity: 1.0 });
        case "NovaV_SatinChrome":
            return new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92, envMapIntensity: 1.35 });
        case "NovaV_BrakeDisc":
            return new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.36, metalness: 0.85, envMapIntensity: 0.9 });
        case "NovaV_RedCaliper":
            return new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.30, envMapIntensity: 0.8 });
        case "NovaV_TintedGlass":
            return new THREE.MeshStandardMaterial({
                color: 0xdbeafe,
                roughness: 0.06,
                metalness: 0.12,
                transparent: true,
                opacity: 0.12,
                depthWrite: false,
                side: THREE.DoubleSide
            });
        case "NovaV_RearGlass":
            return new THREE.MeshStandardMaterial({
                color: 0x94a3b8,
                roughness: 0.08,
                metalness: 0.12,
                transparent: true,
                opacity: 0.16,
                depthWrite: false,
                side: THREE.DoubleSide
            });
        case "NovaV_HeadlightLED":
            return new THREE.MeshStandardMaterial({
                color: 0xffffff,
                emissive: 0xfff7ed,
                emissiveIntensity: 1.4,
                roughness: 0.12,
                metalness: 0.1
            });
        case "NovaV_DRL_Strip":
            return new THREE.MeshStandardMaterial({
                color: 0xf8fafc,
                emissive: 0xe0f2fe,
                emissiveIntensity: 1.8,
                roughness: 0.10,
                metalness: 0.1
            });
        case "NovaV_TaillightLED":
            return new THREE.MeshStandardMaterial({
                color: 0xdc2626,
                emissive: 0x991b1b,
                emissiveIntensity: 0.9,
                roughness: 0.18,
                metalness: 0.1
            });
        case "NovaV_AmberLED":
            return new THREE.MeshStandardMaterial({
                color: 0xf59e0b,
                emissive: 0xd97706,
                emissiveIntensity: 1.0,
                roughness: 0.20,
                metalness: 0.1
            });
        case "NovaV_LicensePlate":
            return new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, metalness: 0.05 });
        case "NovaV_DashSoftTouch":
            return new THREE.MeshStandardMaterial({ color: 0x1e222c, roughness: 0.74, metalness: 0.05 });
        case "NovaV_Leather":
            return new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.54, metalness: 0.12 });
        case "NovaV_SeatFabric":
            return new THREE.MeshStandardMaterial({ color: 0x252a36, roughness: 0.88, metalness: 0.02 });
        case "NovaV_Headliner":
            return new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.02 });
        case "NovaV_MirrorGlass":
            return new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.05, metalness: 0.95 });
        default:
            return null;
    }
}

function upgradeAndNormalizeCar(rawGroup) {
    // Remove Blender preview camera & studio sun light if exported
    const toRemove = [];
    rawGroup.traverse((child) => {
        if (child.isLight || child.isCamera || child.name === "Studio_Sun" || child.name === "DriverEye_PreviewCam") {
            toRemove.push(child);
        }
    });
    for (const node of toRemove) {
        node.parent?.remove(node);
    }

    const wrapper = new THREE.Group();
    wrapper.name = "NovaV_NormalizedRoot";
    wrapper.add(rawGroup);
    wrapper.updateMatrixWorld(true);

    // 1. Scale deterministically using front-to-rear wheelbase
    const wheelFl = rawGroup.getObjectByName("Wheel_FL");
    const wheelRl = rawGroup.getObjectByName("Wheel_RL");
    if (wheelFl && wheelRl) {
        const flPos = new THREE.Vector3();
        const rlPos = new THREE.Vector3();
        wheelFl.getWorldPosition(flPos);
        wheelRl.getWorldPosition(rlPos);
        const measuredWheelbase = flPos.distanceTo(rlPos);
        if (measuredWheelbase > 0.001) {
            const scaleFactor = VEHICLE_SPECS.wheelbase / measuredWheelbase;
            wrapper.scale.setScalar(scaleFactor);
            wrapper.updateMatrixWorld(true);
        }

        // 2. Verify forward heading (-Z)
        wheelFl.getWorldPosition(flPos);
        if (flPos.z > 0) {
            wrapper.rotation.y = Math.PI;
            wrapper.updateMatrixWorld(true);
        }
    }

    // 3. Rest tire bottoms cleanly on y = 0.0
    const box = new THREE.Box3().setFromObject(wrapper);
    if (Number.isFinite(box.min.y)) {
        wrapper.position.y -= box.min.y;
        wrapper.updateMatrixWorld(true);
    }

    // 4. Upgrade FBX MeshPhongMaterials to calibrated PBR MeshStandardMaterials
    const sharedMaterials = new Map();
    wrapper.traverse((child) => {
        if (!child.isMesh) return;

        const upgradeOne = (srcMat) => {
            if (!srcMat) return srcMat;
            const matName = srcMat.name || "";
            if (sharedMaterials.has(matName)) {
                return sharedMaterials.get(matName);
            }
            const pbr = createPbrMaterialFromName(matName);
            if (pbr) {
                pbr.name = matName;
                sharedMaterials.set(matName, pbr);
                return pbr;
            }
            return srcMat;
        };

        if (Array.isArray(child.material)) {
            child.material = child.material.map(upgradeOne);
        } else {
            child.material = upgradeOne(child.material);
        }

        const isGlass = child.name.includes("Glass") || child.name.includes("Window") || child.name.includes("Windshield");
        child.castShadow = !isGlass;
        child.receiveShadow = !isGlass;
    });

    return wrapper;
}

export function loadCarFbxTemplate(modelUrl = "/models/car.fbx") {
    if (templateCache.has(modelUrl)) {
        return templateCache.get(modelUrl);
    }

    const loader = new FBXLoader();
    const promise = loader.loadAsync(modelUrl).then((rawGroup) => upgradeAndNormalizeCar(rawGroup));
    templateCache.set(modelUrl, promise);
    return promise;
}

export function cloneExteriorForTraffic(template, bodyColorHex) {
    const extSource = template.getObjectByName("ExteriorBody_Group");
    if (!extSource) {
        return null;
    }

    // Copy world transform matrix from template down to ExteriorBody_Group
    template.updateMatrixWorld(true);
    const extClone = extSource.clone(true);

    // Apply the parent transforms of ExteriorBody_Group (ChassisRig cm->m & -PI/2 X rotation)
    const container = new THREE.Group();
    const worldPos = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();
    const worldScale = new THREE.Vector3();
    extSource.matrixWorld.decompose(worldPos, worldQuat, worldScale);
    extClone.position.copy(worldPos);
    extClone.quaternion.copy(worldQuat);
    extClone.scale.copy(worldScale);
    container.add(extClone);

    const bodyMat = new THREE.MeshPhysicalMaterial({
        color: bodyColorHex,
        roughness: 0.22,
        metalness: 0.42,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.35
    });
    const tailMat = new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.95,
        roughness: 0.18,
        metalness: 0.1
    });
    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b1220,
        roughness: 0.06,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.5,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide
    });

    extClone.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const matName = child.material.name || "";
        if (matName === "NovaV_Paint_FlameRed") {
            child.material = bodyMat;
        } else if (matName === "NovaV_TaillightLED") {
            child.material = tailMat;
        } else if (matName === "NovaV_TintedGlass" || matName === "NovaV_RearGlass") {
            child.material = smokedGlassMat;
        }
    });

    return { group: container, tailMat };
}
