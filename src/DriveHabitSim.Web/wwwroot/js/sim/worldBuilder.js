import * as THREE from "../../vendor/three/three.module.js";
import { CITY_MAP, getRiverCenterX } from "./constants.js";

function createRoadTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#2b303a";
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 3600; i++) {
        const x = (i * 73) % 512;
        const y = (i * 197) % 512;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.08)";
        ctx.fillRect(x, y, 2, 2);
    }

    // Outer shoulder solid white lines (along U = forward road distance, V = width)
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 14, 512, 7);
    ctx.fillRect(0, 491, 512, 7);

    // Double yellow median
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, 248, 512, 5);
    ctx.fillRect(0, 259, 512, 5);

    // Dashed lane dividers
    ctx.fillStyle = "#f1f5f9";
    for (let x = 20; x < 512; x += 128) {
        ctx.fillRect(x, 132, 64, 5);
        ctx.fillRect(x, 375, 64, 5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
}

function createBarrierTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#dc2626";
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = "#f8fafc";
    for (let x = -64; x < 576; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 128);
        ctx.lineTo(x + 32, 128);
        ctx.lineTo(x + 64, 0);
        ctx.lineTo(x + 32, 0);
        ctx.closePath();
        ctx.fill();
    }
    ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
    ctx.fillRect(108, 30, 296, 68);
    ctx.fillStyle = "#fef08a";
    ctx.font = "800 32px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("YOL KAPALI", 256, 66);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createBillboardTexture(title, badgeColor, textColor = "#ffffff", accent = "#f8fafc") {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = badgeColor;
    ctx.fillRect(8, 8, 496, 144);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 132);

    ctx.fillStyle = textColor;
    ctx.font = "800 44px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 256, 82);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createHospitalHelipadTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 0, 256, 256);
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.font = "900 112px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("H", 128, 132);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createTrackTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#3f7d3a";
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.roundRect(42, 42, 172, 428, 86);
    ctx.stroke();
    ctx.strokeStyle = "#fef3c7";
    ctx.lineWidth = 2;
    ctx.stroke();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function buildSplineRibbon(samples, halfWidth, closed, yPos, material, uvLengthScale = 16) {
    const n = samples.length;
    if (n < 2) return null;

    const ringCount = closed ? n + 1 : n;
    const positions = [];
    const uvs = [];
    const indices = [];

    let totalLen = samples[n - 1].dist;
    if (closed) {
        totalLen += Math.hypot(samples[0].x - samples[n - 1].x, samples[0].z - samples[n - 1].z);
    }

    for (let i = 0; i < ringCount; i++) {
        const pt = samples[i % n];
        const rx = -pt.tz;
        const rz = pt.tx;
        const d = i === n ? totalLen : pt.dist;
        const u = d / uvLengthScale;

        positions.push(pt.x - rx * halfWidth, yPos, pt.z - rz * halfWidth);
        positions.push(pt.x + rx * halfWidth, yPos, pt.z + rz * halfWidth);
        uvs.push(u, 0, u, 1);
    }

    for (let i = 0; i < ringCount - 1; i++) {
        const a = i * 2;
        // Upward (+Y) triangle winding
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, material);
    mesh.receiveShadow = true;
    return mesh;
}

function isNearRoadOrRiver(x, z, clearance = 10) {
    if (Math.abs(x - getRiverCenterX(z)) < CITY_MAP.riverHalfWidth + clearance) return true;
    if (Math.hypot(x - CITY_MAP.roundabout.x, z - CITY_MAP.roundabout.z) < CITY_MAP.roundabout.outerRadius + clearance) {
        return true;
    }
    for (const road of CITY_MAP.roads) {
        const b = road.bounds;
        if (x < b.minX - clearance || x > b.maxX + clearance || z < b.minZ - clearance || z > b.maxZ + clearance) continue;
        for (const pt of road.samples) {
            if (Math.hypot(x - pt.x, z - pt.z) < road.halfWidth + clearance) {
                return true;
            }
        }
    }
    return false;
}

