import * as THREE from "../../vendor/three/three.module.js";
import { CIRCUIT, HIGHWAY } from "./constants.js";

function createRoadTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#262930";
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4200; i++) {
        const x = (i * 73) % 512;
        const y = (i * 197) % 512;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.08)";
        ctx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 14, 512, 6);
    ctx.fillRect(0, 492, 512, 6);

    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, 248, 512, 5);
    ctx.fillRect(0, 259, 512, 5);

    ctx.fillStyle = "#f1f5f9";
    for (let x = 20; x < 512; x += 128) {
        ctx.fillRect(x, 132, 64, 6);
        ctx.fillRect(x, 374, 64, 6);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
}

function createHighwayRoadTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#1f242c";
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4200; i++) {
        const x = (i * 79) % 512;
        const y = (i * 181) % 512;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.09)";
        ctx.fillRect(x, y, 2, 2);
    }

    // Outer shoulder solid white lines
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 16, 512, 6);
    ctx.fillRect(0, 490, 512, 6);

    // Center median double yellow line under Jersey barrier
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, 249, 512, 5);
    ctx.fillRect(0, 258, 512, 5);

    // 3 lanes per side: dashes at 1/3 and 2/3 of each half (y=96, 174 and y=338, 416)
    ctx.fillStyle = "#f1f5f9";
    for (let x = 24; x < 512; x += 128) {
        ctx.fillRect(x, 94, 58, 5);
        ctx.fillRect(x, 172, 58, 5);
        ctx.fillRect(x, 336, 58, 5);
        ctx.fillRect(x, 414, 58, 5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
}

function createSignTexture(text, bgColor, fgColor, borderColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);

    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    ctx.fillStyle = fgColor;
    ctx.font = "700 44px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 67);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createParkingSignTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(8, 8, 112, 112);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 104, 104);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 72px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("P", 64, 68);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createGantryBoardTexture(title, subtitle, bgColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 144);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 42px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, 256, 68);
    ctx.fillStyle = "#fde047";
    ctx.font = "700 28px Inter, Arial, sans-serif";
    ctx.fillText(subtitle, 256, 118);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createTotemTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(0, 0, 256, 130);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 122, 256, 12);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 34px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OTOPETROL", 128, 78);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText("KURŞUNSUZ 95", 128, 200);
    ctx.fillStyle = "#22c55e";
    ctx.font = "800 44px Consolas, monospace";
    ctx.fillText("43.20 TL", 128, 255);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText("MOTORİN", 128, 340);
    ctx.fillStyle = "#eab308";
    ctx.font = "800 44px Consolas, monospace";
    ctx.fillText("42.80 TL", 128, 395);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "700 20px Inter, Arial, sans-serif";
    ctx.fillText("24 SAAT AÇIK", 128, 468);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

