import * as THREE from "../../vendor/three/three.module.js";
import { CITY_MAP, VEHICLE_SPECS, DESTINATION_COORDS, DESTINATIONS, SIGNAL_STATES } from "./constants.js";

function createDialFaceTexture(tempText) {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0b0e14";
    ctx.fillRect(0, 0, 96, 96);
    ctx.beginPath();
    ctx.arc(48, 48, 40, Math.PI * 0.2, Math.PI * 0.8);
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(48, 48, 40, Math.PI * 0.8, Math.PI * 1.6);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 26px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tempText, 48, 50);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

export function buildVehicleCockpit(labels) {
    const carRoot = new THREE.Group();
    const chassisRig = new THREE.Group();
    carRoot.add(chassisRig);

    const interiorOnlyGroup = new THREE.Group();
    const exteriorBodyGroup = new THREE.Group();
    chassisRig.add(interiorOnlyGroup, exteriorBodyGroup);

    const flameRedMat = new THREE.MeshPhysicalMaterial({
        color: 0xb81d24,
        roughness: 0.22,
        metalness: 0.42,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.3
    });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.62, metalness: 0.12 });
    const softDashMat = new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.78, metalness: 0.05 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x12151c, roughness: 0.72, metalness: 0.08 });
    const satinChromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.22, metalness: 0.88 });
    const pianoBlackMat = new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.14, metalness: 0.35 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd6a584, roughness: 0.68, metalness: 0.02 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.88, metalness: 0.02 });

    // --- 1. EXTERIOR BODY SHELL (Sleek sloped hood + side flanks/haunches for mirror reflections) ---
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.06, 1.15), flameRedMat);
    hood.position.set(0, 0.71, -1.48);
    hood.rotation.x = 0.16;
    exteriorBodyGroup.add(hood);

    // Windshield wiper cowl (subtle black strip at base of windshield)
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.05, 0.18), darkTrimMat);
    cowl.position.set(0, 0.88, -0.96);
    exteriorBodyGroup.add(cowl);

    // Left & Right Door Flanks + Rear Haunches (seen in side wing mirrors)
    const leftFlank = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.66, 2.35), flameRedMat);
    leftFlank.position.set(-0.84, 0.68, 0.32);
    const rightFlank = leftFlank.clone();
    rightFlank.position.x = 0.84;

    const leftShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.95), flameRedMat);
    leftShoulder.position.set(-0.85, 0.93, 1.08);
    const rightShoulder = leftShoulder.clone();
    rightShoulder.position.x = 0.85;

    const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 0.65), flameRedMat);
    rearDeck.position.set(0, 0.96, 1.38);

    // Exterior Mirror Housings (Sculpted rounded-trapezoid caps)
    const buildMirrorHousing = (side) => {
        const g = new THREE.Group();
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.125, 0.13), darkTrimMat);
        const paintedTop = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.045, 0.115), flameRedMat);
        paintedTop.position.y = 0.045;
        const blinkerStrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.02), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
        blinkerStrip.position.set(side * 0.02, -0.01, -0.066);
        g.add(cap, paintedTop, blinkerStrip);
        g.position.set(side * 0.92, 1.03, -0.60);
        g.rotation.y = side * -0.50;
        return g;
    };
    const leftMirrorHousing = buildMirrorHousing(-1);
    const rightMirrorHousing = buildMirrorHousing(1);

    const mirrorStemL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.042, 0.06), darkTrimMat);
    mirrorStemL.position.set(-0.82, 0.99, -0.59);
    const mirrorStemR = mirrorStemL.clone();
    mirrorStemR.position.x = 0.82;

    const headlightSpotL = new THREE.SpotLight(0xfff7ed, 0, 48, Math.PI / 5, 0.55, 1.2);
    headlightSpotL.position.set(-0.6, 0.65, -1.9);
    const spotTargetL = new THREE.Object3D();
    spotTargetL.position.set(-0.6, 0.0, -24);
    chassisRig.add(spotTargetL);
    headlightSpotL.target = spotTargetL;
    exteriorBodyGroup.add(headlightSpotL);

    exteriorBodyGroup.add(
        leftFlank, rightFlank, leftShoulder, rightShoulder, rearDeck,
        leftMirrorHousing, rightMirrorHousing, mirrorStemL, mirrorStemR
    );

    // --- 2. INTERIOR NOVA V CABIN ---
    // Upper Soft-Touch Dashboard
    const upperDash = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.16, 0.54), softDashMat);
    upperDash.position.set(0, 0.87, -0.84);
    interiorOnlyGroup.add(upperDash);

    // Curved Binnacle Hood over Digital Instrument Cluster
    const binnacleHood = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.24), softDashMat);
    binnacleHood.position.set(-0.36, 1.07, -0.66);
    binnacleHood.rotation.x = 0.08;
    const binnacleSideL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.22), softDashMat);
    binnacleSideL.position.set(-0.56, 0.97, -0.66);
    const binnacleSideR = binnacleSideL.clone();
    binnacleSideR.position.x = -0.16;
    interiorOnlyGroup.add(binnacleHood, binnacleSideL, binnacleSideR);

    // Lower Dashboard
    const lowerDash = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.42, 0.42), darkTrimMat);
    lowerDash.position.set(0, 0.56, -0.78);
    interiorOnlyGroup.add(lowerDash);

    // Continuous Louvered Air Vent + Satin Chrome Blade
    const rightVentBar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.046, 0.04), pianoBlackMat);
    rightVentBar.position.set(0.36, 0.86, -0.57);
    const rightVentChrome = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.014, 0.046), satinChromeMat);
    rightVentChrome.position.set(0.36, 0.832, -0.568);
    const leftVentBar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.046, 0.04), pianoBlackMat);
    leftVentBar.position.set(-0.66, 0.86, -0.57);
    const leftVentChrome = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.014, 0.046), satinChromeMat);
    leftVentChrome.position.set(-0.66, 0.832, -0.568);
    interiorOnlyGroup.add(rightVentBar, rightVentChrome, leftVentBar, leftVentChrome);

    // Start/Stop Button right of steering column
    const startBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16), satinChromeMat);
    startBtn.rotation.x = Math.PI / 2;
    startBtn.position.set(-0.15, 0.84, -0.56);
    interiorOnlyGroup.add(startBtn);

    // Piano-Key Toggle Row under Infotainment screen (with glowing red Hazard Triangle button)
    const pianoBank = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.028, 0.03), darkTrimMat);
    pianoBank.position.set(0.04, 0.80, -0.50);
    interiorOnlyGroup.add(pianoBank);
    for (let k = -2; k <= 2; k++) {
        const keyMat = k === 0 ? new THREE.MeshBasicMaterial({ color: 0xef4444 }) : pianoBlackMat;
        const pKey = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.018, 0.022), keyMat);
        pKey.position.set(0.04 + k * 0.04, 0.80, -0.486);
        interiorOnlyGroup.add(pKey);
    }

    // 3 Climate Control Dials with Digital Ring Faces
    const dialTemps = ["21°", "AUTO", "A/C"];
    for (let i = -1; i <= 1; i++) {
        const dialRing = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.024, 20), satinChromeMat);
        dialRing.rotation.x = Math.PI / 2;
        dialRing.position.set(0.04 + i * 0.068, 0.73, -0.48);
        const dialFace = new THREE.Mesh(
            new THREE.CircleGeometry(0.019, 18),
            new THREE.MeshBasicMaterial({ map: createDialFaceTexture(dialTemps[i + 1]) })
        );
        dialFace.position.set(0.04 + i * 0.068, 0.73, -0.467);
        interiorOnlyGroup.add(dialRing, dialFace);
    }

    // Raised Center Console with Satin Chrome Horseshoe Surround & Subtle Ambient Edge
    const consoleTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, 1.05), darkTrimMat);
    consoleTunnel.position.set(0.02, 0.44, -0.20);
    const consolePlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.44), pianoBlackMat);
    consolePlate.position.set(0.02, 0.614, -0.31);
    const consoleChromeSurround = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.018, 0.32), satinChromeMat);
    consoleChromeSurround.position.set(0.02, 0.615, -0.29);
    const consoleInnerWell = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.020, 0.28), darkTrimMat);
    consoleInnerWell.position.set(0.02, 0.616, -0.29);
    const ambientStripR = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.56), new THREE.MeshBasicMaterial({ color: 0x60a5fa }));
    ambientStripR.position.set(0.165, 0.60, -0.28);
    interiorOnlyGroup.add(consoleTunnel, consolePlate, consoleChromeSurround, consoleInnerWell, ambientStripR);

    // Leather-Booted Gear Shifter Assembly
    const gearShifterPivot = new THREE.Group();
    gearShifterPivot.position.set(0.03, 0.62, -0.29);
    const shiftBoot = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 10), leatherMat);
    shiftBoot.position.y = 0.045;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.013, 0.11, 10), satinChromeMat);
    stalk.position.y = 0.085;
    const knob = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.044, 0.072), leatherMat);
    knob.position.y = 0.145;
    const knobCap = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.01, 0.055), satinChromeMat);
    knobCap.position.y = 0.168;
    gearShifterPivot.add(shiftBoot, stalk, knob, knobCap);
    interiorOnlyGroup.add(gearShifterPivot);

    // Sculpted Left Door Card + Armrest + Chrome Handle + Window Switch Cluster
    const leftDoorCard = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 1.45), darkTrimMat);
    leftDoorCard.position.set(-0.80, 0.72, -0.05);
    const leftArmrest = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.62), softDashMat);
    leftArmrest.position.set(-0.76, 0.64, -0.08);
    const switchPad = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.22), pianoBlackMat);
    switchPad.position.set(-0.75, 0.682, -0.14);
    const doorHandleChrome = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.028, 0.10), satinChromeMat);
    doorHandleChrome.position.set(-0.75, 0.80, -0.34);

    const rightDoorCard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 1.45), darkTrimMat);
    rightDoorCard.position.set(0.80, 0.76, -0.05);

    // Slim A-Pillars & Dark Headliner
    const aPillarGeo = new THREE.BoxGeometry(0.055, 0.96, 0.068);
    const leftAPillar = new THREE.Mesh(aPillarGeo, darkTrimMat);
    leftAPillar.position.set(-0.78, 1.25, -0.58);
    leftAPillar.rotation.set(0.58, 0, -0.09);

    const rightAPillar = new THREE.Mesh(aPillarGeo, darkTrimMat);
    rightAPillar.position.set(0.78, 1.25, -0.58);
    rightAPillar.rotation.set(0.58, 0, 0.09);

    const roofHeader = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 0.42), darkTrimMat);
    roofHeader.position.set(0, 1.54, -0.32);

    // Upper Windshield Sensor Pod (behind center mirror)
    const sensorPod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), darkTrimMat);
    sensorPod.position.set(0.02, 1.48, -0.46);

    const windshield = new THREE.Mesh(
        new THREE.PlaneGeometry(1.52, 0.76),
        new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.05, roughness: 0.08, metalness: 0.1 })
    );
    windshield.position.set(0, 1.24, -0.62);
    windshield.rotation.x = 0.56;

    // Driver Knees / Thighs Hint (matches POV video realism unobtrusively)
    const legMat = new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.9 });
    const leftThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.42, 10), legMat);
    leftThigh.rotation.set(Math.PI / 2 - 0.15, 0, -0.14);
    leftThigh.position.set(-0.46, 0.52, -0.02);
    const rightThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.42, 10), legMat);
    rightThigh.rotation.set(Math.PI / 2 - 0.15, 0, 0.14);
    rightThigh.position.set(-0.26, 0.52, -0.02);

    interiorOnlyGroup.add(
        leftDoorCard, leftArmrest, switchPad, doorHandleChrome, rightDoorCard,
        leftAPillar, rightAPillar, roofHeader, sensorPod, windshield, leftThigh, rightThigh
    );

    // --- 3. DIGITAL DRIVER INSTRUMENT CLUSTER (640x256) ---
    const clusterCanvas = document.createElement("canvas");
    clusterCanvas.width = 640;
    clusterCanvas.height = 256;
    const clusterCtx = clusterCanvas.getContext("2d");
    const clusterTex = new THREE.CanvasTexture(clusterCanvas);
    clusterTex.colorSpace = THREE.SRGBColorSpace;

    const clusterBezel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.03), pianoBlackMat);
    clusterBezel.position.set(-0.36, 0.985, -0.64);
    clusterBezel.rotation.x = -0.08;
    const clusterScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.335, 0.14), new THREE.MeshBasicMaterial({ map: clusterTex }));
    clusterScreen.position.set(-0.36, 0.985, -0.624);
    clusterScreen.rotation.x = -0.08;
    interiorOnlyGroup.add(clusterBezel, clusterScreen);

    // --- 4. 9.3-INCH PORTRAIT DAYTIME INFOTAINMENT TABLET (320x480) ---
    const navCanvas = document.createElement("canvas");
    navCanvas.width = 320;
    navCanvas.height = 480;
    const navCtx = navCanvas.getContext("2d");
    const navTex = new THREE.CanvasTexture(navCanvas);
    navTex.colorSpace = THREE.SRGBColorSpace;

    const tabletGroup = new THREE.Group();
    tabletGroup.position.set(0.04, 0.96, -0.50);
    tabletGroup.rotation.set(-0.07, -0.17, 0);
    const tabletFrame = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.275, 0.018), pianoBlackMat);
    const tabletBezelSilver = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.28, 0.012), satinChromeMat);
    tabletBezelSilver.position.z = -0.002;
    const tabletScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.176, 0.252), new THREE.MeshBasicMaterial({ map: navTex }));
    tabletScreen.position.z = 0.010;
    tabletGroup.add(tabletFrame, tabletBezelSilver, tabletScreen);
    interiorOnlyGroup.add(tabletGroup);

    // --- 5. STEERING WHEEL, ORIGINAL EMBLEM & ARTICULATED HANDS ---
    const columnBase = new THREE.Group();
    columnBase.position.set(-0.36, 0.85, -0.37);
    columnBase.rotation.x = -0.25;

    const columnHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.066, 0.24, 16), darkTrimMat);
    columnHousing.rotation.x = Math.PI / 2;
    columnHousing.position.z = -0.12;
    columnBase.add(columnHousing);

    const signalStalkPivot = new THREE.Group();
    signalStalkPivot.position.set(-0.052, 0.015, -0.06);
    const signalArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.015, 0.018), darkTrimMat);
    signalArm.position.x = -0.055;
    signalStalkPivot.add(signalArm);
    columnBase.add(signalStalkPivot);

    const wiperArm = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.014, 0.016), darkTrimMat);
    wiperArm.position.set(0.105, 0.015, -0.06);
    columnBase.add(wiperArm);

    const steeringWheel = new THREE.Group();
    steeringWheel.position.set(0, 0, 0.02);
    columnBase.add(steeringWheel);

    // Thick Contoured Leather Rim
    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.170, 0.019, 18, 52), leatherMat);
    steeringWheel.add(wheelRim);

    // Subtle 12-o'clock stitch notch
    const topStitch = new THREE.Mesh(new THREE.TorusGeometry(0.170, 0.0198, 10, 8, 0.07), satinChromeMat);
    topStitch.rotation.z = Math.PI / 2 - 0.035;
    steeringWheel.add(topStitch);

    // Horizontal Button Spokes
    const spokeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.042, 0.022), pianoBlackMat);
    spokeLeft.position.set(-0.095, 0.002, -0.002);
    const spokeRight = spokeLeft.clone();
    spokeRight.position.x = 0.095;

    // Open U-shaped Brushed Chrome Lower Spoke
    const lowerStrutL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, 0.020), satinChromeMat);
    lowerStrutL.position.set(-0.032, -0.10, -0.002);
    lowerStrutL.rotation.z = -0.15;
    const lowerStrutR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, 0.020), satinChromeMat);
    lowerStrutR.position.set(0.032, -0.10, -0.002);
    lowerStrutR.rotation.z = 0.15;
    const lowerBridge = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.020, 0.022), satinChromeMat);
    lowerBridge.position.set(0, -0.155, -0.001);

    // Rounded-Shield Central Airbag Hub + Original Nova V Wing-Ring Emblem
    const hornHub = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.066, 0.030, 8), leatherMat);
    hornHub.rotation.x = Math.PI / 2;
    hornHub.position.z = 0.004;
    const hubRing = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0026, 8, 24), satinChromeMat);
    hubRing.position.z = 0.020;

    const emblemRing = new THREE.Mesh(new THREE.RingGeometry(0.017, 0.022, 24), satinChromeMat);
    emblemRing.position.z = 0.021;
    const emblemBar = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.0055, 0.003), satinChromeMat);
    emblemBar.position.z = 0.0212;
    const emblemCore = new THREE.Mesh(
        new THREE.CircleGeometry(0.0065, 16),
        new THREE.MeshBasicMaterial({ color: 0xe5a910 })
    );
    emblemCore.position.z = 0.0222;

    // Driver 3D Hands at 9-and-3 on the Wheel + IK Forearms anchored at elbows (never fly into windshield!)
    const handsRig = new THREE.Group();
    handsRig.position.set(0, 0, 0.02);
    columnBase.add(handsRig);

    const buildGripHand = (side) => {
        const g = new THREE.Group();
        const palm = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.068, 0.042), skinMat);
        palm.position.set(side * 0.168, 0.005, 0.004);
        const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.032, 0.020), skinMat);
        thumb.position.set(side * 0.152, 0.026, 0.020);
        thumb.rotation.z = side * 0.25;
        const wristTarget = new THREE.Object3D();
        wristTarget.position.set(side * 0.172, -0.022, 0.028);
        g.add(palm, thumb, wristTarget);
        return { g, wristTarget };
    };
    const leftGrip = buildGripHand(-1);
    const rightGrip = buildGripHand(1);
    handsRig.add(leftGrip.g, rightGrip.g);

    const buildForearm = () => {
        const geo = new THREE.CylinderGeometry(0.030, 0.042, 1.0, 12);
        geo.rotateX(Math.PI / 2); // Align along +Z for lookAt()
        return new THREE.Mesh(geo, sleeveMat);
    };
    const leftForearm = buildForearm();
    const rightForearm = buildForearm();
    interiorOnlyGroup.add(leftForearm, rightForearm);

    const leftElbowPos = new THREE.Vector3(-0.56, 0.60, 0.24);
    const rightElbowPos = new THREE.Vector3(-0.16, 0.60, 0.24);
    const tmpWristPos = new THREE.Vector3();

    function updateForearmIk(armMesh, elbowPos, wristTargetObj) {
        chassisRig.updateMatrixWorld(true);
        wristTargetObj.getWorldPosition(tmpWristPos);
        chassisRig.worldToLocal(tmpWristPos);
        const len = elbowPos.distanceTo(tmpWristPos);
        armMesh.position.lerpVectors(elbowPos, tmpWristPos, 0.5);
        armMesh.scale.set(1, 1, Math.max(0.05, len));
        const worldTarget = tmpWristPos.clone();
        chassisRig.localToWorld(worldTarget);
        armMesh.lookAt(worldTarget);
    }

    steeringWheel.add(
        spokeLeft, spokeRight, lowerStrutL, lowerStrutR, lowerBridge,
        hornHub, hubRing, emblemRing, emblemBar, emblemCore
    );
    interiorOnlyGroup.add(columnBase);

    // --- 6. INTERIOR REAR-VIEW MIRROR STALK ---
    const mirrorStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 8), darkTrimMat);
    mirrorStalk.position.set(0.02, 1.43, -0.44);
    mirrorStalk.rotation.x = 0.45;
    interiorOnlyGroup.add(mirrorStalk);

    // --- 7. DASHBOARD & EASY LINK CANVAS RENDERERS ---
    let lastClusterUpdate = 0;
    let lastNavUpdate = 0;

    function updateCluster(state, speedLimitKmh, nowMs) {
        if (nowMs - lastClusterUpdate < 33) return;
        lastClusterUpdate = nowMs;

        const ctx = clusterCtx;
        ctx.fillStyle = "#070b13";
        ctx.fillRect(0, 0, 640, 256);

        // Subtle curved outer frame
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 3;
        ctx.strokeRect(4, 4, 632, 248);

        // Central Digital Dial Ring
        const cx = 320;
        const cy = 132;
        const rpmRatio = Math.min(1, state.rpm / VEHICLE_SPECS.redlineRpm);

        ctx.beginPath();
        ctx.arc(cx, cy, 88, Math.PI * 0.72, Math.PI * 2.28);
        ctx.strokeStyle = "#162033";
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 88, Math.PI * 0.72, Math.PI * 0.72 + rpmRatio * Math.PI * 1.56);
        ctx.strokeStyle = rpmRatio > 0.85 ? "#ef4444" : rpmRatio > 0.60 ? "#38bdf8" : "#22c55e";
        ctx.lineWidth = 10;
        ctx.stroke();

        // Radial Speed Ticks
        for (let i = 0; i <= 16; i++) {
            const ang = Math.PI * 0.75 + (i / 16) * Math.PI * 1.5;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * 72, cy + Math.sin(ang) * 72);
            ctx.lineTo(cx + Math.cos(ang) * 79, cy + Math.sin(ang) * 79);
            ctx.strokeStyle = i % 2 === 0 ? "#cbd5e1" : "#475569";
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Large Centered Digital Speed
        const kmh = Math.round(Math.abs(state.speedMs) * 3.6);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "800 58px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(kmh), cx, cy + 12);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 13px Inter, sans-serif";
        ctx.fillText("km/h", cx, cy + 36);

        // Green READY / ECO Badge
        ctx.fillStyle = "#22c55e";
        ctx.font = "700 12px Consolas, monospace";
        ctx.fillText("READY", cx, cy - 42);

        // Gear Indicator Pill
        const gear = state.getActiveGearLabel();
        ctx.fillStyle = gear === "R" ? "#ef4444" : "#e5a910";
        ctx.fillRect(cx - 22, cy + 54, 44, 28);
        ctx.fillStyle = "#070b13";
        ctx.font = "800 20px Consolas, monospace";
        ctx.fillText(gear, cx, cy + 75);

        // Left Real Fuel Gauge Bar
        const fuelRatio = Math.max(0, Math.min(1, state.fuelLiters / VEHICLE_SPECS.fuelTankLiters));
        const fuelLow = fuelRatio < 0.2;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(58, 92, 14, 100);
        const fuelBarH = Math.round(100 * fuelRatio);
        ctx.fillStyle = fuelLow ? "#f59e0b" : "#e2e8f0";
        ctx.fillRect(58, 192 - fuelBarH, 14, fuelBarH);
        ctx.fillStyle = fuelLow ? "#f59e0b" : "#94a3b8";
        ctx.font = "700 13px Inter, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(fuelLow ? "YAKIT!" : `${Math.round(fuelRatio * 100)}%`, 82, 144);
        ctx.fillStyle = "#94a3b8";
        ctx.fillText(`${state.fuelLiters.toFixed(1)} L`, 82, 166);
        ctx.fillText("RPM " + (state.rpm / 1000).toFixed(1), 82, 188);

        // Right Speed Limit Ring & Power Info
        ctx.beginPath();
        ctx.arc(522, 92, 26, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#dc2626";
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.font = "800 21px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(speedLimitKmh), 522, 99);

        // Turn Signal Arrows
        const leftOn = state.blinkerOn && (state.signalState === SIGNAL_STATES.LEFT || state.signalState === SIGNAL_STATES.HAZARD);
        const rightOn = state.blinkerOn && (state.signalState === SIGNAL_STATES.RIGHT || state.signalState === SIGNAL_STATES.HAZARD);
        ctx.fillStyle = leftOn ? "#22c55e" : "#1e293b";
        ctx.font = "800 28px sans-serif";
        ctx.fillText("◀", 190, 44);
        ctx.fillStyle = rightOn ? "#22c55e" : "#1e293b";
        ctx.fillText("▶", 450, 44);

        if (state.handbrake) {
            ctx.fillStyle = "#ef4444";
            ctx.font = "800 18px Consolas, monospace";
            ctx.fillText("(P)", 522, 165);
        }

        // Bottom Steering Angle Micro-Bar
        ctx.fillStyle = "#162033";
        ctx.fillRect(235, 226, 170, 6);
        const steerNorm = state.steeringWheelDeg / VEHICLE_SPECS.maxSteeringWheelDeg;
        ctx.fillStyle = "#e5a910";
        ctx.fillRect(320 + steerNorm * 80 - 4, 222, 8, 14);

        clusterTex.needsUpdate = true;
    }

    function updateNavScreen(state, aiCars, nowMs) {
        if (nowMs - lastNavUpdate < 110) return;
        lastNavUpdate = nowMs;

        const ctx = navCtx;
        // Daytime GPS Map Meadow Canvas matching curved city map
        ctx.fillStyle = "#cde0be";
        ctx.fillRect(0, 0, 320, 480);

        const mapX = (wx) => 160 + (wx / 285) * 146;
        const mapZ = (wz) => 246 + (wz / 205) * 164;

        // 1. Central-North Sehir Parki & Pond
        ctx.fillStyle = "#9fd896";
        ctx.beginPath();
        ctx.ellipse(mapX(4), mapZ(-84), 22, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(mapX(4), mapZ(-88), 7, 0, Math.PI * 2);
        ctx.fill();

        // 2. Diagonal Winding Blue River
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 11;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        CITY_MAP.riverPoints.forEach((pt, idx) => {
            const sx = mapX(pt.x);
            const sz = mapZ(pt.z);
            if (idx === 0) ctx.moveTo(sx, sz);
            else ctx.lineTo(sx, sz);
        });
        ctx.stroke();

        // 3. Curved Roads (drawn over river to form Bridge #1 & Bridge #2)
        ctx.lineCap = "round";
        for (const road of CITY_MAP.roads) {
            ctx.beginPath();
            road.samples.forEach((pt, idx) => {
                const sx = mapX(pt.x);
                const sz = mapZ(pt.z);
                if (idx === 0) ctx.moveTo(sx, sz);
                else ctx.lineTo(sx, sz);
            });
            if (road.closed) ctx.closePath();
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 8.5;
            ctx.stroke();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 5.5;
            ctx.stroke();
        }

        // 4. Red Roadblock Ticks on Unconnected Edge Spurs
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3;
        for (const bar of CITY_MAP.barriers) {
            const bx = mapX(bar.x);
            const bz = mapZ(bar.z);
            ctx.beginPath();
            ctx.moveTo(bx - Math.cos(bar.yaw) * 5, bz + Math.sin(bar.yaw) * 5);
            ctx.lineTo(bx + Math.cos(bar.yaw) * 5, bz - Math.sin(bar.yaw) * 5);
            ctx.stroke();
        }

        // 5. SE Roundabout
        const rb = CITY_MAP.roundabout;
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(mapX(rb.x), mapZ(rb.z), 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5.5;
        ctx.stroke();
        ctx.fillStyle = "#4ade80";
        ctx.beginPath();
        ctx.arc(mapX(rb.x), mapZ(rb.z), 6.5, 0, Math.PI * 2);
        ctx.fill();

        // 6. District Badges
        const badges = [
            { x: CITY_MAP.landmarks.hospital.x, z: CITY_MAP.landmarks.hospital.z, color: "#dc2626", text: "+" },
            { x: CITY_MAP.landmarks.police.x, z: CITY_MAP.landmarks.police.z, color: "#1d4ed8", text: "K" },
            { x: CITY_MAP.landmarks.supermarket.x, z: CITY_MAP.landmarks.supermarket.z, color: "#eab308", text: "M" },
            { x: CITY_MAP.landmarks.parkingBay.x, z: CITY_MAP.landmarks.parkingBay.z, color: "#2563eb", text: "P" },
            { x: CITY_MAP.landmarks.school.x, z: CITY_MAP.landmarks.school.z, color: "#0284c7", text: "O" },
            { x: CITY_MAP.landmarks.postOffice.x, z: CITY_MAP.landmarks.postOffice.z, color: "#d97706", text: "P" },
            { x: CITY_MAP.landmarks.fireStation.x, z: CITY_MAP.landmarks.fireStation.z, color: "#b91c1c", text: "İ" },
            { x: CITY_MAP.landmarks.fuelStation.x, z: CITY_MAP.landmarks.fuelStation.z, color: "#16a34a", text: "B" }
        ];
        ctx.font = "800 9px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const b of badges) {
            const bx = mapX(b.x);
            const bz = mapZ(b.z);
            ctx.fillStyle = b.color;
            ctx.fillRect(bx - 7, bz - 7, 14, 14);
            ctx.fillStyle = "#ffffff";
            ctx.fillText(b.text, bx, bz + 0.5);
        }

        // 7. Active GPS Route Line (dashed cyan to active destination)
        const destCoord = DESTINATION_COORDS[state.activeDestination];
        if (destCoord) {
            ctx.save();
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = "#0ea5e9";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(mapX(state.x), mapZ(state.z));
            ctx.lineTo(mapX(destCoord.x), mapZ(destCoord.z));
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.arc(mapX(destCoord.x), mapZ(destCoord.z), 5, 0, Math.PI * 2);
            ctx.fill();
        }

        // 8. AI Vehicles
        ctx.fillStyle = "#334155";
        for (const car of aiCars) {
            ctx.beginPath();
            ctx.arc(mapX(car.x), mapZ(car.z), 2.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // 9. Player Blue GPS Arrow
        const px = mapX(state.x);
        const pz = mapZ(state.z);
        ctx.save();
        ctx.translate(px, pz);
        ctx.rotate(-state.yaw);
        ctx.fillStyle = "#0284c7";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(7, 7);
        ctx.lineTo(0, 3);
        ctx.lineTo(-7, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Top Navigation Status Bar
        ctx.fillStyle = "#111827";
        ctx.fillRect(0, 0, 320, 44);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 13px Inter, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        const navDist = state.getDestinationDistanceMeters();
        const navHeader = state.activeDestination === DESTINATIONS.FUEL_STATION
            ? `${labels["js.nav.fuel"] || "OTOPETROL"}${navDist !== null ? ` · ${navDist}m` : ""}`
            : `${labels["js.nav.ready"] || "DRIVELINK NAV"}${navDist !== null ? ` · ${navDist}m` : ""}`;
        ctx.fillText(navHeader, 14, 27);
        ctx.textAlign = "right";
        ctx.fillStyle = "#38bdf8";
        ctx.fillText(`${Math.round(Math.abs(state.speedMs) * 3.6)} km/h`, 306, 27);

        // Bottom Navigation Dock Bar
        ctx.fillStyle = "#111827";
        ctx.fillRect(0, 426, 320, 54);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 13px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${Math.round((state.fuelLiters / VEHICLE_SPECS.fuelTankLiters) * 100)}% YAKIT  •  NOVA V  •  ${state.getActiveGearLabel()}`, 160, 458);

        navTex.needsUpdate = true;
    }

    function updateVisuals(state, speedLimitKmh, aiCars, nowMs) {
        chassisRig.rotation.x = state.bodyPitch;
        chassisRig.rotation.z = state.bodyRoll;

        const wheelRad = -(state.steeringWheelDeg * Math.PI) / 180;
        steeringWheel.rotation.z = wheelRad;

        // Realistic hands follow wheel up to +-135 deg, with IK forearms anchored at driver elbows
        const maxHandFollowRad = (135 * Math.PI) / 180;
        handsRig.rotation.z = Math.max(-maxHandFollowRad, Math.min(maxHandFollowRad, wheelRad * 0.85));
        updateForearmIk(leftForearm, leftElbowPos, leftGrip.wristTarget);
        updateForearmIk(rightForearm, rightElbowPos, rightGrip.wristTarget);

        if (state.signalState === SIGNAL_STATES.LEFT) {
            signalStalkPivot.rotation.z = 0.22;
        } else if (state.signalState === SIGNAL_STATES.RIGHT) {
            signalStalkPivot.rotation.z = -0.22;
        } else {
            signalStalkPivot.rotation.z = 0;
        }

        const gear = state.getActiveGearLabel();
        gearShifterPivot.rotation.x = gear === "R" ? -0.18 : gear === "N" ? 0 : 0.14;
        headlightSpotL.intensity = state.headlightsOn ? 18 : 0;

        updateCluster(state, speedLimitKmh, nowMs);
        updateNavScreen(state, aiCars, nowMs);
    }

    return {
        carRoot,
        chassisRig,
        interiorOnlyGroup,
        exteriorBodyGroup,
        updateVisuals
    };
}