export function buildWorld(scene) {
    const worldGroup = new THREE.Group();
    const obstacles = [];
    const trafficLights = [];

    // 1. Sky Dome
    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 32;
    skyCanvas.height = 256;
    const sctx = skyCanvas.getContext("2d");
    const grad = sctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#1d4ed8");
    grad.addColorStop(0.45, "#60a5fa");
    grad.addColorStop(0.82, "#bae6fd");
    grad.addColorStop(1.0, "#e2e8f0");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 32, 256);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const skyMesh = new THREE.Mesh(
        new THREE.SphereGeometry(780, 24, 16),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    worldGroup.add(skyMesh);

    // 2. Base Meadow & Shared Materials
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x3f7540, roughness: 0.96 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), grassMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    worldGroup.add(ground);

    const asphaltFlatMat = new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.88, metalness: 0.04 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82 });
    const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.52 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.52 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.48 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.92 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2d6a3e, roughness: 0.86 });

    // 3. Diagonal Winding Blue River
    const bankMat = new THREE.MeshStandardMaterial({ color: 0xa18868, roughness: 0.95 });
    const waterMat = new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.14,
        roughness: 0.14,
        metalness: 0.35
    });
    worldGroup.add(buildSplineRibbon(CITY_MAP.riverPoints, CITY_MAP.riverHalfWidth + 3.2, false, -0.03, bankMat, 20));
    worldGroup.add(buildSplineRibbon(CITY_MAP.riverPoints, CITY_MAP.riverHalfWidth, false, -0.01, waterMat, 20));

    // 4. Organic Curved Roads (Sweeping Catmull-Rom Splines)
    const roadTex = createRoadTexture();
    const sharedRoadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.88, metalness: 0.04 });

    CITY_MAP.roads.forEach((road, idx) => {
        const yPos = 0.018 + (idx % 4) * 0.0015;
        const ribbon = buildSplineRibbon(road.samples, road.halfWidth, Boolean(road.closed), yPos, sharedRoadMat, 16);
        if (ribbon) worldGroup.add(ribbon);
    });

    // Smooth circular intersection pads covering spline junctions cleanly
    const junctionNodes = [
        { x: -164, z: 6, r: 10.5 },
        { x: -94, z: -70, r: 9.8 },
        { x: -32, z: 30, r: 9.5 },
        { x: 116, z: -146, r: 9.8 },
        { x: 134, z: -84, r: 9.4 },
        { x: 8, z: -2, r: 9.0 },
        { x: -18, z: 152, r: 8.6 }
    ];
    for (const jn of junctionNodes) {
        const pad = new THREE.Mesh(new THREE.CircleGeometry(jn.r, 24), asphaltFlatMat);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(jn.x, 0.025, jn.z);
        pad.receiveShadow = true;
        worldGroup.add(pad);
    }

    // 5. Two Main Road Bridges Crossing the River + South Decorative Footbridge
    for (const br of CITY_MAP.bridges) {
        const bridgeGrp = new THREE.Group();
        const deck = new THREE.Mesh(new THREE.BoxGeometry(br.halfWidth * 2 + 1.2, 0.28, br.length), concreteMat);
        deck.position.y = -0.09;
        const surf = new THREE.Mesh(new THREE.PlaneGeometry(br.halfWidth * 2, br.length), asphaltFlatMat);
        surf.rotation.x = -Math.PI / 2;
        surf.position.y = 0.042;
        bridgeGrp.add(deck, surf);

        for (const side of [-1, 1]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.05, br.length), concreteMat);
            rail.position.set(side * (br.halfWidth + 0.4), 0.52, 0);
            bridgeGrp.add(rail);
        }
        bridgeGrp.position.set(br.x, 0, br.z);
        bridgeGrp.rotation.y = br.yaw;
        worldGroup.add(bridgeGrp);
    }

    // Decorative pedestrian footbridge over southern river bend
    const footBridge = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 3.6), trunkMat);
    footBridge.position.set(getRiverCenterX(138), 0.55, 138);
    footBridge.rotation.y = 0.18;
    worldGroup.add(footBridge);

    // 6. SE Roundabout (Doner Kavsak) at (135, 108)
    const rb = CITY_MAP.roundabout;
    const rbRing = new THREE.Mesh(new THREE.RingGeometry(rb.innerRadius, rb.outerRadius, 48), asphaltFlatMat);
    rbRing.rotation.x = -Math.PI / 2;
    rbRing.position.set(rb.x, 0.028, rb.z);
    rbRing.receiveShadow = true;
    worldGroup.add(rbRing);

    const rbLaneLine = new THREE.Mesh(
        new THREE.RingGeometry(19.85, 20.15, 48),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    rbLaneLine.rotation.x = -Math.PI / 2;
    rbLaneLine.position.set(rb.x, 0.032, rb.z);
    worldGroup.add(rbLaneLine);

    const rbCurb = new THREE.Mesh(
        new THREE.CylinderGeometry(rb.innerRadius + 0.35, rb.innerRadius + 0.45, 0.18, 36),
        concreteMat
    );
    rbCurb.position.set(rb.x, 0.09, rb.z);
    const rbLawn = new THREE.Mesh(
        new THREE.CylinderGeometry(rb.innerRadius - 0.45, rb.innerRadius - 0.45, 0.24, 36),
        grassMat
    );
    rbLawn.position.set(rb.x, 0.12, rb.z);
    worldGroup.add(rbCurb, rbLawn);
    obstacles.push({ x: rb.x, z: rb.z, radius: rb.innerRadius - 0.5 });

    const addTree = (x, z, scale = 1.0) => {
        const g = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.24 * scale, 2.2 * scale, 7), trunkMat);
        trunk.position.y = 1.1 * scale;
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7 * scale, 1), foliageMat);
        crown.position.y = 3.2 * scale;
        g.add(trunk, crown);
        g.position.set(x, 0, z);
        worldGroup.add(g);
    };

    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        addTree(rb.x + Math.cos(a) * 8, rb.z + Math.sin(a) * 8, 0.85);
    }
    addTree(rb.x, rb.z, 1.25);

    // 7. Red & White Roadblock Barriers on Unconnected Edge Spurs (YOL KAPALI)
    const barrierTex = createBarrierTexture();
    const barrierBoardMat = new THREE.MeshBasicMaterial({ map: barrierTex });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.6 });
    for (const bar of CITY_MAP.barriers) {
        const bg = new THREE.Group();
        const plank = new THREE.Mesh(new THREE.BoxGeometry(bar.width, 1.05, 0.28), barrierBoardMat);
        plank.position.y = 1.05;
        bg.add(plank);
        for (const px of [-bar.width * 0.42, 0, bar.width * 0.42]) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 1.65, 8), poleMat);
            post.position.set(px, 0.82, 0);
            bg.add(post);
            const wx = bar.x + Math.cos(bar.yaw) * px;
            const wz = bar.z - Math.sin(bar.yaw) * px;
            obstacles.push({ x: wx, z: wz, radius: 1.65 });
        }
        bg.position.set(bar.x, 0, bar.z);
        bg.rotation.y = bar.yaw;
        worldGroup.add(bg);
    }

    // 8. Signalized Traffic Lights at Main Intersections
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const addTrafficSignalCorner = (tlObj, px, pz, faceYaw) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
        pole.position.set(px, 2.6, pz);
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.28, 0.34), housingMat);
        box.position.set(px, 4.9, pz);
        box.rotation.y = faceYaw;

        const addLens = (ly, mat) => {
            const lens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), mat);
            lens.position.set(0, ly, 0.175);
            box.add(lens);
            const lensBack = lens.clone();
            lensBack.position.z = -0.175;
            lensBack.rotation.y = Math.PI;
            box.add(lensBack);
        };
        addLens(0.36, tlObj.redMat);
        addLens(0.0, tlObj.amberMat);
        addLens(-0.36, tlObj.greenMat);
        worldGroup.add(pole, box);
    };

    for (const inter of CITY_MAP.intersections) {
        const redM = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x000000 });
        const ambM = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x000000 });
        const grnM = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.6 });
        const tlObj = {
            id: inter.id,
            x: inter.x,
            z: inter.z,
            timer: inter.phaseOffset,
            state: "green",
            redMat: redM,
            amberMat: ambM,
            greenMat: grnM
        };
        addTrafficSignalCorner(tlObj, inter.x - 8.5, inter.z - 8.5, 0);
        addTrafficSignalCorner(tlObj, inter.x + 8.5, inter.z + 8.5, Math.PI / 2);
        trafficLights.push(tlObj);
    }

    const addBuildingBlock = (x, z, w, d, h, bodyMat, roofMat, labelText = null, labelColor = "#1e293b") => {
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
        body.position.set(x, h * 0.5, z);
        body.castShadow = true;
        body.receiveShadow = true;
        worldGroup.add(body);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.5, d + 0.8), roofMat);
        roof.position.set(x, h + 0.25, z);
        worldGroup.add(roof);

        if (labelText) {
            const signTex = createBillboardTexture(labelText, labelColor);
            const signMat = new THREE.MeshBasicMaterial({ map: signTex });
            const signBoard = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w * 0.88, 16), 2.8, 0.35), signMat);
            signBoard.position.set(x, h + 1.8, z + d * 0.38);
            worldGroup.add(signBoard);
            const signBack = signBoard.clone();
            signBack.position.z = z - d * 0.38;
            worldGroup.add(signBack);
        }

        obstacles.push({ x, z, radius: Math.max(w, d) * 0.48 });
    };

    // --- 9. LANDMARKS MATCHING ILLUSTRATED MAP ---
    // A. HASTANE (-178, -94) inside Hospital Oval Loop
    const hLoc = CITY_MAP.landmarks.hospital;
    const hLot = new THREE.Mesh(new THREE.PlaneGeometry(66, 48), asphaltFlatMat);
    hLot.rotation.x = -Math.PI / 2;
    hLot.position.set(hLoc.x + 4, 0.014, hLoc.z + 4);
    worldGroup.add(hLot);
    addBuildingBlock(hLoc.x - 10, hLoc.z - 6, 24, 18, 14, whiteMat, darkSlateMat, "HASTANE", "#dc2626");
    addBuildingBlock(hLoc.x + 15, hLoc.z - 2, 16, 20, 10, whiteMat, darkSlateMat);
    const helipad = new THREE.Mesh(
        new THREE.PlaneGeometry(11, 11),
        new THREE.MeshBasicMaterial({ map: createHospitalHelipadTexture() })
    );
    helipad.rotation.x = -Math.PI / 2;
    helipad.position.set(hLoc.x + 15, 10.6, hLoc.z - 2);
    worldGroup.add(helipad);

    // B. SEHIR PARKI (4, -84) east of river with organic pond & trees
    const pLoc = CITY_MAP.landmarks.parkNorth;
    const pondMain = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.14, 24), waterMat);
    pondMain.position.set(pLoc.x, 0.02, pLoc.z - 6);
    const pondSub = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.14, 20), waterMat);
    pondSub.position.set(pLoc.x + 10, 0.02, pLoc.z + 8);
    worldGroup.add(pondMain, pondSub);
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tx = pLoc.x + Math.cos(a) * 20;
        const tz = pLoc.z + Math.sin(a) * 18;
        if (!isNearRoadOrRiver(tx, tz, 7)) addTree(tx, tz, 1.05);
    }

    // C. KARAKOL (-98, +2)
    const pol = CITY_MAP.landmarks.police;
    addBuildingBlock(pol.x, pol.z, 26, 16, 9.2, concreteMat, blueMat, "KARAKOL", "#1d4ed8");
    const radioMast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.35, 15, 6), poleMat);
    radioMast.position.set(pol.x - 9, 16.5, pol.z - 3);
    worldGroup.add(radioMast);

    // D. SUPERMARKET (+72, -88)
    const sup = CITY_MAP.landmarks.supermarket;
    const supLot = new THREE.Mesh(new THREE.PlaneGeometry(40, 32), asphaltFlatMat);
    supLot.rotation.x = -Math.PI / 2;
    supLot.position.set(sup.x, 0.014, sup.z + 4);
    worldGroup.add(supLot);
    addBuildingBlock(sup.x, sup.z - 6, 30, 16, 8.2, concreteMat, yellowMat, "SÜPERMARKET", "#ca8a04");

    // E. PARK CALISMA ALANI (+128, -116) between Supermarket & School
    const pz = CITY_MAP.parkingZone;
    const pzCx = (pz.minX + pz.maxX) * 0.5;
    const pzCz = (pz.minZ + pz.maxZ) * 0.5;
    const parkLot = new THREE.Mesh(new THREE.PlaneGeometry(pz.maxX - pz.minX, pz.maxZ - pz.minZ), asphaltFlatMat);
    parkLot.rotation.x = -Math.PI / 2;
    parkLot.position.set(pzCx, 0.018, pzCz);
    worldGroup.add(parkLot);
    const bayLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let bx = pz.minX + 6; bx <= pz.maxX - 6; bx += 6.5) {
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 6.2), bayLineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(bx, 0.03, pzCz);
        worldGroup.add(line);
    }
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, emissiveIntensity: 0.25 });
    for (let cx = pz.minX + 6; cx <= pz.maxX - 6; cx += 6.5) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.68, 10), coneMat);
        cone.position.set(cx, 0.34, pzCz - 4.5);
        worldGroup.add(cone);
        obstacles.push({ x: cx, z: pzCz - 4.5, radius: 0.36, isParkingCone: true });
    }

    // F. OKUL (+182, -104) inside NE School Ring
    const sch = CITY_MAP.landmarks.school;
    const brickMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
    addBuildingBlock(sch.x - 14, sch.z + 6, 32, 16, 9.2, brickMat, darkSlateMat, "OKUL", "#0284c7");
    const trackMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(26, 42),
        new THREE.MeshBasicMaterial({ map: createTrackTexture() })
    );
    trackMesh.rotation.x = -Math.PI / 2;
    trackMesh.position.set(sch.x + 24, 0.02, sch.z - 8);
    worldGroup.add(trackMesh);
    for (let b = 0; b < 3; b++) {
        const bus = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.6, 7.2), yellowMat);
        bus.position.set(sch.x - 24 + b * 4.5, 1.3, sch.z + 21);
        worldGroup.add(bus);
    }

    // G. POSTANE (+116, -2)
    const pst = CITY_MAP.landmarks.postOffice;
    addBuildingBlock(pst.x, pst.z, 26, 15, 7.4, concreteMat, yellowMat, "POSTANE", "#d97706");
    for (let v = 0; v < 3; v++) {
        const van = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 4.4), yellowMat);
        van.position.set(pst.x - 8 + v * 5, 1.0, pst.z + 11);
        worldGroup.add(van);
    }

    // H. ITFAIYE (-24, +96) west of south river bend
    const fire = CITY_MAP.landmarks.fireStation;
    addBuildingBlock(fire.x, fire.z, 24, 15, 8.2, redMat, darkSlateMat, "İTFAİYE", "#b91c1c");

    // I. BENZIN ISTASYONU / OTOPETROL (+214, +88) beside SE Roundabout
    const fs = CITY_MAP.fuelStation;
    const fsCx = (fs.minX + fs.maxX) * 0.5;
    const fsCz = (fs.minZ + fs.maxZ) * 0.5;
    const fsPad = new THREE.Mesh(new THREE.PlaneGeometry(fs.maxX - fs.minX, fs.maxZ - fs.minZ + 14), asphaltFlatMat);
    fsPad.rotation.x = -Math.PI / 2;
    fsPad.position.set(fsCx, 0.018, fsCz + 6);
    worldGroup.add(fsPad);

    const fsGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.3 });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(32, 0.85, 15), whiteMat);
    canopy.position.set(fsCx, 5.2, 92);
    const canopyFascia = new THREE.Mesh(new THREE.BoxGeometry(32.2, 0.55, 15.2), fsGreenMat);
    canopyFascia.position.set(fsCx, 5.75, 92);
    worldGroup.add(canopy, canopyFascia);

    const petroSign = new THREE.Mesh(
        new THREE.BoxGeometry(14, 2.2, 0.35),
        new THREE.MeshBasicMaterial({ map: createBillboardTexture("BENZİN · OTOPETROL", "#15803d") })
    );
    petroSign.position.set(fsCx, 7.1, 99.6);
    worldGroup.add(petroSign);

    for (const p of fs.pumps) {
        const island = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 5.8), concreteMat);
        island.position.set(p.x, 0.14, p.z);
        const disp = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.0, 0.9), fsGreenMat);
        disp.position.set(p.x, 1.3, p.z);
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 5.1, 10), whiteMat);
        pillar.position.set(p.x, 2.55, p.z - 2.0);
        worldGroup.add(island, disp, pillar);
        obstacles.push({ x: p.x, z: p.z, radius: 1.5 });
    }
    addBuildingBlock(fsCx, 72, 16, 10, 4.8, concreteMat, fsGreenMat);

    // J. EVLER / KONUTLAR (safe placement checked against roads & river)
    const houseColors = [0xf8fafc, 0xfef3c7, 0xdbeafe, 0xfecdd3];
    const roofColors = [0x9a3412, 0x334155, 0x7c2d12, 0x475569];
    const addHouse = (hx, hz, idx) => {
        if (isNearRoadOrRiver(hx, hz, 8)) return;
        const hMat = new THREE.MeshStandardMaterial({ color: houseColors[idx % houseColors.length], roughness: 0.8 });
        const rMat = new THREE.MeshStandardMaterial({ color: roofColors[idx % roofColors.length], roughness: 0.7 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.4, 8.2), hMat);
        base.position.set(hx, 2.2, hz);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.8, 4), rMat);
        roof.position.set(hx, 5.8, hz);
        roof.rotation.y = Math.PI / 4;
        worldGroup.add(base, roof);
        obstacles.push({ x: hx, z: hz, radius: 5.2 });
    };

    let hIdx = 0;
    for (let x = -230; x <= -40; x += 28) {
        for (let z = 82; z <= 184; z += 26) {
            addHouse(x, z, hIdx++);
        }
    }
    for (let x = -265; x <= 265; x += 32) {
        addHouse(x, -184, hIdx++);
        addHouse(x, 184, hIdx++);
    }
    for (let z = -140; z <= 60; z += 30) {
        addHouse(-266, z, hIdx++);
        addHouse(264, z, hIdx++);
    }

    // Lush City Trees safely placed outside road corridors & river
    for (let x = -260; x <= 260; x += 24) {
        for (let z = -185; z <= 185; z += 24) {
            if (((Math.abs(x * 13 + z * 7)) % 5) === 0 && !isNearRoadOrRiver(x, z, 9)) {
                addTree(x, z, 0.95);
            }
        }
    }

    scene.add(worldGroup);

    function updateTrafficLights(dt) {
        for (const tl of trafficLights) {
            tl.timer = (tl.timer + dt) % 22;
            let nextState = "green";
            if (tl.timer >= 11 && tl.timer < 13.5) nextState = "amber";
            else if (tl.timer >= 13.5) nextState = "red";

            if (nextState !== tl.state) {
                tl.state = nextState;
                tl.redMat.emissive.setHex(nextState === "red" ? 0xef4444 : 0x000000);
                tl.redMat.emissiveIntensity = nextState === "red" ? 2.2 : 0;
                tl.amberMat.emissive.setHex(nextState === "amber" ? 0xf59e0b : 0x000000);
                tl.amberMat.emissiveIntensity = nextState === "amber" ? 2.0 : 0;
                tl.greenMat.emissive.setHex(nextState === "green" ? 0x22c55e : 0x000000);
                tl.greenMat.emissiveIntensity = nextState === "green" ? 1.8 : 0;
            }
        }
    }

    return {
        worldGroup,
        skyMesh,
        obstacles,
        trafficLights,
        updateTrafficLights
    };
}