export function buildWorld(scene) {
    const worldGroup = new THREE.Group();
    const obstacles = [];
    const trafficLights = [];

    // Sky Dome (centered dynamically on player in simEngine.js)
    const skyGeo = new THREE.SphereGeometry(720, 24, 16);
    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 512;
    skyCanvas.height = 256;
    const sctx = skyCanvas.getContext("2d");
    const grad = sctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#648cb4");
    grad.addColorStop(0.38, "#9fb8d1");
    grad.addColorStop(0.54, "#cfd9e4");
    grad.addColorStop(1.0, "#e2e8f0");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 36; i++) {
        const cx = (i * 89) % 512;
        const cy = 48 + ((i * 37) % 72);
        const rx = 28 + (i % 4) * 14;
        const ry = 8 + (i % 3) * 4;
        sctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.34)" : "rgba(226,232,240,0.28)";
        sctx.beginPath();
        sctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        sctx.fill();
    }
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    worldGroup.add(skyMesh);

    // Enlarged Ground Terrain covering both City + O-4 Motorway
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x3b473a, roughness: 0.96, metalness: 0.0 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(980, 820), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.04, -150);
    ground.receiveShadow = true;
    worldGroup.add(ground);

    const roadTexBase = createRoadTexture();
    const hwyTexBase = createHighwayRoadTexture();

    const createRoadMat = (baseTex, repX) => {
        const m = new THREE.MeshStandardMaterial({ map: baseTex.clone(), roughness: 0.85, metalness: 0.05 });
        m.map.needsUpdate = true;
        m.map.repeat.set(repX, 1);
        return m;
    };

    const roadMatStraightX = createRoadMat(roadTexBase, 18);
    const roadMatStraightZ = createRoadMat(roadTexBase, 7);
    const cornerMat = createRoadMat(roadTexBase, 8);
    const rampMat = createRoadMat(roadTexBase, 8);

    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
    const curbWallMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92, side: THREE.DoubleSide });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    const buildArcStrip = (c, r0, r1, yTop, mat, segs = 48) => {
        const positions = [];
        const uvs = [];
        const indices = [];
        for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const ang = c.start + (c.end - c.start) * t;
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            positions.push(c.cx + cos * r0, yTop, c.cz + sin * r0);
            positions.push(c.cx + cos * r1, yTop, c.cz + sin * r1);
            uvs.push(t, 0);
            uvs.push(t, 1);
            if (i < segs) {
                const a = i * 2;
                indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, mat);
        mesh.receiveShadow = true;
        worldGroup.add(mesh);
    };

    const buildCurbWall = (c, radius, segs = 48) => {
        const positions = [];
        const indices = [];
        for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const ang = c.start + (c.end - c.start) * t;
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            positions.push(c.cx + cos * radius, 0.0, c.cz + sin * radius);
            positions.push(c.cx + cos * radius, 0.14, c.cz + sin * radius);
            if (i < segs) {
                const a = i * 2;
                indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        worldGroup.add(new THREE.Mesh(geo, curbWallMat));
    };

    const createChevronTexture = () => {
        const c = document.createElement("canvas");
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#facc15";
        ctx.fillRect(0, 0, 64, 64);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(18, 12);
        ctx.lineTo(44, 32);
        ctx.lineTo(18, 52);
        ctx.stroke();
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    };
    const chevronMat = new THREE.MeshBasicMaterial({ map: createChevronTexture(), side: THREE.DoubleSide });

    // =========================================================================
    // 1. CITY BOULEVARD LOOP
    // =========================================================================
    const roadW = CIRCUIT.roadHalfWidth * 2; // 14.8m
    const straightXLen = CIRCUIT.halfX * 2; // 230m
    const straightZLen = CIRCUIT.halfZ * 2; // 84m
    const offsetStraight = CIRCUIT.halfZ + CIRCUIT.cornerRadius; // 104m
    const offsetSide = CIRCUIT.halfX + CIRCUIT.cornerRadius; // 177m

    const placeRoadPlane = (w, d, mat, x, y, z, rotZ = 0) => {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.rotation.z = rotZ;
        mesh.position.set(x, y, z);
        mesh.receiveShadow = true;
        worldGroup.add(mesh);
    };

    placeRoadPlane(straightXLen, roadW, roadMatStraightX, 0, 0.01, -offsetStraight, 0);
    placeRoadPlane(straightXLen, roadW, roadMatStraightX, 0, 0.01, offsetStraight, Math.PI);
    placeRoadPlane(straightZLen, roadW, roadMatStraightZ, offsetSide, 0.01, 0, -Math.PI / 2);
    placeRoadPlane(straightZLen, roadW, roadMatStraightZ, -offsetSide, 0.01, 0, Math.PI / 2);

    const innerR = CIRCUIT.cornerRadius - CIRCUIT.roadHalfWidth;
    const outerR = CIRCUIT.cornerRadius + CIRCUIT.roadHalfWidth;
    const cityCorners = [
        { cx: CIRCUIT.halfX, cz: -CIRCUIT.halfZ, start: -Math.PI / 2, end: 0 },
        { cx: CIRCUIT.halfX, cz: CIRCUIT.halfZ, start: 0, end: Math.PI / 2 },
        { cx: -CIRCUIT.halfX, cz: CIRCUIT.halfZ, start: Math.PI / 2, end: Math.PI },
        { cx: -CIRCUIT.halfX, cz: -CIRCUIT.halfZ, start: Math.PI, end: Math.PI * 1.5 }
    ];

    for (const c of cityCorners) {
        buildArcStrip(c, innerR, outerR, 0.01, cornerMat, 48);
        buildArcStrip(c, innerR - 3.0, innerR, 0.14, curbMat, 48);
        buildArcStrip(c, outerR, outerR + 3.0, 0.14, curbMat, 48);
        buildCurbWall(c, innerR, 48);
        buildCurbWall(c, outerR, 48);

        for (let k = 1; k <= 5; k++) {
            const ang = c.start + ((c.end - c.start) * k) / 6;
            const sx = c.cx + Math.cos(ang) * (outerR + 1.4);
            const sz = c.cz + Math.sin(ang) * (outerR + 1.4);
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6), poleMat);
            post.position.set(sx, 0.75, sz);
            const board = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), chevronMat);
            board.position.set(sx, 1.7, sz);
            board.rotation.y = Math.PI - ang;
            worldGroup.add(post, board);
        }
    }

    const addCurb = (x, z, w, d) => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), curbMat);
        curb.position.set(x, 0.06, z);
        curb.receiveShadow = true;
        worldGroup.add(curb);
    };
    // North outer curb leaves gaps at x=70..86 (East Ramp) and x=-86..-70 (West Ramp)
    addCurb(-100.5, -offsetStraight - roadW / 2 - 1.5, 29, 3.0);
    addCurb(0, -offsetStraight - roadW / 2 - 1.5, 140, 3.0);
    addCurb(100.5, -offsetStraight - roadW / 2 - 1.5, 29, 3.0);

    addCurb(0, -offsetStraight + roadW / 2 + 1.5, straightXLen, 3.0);
    addCurb(0, offsetStraight - roadW / 2 - 1.5, straightXLen, 3.0);
    // South outer curb leaves gap for parking bay entrance (-48 .. +38)
    addCurb(-81.5, offsetStraight + roadW / 2 + 1.5, 67, 3.0);
    addCurb(76.5, offsetStraight + roadW / 2 + 1.5, 77, 3.0);
    addCurb(offsetSide + roadW / 2 + 1.5, 0, 3.0, straightZLen);
    addCurb(offsetSide - roadW / 2 - 1.5, 0, 3.0, straightZLen);
    addCurb(-offsetSide - roadW / 2 - 1.5, 0, 3.0, straightZLen);
    addCurb(-offsetSide + roadW / 2 + 1.5, 0, 3.0, straightZLen);

    // =========================================================================
    // 2. HIGHWAY CONNECTOR RAMPS (East x=+78 & West x=-78)
    // =========================================================================
    const rampLen = HIGHWAY.ramps.maxZ - HIGHWAY.ramps.minZ; // 114m
    const rampMidZ = (HIGHWAY.ramps.maxZ + HIGHWAY.ramps.minZ) / 2; // -162
    const rampW = HIGHWAY.ramps.halfWidth * 2;
    for (const rx of [HIGHWAY.ramps.westX, HIGHWAY.ramps.eastX]) {
        placeRoadPlane(rampLen, rampW, rampMat, rx, 0.012, rampMidZ, Math.PI / 2);
        addCurb(rx - rampW / 2 - 1.2, rampMidZ, 2.4, rampLen - 12);
        addCurb(rx + rampW / 2 + 1.2, rampMidZ, 2.4, rampLen - 12);
    }

    // Green Turkish Motorway Sign Gantries at Ramp Approaches & Motorway Exits
    const addHighwayGantry = (x, z, rotY, title, sub, bg = "#15803d") => {
        const g = new THREE.Group();
        const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 6.8, 10), poleMat);
        postL.position.set(-7.8, 3.4, 0);
        const postR = postL.clone();
        postR.position.x = 7.8;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.24, 0.24), poleMat);
        beam.position.set(0, 6.6, 0);
        const board = new THREE.Mesh(
            new THREE.BoxGeometry(6.8, 2.1, 0.16),
            new THREE.MeshBasicMaterial({ map: createGantryBoardTexture(title, sub, bg) })
        );
        board.position.set(0, 5.7, 0);
        g.add(postL, postR, beam, board);
        g.position.set(x, 0, z);
        g.rotation.y = rotY;
        worldGroup.add(g);
    };

    // City -> East Ramp entrance sign facing Eastbound City drivers
    addHighwayGantry(64, -offsetStraight + 4, -Math.PI / 2, "O-4 OTOYOL 120", "AKARYAKIT  ↗", "#15803d");
    // Highway -> West Ramp exit sign facing Westbound Motorway drivers
    addHighwayGantry(-62, -226, Math.PI / 2, "ŞEHİR MERKEZİ", "ÇIKIŞ  50  ↘", "#1d4ed8");
    // Highway -> Fuel Station approach gantry facing Eastbound Motorway drivers
    addHighwayGantry(96, -214, -Math.PI / 2, "OTOPETROL", "SAĞDAN ÇIKIŞ  200m  ↘", "#15803d");

    // =========================================================================
    // 3. 6-LANE O-4 MOTORWAY LOOP (z=-220..-400, x=±310)
    // =========================================================================
    const hwyRoadW = HIGHWAY.roadHalfWidth * 2; // 22.8m
    const hwyStraightX = HIGHWAY.halfX * 2; // 480m
    const hwyStraightZ = HIGHWAY.halfZ * 2; // 40m
    const hwyOffsetZ = HIGHWAY.halfZ + HIGHWAY.cornerRadius; // 90m -> South=-220, North=-400
    const hwyOffsetX = HIGHWAY.halfX + HIGHWAY.cornerRadius; // 310m

    const hwyMatX = createRoadMat(hwyTexBase, 34);
    const hwyMatZ = createRoadMat(hwyTexBase, 4);
    const hwyCornerMat = createRoadMat(hwyTexBase, 10);

    placeRoadPlane(hwyStraightX, hwyRoadW, hwyMatX, HIGHWAY.centerX, 0.011, HIGHWAY.centerZ - hwyOffsetZ, 0);
    placeRoadPlane(hwyStraightX, hwyRoadW, hwyMatX, HIGHWAY.centerX, 0.011, HIGHWAY.centerZ + hwyOffsetZ, Math.PI);
    placeRoadPlane(hwyStraightZ, hwyRoadW, hwyMatZ, HIGHWAY.centerX + hwyOffsetX, 0.011, HIGHWAY.centerZ, -Math.PI / 2);
    placeRoadPlane(hwyStraightZ, hwyRoadW, hwyMatZ, HIGHWAY.centerX - hwyOffsetX, 0.011, HIGHWAY.centerZ, Math.PI / 2);

    const hwyInnerR = HIGHWAY.cornerRadius - HIGHWAY.roadHalfWidth;
    const hwyOuterR = HIGHWAY.cornerRadius + HIGHWAY.roadHalfWidth;
    const hwyCorners = [
        { cx: HIGHWAY.centerX + HIGHWAY.halfX, cz: HIGHWAY.centerZ - HIGHWAY.halfZ, start: -Math.PI / 2, end: 0 },
        { cx: HIGHWAY.centerX + HIGHWAY.halfX, cz: HIGHWAY.centerZ + HIGHWAY.halfZ, start: 0, end: Math.PI / 2 },
        { cx: HIGHWAY.centerX - HIGHWAY.halfX, cz: HIGHWAY.centerZ + HIGHWAY.halfZ, start: Math.PI / 2, end: Math.PI },
        { cx: HIGHWAY.centerX - HIGHWAY.halfX, cz: HIGHWAY.centerZ - HIGHWAY.halfZ, start: Math.PI, end: Math.PI * 1.5 }
    ];

    const barrierMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.78 });
    for (const c of hwyCorners) {
        buildArcStrip(c, hwyInnerR, hwyOuterR, 0.011, hwyCornerMat, 48);
        buildArcStrip(c, hwyInnerR - 2.5, hwyInnerR, 0.14, curbMat, 48);
        buildArcStrip(c, hwyOuterR, hwyOuterR + 2.5, 0.14, curbMat, 48);
        // Center Jersey barrier arc along HIGHWAY.cornerRadius
        buildArcStrip(c, HIGHWAY.cornerRadius - 0.35, HIGHWAY.cornerRadius + 0.35, 0.68, barrierMat, 40);
    }

    // Center concrete Jersey barrier along straight motorway halves
    const addBarrier = (x, z, w, d) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.72, d), barrierMat);
        b.position.set(x, 0.36, z);
        b.castShadow = true;
        worldGroup.add(b);
        if (w > d) {
            for (let bx = x - w / 2 + 12; bx <= x + w / 2 - 12; bx += 24) {
                obstacles.push({ x: bx, z, radius: 0.45 });
            }
        }
    };
    addBarrier(0, HIGHWAY.centerZ - hwyOffsetZ, hwyStraightX, 0.65);
    addBarrier(0, HIGHWAY.centerZ + hwyOffsetZ, hwyStraightX, 0.65);
    addBarrier(hwyOffsetX, HIGHWAY.centerZ, 0.65, hwyStraightZ);
    addBarrier(-hwyOffsetX, HIGHWAY.centerZ, 0.65, hwyStraightZ);

    // Metallic Motorway Outer Shoulder Guardrails (with openings at ramps & fuel station)
    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.35 });
    const addGuardrail = (x, z, w, d) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), railMat);
        rail.position.set(x, 0.42, z);
        worldGroup.add(rail);
    };
    const hwySouthOuterZ = HIGHWAY.centerZ + hwyOffsetZ + HIGHWAY.roadHalfWidth + 0.6; // -208.0
    addGuardrail(-164, hwySouthOuterZ, 148, 0.25); // -240..-90 (gap for West ramp -86..-70)
    addGuardrail(-1, hwySouthOuterZ, 134, 0.25);  // -68..+66 (gap for East ramp 70..86)
    addGuardrail(98, hwySouthOuterZ, 20, 0.25);   // 88..108 (gap for Fuel Station 112..174)
    addGuardrail(208, hwySouthOuterZ, 64, 0.25);  // 176..240
    addGuardrail(0, HIGHWAY.centerZ - hwyOffsetZ - HIGHWAY.roadHalfWidth - 0.6, hwyStraightX, 0.25);

    // =========================================================================
    // 4. 3D PETROL STATION ("OTOPETROL") AT x:112..174, z:-209..-174
    // =========================================================================
    const fs = HIGHWAY.fuelStation;
    const fsW = fs.maxX - fs.minX; // 62m
    const fsD = fs.maxZ - fs.minZ; // 35m
    const fsCx = (fs.minX + fs.maxX) / 2; // 143
    const fsCz = (fs.minZ + fs.maxZ) / 2; // -191.5

    const apronMat = new THREE.MeshStandardMaterial({ color: 0x333945, roughness: 0.85 });
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(fsW, fsD), apronMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(fsCx, 0.015, fsCz);
    apron.receiveShadow = true;
    worldGroup.add(apron);

    // Yellow entry/exit guide strips on apron
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const greenBayMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const guideIn = new THREE.Mesh(new THREE.PlaneGeometry(fsW - 6, 0.20), yellowLineMat);
    guideIn.rotation.x = -Math.PI / 2;
    guideIn.position.set(fsCx, 0.022, fs.minZ + 2.5);
    worldGroup.add(guideIn);

    // Tall Illuminated Price Totem at Station Entry (x=116, z=-202)
    const totem = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 6.2, 0.6),
        new THREE.MeshBasicMaterial({ map: createTotemTexture() })
    );
    totem.position.set(116, 3.1, -202);
    worldGroup.add(totem);
    obstacles.push({ x: 116, z: -202, radius: 1.0 });

    // Station Canopy (Red & Amber accented roof supported by 4 columns)
    const canopyRoof = new THREE.Mesh(
        new THREE.BoxGeometry(30, 0.65, 13),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    canopyRoof.position.set(144, 5.1, -191);
    canopyRoof.castShadow = true;
    const canopyFascia = new THREE.Mesh(
        new THREE.BoxGeometry(30.3, 0.42, 13.3),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35 })
    );
    canopyFascia.position.set(144, 5.25, -191);
    const canopyStripe = new THREE.Mesh(
        new THREE.BoxGeometry(30.4, 0.14, 13.4),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    canopyStripe.position.set(144, 4.96, -191);
    worldGroup.add(canopyRoof, canopyFascia, canopyStripe);

    // Warm Canopy Downlight
    const stationLight = new THREE.PointLight(0xfffbeb, 2.2, 42);
    stationLight.position.set(144, 4.5, -191);
    worldGroup.add(stationLight);

    for (const [px, pz] of [[131, -195.5], [157, -195.5], [131, -186.5], [157, -186.5]]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 4.9, 10), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4 }));
        col.position.set(px, 2.45, pz);
        worldGroup.add(col);
        obstacles.push({ x: px, z: pz, radius: 0.45 });
    }

    // Two Pump Islands (Pompa 1 at x=136, Pompa 2 at x=152; stop bays beside them at z=-191)
    const pumpBodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    const pumpScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const hoseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
    for (const p of fs.pumps) {
        // Concrete island kerb north of pump stop lane (z=-194.2) so driver pulls beside at z=-191
        const island = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 1.4), curbMat);
        island.position.set(p.x, 0.09, -194.2);
        const dispenser = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.85, 0.75), pumpBodyMat);
        dispenser.position.set(p.x, 1.0, -194.2);
        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.36, 0.80), pumpScreenMat);
        screen.position.set(p.x, 1.38, -194.2);
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), hoseMat);
        nozzle.position.set(p.x + 0.62, 1.05, -194.0);
        nozzle.rotation.z = 0.25;
        worldGroup.add(island, dispenser, screen, nozzle);
        obstacles.push({ x: p.x, z: -194.2, radius: 1.05 });

        // Glowing Green Stop Target Box in the refueling lane (z=-191)
        const bayBox = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.85, 4), greenBayMat);
        bayBox.rotation.x = -Math.PI / 2;
        bayBox.rotation.z = Math.PI / 4;
        bayBox.position.set(p.x, 0.025, p.z);
        worldGroup.add(bayBox);
    }

    // Convenience Market Building behind canopy (z=-179)
    const market = new THREE.Mesh(new THREE.BoxGeometry(22, 4.2, 8.5), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 }));
    market.position.set(144, 2.1, -179);
    market.castShadow = true;
    const marketGlass = new THREE.Mesh(new THREE.BoxGeometry(14, 2.5, 0.15), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 }));
    marketGlass.position.set(144, 1.5, -183.3);
    const marketSign = new THREE.Mesh(new THREE.BoxGeometry(16, 0.8, 0.2), new THREE.MeshBasicMaterial({ map: createGantryBoardTexture("MARKET • KAFE", "OTOPETROL", "#0f172a") }));
    marketSign.position.set(144, 3.6, -183.35);
    worldGroup.add(market, marketGlass, marketSign);
    obstacles.push({ x: 144, z: -179, radius: 6.0 });

    // =========================================================================
    // 5. PARKING PRACTICE LOT, TRAFFIC LIGHTS, SIGNS & CITYSCAPE
    // =========================================================================
    const lotMat = new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.88 });
    const lotW = CIRCUIT.parkingZone.maxX - CIRCUIT.parkingZone.minX;
    const lotD = CIRCUIT.parkingZone.maxZ - CIRCUIT.parkingZone.minZ;
    const lotMesh = new THREE.Mesh(new THREE.PlaneGeometry(lotW, lotD), lotMat);
    lotMesh.rotation.x = -Math.PI / 2;
    lotMesh.position.set((CIRCUIT.parkingZone.minX + CIRCUIT.parkingZone.maxX) / 2, 0.012, (CIRCUIT.parkingZone.minZ + CIRCUIT.parkingZone.maxZ) / 2);
    lotMesh.receiveShadow = true;
    worldGroup.add(lotMesh);

    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    const coneWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const pLotZ = CIRCUIT.parkingZone.minZ;
    for (let i = 0; i < 5; i++) {
        const lineX = -18 + i * 3.2;
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 5.4), yellowLineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(lineX, 0.018, pLotZ + 17.4);
        worldGroup.add(line);

        const coneGroup = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.36), coneMat);
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 10), coneMat);
        body.position.y = 0.29;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.12, 10), coneWhiteMat);
        band.position.y = 0.31;
        coneGroup.add(base, body, band);
        coneGroup.position.set(lineX, 0.02, pLotZ + 20.8);
        worldGroup.add(coneGroup);
        obstacles.push({ x: lineX, z: pLotZ + 20.8, radius: 0.28, isParkingCone: true });
    }

    for (let i = 0; i < 2; i++) {
        const bx = -38 + i * 7.2;
        const pLine = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 2.7), yellowLineMat);
        pLine.rotation.x = -Math.PI / 2;
        pLine.position.set(bx, 0.018, pLotZ + 16.1);
        worldGroup.add(pLine);
    }
    const pBack = new THREE.Mesh(new THREE.PlaneGeometry(14.4, 0.14), yellowLineMat);
    pBack.rotation.x = -Math.PI / 2;
    pBack.position.set(-30.8, 0.018, pLotZ + 17.6);
    worldGroup.add(pBack);

    // Signalized City Intersections
    for (const inter of CIRCUIT.intersections) {
        const halfRoadW = roadW / 2 - 0.5;
        const cwStopLine = new THREE.Mesh(new THREE.PlaneGeometry(0.45, halfRoadW), stripeMat);
        cwStopLine.rotation.x = -Math.PI / 2;
        cwStopLine.position.set(inter.stopX, 0.02, inter.z + (roadW / 4) * inter.cwDir);
        worldGroup.add(cwStopLine);

        const ccwStopLine = new THREE.Mesh(new THREE.PlaneGeometry(0.45, halfRoadW), stripeMat);
        ccwStopLine.rotation.x = -Math.PI / 2;
        ccwStopLine.position.set(inter.ccwStopX, 0.02, inter.z - (roadW / 4) * inter.cwDir);
        worldGroup.add(ccwStopLine);

        for (let s = -5.5; s <= 5.5; s += 1.4) {
            const zebra = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.65), stripeMat);
            zebra.rotation.x = -Math.PI / 2;
            zebra.position.set(inter.x, 0.02, inter.z + s);
            worldGroup.add(zebra);
        }

        const curbZ = inter.z + (roadW / 2 + 1.2) * inter.cwDir;
        const headZ = inter.z + 3.2 * inter.cwDir;
        const armZ = (curbZ + headZ) / 2;
        const armLen = Math.abs(curbZ - headZ) + 1.2;

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 10), poleMat);
        pole.position.set(inter.x + 2 * inter.cwDir, 3.1, curbZ);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, armLen), poleMat);
        arm.position.set(inter.x + 2 * inter.cwDir, 5.9, armZ);
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.35, 0.45), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
        housing.position.set(inter.x + 2 * inter.cwDir, 5.2, headZ);

        const redMat = new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0x000000 });
        const amberMat = new THREE.MeshStandardMaterial({ color: 0x451a03, emissive: 0x000000 });
        const greenMat = new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 1.8 });

        const addBulb = (yOff, mat) => {
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat);
            bulb.position.set(inter.x + 2 * inter.cwDir - 0.2 * inter.cwDir, 5.2 + yOff, headZ);
            worldGroup.add(bulb);
        };
        addBulb(0.4, redMat);
        addBulb(0.0, amberMat);
        addBulb(-0.4, greenMat);

        worldGroup.add(pole, arm, housing);
        trafficLights.push({
            id: inter.id,
            x: inter.x,
            z: inter.z,
            stopX: inter.stopX,
            ccwStopX: inter.ccwStopX,
            cwDir: inter.cwDir,
            state: "green",
            timer: inter.id === "north" ? 0 : 11,
            redMat,
            amberMat,
            greenMat
        });
    }

    // Road Signs
    const addRoadSign = (x, z, tex, rotY) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.15, 8), poleMat);
        post.position.set(x, 1.075, z);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.46, 20), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
        face.position.set(x, 2.55, z);
        face.rotation.y = rotY;
        worldGroup.add(post, face);
    };

    const tex120 = createSignTexture("120", "#ffffff", "#0f172a", "#dc2626");
    const tex70 = createSignTexture("70", "#ffffff", "#0f172a", "#dc2626");
    const tex50 = createSignTexture("50", "#ffffff", "#0f172a", "#dc2626");
    const texP = createParkingSignTexture();
    addRoadSign(-40, -offsetStraight + roadW / 2 + 1.2, tex70, -Math.PI / 2);
    addRoadSign(65, -offsetStraight + roadW / 2 + 1.2, tex50, -Math.PI / 2);
    addRoadSign(25, offsetStraight + roadW / 2 + 1.2, texP, Math.PI / 2);
    addRoadSign(-80, -208, tex120, -Math.PI / 2);
    addRoadSign(50, -208, tex120, -Math.PI / 2);

    // Buildings & Trees (keeping ramp corridors x:±60..±96 & fuel station x:110..178 clear)
    const facadeColors = [0xd6d3d1, 0xcbd5e1, 0xe7d8c9, 0x94a3b8, 0xb8a398];
    const windowMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.25, metalness: 0.4 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2f5e36, roughness: 0.85 });

    const placeBuilding = (x, z, w, h, d, colorHex) => {
        const bldg = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.88 })
        );
        bldg.position.set(x, h / 2, z);
        bldg.castShadow = true;
        bldg.receiveShadow = true;
        worldGroup.add(bldg);

        for (let wy = 4; wy < h - 2; wy += 4.2) {
            const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 1.4, d + 0.12), windowMat);
            strip.position.set(x, wy, z);
            worldGroup.add(strip);
        }
        obstacles.push({ x, z, radius: Math.max(w, d) * 0.52 });
    };

    for (let i = -80; i <= 80; i += 40) {
        const c1 = facadeColors[Math.abs(i / 40) % facadeColors.length];
        placeBuilding(i, -26, 22, 16 + (Math.abs(i) % 12), 18, c1);
        placeBuilding(i, 26, 22, 14 + (Math.abs(i + 12) % 14), 18, c1);
    }

    for (let i = -105; i <= 105; i += 42) {
        // Keep ramps (|x| ~ 78) open between City and Highway
        if (Math.abs(Math.abs(i) - 78) > 22) {
            placeBuilding(i, -offsetStraight - 32, 24, 20 + (Math.abs(i) % 16), 20, facadeColors[Math.abs(i) % facadeColors.length]);
        }
        if (i < -60 || i > 56) {
            placeBuilding(i, offsetStraight + 32, 24, 18 + (Math.abs(i) % 14), 20, facadeColors[Math.abs(i + 3) % facadeColors.length]);
        }
    }

    const addTree = (x, z) => {
        const tGroup = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.2, 7), trunkMat);
        trunk.position.y = 1.1;
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 1), foliageMat);
        crown.position.y = 3.2;
        crown.castShadow = true;
        tGroup.add(trunk, crown);
        tGroup.position.set(x, 0, z);
        worldGroup.add(tGroup);
    };

    for (let x = -90; x <= 90; x += 22) {
        addTree(x, -(offsetStraight - 15));
        addTree(x, offsetStraight - 15);
        if (Math.abs(Math.abs(x) - 78) > 14) {
            addTree(x, -(offsetStraight + 15));
        }
    }
    for (let z = -30; z <= 30; z += 20) {
        addTree(-(offsetSide - 15), z);
        addTree(offsetSide - 15, z);
    }

    const addStreetLamp = (x, z, armDirZ) => {
        const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.4, 8), poleMat);
        lampPole.position.set(x, 3.2, z);
        const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 1.8), poleMat);
        lampArm.position.set(x, 6.3, z + armDirZ * 0.8);
        const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.45), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
        lampHead.position.set(x, 6.22, z + armDirZ * 1.6);
        worldGroup.add(lampPole, lampArm, lampHead);
    };
    for (let x = -85; x <= 85; x += 34) {
        if (Math.abs(Math.abs(x) - 78) > 12) {
            addStreetLamp(x, -offsetStraight - roadW / 2 - 1.2, 1);
        }
        addStreetLamp(x, offsetStraight + roadW / 2 + 1.2, -1);
    }

    // Glass Bus Shelter along North Avenue right-hand sidewalk
    const shelterGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.35, roughness: 0.1 });
    const shelterFrameMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4, metalness: 0.4 });
    const shelterGroup = new THREE.Group();
    const sRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.10, 1.6), shelterFrameMat);
    sRoof.position.set(0, 2.55, 0);
    const sBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.4, 0.06), shelterGlassMat);
    sBack.position.set(0, 1.28, 0.68);
    const sSideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 1.4), shelterGlassMat);
    sSideL.position.set(-2.0, 1.28, 0);
    const sSideR = sSideL.clone();
    sSideR.position.x = 2.0;
    const sBench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.45), poleMat);
    sBench.position.set(0, 0.52, 0.35);
    shelterGroup.add(sRoof, sBack, sSideL, sSideR, sBench);
    shelterGroup.position.set(-12, 0.14, -offsetStraight + roadW / 2 + 1.8);
    worldGroup.add(shelterGroup);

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
