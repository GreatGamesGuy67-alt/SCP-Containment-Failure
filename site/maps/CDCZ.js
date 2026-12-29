/*=========================================================/
/============[ MAPS / CDCZ.js - SITE-19 ]=================/
/====[ Class-D Containment Zone (High-Poly Edition) ]======/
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

  function sitOnBench(benchX, benchY, benchZ, lookX, lookZ) {
    if (activeSeat) {
      standUpFromBench();
      return;
    }
    activeSeat = {
      prevX: Player_X,
      prevY: Player_Y,
      prevZ: Player_Z
    };
    const yaw = Math.atan2(benchX - lookX, benchZ - lookZ);
    window.setPlayerPosition(benchX, benchY, benchZ, yaw);
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast("Sitting at dining table. Press [E] or [Space] to stand.", "#38bdf8");
    }
  }

  function standUpFromBench() {
    if (!activeSeat) return;
    window.setPlayerPosition(activeSeat.prevX, 0, activeSeat.prevZ);
    activeSeat = null;
  }

  function buildHighPolyCell(parent, cellNum, xCenter, zCenter, facingDir) {
    const cellGroup = new THREE.Group();
    parent.add(cellGroup);

    const concreteMat = makeMat(0x525866, 0.88, 0.06);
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

    // Back & Side Walls + Ceiling
    addBox(cellGroup, 0.28, cellH, cellD, backX, cellH / 2, zCenter, concreteMat, true);
    addBox(cellGroup, cellW, cellH, 0.24, xCenter, cellH / 2, zCenter - cellD / 2, concreteMat, true);
    addBox(cellGroup, cellW, cellH, 0.24, xCenter, cellH / 2, zCenter + cellD / 2, concreteMat, true);
    addBox(cellGroup, cellW, 0.25, cellD, xCenter, cellH, zCenter, concreteMat, false);

    // Front Side Wall Sections (leaving 1.45m doorway in center)
    addBox(cellGroup, 0.28, cellH, 1.15, frontX, cellH / 2, zCenter - 1.32, concreteMat, true);
    addBox(cellGroup, 0.28, cellH, 1.15, frontX, cellH / 2, zCenter + 1.32, concreteMat, true);
    addBox(cellGroup, 0.32, 1.1, 1.5, frontX, 3.05, zCenter, darkSteelMat, true);

    // High-Poly Double Bunk Bed tucked neatly against the North wall of the cell
    // Leaves center & doorway completely open so Cell #1 spawn is 100% clear!
    const bedX = backX + facingDir * 1.15;
    const bedZ = zCenter - 1.28;
    const bedW = 1.95;
    const bedD = 0.92;

    // 4 Corner Posts
    const postOffsets = [
      [-bedW / 2, -bedD / 2],
      [bedW / 2, -bedD / 2],
      [-bedW / 2, bedD / 2],
      [bedW / 2, bedD / 2]
    ];
    for (let p = 0; p < postOffsets.length; p++) {
      addCyl(cellGroup, 0.032, 0.032, 2.05, 12, bedX + postOffsets[p][0], 1.025, bedZ + postOffsets[p][1], darkSteelMat, false);
    }
    // Solid collider box strictly over the bunk bed footprint
    addBox(cellGroup, bedW, 2.05, bedD, bedX, 1.025, bedZ, makeMat(0x000000, 1, 0, { transparent: true, opacity: 0 }), true);

    // Lower & Upper Bunks (Frames, Mattresses, Blankets, Pillows, Safety Rail, Ladder)
    [0.42, 1.42].forEach((bunkY, tier) => {
      addBox(cellGroup, bedW, 0.07, bedD, bedX, bunkY, bedZ, darkSteelMat, false);
      addBox(cellGroup, bedW - 0.08, 0.12, bedD - 0.08, bedX, bunkY + 0.09, bedZ, mattressMat, false);
      addBox(cellGroup, 0.95, 0.135, bedD - 0.06, bedX + facingDir * 0.35, bunkY + 0.095, bedZ, blanketMat, false);
      addBox(cellGroup, 0.36, 0.09, 0.56, bedX - facingDir * 0.68, bunkY + 0.18, bedZ, pillowMat, false);
      if (tier === 1) {
        addBox(cellGroup, bedW - 0.2, 0.03, 0.03, bedX, bunkY + 0.34, bedZ + bedD / 2, darkSteelMat, false);
      }
    });
    // Vertical Ladder on front-inner side of bunk
    const ladX = bedX + facingDir * 0.65;
    const ladZ = bedZ + bedD / 2 + 0.04;
    addCyl(cellGroup, 0.02, 0.02, 1.75, 10, ladX - 0.16, 0.88, ladZ, chromeMat, false);
    addCyl(cellGroup, 0.02, 0.02, 1.75, 10, ladX + 0.16, 0.88, ladZ, chromeMat, false);
    for (let r = 0; r < 5; r++) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 10), chromeMat);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(ladX, 0.32 + r * 0.32, ladZ);
      cellGroup.add(rung);
    }

    // High-Poly Stainless Steel Prison Toilet & Integrated Sink Unit (South-back corner)
    const unitX = backX + facingDir * 0.42;
    const unitZ = zCenter + 1.25;
    addBox(cellGroup, 0.56, 0.88, 0.52, unitX, 0.44, unitZ, chromeMat, true);
    // Toilet bowl & rim extending toward center
    const bowlX = unitX + facingDir * 0.42;
    addCyl(cellGroup, 0.21, 0.16, 0.42, 18, bowlX, 0.21, unitZ, chromeMat, false);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 12, 24), chromeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(bowlX, 0.42, unitZ);
    cellGroup.add(rim);
    const waterDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.15, 18),
      makeMat(0x0ea5e9, 0.1, 0.1, { transparent: true, opacity: 0.75 })
    );
    waterDisc.rotation.x = -Math.PI / 2;
    waterDisc.position.set(bowlX, 0.35, unitZ);
    cellGroup.add(waterDisc);
    // Top Sink Basin + Gooseneck Faucet
    addCyl(cellGroup, 0.19, 0.14, 0.12, 18, unitX, 0.90, unitZ, makeMat(0x64748b, 0.25, 0.9), false);
    addCyl(cellGroup, 0.018, 0.018, 0.18, 10, unitX - facingDir * 0.16, 0.98, unitZ, chromeMat, false);

    // Overhead Recessed Fluorescent Cell Light
    addBox(
      cellGroup,
      0.35,
      0.06,
      1.1,
      xCenter,
      cellH - 0.14,
      zCenter,
      makeMat(0xe0f2fe, 0.2, 0.1, { emissive: new THREE.Color(0xbae6fd), emissiveIntensity: 0.85 }),
      false
    );

    // Sliding Steel Barred Door (Interactive with [E])
    const doorGroup = new THREE.Group();
    doorGroup.position.set(frontX, 0, zCenter);
    cellGroup.add(doorGroup);

    addBox(doorGroup, 0.08, 0.08, 1.46, 0, 2.42, 0, darkSteelMat, false);
    addBox(doorGroup, 0.08, 0.08, 1.46, 0, 0.06, 0, darkSteelMat, false);
    for (let b = -3; b <= 3; b++) {
      addCyl(doorGroup, 0.022, 0.022, 2.36, 12, 0, 1.24, b * 0.2, chromeMat, false);
    }

    // Invisible Door Collider Proxy that updates dynamically as the door slides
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
      if (child.isMesh) {
        child.userData.onInteract = () => doorState.toggle();
      }
    });
    doorColliderProxy.userData.onInteract = () => doorState.toggle();
    interactiveDoors.push(doorState);

    // Spawn 2 Class-D NPCs per cell (in Cell #1, spawn 1 NPC alongside the player)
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

  function buildHoop(parent, x, z, rotY) {
    const hoop = new THREE.Group();
    hoop.position.set(x, 0, z);
    hoop.rotation.y = rotY;
    parent.add(hoop);

    const poleMat = makeMat(0x1e293b, 0.35, 0.85);
    const padMat = makeMat(0xea580c, 0.75, 0.1);
    const glassMat = makeMat(0xe0f2fe, 0.1, 0.1, { transparent: true, opacity: 0.42 });
    const rimMat = makeMat(0xf97316, 0.3, 0.75);
    const netMat = makeMat(0xf8fafc, 0.85, 0.05, { wireframe: true });

    // Base Pad & Stanchion Pole (Registered as solid colliders!)
    addBox(hoop, 0.75, 1.35, 0.75, 0, 0.675, -0.55, padMat, true);
    addCyl(hoop, 0.11, 0.13, 3.45, 16, 0, 1.725, -0.55, poleMat, true);

    // Extension Arm
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.85), poleMat);
    arm.position.set(0, 3.25, -0.15);
    hoop.add(arm);

    // Tempered Glass Backboard + White Shooter Square
    addBox(hoop, 1.82, 1.08, 0.06, 0, 3.35, 0.25, glassMat, true);
    addBox(hoop, 1.86, 0.05, 0.08, 0, 3.89, 0.25, poleMat, false);
    addBox(hoop, 1.86, 0.05, 0.08, 0, 2.81, 0.25, poleMat, false);
    addBox(hoop, 0.58, 0.04, 0.07, 0, 3.45, 0.25, makeMat(0xffffff, 0.4, 0.1), false);
    addBox(hoop, 0.58, 0.04, 0.07, 0, 3.08, 0.25, makeMat(0xffffff, 0.4, 0.1), false);

    // Orange Rim & Net
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 12, 28), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 3.05, 0.54);
    hoop.add(rim);

    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 16, 3, true), netMat);
    net.position.set(0, 2.83, 0.54);
    hoop.add(net);
  }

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
    const orangeBenchMat = makeMat(0xea580c, 0.55, 0.15);
    const chromeMat = makeMat(0xcbd5e1, 0.25, 0.9);
    const woodFloorMat = makeMat(0xb45309, 0.42, 0.08);

    // ========================================================================
    // 1. MAIN CELL BLOCK & CENTRAL COMMONS FLOOR (X: -14 to +14, Z: -24 to +6)
    // ========================================================================
    addBox(mapContainer, 28.0, 0.3, 30.0, 0, -0.15, -9.0, floorMat, true);
    addBox(mapContainer, 28.0, 0.3, 30.0, 0, 4.35, -9.0, darkSteelMat, false);

    // Outer Perimeter Walls for Cell Block & Commons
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
    // 3. CENTRAL COMMONS AREA (Z: -15 to +4, X: -8 to +8)
    // ========================================================================
    // Decorative Commons Floor Inlay & Central Steel Columns
    addBox(mapContainer, 11.5, 0.02, 16.0, 0, 0.01, -6.0, makeMat(0x27303f, 0.7, 0.2), false);
    [
      [-5.2, -13.5], [5.2, -13.5],
      [-5.2, -6.0],  [5.2, -6.0],
      [-5.2, 1.5],   [5.2, 1.5]
    ].forEach(([px, pz]) => {
      addBox(mapContainer, 0.65, 4.3, 0.65, px, 2.15, pz, darkSteelMat, true);
      addBox(mapContainer, 0.72, 0.28, 0.72, px, 0.22, pz, hazardMat, false);
    });

    // Commons Lounge Benches & Recreation Tables (Interactive Sitting)
    [
      { x: -2.6, z: -9.5, lookX: 0, lookZ: -9.5 },
      { x: 2.6, z: -9.5, lookX: 0, lookZ: -9.5 },
      { x: -2.6, z: -2.5, lookX: 0, lookZ: -2.5 },
      { x: 2.6, z: -2.5, lookX: 0, lookZ: -2.5 }
    ].forEach((b) => {
      const bench = addBox(mapContainer, 0.55, 0.45, 2.2, b.x, 0.225, b.z, orangeBenchMat, true);
      bench.userData.onInteract = () => sitOnBench(b.x, 0, b.z, b.lookX, b.lookZ);
    });
    // Low Commons Chess/Card Tables
    addBox(mapContainer, 1.2, 0.72, 2.2, 0, 0.36, -9.5, chromeMat, true);
    addBox(mapContainer, 1.2, 0.72, 2.2, 0, 0.36, -2.5, chromeMat, true);

    // ========================================================================
    // 4. YELLOW SECURITY LINE & NORTH BLAST DOORS TO SECTOR 1 (Z: -18.5 to -23.4)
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

    // Blast Door Frame & Sliding Leaves at Z = -23.4
    addBox(mapContainer, 4.2, 4.3, 0.6, -4.1, 2.15, -23.4, darkSteelMat, true);
    addBox(mapContainer, 4.2, 4.3, 0.6, 4.1, 2.15, -23.4, darkSteelMat, true);
    addBox(mapContainer, 4.2, 1.1, 0.65, 0, 3.75, -23.4, darkSteelMat, true);

    blastDoorLeft = addBox(mapContainer, 2.05, 3.2, 0.36, -1.02, 1.6, -23.4, makeMat(0x334155, 0.35, 0.85), true);
    blastDoorRight = addBox(mapContainer, 2.05, 3.2, 0.36, 1.02, 1.6, -23.4, makeMat(0x334155, 0.35, 0.85), true);

    // Level 2+ Keycard Reader Pedestal
    const pedestal = addBox(mapContainer, 0.36, 1.25, 0.36, 2.45, 0.625, -22.6, darkSteelMat, true);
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
    // 5. CAFE & DINING HALL WING (South: X: -14 to +14, Z: +6 to +19)
    // ========================================================================
    addBox(mapContainer, 28.0, 0.3, 13.0, 0, -0.15, 12.5, floorMat, true);
    addBox(mapContainer, 28.0, 0.3, 13.0, 0, 4.35, 12.5, darkSteelMat, false);
    addBox(mapContainer, 0.4, 4.4, 13.0, -14.0, 2.2, 12.5, wallMat, true);
    addBox(mapContainer, 28.4, 4.4, 0.4, 0, 2.2, 19.0, wallMat, true);
    // East divider wall with wide 6m doorway into Basketball Court
    addBox(mapContainer, 0.4, 4.4, 3.5, 14.0, 2.2, 7.75, wallMat, true);
    addBox(mapContainer, 0.4, 4.4, 3.5, 14.0, 2.2, 17.25, wallMat, true);

    // Cafe Kitchen Serving Counter & Glass Sneeze Guard (West side of Cafe)
    addBox(mapContainer, 1.4, 1.05, 8.6, -11.6, 0.525, 12.5, chromeMat, true);
    addBox(
      mapContainer,
      0.08,
      0.55,
      8.6,
      -10.95,
      1.32,
      12.5,
      makeMat(0xbae6fd, 0.1, 0.1, { transparent: true, opacity: 0.45 }),
      false
    );
    // Menu Board & Coffee Station
    addBox(mapContainer, 0.12, 1.1, 4.2, -13.75, 2.65, 12.5, makeMat(0x0f172a, 0.3, 0.5), false);
    if (typeof window.summonItem === "function") {
      window.summonItem("pizza", -11.4, 1.1, 10.2);
      window.summonItem("water", -11.4, 1.1, 11.8);
      window.summonItem("MRE", -11.4, 1.1, 13.6);
      window.summonItem("coffee-beans", -11.4, 1.1, 15.1);
    }

    // 6 High-Poly Dining Tables + 12 Interactive Orange Benches + Food Trays
    const tableCoords = [
      [-5.2, 9.5],  [2.5, 9.5],
      [-5.2, 13.0], [2.5, 13.0],
      [-5.2, 16.5], [2.5, 16.5]
    ];
    tableCoords.forEach(([tx, tz]) => {
      // Tabletop & Pedestal Legs
      addBox(mapContainer, 3.4, 0.08, 1.15, tx, 0.78, tz, chromeMat, true);
      addCyl(mapContainer, 0.08, 0.12, 0.76, 12, tx - 1.2, 0.38, tz, darkSteelMat, false);
      addCyl(mapContainer, 0.08, 0.12, 0.76, 12, tx + 1.2, 0.38, tz, darkSteelMat, false);

      // North & South Sit-able Benches
      const bNorth = addBox(mapContainer, 3.2, 0.08, 0.42, tx, 0.46, tz - 0.88, orangeBenchMat, true);
      const bSouth = addBox(mapContainer, 3.2, 0.08, 0.42, tx, 0.46, tz + 0.88, orangeBenchMat, true);
      bNorth.userData.onInteract = () => sitOnBench(tx, 0, tz - 0.88, tx, tz);
      bSouth.userData.onInteract = () => sitOnBench(tx, 0, tz + 0.88, tx, tz);

      // Food Trays & Cups on Table
      addBox(mapContainer, 0.44, 0.025, 0.32, tx - 0.8, 0.835, tz - 0.2, makeMat(0x334155, 0.5, 0.2), false);
      addBox(mapContainer, 0.44, 0.025, 0.32, tx + 0.75, 0.835, tz + 0.2, makeMat(0x334155, 0.5, 0.2), false);
      addCyl(mapContainer, 0.04, 0.032, 0.11, 10, tx - 0.5, 0.88, tz - 0.22, makeMat(0xf8fafc, 0.4, 0.1), false);
    });

    // ========================================================================
    // 6. INDOOR BASKETBALL COURT (East of Cafe: X: +14 to +38, Z: +3 to +22)
    // ========================================================================
    const courtCenterX = 26.0;
    const courtCenterZ = 12.5;
    addBox(mapContainer, 24.0, 0.3, 19.0, courtCenterX, -0.15, courtCenterZ, woodFloorMat, true);
    addBox(mapContainer, 24.0, 0.3, 19.0, courtCenterX, 5.6, courtCenterZ, darkSteelMat, false);

    // Gym Perimeter Walls
    addBox(mapContainer, 0.4, 5.6, 19.0, 38.0, 2.8, courtCenterZ, wallMat, true);
    addBox(mapContainer, 24.0, 5.6, 0.4, courtCenterX, 2.8, 3.0, wallMat, true);
    addBox(mapContainer, 24.0, 5.6, 0.4, courtCenterX, 2.8, 22.0, wallMat, true);
    addBox(mapContainer, 0.4, 5.6, 3.0, 14.0, 2.8, 4.5, wallMat, true);
    addBox(mapContainer, 0.4, 5.6, 3.0, 14.0, 2.8, 20.5, wallMat, true);

    // Painted Court Lines & Center Circle
    const lineMat = makeMat(0xf8fafc, 0.5, 0.05);
    addBox(mapContainer, 0.12, 0.015, 16.0, courtCenterX, 0.01, courtCenterZ, lineMat, false);
    const centerRing = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.88, 36), lineMat);
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(courtCenterX, 0.012, courtCenterZ);
    mapContainer.add(centerRing);

    // West & East Regulation Hoops
    buildHoop(mapContainer, 15.6, courtCenterZ, Math.PI / 2);
    buildHoop(mapContainer, 36.4, courtCenterZ, -Math.PI / 2);

    // Live Digital Scoreboard on North Gym Wall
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

    // Interactive Basketball at Center Court
    basketballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 24, 24),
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
    // 7. OVERHEAD PIPES, CEILING LIGHTS & 7 FACILITY GUARDS
    // ========================================================================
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
    // 8. PER-FRAME CDCZ UPDATE (DOORS, YELLOW LINE, BASKETBALL PHYSICS)
    // ========================================================================
    function updateCDCZFrame(dt) {
      if (current_map !== "CDCZ") return;

      // Stand up if player presses Space while seated
      if (activeSeat && typeof keys !== "undefined" && keys["Space"]) {
        standUpFromBench();
      }

      // Smoothly slide cell doors & update their colliders
      for (let i = 0; i < interactiveDoors.length; i++) {
        const d = interactiveDoors[i];
        const targetZ = d.isOpen ? d.openZ : d.closedZ;
        d.group.position.z += (targetZ - d.group.position.z) * Math.min(1, dt * 8);
        if (d.colliderMesh) {
          d.colliderMesh.position.z = d.group.position.z;
        }
      }

      // Smoothly open Sector 1 Blast Doors when unlocked
      if (blastDoorOpen && blastDoorLeft && blastDoorRight) {
        blastDoorLeft.position.x += (-2.95 - blastDoorLeft.position.x) * Math.min(1, dt * 3.5);
        blastDoorRight.position.x += (2.95 - blastDoorRight.position.x) * Math.min(1, dt * 3.5);
      }

      // Yellow Security Line Alert (No instant auto-kill; respects Hands-Up)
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

      // Basketball Dribble & Rim Scoring Physics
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

          // Floor bounce
          if (basketballMesh.position.y <= 0.13) {
            basketballMesh.position.y = 0.13;
            basketballVel.y = Math.abs(basketballVel.y) * 0.68;
            basketballVel.x *= 0.92;
            basketballVel.z *= 0.92;
            if (Math.abs(basketballVel.y) < 0.35) basketballVel.y = 0;
          }

          // Gym Wall Bounds
          if (basketballMesh.position.x > 37.6) { basketballMesh.position.x = 37.6; basketballVel.x *= -0.7; }
          if (basketballMesh.position.x < 14.4) { basketballMesh.position.x = 14.4; basketballVel.x *= -0.7; }
          if (basketballMesh.position.z > 21.6) { basketballMesh.position.z = 21.6; basketballVel.z *= -0.7; }
          if (basketballMesh.position.z < 3.4) { basketballMesh.position.z = 3.4; basketballVel.z *= -0.7; }

          // Check Hoops at (16.14, 3.05, 12.5) and (35.86, 3.05, 12.5)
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
