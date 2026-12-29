/*=========================================================/
/============[ MAPS / CDCZ.js - SITE-19 ]=================/
/====[ Class-D Containment Zone (Ultra High-Poly) ]========/
/=========================================================*/

(function () {
  "use strict";

  const YELLOW_LINE_Z = -18.5;
  const interactiveDoors = [];
  const cdczGuards = [];

  let blastDoorLeft = null;
  let blastDoorRight = null;
  let blastDoorOpen = false;
  let yellowLineMesh = null;
  let alarmBeaconLight = null;
  let yellowLineBreached = false;

  let basketballMesh = null;
  let basketballVel = new THREE.Vector3();
  let playerHoldingBall = false;
  let courtScore = { home: 0, away: 0 };
  let scoreboardTex = null;
  let scoreboardCanvas = null;
  let activeSeat = null;

  function makeMat(color, roughness = 0.72, metalness = 0.15, extra = {}) {
    return new THREE.MeshStandardMaterial(
      Object.assign({ color, roughness, metalness }, extra)
    );
  }

  function addBox(parent, w, h, d, x, y, z, mat, solid = false) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (solid && typeof window.registerCollider === "function") {
      window.registerCollider(mesh, true);
    }
    return mesh;
  }

  function addCyl(parent, rTop, rBot, h, segs, x, y, z, mat, solid = false) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (solid && typeof window.registerCollider === "function") {
      window.registerCollider(mesh, true);
    }
    return mesh;
  }

  function addSphere(parent, r, wSeg, hSeg, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, wSeg, hSeg), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addTorus(parent, r, tube, rSeg, tSeg, x, y, z, rx, ry, rz, mat) {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, rSeg, tSeg), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function updateScoreboard() {
    if (!scoreboardCanvas || !scoreboardTex) return;
    const ctx = scoreboardCanvas.getContext("2d");
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 120);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 18px monospace";
    ctx.textAlign = "center";
    ctx.fillText("CDCZ REC COURT", 128, 30);
    ctx.fillStyle = "#f97316";
    ctx.font = "bold 46px monospace";
    ctx.fillText(
      `${String(courtScore.home).padStart(2, "0")} - ${String(courtScore.away).padStart(2, "0")}`,
      128,
      88
    );
    scoreboardTex.needsUpdate = true;
  }

  function sitOnChair(seatX, seatY, seatZ, lookX, lookZ) {
    if (activeSeat) {
      standUpFromChair();
      return;
    }
    activeSeat = {
      prevX: Player_X,
      prevY: Player_Y,
      prevZ: Player_Z
    };
    const yaw = Math.atan2(seatX - lookX, seatZ - lookZ);
    window.setPlayerPosition(seatX, seatY, seatZ, yaw);
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast("Seated. Press [E] or [Space] to stand up.", "#38bdf8");
    }
  }

  function standUpFromChair() {
    if (!activeSeat) return;
    window.setPlayerPosition(activeSeat.prevX, 0, activeSeat.prevZ);
    activeSeat = null;
  }

  /* ==========================================================================
     HIGH-POLY FURNITURE BUILDERS (CHAIRS, COUCHES, TABLES, CAMERAS)
     ========================================================================== */
  function buildHighPolyDiningChair(parent, x, z, rotY, lookX, lookZ) {
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);
    chair.rotation.y = rotY;
    parent.add(chair);

    const chromeMat = makeMat(0xd1d5db, 0.22, 0.92);
    const shellMat = makeMat(0xea580c, 0.45, 0.12);
    const cushionMat = makeMat(0x1e293b, 0.85, 0.05);
    const rubberMat = makeMat(0x0f172a, 0.9, 0.05);

    // 4 Tapered Tubular Steel Legs + Rubber Floor Glides + Cross Braces
    const legOffsets = [
      [-0.21, -0.20, -0.05, -0.05],
      [0.21, -0.20, 0.05, -0.05],
      [-0.21, 0.20, -0.05, 0.05],
      [0.21, 0.20, 0.05, 0.05]
    ];
    legOffsets.forEach(([lx, lz, tiltX, tiltZ]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.46, 16), chromeMat);
      leg.position.set(lx, 0.23, lz);
      leg.rotation.set(tiltZ, 0, -tiltX);
      leg.castShadow = true;
      chair.add(leg);
      addCyl(chair, 0.016, 0.018, 0.025, 14, lx * 1.08, 0.012, lz * 1.08, rubberMat, false);
    });
    // Under-seat H-frame crossbars
    addCyl(chair, 0.012, 0.012, 0.40, 12, 0, 0.24, -0.19, chromeMat, false).rotation.z = Math.PI / 2;
    addCyl(chair, 0.012, 0.012, 0.40, 12, 0, 0.24, 0.19, chromeMat, false).rotation.z = Math.PI / 2;
    addCyl(chair, 0.012, 0.012, 0.38, 12, 0, 0.24, 0, chromeMat, false).rotation.x = Math.PI / 2;

    // Molded Ergonomic Seat Pan with Rounded Front Waterfall Lip + Padded Cushion
    addBox(chair, 0.46, 0.035, 0.44, 0, 0.46, 0, shellMat, false);
    const frontLip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 18), shellMat);
    frontLip.rotation.z = Math.PI / 2;
    frontLip.position.set(0, 0.452, 0.22);
    chair.add(frontLip);
    addBox(chair, 0.41, 0.028, 0.38, 0, 0.488, 0.01, cushionMat, false);

    // Dual Curved Spine Uprights
    [-0.14, 0.14].forEach((sx) => {
      const upright = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.46, 16), chromeMat);
      upright.position.set(sx, 0.67, -0.22);
      upright.rotation.x = -0.14;
      upright.castShadow = true;
      chair.add(upright);
    });

    // Contoured Curved Backrest Shell (Cylinder segment) + Lumbar Pad
    const backCurve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.24, 24, 1, true, Math.PI * 0.78, Math.PI * 0.44),
      shellMat
    );
    backCurve.position.set(0, 0.76, 0.13);
    backCurve.rotation.x = -0.12;
    backCurve.castShadow = true;
    chair.add(backCurve);

    const backInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.372, 0.372, 0.22, 24, 1, true, Math.PI * 0.80, Math.PI * 0.40),
      cushionMat
    );
    backInner.position.set(0, 0.76, 0.135);
    backInner.rotation.x = -0.12;
    chair.add(backInner);

    // Tubular Armrests with Molded Pads
    [-0.245, 0.245].forEach((ax) => {
      addCyl(chair, 0.013, 0.013, 0.18, 12, ax, 0.55, 0.12, chromeMat, false);
      addCyl(chair, 0.013, 0.013, 0.18, 12, ax, 0.55, -0.14, chromeMat, false);
      addBox(chair, 0.045, 0.024, 0.32, ax, 0.645, -0.01, rubberMat, false);
    });

    // Interactive invisible hitbox collider for sitting
    const hitbox = addBox(
      chair,
      0.52,
      0.88,
      0.52,
      0,
      0.44,
      0,
      makeMat(0x000000, 1, 0, { transparent: true, opacity: 0 }),
      true
    );
    const sitHandler = () => sitOnChair(x, -0.25, z, lookX, lookZ);
    chair.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = sitHandler;
    });
    hitbox.userData.onInteract = sitHandler;
  }

  function buildHighPolyLoungeSofa(parent, x, z, rotY, lookX, lookZ) {
    const sofa = new THREE.Group();
    sofa.position.set(x, 0, z);
    sofa.rotation.y = rotY;
    parent.add(sofa);

    const frameMat = makeMat(0x1e293b, 0.45, 0.8);
    const cushionMat = makeMat(0xc2410c, 0.82, 0.08);
    const pipingMat = makeMat(0x0f172a, 0.75, 0.1);
    const chromeMat = makeMat(0xcbd5e1, 0.22, 0.92);

    // Heavy Steel Base Plinth & 4 Brushed Legs
    addBox(sofa, 2.24, 0.12, 0.82, 0, 0.18, 0, frameMat, true);
    [
      [-1.02, -0.34], [1.02, -0.34],
      [-1.02, 0.34],  [1.02, 0.34]
    ].forEach(([lx, lz]) => {
      addCyl(sofa, 0.028, 0.022, 0.12, 16, lx, 0.06, lz, chromeMat, false);
    });

    // 3 Individual Plump Seat Cushions with Rounded Front Bolsters
    [-0.71, 0, 0.71].forEach((cx) => {
      addBox(sofa, 0.68, 0.16, 0.72, cx, 0.32, 0.03, cushionMat, false);
      const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.68, 20), cushionMat);
      bolster.rotation.z = Math.PI / 2;
      bolster.position.set(cx, 0.32, 0.39);
      sofa.add(bolster);
      addBox(sofa, 0.68, 0.015, 0.74, cx, 0.245, 0.03, pipingMat, false);

      // Matching Angled Backrest Cushion
      const backCush = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.42, 0.16), cushionMat);
      backCush.position.set(cx, 0.56, -0.27);
      backCush.rotation.x = -0.14;
      backCush.castShadow = true;
      sofa.add(backCush);
    });

    // Steel Back Frame & Padded Bolster Armrests
    addBox(sofa, 2.26, 0.64, 0.10, 0, 0.46, -0.38, frameMat, true);
    [-1.08, 1.08].forEach((ax) => {
      addBox(sofa, 0.14, 0.42, 0.82, ax, 0.35, 0, frameMat, true);
      const armRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.80, 18), cushionMat);
      armRoll.rotation.x = Math.PI / 2;
      armRoll.position.set(ax, 0.58, 0);
      sofa.add(armRoll);
    });

    const sitHandler = () => sitOnChair(x, -0.25, z, lookX, lookZ);
    sofa.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = sitHandler;
    });
  }

  function buildSecurityCamera(parent, x, y, z, rotY) {
    const cam = new THREE.Group();
    cam.position.set(x, y, z);
    cam.rotation.y = rotY;
    parent.add(cam);

    const bodyMat = makeMat(0xe2e8f0, 0.35, 0.5);
    const darkMat = makeMat(0x0f172a, 0.25, 0.8);
    const lensMat = makeMat(0x0284c7, 0.08, 0.95);
    const ledMat = makeMat(0xff1111, 0.2, 0.1, { emissive: new THREE.Color(0xff0000), emissiveIntensity: 2.0 });

    // Wall Bracket & Swivel Joint
    addBox(cam, 0.16, 0.16, 0.04, 0, 0, 0, darkMat, false);
    addCyl(cam, 0.025, 0.025, 0.22, 14, 0, -0.05, 0.10, darkMat, false).rotation.x = Math.PI / 2;
    addSphere(cam, 0.042, 16, 16, 0, -0.06, 0.20, darkMat);

    // Camera Housing + Sun Hood + Glass Lens + Blinking Tally LED
    const head = new THREE.Group();
    head.position.set(0, -0.08, 0.24);
    head.rotation.x = 0.32;
    cam.add(head);

    addBox(head, 0.15, 0.13, 0.32, 0, 0, 0.10, bodyMat, false);
    addBox(head, 0.165, 0.025, 0.36, 0, 0.072, 0.12, bodyMat, false);
    addCyl(head, 0.048, 0.048, 0.06, 20, 0, -0.005, 0.27, darkMat, false).rotation.x = Math.PI / 2;
    addCyl(head, 0.036, 0.036, 0.02, 20, 0, -0.005, 0.295, lensMat, false).rotation.x = Math.PI / 2;
    addSphere(head, 0.012, 10, 10, 0.048, 0.04, 0.265, ledMat);
  }

  /* ==========================================================================
     HIGH-POLY CELL BLOCK (12 CELLS)
     ========================================================================== */
  function buildHighPolyCell(parent, cellNum, xCenter, zCenter, facingDir) {
    const cellGroup = new THREE.Group();
    parent.add(cellGroup);

    const concreteMat = makeMat(0x525866, 0.88, 0.06);
    const trimMat = makeMat(0x27303f, 0.55, 0.5);
    const darkSteelMat = makeMat(0x1f2937, 0.42, 0.82);
    const chromeMat = makeMat(0xcbd5e1, 0.22, 0.92);
    const mattressMat = makeMat(0xd1d5db, 0.9, 0.02);
    const blanketMat = makeMat(0xea580c, 0.85, 0.05);
    const pillowMat = makeMat(0xf8fafc, 0.85, 0.02);

    const cellW = 4.2;
    const cellD = 3.8;
    const cellH = 3.6;
    const backX = xCenter - facingDir * (cellW / 2);
    const frontX = xCenter + facingDir * (cellW / 2);

    // Concrete Walls, Baseboard Trim & Ceiling
    addBox(cellGroup, 0.28, cellH, cellD, backX, cellH / 2, zCenter, concreteMat, true);
    addBox(cellGroup, cellW, cellH, 0.24, xCenter, cellH / 2, zCenter - cellD / 2, concreteMat, true);
    addBox(cellGroup, cellW, cellH, 0.24, xCenter, cellH / 2, zCenter + cellD / 2, concreteMat, true);
    addBox(cellGroup, cellW, 0.25, cellD, xCenter, cellH, zCenter, concreteMat, false);
    addBox(cellGroup, 0.32, 0.14, cellD, backX + facingDir * 0.02, 0.07, zCenter, trimMat, false);

    // Front Wall Pillars + Overhead Door Track Housing
    addBox(cellGroup, 0.28, cellH, 1.15, frontX, cellH / 2, zCenter - 1.32, concreteMat, true);
    addBox(cellGroup, 0.28, cellH, 1.15, frontX, cellH / 2, zCenter + 1.32, concreteMat, true);
    addBox(cellGroup, 0.34, 1.12, 1.52, frontX, 3.04, zCenter, darkSteelMat, true);
    addBox(cellGroup, 0.38, 0.12, 3.6, frontX, 2.48, zCenter, trimMat, false);

    // High-Poly Double Bunk Bed (North Wall — leaves center spawn completely open)
    const bedX = backX + facingDir * 1.15;
    const bedZ = zCenter - 1.28;
    const bedW = 1.95;
    const bedD = 0.92;

    [
      [-bedW / 2, -bedD / 2],
      [bedW / 2, -bedD / 2],
      [-bedW / 2, bedD / 2],
      [bedW / 2, bedD / 2]
    ].forEach(([px, pz]) => {
      addCyl(cellGroup, 0.032, 0.032, 2.08, 16, bedX + px, 1.04, bedZ + pz, darkSteelMat, false);
      addSphere(cellGroup, 0.036, 12, 12, bedX + px, 2.09, bedZ + pz, chromeMat);
    });
    addBox(cellGroup, bedW, 2.05, bedD, bedX, 1.025, bedZ, makeMat(0x000000, 1, 0, { transparent: true, opacity: 0 }), true);

    [0.42, 1.42].forEach((bunkY, tier) => {
      addBox(cellGroup, bedW, 0.07, bedD, bedX, bunkY, bedZ, darkSteelMat, false);
      addBox(cellGroup, bedW - 0.08, 0.12, bedD - 0.08, bedX, bunkY + 0.09, bedZ, mattressMat, false);
      addBox(cellGroup, 0.95, 0.135, bedD - 0.06, bedX + facingDir * 0.35, bunkY + 0.095, bedZ, blanketMat, false);
      addBox(cellGroup, 0.38, 0.095, 0.58, bedX - facingDir * 0.68, bunkY + 0.18, bedZ, pillowMat, false);
      if (tier === 1) {
        addCyl(cellGroup, 0.016, 0.016, bedW - 0.16, 14, bedX, bunkY + 0.34, bedZ + bedD / 2, darkSteelMat, false).rotation.z = Math.PI / 2;
      }
    });

    const ladX = bedX + facingDir * 0.65;
    const ladZ = bedZ + bedD / 2 + 0.04;
    addCyl(cellGroup, 0.02, 0.02, 1.75, 14, ladX - 0.16, 0.88, ladZ, chromeMat, false);
    addCyl(cellGroup, 0.02, 0.02, 1.75, 14, ladX + 0.16, 0.88, ladZ, chromeMat, false);
    for (let r = 0; r < 5; r++) {
      addCyl(cellGroup, 0.015, 0.015, 0.32, 12, ladX, 0.32 + r * 0.32, ladZ, chromeMat, false).rotation.z = Math.PI / 2;
    }

    // High-Poly Stainless Steel Toilet & Integrated Sink Unit (South-Back Corner)
    const unitX = backX + facingDir * 0.42;
    const unitZ = zCenter + 1.25;
    addBox(cellGroup, 0.56, 0.88, 0.52, unitX, 0.44, unitZ, chromeMat, true);
    const bowlX = unitX + facingDir * 0.42;
    addCyl(cellGroup, 0.21, 0.16, 0.42, 24, bowlX, 0.21, unitZ, chromeMat, false);
    addTorus(cellGroup, 0.18, 0.032, 14, 28, bowlX, 0.42, unitZ, Math.PI / 2, 0, 0, chromeMat);
    const waterDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.15, 24),
      makeMat(0x0ea5e9, 0.1, 0.1, { transparent: true, opacity: 0.78 })
    );
    waterDisc.rotation.x = -Math.PI / 2;
    waterDisc.position.set(bowlX, 0.35, unitZ);
    cellGroup.add(waterDisc);
    addCyl(cellGroup, 0.19, 0.14, 0.12, 24, unitX, 0.90, unitZ, makeMat(0x64748b, 0.25, 0.9), false);
    addCyl(cellGroup, 0.018, 0.018, 0.18, 14, unitX - facingDir * 0.16, 0.98, unitZ, chromeMat, false);

    // Overhead Recessed Fluorescent Fixture with Cage
    addBox(
      cellGroup,
      0.38,
      0.06,
      1.15,
      xCenter,
      cellH - 0.14,
      zCenter,
      makeMat(0xe0f2fe, 0.2, 0.1, { emissive: new THREE.Color(0xbae6fd), emissiveIntensity: 0.85 }),
      false
    );

    // High-Poly Sliding Steel Barred Door with Reinforced Cross-Rails & Lock Cylinder
    const doorGroup = new THREE.Group();
    doorGroup.position.set(frontX, 0, zCenter);
    cellGroup.add(doorGroup);

    addBox(doorGroup, 0.09, 0.09, 1.48, 0, 2.42, 0, darkSteelMat, false);
    addBox(doorGroup, 0.09, 0.07, 1.48, 0, 1.24, 0, darkSteelMat, false);
    addBox(doorGroup, 0.09, 0.09, 1.48, 0, 0.06, 0, darkSteelMat, false);
    addBox(doorGroup, 0.11, 0.24, 0.16, 0, 1.15, 0.64, trimMat, false);
    for (let b = -3; b <= 3; b++) {
      addCyl(doorGroup, 0.023, 0.023, 2.36, 16, 0, 1.24, b * 0.2, chromeMat, false);
    }

    const doorColliderProxy = addBox(
      cellGroup,
      0.16,
      2.42,
      1.46,
      frontX,
      1.21,
      zCenter,
      makeMat(0x000000, 1, 0, { transparent: true, opacity: 0 }),
      true
    );

    const doorState = {
      group: doorGroup,
      colliderMesh: doorColliderProxy,
      closedZ: zCenter,
      openZ: zCenter + 1.32,
      isOpen: false,
      toggle() {
        this.isOpen = !this.isOpen;
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(
            `Cell D-${String(cellNum).padStart(2, "0")} ${this.isOpen ? "Unlocked & Opened" : "Closed"}`,
            "#38bdf8"
          );
        }
      }
    };

    doorGroup.traverse((child) => {
      if (child.isMesh) child.userData.onInteract = () => doorState.toggle();
    });
    doorColliderProxy.userData.onInteract = () => doorState.toggle();
    interactiveDoors.push(doorState);

    const npcCount = cellNum === 1 ? 1 : 2;
    for (let n = 0; n < npcCount; n++) {
      if (typeof window.spawnNPC === "function") {
        const spawnX = xCenter + (n === 0 ? 0.45 : -0.35);
        const spawnZ = zCenter + (n === 0 ? 0.35 : -0.25);
        const idNum = 1000 + cellNum * 10 + n;
        window.spawnNPC("classD", spawnX, 0, spawnZ, {
          name: `D-${idNum}`,
          objective: n % 2 === 0 ? "check_cell_door" : "socialize_commons"
        });
      }
    }
  }

  /* ==========================================================================
     HIGH-POLY BASKETBALL HOOP STANCHION
     ========================================================================== */
  function buildHoop(parent, x, z, rotY) {
    const hoop = new THREE.Group();
    hoop.position.set(x, 0, z);
    hoop.rotation.y = rotY;
    parent.add(hoop);

    const poleMat = makeMat(0x1e293b, 0.35, 0.85);
    const padMat = makeMat(0xea580c, 0.75, 0.1);
    const glassMat = makeMat(0xe0f2fe, 0.08, 0.1, { transparent: true, opacity: 0.42 });
    const rimMat = makeMat(0xf97316, 0.28, 0.78);
    const netMat = makeMat(0xf8fafc, 0.85, 0.05, { wireframe: true });

    // Heavy Weighted Base, Front Bumper Pad & Cylindrical Stanchion
    addBox(hoop, 0.82, 0.35, 1.15, 0, 0.175, -0.68, poleMat, true);
    addBox(hoop, 0.76, 1.35, 0.76, 0, 0.675, -0.55, padMat, true);
    addCyl(hoop, 0.11, 0.13, 3.45, 24, 0, 1.725, -0.55, poleMat, true);

    // Dual Gusseted Extension Arms
    addBox(hoop, 0.14, 0.14, 0.85, 0, 3.25, -0.15, poleMat, false);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 14), poleMat);
    brace.position.set(0, 2.95, -0.22);
    brace.rotation.x = 0.72;
    hoop.add(brace);

    // Tempered Glass Backboard + Steel Perimeter Frame + White Shooter Square
    addBox(hoop, 1.82, 1.08, 0.06, 0, 3.35, 0.25, glassMat, true);
    addBox(hoop, 1.88, 0.06, 0.09, 0, 3.89, 0.25, poleMat, false);
    addBox(hoop, 1.88, 0.06, 0.09, 0, 2.81, 0.25, poleMat, false);
    addBox(hoop, 0.06, 1.12, 0.09, -0.91, 3.35, 0.25, poleMat, false);
    addBox(hoop, 0.06, 1.12, 0.09, 0.91, 3.35, 0.25, poleMat, false);
    addBox(hoop, 0.58, 0.04, 0.07, 0, 3.45, 0.25, makeMat(0xffffff, 0.4, 0.1), false);
    addBox(hoop, 0.58, 0.04, 0.07, 0, 3.08, 0.25, makeMat(0xffffff, 0.4, 0.1), false);

    // Breakaway Rim Bracket, High-Seg Torus Rim & Woven Net
    addBox(hoop, 0.16, 0.14, 0.12, 0, 3.04, 0.31, rimMat, false);
    addTorus(hoop, 0.24, 0.022, 16, 36, 0, 3.05, 0.54, Math.PI / 2, 0, 0, rimMat);

    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 24, 4, true), netMat);
    net.position.set(0, 2.83, 0.54);
    hoop.add(net);
  }

  /* ==========================================================================
     MAIN CDCZ INITIALIZER
     ========================================================================== */
  window.init_CDCZ = function (mapContainer, scene) {
    interactiveDoors.length = 0;
    cdczGuards.length = 0;
    blastDoorOpen = false;
    yellowLineBreached = false;
    playerHoldingBall = false;
    activeSeat = null;
    courtScore = { home: 0, away: 0 };

    const floorMat = makeMat(0x333a45, 0.78, 0.12);
    const wallMat = makeMat(0x475569, 0.82, 0.1);
    const darkSteelMat = makeMat(0x1e293b, 0.4, 0.85);
    const hazardMat = makeMat(0xfacc15, 0.5, 0.2);
    const chromeMat = makeMat(0xcbd5e1, 0.25, 0.9);
    const woodFloorMat = makeMat(0xb45309, 0.42, 0.08);
    const pipeBlueMat = makeMat(0x0284c7, 0.35, 0.7);
    const pipeOrangeMat = makeMat(0xea580c, 0.35, 0.7);

    // ========================================================================
    // 1. MAIN CELL BLOCK & CENTRAL COMMONS SHELL
    // ========================================================================
    addBox(mapContainer, 28.0, 0.3, 30.0, 0, -0.15, -9.0, floorMat, true);
    addBox(mapContainer, 28.0, 0.3, 30.0, 0, 4.35, -9.0, darkSteelMat, false);
    addBox(mapContainer, 0.4, 4.4, 30.0, -14.0, 2.2, -9.0, wallMat, true);
    addBox(mapContainer, 0.4, 4.4, 30.0, 14.0, 2.2, -9.0, wallMat, true);
    addBox(mapContainer, 28.4, 4.4, 0.4, 0, 2.2, -24.0, wallMat, true);

    // ========================================================================
    // 2. 12-CELL BLOCK (6 West Cells, 6 East Cells)
    // ========================================================================
    const cellZCoords = [2.0, -2.0, -6.0, -10.0, -14.0, -17.8];
    for (let i = 0; i < 6; i++) {
      buildHighPolyCell(mapContainer, i + 1, -11.7, cellZCoords[i], 1);
      buildHighPolyCell(mapContainer, i + 7, 11.7, cellZCoords[i], -1);
    }

    // ========================================================================
    // 3. CENTRAL COMMONS LOUNGE (High-Poly Sofas, Coffee Tables, Structural Pillars)
    // ========================================================================
    addBox(mapContainer, 11.5, 0.02, 16.0, 0, 0.01, -6.0, makeMat(0x27303f, 0.7, 0.2), false);

    // Fluted/Chamfered Structural I-Beam Columns with Hazard Plinths
    [
      [-5.2, -13.5], [5.2, -13.5],
      [-5.2, -6.0],  [5.2, -6.0],
      [-5.2, 1.5],   [5.2, 1.5]
    ].forEach(([px, pz]) => {
      addBox(mapContainer, 0.65, 4.3, 0.65, px, 2.15, pz, darkSteelMat, true);
      addBox(mapContainer, 0.76, 0.32, 0.76, px, 0.16, pz, hazardMat, false);
      addBox(mapContainer, 0.78, 0.18, 0.78, px, 4.18, pz, chromeMat, false);
    });

    // High-Poly Plush Lounge Sofas + Glass-Topped Coffee Tables in Commons
    buildHighPolyLoungeSofa(mapContainer, -2.8, -9.5, Math.PI / 2, 0, -9.5);
    buildHighPolyLoungeSofa(mapContainer, 2.8, -9.5, -Math.PI / 2, 0, -9.5);
    buildHighPolyLoungeSofa(mapContainer, -2.8, -2.5, Math.PI / 2, 0, -2.5);
    buildHighPolyLoungeSofa(mapContainer, 2.8, -2.5, -Math.PI / 2, 0, -2.5);

    [-9.5, -2.5].forEach((cz) => {
      addBox(mapContainer, 1.15, 0.05, 2.1, 0, 0.44, cz, makeMat(0xbae6fd, 0.1, 0.2, { transparent: true, opacity: 0.55 }), true);
      addCyl(mapContainer, 0.04, 0.04, 0.42, 14, -0.45, 0.21, cz - 0.85, chromeMat, false);
      addCyl(mapContainer, 0.04, 0.04, 0.42, 14, 0.45, 0.21, cz - 0.85, chromeMat, false);
      addCyl(mapContainer, 0.04, 0.04, 0.42, 14, -0.45, 0.21, cz + 0.85, chromeMat, false);
      addCyl(mapContainer, 0.04, 0.04, 0.42, 14, 0.45, 0.21, cz + 0.85, chromeMat, false);
    });

    // ========================================================================
    // 4. YELLOW SECURITY LINE & HEAVY PNEUMATIC BLAST DOORS TO SECTOR 1
    // ========================================================================
    yellowLineMesh = addBox(
      mapContainer,
      19.0,
      0.03,
      0.32,
      0,
      0.015,
      YELLOW_LINE_Z,
      makeMat(0xfacc15, 0.4, 0.2, { emissive: new THREE.Color(0xfacc15), emissiveIntensity: 0.35 }),
      false
    );

    alarmBeaconLight = new THREE.PointLight(0xff2200, 0, 18);
    alarmBeaconLight.position.set(0, 3.6, -21.0);
    mapContainer.add(alarmBeaconLight);

    // Reinforced Bulkhead Frame & Hydraulic Actuators
    addBox(mapContainer, 4.2, 4.3, 0.65, -4.1, 2.15, -23.4, darkSteelMat, true);
    addBox(mapContainer, 4.2, 4.3, 0.65, 4.1, 2.15, -23.4, darkSteelMat, true);
    addBox(mapContainer, 4.2, 1.1, 0.72, 0, 3.75, -23.4, darkSteelMat, true);
    addBox(mapContainer, 4.3, 0.18, 0.76, 0, 3.25, -23.4, hazardMat, false);

    // High-Poly Blast Door Leaves with Embossed Armor Plates & Hydraulic Pistons
    blastDoorLeft = addBox(mapContainer, 2.05, 3.2, 0.36, -1.02, 1.6, -23.4, makeMat(0x334155, 0.35, 0.85), true);
    addBox(blastDoorLeft, 1.65, 1.15, 0.42, 0, 0.65, 0, darkSteelMat, false);
    addBox(blastDoorLeft, 1.65, 1.15, 0.42, 0, -0.65, 0, darkSteelMat, false);
    addBox(blastDoorLeft, 0.14, 3.1, 0.44, 0.92, 0, 0, hazardMat, false);

    blastDoorRight = addBox(mapContainer, 2.05, 3.2, 0.36, 1.02, 1.6, -23.4, makeMat(0x334155, 0.35, 0.85), true);
    addBox(blastDoorRight, 1.65, 1.15, 0.42, 0, 0.65, 0, darkSteelMat, false);
    addBox(blastDoorRight, 1.65, 1.15, 0.42, 0, -0.65, 0, darkSteelMat, false);
    addBox(blastDoorRight, 0.14, 3.1, 0.44, -0.92, 0, 0, hazardMat, false);

    // Keycard Reader Pedestal with Angled Scanner Head
    const pedestal = addBox(mapContainer, 0.36, 1.25, 0.36, 2.45, 0.625, -22.6, darkSteelMat, true);
    addBox(mapContainer, 0.44, 0.08, 0.44, 2.45, 0.04, -22.6, chromeMat, false);
    const readerScreen = addBox(
      mapContainer,
      0.24,
      0.32,
      0.08,
      2.45,
      1.15,
      -22.38,
      makeMat(0x0284c7, 0.2, 0.2, { emissive: new THREE.Color(0x0ea5e9), emissiveIntensity: 0.9 }),
      false
    );

    const handleSector1Door = () => {
      const hasClearance =
        typeof hotbar_items !== "undefined" &&
        hotbar_items.some((it) =>
          ["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"].includes(it)
        );
      if (!hasClearance && Player === "classD") {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("ACCESS DENIED: Level 2+ Keycard required in hotbar!", "#ef4444");
        }
        return;
      }
      blastDoorOpen = true;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("ACCESS GRANTED: Opening Blast Doors to Sector 1...", "#22c55e");
      }
      setTimeout(() => {
        if (typeof window.SwitchSector === "function") {
          window.SwitchSector("Sector1", 0, 0, 0, 0);
        }
      }, 1100);
    };
    pedestal.userData.onInteract = handleSector1Door;
    readerScreen.userData.onInteract = handleSector1Door;

    // ========================================================================
    // 5. CAFE & DINING HALL WING (High-Poly Dining Chairs, Tables, Beverage Bar)
    // ========================================================================
    addBox(mapContainer, 28.0, 0.3, 13.0, 0, -0.15, 12.5, floorMat, true);
    addBox(mapContainer, 28.0, 0.3, 13.0, 0, 4.35, 12.5, darkSteelMat, false);
    addBox(mapContainer, 0.4, 4.4, 13.0, -14.0, 2.2, 12.5, wallMat, true);
    addBox(mapContainer, 28.4, 4.4, 0.4, 0, 2.2, 19.0, wallMat, true);
    addBox(mapContainer, 0.4, 4.4, 3.5, 14.0, 2.2, 7.75, wallMat, true);
    addBox(mapContainer, 0.4, 4.4, 3.5, 14.0, 2.2, 17.25, wallMat, true);

    // Stainless Steel Kitchen Counter, Curved Sneeze Guard & Coffee/Soda Dispensers
    addBox(mapContainer, 1.45, 1.05, 8.8, -11.6, 0.525, 12.5, chromeMat, true);
    addBox(mapContainer, 1.52, 0.06, 8.9, -11.6, 1.06, 12.5, darkSteelMat, false);
    addBox(
      mapContainer,
      0.06,
      0.55,
      8.6,
      -10.92,
      1.34,
      12.5,
      makeMat(0xbae6fd, 0.08, 0.1, { transparent: true, opacity: 0.42 }),
      false
    );
    // Twin Stainless Beverage Dispensers & Menu Board
    [-11.6, -11.6].forEach((bx, idx) => {
      const bz = idx === 0 ? 8.8 : 16.2;
      addBox(mapContainer, 0.52, 0.65, 0.48, bx, 1.40, bz, darkSteelMat, false);
      addCyl(mapContainer, 0.12, 0.12, 0.38, 18, bx + 0.12, 1.52, bz, makeMat(0xf97316, 0.2, 0.1, { transparent: true, opacity: 0.8 }), false);
    });
    addBox(mapContainer, 0.12, 1.15, 4.4, -13.75, 2.65, 12.5, makeMat(0x0f172a, 0.3, 0.5), false);

    if (typeof window.summonItem === "function") {
      window.summonItem("pizza", -11.4, 1.12, 10.2);
      window.summonItem("water", -11.4, 1.12, 11.8);
      window.summonItem("MRE", -11.4, 1.12, 13.6);
      window.summonItem("coffee-beans", -11.4, 1.12, 15.1);
    }

    // 6 High-Poly Dining Tables + 24 Individual High-Poly Ergonomic Dining Chairs!
    const tableCoords = [
      [-5.2, 9.5],  [2.5, 9.5],
      [-5.2, 13.0], [2.5, 13.0],
      [-5.2, 16.5], [2.5, 16.5]
    ];
    tableCoords.forEach(([tx, tz]) => {
      // Beveled Tabletop, Steel Apron, Dual Pedestal Columns & Circular Base Plates
      addBox(mapContainer, 3.2, 0.07, 1.12, tx, 0.78, tz, chromeMat, true);
      addBox(mapContainer, 3.0, 0.06, 0.96, tx, 0.73, tz, darkSteelMat, false);
      [-1.05, 1.05].forEach((ox) => {
        addCyl(mapContainer, 0.065, 0.065, 0.72, 18, tx + ox, 0.37, tz, darkSteelMat, false);
        addCyl(mapContainer, 0.26, 0.28, 0.035, 22, tx + ox, 0.018, tz, chromeMat, false);
      });

      // 4 High-Poly Ergonomic Chairs per Table (2 North facing South, 2 South facing North)
      [-0.82, 0.82].forEach((cxOffset) => {
        buildHighPolyDiningChair(mapContainer, tx + cxOffset, tz - 0.86, 0, tx + cxOffset, tz);
        buildHighPolyDiningChair(mapContainer, tx + cxOffset, tz + 0.86, Math.PI, tx + cxOffset, tz);
      });

      // Detailed Food Trays, Bowls, Cups & Napkin Dispenser on Table
      addBox(mapContainer, 0.44, 0.025, 0.32, tx - 0.82, 0.828, tz - 0.22, makeMat(0x334155, 0.5, 0.2), false);
      addCyl(mapContainer, 0.09, 0.06, 0.04, 18, tx - 0.86, 0.855, tz - 0.22, makeMat(0xf8fafc, 0.3, 0.1), false);
      addCyl(mapContainer, 0.038, 0.03, 0.11, 16, tx - 0.68, 0.88, tz - 0.26, makeMat(0x38bdf8, 0.2, 0.1), false);

      addBox(mapContainer, 0.44, 0.025, 0.32, tx + 0.82, 0.828, tz + 0.22, makeMat(0x334155, 0.5, 0.2), false);
      addCyl(mapContainer, 0.09, 0.06, 0.04, 18, tx + 0.86, 0.855, tz + 0.22, makeMat(0xf8fafc, 0.3, 0.1), false);
      addBox(mapContainer, 0.12, 0.14, 0.09, tx, 0.885, tz, chromeMat, false);
    });

    // ========================================================================
    // 6. INDOOR BASKETBALL COURT + BLEACHERS (East of Cafe)
    // ========================================================================
    const courtCenterX = 26.0;
    const courtCenterZ = 12.5;
    addBox(mapContainer, 24.0, 0.3, 19.0, courtCenterX, -0.15, courtCenterZ, woodFloorMat, true);
    addBox(mapContainer, 24.0, 0.3, 19.0, courtCenterX, 5.6, courtCenterZ, darkSteelMat, false);

    addBox(mapContainer, 0.4, 5.6, 19.0, 38.0, 2.8, courtCenterZ, wallMat, true);
    addBox(mapContainer, 24.0, 5.6, 0.4, courtCenterX, 2.8, 3.0, wallMat, true);
    addBox(mapContainer, 24.0, 5.6, 0.4, courtCenterX, 2.8, 22.0, wallMat, true);
    addBox(mapContainer, 0.4, 5.6, 3.0, 14.0, 2.8, 4.5, wallMat, true);
    addBox(mapContainer, 0.4, 5.6, 3.0, 14.0, 2.8, 20.5, wallMat, true);

    // Court Lines & Center Ring
    const lineMat = makeMat(0xf8fafc, 0.5, 0.05);
    addBox(mapContainer, 0.12, 0.015, 16.0, courtCenterX, 0.01, courtCenterZ, lineMat, false);
    const centerRing = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.88, 48), lineMat);
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(courtCenterX, 0.012, courtCenterZ);
    mapContainer.add(centerRing);

    // 3-Tier Spectator Bleachers along South Gym Wall (Interactive Sitting)
    for (let tier = 0; tier < 3; tier++) {
      const bz = 20.2 + tier * 0.48;
      const by = 0.42 + tier * 0.38;
      const plank = addBox(mapContainer, 9.5, 0.08, 0.42, courtCenterX, by, bz, makeMat(0xea580c, 0.5, 0.15), true);
      plank.userData.onInteract = () => sitOnChair(courtCenterX, by - 0.72, bz, courtCenterX, courtCenterZ);
    }

    buildHoop(mapContainer, 15.6, courtCenterZ, Math.PI / 2);
    buildHoop(mapContainer, 36.4, courtCenterZ, -Math.PI / 2);

    scoreboardCanvas = document.createElement("canvas");
    scoreboardCanvas.width = 256;
    scoreboardCanvas.height = 128;
    scoreboardTex = new THREE.CanvasTexture(scoreboardCanvas);
    updateScoreboard();
    const sbMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.6, 0.18),
      makeMat(0xffffff, 0.3, 0.2, { map: scoreboardTex })
    );
    sbMesh.position.set(courtCenterX, 3.9, 3.22);
    mapContainer.add(sbMesh);

    basketballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 32, 32),
      makeMat(0xea580c, 0.65, 0.05)
    );
    basketballMesh.position.set(courtCenterX, 0.13, courtCenterZ);
    basketballMesh.castShadow = true;
    mapContainer.add(basketballMesh);

    basketballMesh.userData.onInteract = () => {
      if (!playerHoldingBall) {
        playerHoldingBall = true;
        basketballVel.set(0, 0, 0);
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("Picked up Basketball! Press [E] again to shoot!", "#f97316");
        }
      } else {
        playerHoldingBall = false;
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));
        basketballVel.set(fwd.x * 8.2, 6.4, fwd.z * 8.2);
      }
    };

    // ========================================================================
    // 7. OVERHEAD PIPING, SECURITY CAMERAS, LIGHTING & 7 FACILITY GUARDS
    // ========================================================================
    // Industrial Coolant Pipes running the length of the facility ceiling
    [-7.8, 7.8].forEach((px, idx) => {
      const pipe = addCyl(mapContainer, 0.11, 0.11, 41.0, 20, px, 4.02, -2.5, idx === 0 ? pipeBlueMat : pipeOrangeMat, false);
      pipe.rotation.x = Math.PI / 2;
    });

    // Corner CCTV Cameras
    buildSecurityCamera(mapContainer, -13.6, 3.65, -22.5, Math.PI * 0.25);
    buildSecurityCamera(mapContainer, 13.6, 3.65, -22.5, -Math.PI * 0.25);
    buildSecurityCamera(mapContainer, -13.6, 3.65, 18.2, Math.PI * 0.75);
    buildSecurityCamera(mapContainer, 37.6, 4.6, 3.4, -Math.PI * 0.25);

    for (let z = -20; z <= 16; z += 6) {
      addBox(
        mapContainer,
        2.2,
        0.08,
        0.45,
        0,
        4.12,
        z,
        makeMat(0xf8fafc, 0.2, 0.1, { emissive: new THREE.Color(0xe2e8f0), emissiveIntensity: 0.75 }),
        false
      );
    }

    const guardSpawns = [
      { x: -3.2, z: -20.5, name: "Guard-01" },
      { x: 3.2, z: -20.5, name: "Guard-02" },
      { x: -6.5, z: -11.0, name: "Guard-03" },
      { x: 6.5, z: -4.0, name: "Guard-04" },
      { x: 0.0, z: 4.5, name: "Guard-05" },
      { x: -8.5, z: 12.5, name: "Guard-06" },
      { x: 10.5, z: 12.5, name: "Guard-07" }
    ];
    guardSpawns.forEach((g) => {
      if (typeof window.spawnNPC === "function") {
        const npc = window.spawnNPC("guard", g.x, 0, g.z, { name: g.name });
        cdczGuards.push(npc);
      }
    });

    // ========================================================================
    // 8. PER-FRAME CDCZ UPDATE
    // ========================================================================
    function updateCDCZFrame(dt) {
      if (current_map !== "CDCZ") return;

      if (activeSeat && typeof keys !== "undefined" && keys["Space"]) {
        standUpFromChair();
      }

      for (let i = 0; i < interactiveDoors.length; i++) {
        const d = interactiveDoors[i];
        const targetZ = d.isOpen ? d.openZ : d.closedZ;
        d.group.position.z += (targetZ - d.group.position.z) * Math.min(1, dt * 8);
        if (d.colliderMesh) d.colliderMesh.position.z = d.group.position.z;
      }

      if (blastDoorOpen && blastDoorLeft && blastDoorRight) {
        blastDoorLeft.position.x += (-2.95 - blastDoorLeft.position.x) * Math.min(1, dt * 3.5);
        blastDoorRight.position.x += (2.95 - blastDoorRight.position.x) * Math.min(1, dt * 3.5);
      }

      if (typeof window.isHandsUp === "undefined" || !window.isHandsUp) {
        const isClassD = Player === "classD" || Player === "Class-D";
        const crossed = isClassD && Player_Z < YELLOW_LINE_Z && Math.abs(Player_X) < 10.0;
        if (crossed) {
          if (!yellowLineBreached) {
            yellowLineBreached = true;
            yellowLineMesh.material.emissive = new THREE.Color(0xff2200);
            yellowLineMesh.material.emissiveIntensity = 1.6;
          }
          alarmBeaconLight.intensity = 2.0 + Math.sin(performance.now() * 0.015) * 1.5;
          for (let i = 0; i < cdczGuards.length; i++) {
            const g = cdczGuards[i];
            if (g && !g.isDead) {
              g.hostile = true;
              g.objective = "terminate_classD";
            }
          }
        } else if (yellowLineBreached) {
          yellowLineBreached = false;
          yellowLineMesh.material.emissive = new THREE.Color(0xfacc15);
          yellowLineMesh.material.emissiveIntensity = 0.35;
          alarmBeaconLight.intensity = 0;
        }
      }

      if (basketballMesh) {
        if (playerHoldingBall) {
          const bounce = Math.abs(Math.sin(performance.now() * 0.008)) * 0.35;
          basketballMesh.position.set(
            Player_X - Math.sin(playerYaw) * 0.65 + Math.cos(playerYaw) * 0.25,
            Player_Y + 0.25 + bounce,
            Player_Z - Math.cos(playerYaw) * 0.65 - Math.sin(playerYaw) * 0.25
          );
        } else {
          basketballVel.y -= 13.5 * dt;
          basketballMesh.position.addScaledVector(basketballVel, dt);
          basketballMesh.rotation.x += basketballVel.z * dt * 3;
          basketballMesh.rotation.z -= basketballVel.x * dt * 3;

          if (basketballMesh.position.y <= 0.13) {
            basketballMesh.position.y = 0.13;
            basketballVel.y = Math.abs(basketballVel.y) * 0.68;
            basketballVel.x *= 0.92;
            basketballVel.z *= 0.92;
            if (Math.abs(basketballVel.y) < 0.35) basketballVel.y = 0;
          }

          if (basketballMesh.position.x > 37.6) { basketballMesh.position.x = 37.6; basketballVel.x *= -0.7; }
          if (basketballMesh.position.x < 14.4) { basketballMesh.position.x = 14.4; basketballVel.x *= -0.7; }
          if (basketballMesh.position.z > 21.6) { basketballMesh.position.z = 21.6; basketballVel.z *= -0.7; }
          if (basketballMesh.position.z < 3.4) { basketballMesh.position.z = 3.4; basketballVel.z *= -0.7; }

          if (basketballVel.y < 0 && Math.abs(basketballMesh.position.y - 3.05) < 0.22 && Math.abs(basketballMesh.position.z - 12.5) < 0.28) {
            if (Math.abs(basketballMesh.position.x - 16.14) < 0.28) {
              courtScore.home += 2;
              updateScoreboard();
              basketballVel.x = 0.5;
            } else if (Math.abs(basketballMesh.position.x - 35.86) < 0.28) {
              courtScore.away += 2;
              updateScoreboard();
              basketballVel.x = -0.5;
            }
          }
        }
      }
    }

    if (typeof window.registerEngineFrameHook === "function") {
      window.registerEngineFrameHook(updateCDCZFrame);
    }
  };
})();
