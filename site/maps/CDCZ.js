/*=========================================/
/=======[ MAP: CDCZ (CELL BLOCK) ]=========/
/==========( DO NOT STEAL CODE )===========/
/================={v1.0}===================/
/=============<©SCP_GGG67A™>===============/
/=========================================*/

/**
 * Initializes the Class-D Containment Zone (CDCZ) inside `container`.
 * Called automatically by script.js -> LoadCurrentMap().
 *
 * Layout Overview:
 * - Main Atrium / Cell Block (X: -14 to +14, Z: -23 to +17)
 * - 12 Containment Cells (6 along West wall X = -11, 6 along East wall X = +11)
 * - Player spawns inside Cell #1 (X = -10.4, Y = 0, Z = 2.0) with a closed sliding bar door you open with [E]
 * - Each cell has detailed double-tier bunk beds (frames, mattresses, pillows, ladder), stainless steel prison toilet/sink combo units, and 2 Class-D NPCs
 * - Cafeteria Wing on the South end (Z: +6 to +16) with interactive sit-able benches, tables, serving counter, trays, and glass sneeze guard
 * - Indoor Recreation Basketball Court Wing on the East-South Recreation Annex (X: +14.3 to +38.3, Z: -2 to +17) with playable basketball physics, hoops, and live scoreboard
 * - North Security Checkpoint & Heavy Blast Door (Z = -23) requiring Level 2+ Keycard (or OmniCard) to transition to Sector1
 * - 7 Facility Guards stationed/patrolling around the block, cafeteria, and blast door; crossing the yellow security line (Z < -18.5) as Class-D triggers termination orders
 */
window.init_CDCZ = function (container, scene, registerCollider, spawnNPC, registerWaypoint) {
  // Spawn the player directly inside Cell #1 (facing East toward their cell door)
  if (typeof setPlayerPosition === "function") {
    setPlayerPosition(-10.4, 0, 2.0, -Math.PI / 2);
  }
  if (typeof MAP_REGISTRY !== "undefined" && MAP_REGISTRY.CDCZ) {
    MAP_REGISTRY.CDCZ.defaultSpawn = { x: -10.4, y: 0, z: 2.0, yaw: -Math.PI / 2 };
  }

  // --- Shared PBR Materials ---
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x3b3e45,
    roughness: 0.78,
    metalness: 0.12
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x626770,
    roughness: 0.85,
    metalness: 0.08
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x22252b,
    roughness: 0.5,
    metalness: 0.65
  });
  const steelBarMat = new THREE.MeshStandardMaterial({
    color: 0x7b828e,
    roughness: 0.3,
    metalness: 0.85
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xb0b8c4,
    roughness: 0.2,
    metalness: 0.92
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    color: 0xd99b16,
    roughness: 0.6,
    metalness: 0.2
  });
  const orangeStripeMat = new THREE.MeshStandardMaterial({
    color: 0xd95f18,
    roughness: 0.65
  });
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x282b30,
    roughness: 0.9
  });
  const lightGlowMat = new THREE.MeshStandardMaterial({
    color: 0xeef6ff,
    emissive: 0xcce4ff,
    emissiveIntensity: 1.4
  });

  // Helper to build a mesh, add to map container, and optionally register its collider
  function makeBox(w, h, d, mat, x, y, z, solid = true, castShadow = true, receiveShadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    container.add(mesh);
    if (solid && typeof registerCollider === "function") {
      registerCollider(mesh, true);
    }
    return mesh;
  }

  // =========================================================================
  // 1. FLOOR, CEILING & PERIMETER WALLS
  // =========================================================================
  // Main Floor (Width 28m, Depth 40m -> X: -14..14, Z: -23..17)
  makeBox(28, 0.4, 40, floorMat, 0, -0.2, -3, true, false, true);

  // High Industrial Ceiling (Y = 6.2m)
  makeBox(28, 0.4, 40, ceilingMat, 0, 6.2, -3, true, false, false);

  // Outer Perimeter Walls
  makeBox(0.6, 6.4, 40, wallMat, -14.0, 3.0, -3, true); // West Outer Wall
  // East Outer Wall (Split around the Recreation Basketball Court Archway at Z = +6.5 to +13.5)
  makeBox(0.6, 6.4, 29.5, wallMat, 14.0, 3.0, -8.25, true); // East Wall North of Rec Arch
  makeBox(0.6, 6.4, 3.5, wallMat, 14.0, 3.0, 15.25, true);  // East Wall South of Rec Arch
  makeBox(0.6, 2.8, 7.0, wallMat, 14.0, 4.8, 10.0, true);   // East Header above Rec Arch
  makeBox(28.6, 6.4, 0.6, wallMat, 0, 3.0, 17.0, true);     // South Cafeteria Back Wall

  // North Blast Door Bulkhead Wall (with central 3.6m wide x 3.2m tall doorway gap at X: -1.8..1.8)
  makeBox(12.2, 6.4, 0.8, wallMat, -7.9, 3.0, -23.0, true); // North-West Wall
  makeBox(12.2, 6.4, 0.8, wallMat, 7.9, 3.0, -23.0, true);  // North-East Wall
  makeBox(3.6, 3.2, 0.8, wallMat, 0, 4.6, -23.0, true);     // North Header above Blast Door

  // Class-D Orange Containment Stripe along Lower Atrium Walls
  makeBox(0.05, 0.28, 38, orangeStripeMat, -13.68, 1.15, -3, false, false, false);
  makeBox(0.05, 0.28, 29, orangeStripeMat, 13.68, 1.15, -8.25, false, false, false);

  // Yellow "DO NOT CROSS" Security Perimeter Line near North Checkpoint (Z = -18.5)
  const YELLOW_LINE_Z = -18.5;
  const yellowLineMesh = makeBox(16.0, 0.015, 0.24, hazardMat, 0, 0.008, YELLOW_LINE_Z, false, false, true);

  // =========================================================================
  // 2. TWELVE CONTAINMENT CELLS (6 WEST, 6 EAST) + SLIDING DOORS + 24 CLASS-D
  // =========================================================================
  const cellZCenters = [2.0, -1.6, -5.2, -8.8, -12.4, -16.0];
  const cellDepth = 3.6;
  const cellWidth = 5.4;
  const doorAnimators = [];

  const mattressMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.9 });
  const blanketMat = new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.85 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.8 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.65,
    roughness: 0.1
  });

  function buildContainmentCell(cellIndex, sideSign, zCenter) {
    // sideSign: -1 for West cells (X: -13.7 to -8.3), +1 for East cells (X: +8.3 to +13.7)
    const wallX = sideSign * 8.3;
    const innerX = sideSign * 11.0;

    // Partition walls between cells (North & South walls of each cell)
    makeBox(cellWidth, 3.4, 0.22, wallMat, innerX, 1.7, zCenter - cellDepth / 2, true);
    makeBox(cellWidth, 3.4, 0.22, wallMat, innerX, 1.7, zCenter + cellDepth / 2, true);

    // Cell Ceiling Slab
    makeBox(cellWidth, 0.25, cellDepth, darkTrimMat, innerX, 3.45, zCenter, true);

    // Front Cell Wall Segments framing a 1.3m wide doorway
    makeBox(0.24, 3.4, 1.15, wallMat, wallX, 1.7, zCenter - 1.225, true);
    makeBox(0.24, 3.4, 1.15, wallMat, wallX, 1.7, zCenter + 1.225, true);
    makeBox(0.24, 1.0, 1.3, wallMat, wallX, 2.9, zCenter, true); // Door transom

    // High-Poly Steel Bar Sliding Cell Door (Starts closed; press [E] to open/close)
    const doorGroup = new THREE.Group();
    const closedZ = zCenter;
    const openZ = zCenter - 1.25;
    doorGroup.position.set(wallX, 0, closedZ);
    doorGroup.userData = {
      isOpen: false,
      closedZ: closedZ,
      openZ: openZ,
      onInteract: function (obj) {
        obj.userData.isOpen = !obj.userData.isOpen;
        console.log(`Cell #${cellIndex} door ${obj.userData.isOpen ? "OPENED" : "CLOSED"}`);
      }
    };

    // Door Outer Frame
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.28), darkTrimMat);
    frameTop.position.set(0, 2.35, 0);
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.28), darkTrimMat);
    frameBot.position.set(0, 0.05, 0);
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.08), darkTrimMat);
    frameL.position.set(0, 1.2, -0.6);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.08), darkTrimMat);
    frameR.position.set(0, 1.2, 0.6);
    doorGroup.add(frameTop, frameBot, frameL, frameR);

    // 7 High-Poly Cylindrical Steel Bars per Cell Door
    for (let b = -3; b <= 3; b++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.3, 12), steelBarMat);
      bar.position.set(0, 1.2, b * 0.16);
      bar.castShadow = true;
      doorGroup.add(bar);
    }

    container.add(doorGroup);
    if (typeof registerCollider === "function") {
      registerCollider(doorGroup, true);
    }
    if (window.mapInteractables) {
      window.mapInteractables.push(doorGroup);
    }
    doorAnimators.push(doorGroup);

    // =====================================================================
    // CELL FURNITURE: DOUBLE-TIER BUNK BED + HIGH-POLY PRISON TOILET & SINK
    // =====================================================================
    const bedX = sideSign * 12.75;
    const bedZ = zCenter - 0.72;

    // 4 Corner Steel Bunk Posts
    for (const px of [-0.46, 0.46]) {
      for (const pz of [-0.92, 0.92]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.15, 10), darkTrimMat);
        post.position.set(bedX + px, 1.075, bedZ + pz);
        post.castShadow = true;
        container.add(post);
      }
    }

    // Lower & Upper Steel Bed Frames + Mattresses + Blankets + Pillows
    [0.52, 1.55].forEach((bunkY, tierIdx) => {
      makeBox(0.96, 0.06, 1.88, darkTrimMat, bedX, bunkY, bedZ, tierIdx === 0);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 1.8), mattressMat);
      mattress.position.set(bedX, bunkY + 0.09, bedZ);
      mattress.castShadow = true;
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.95), blanketMat);
      blanket.position.set(bedX, bunkY + 0.16, bedZ + 0.38);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.34), pillowMat);
      pillow.position.set(bedX, bunkY + 0.18, bedZ - 0.65);
      container.add(mattress, blanket, pillow);
    });

    // Top Bunk Safety Guardrail & Vertical Climbing Ladder
    const railX = bedX - sideSign * 0.46;
    const topGuard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 1.2), darkTrimMat);
    topGuard.position.set(railX, 1.82, bedZ - 0.15);
    container.add(topGuard);

    const ladderZ = bedZ + 0.68;
    for (const lz of [ladderZ - 0.16, ladderZ + 0.16]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.7, 8), steelBarMat);
      rail.position.set(railX - sideSign * 0.04, 0.85, lz);
      container.add(rail);
    }
    for (let rungY = 0.35; rungY <= 1.55; rungY += 0.3) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 8), steelBarMat);
      rung.rotation.x = Math.PI / 2;
      rung.position.set(railX - sideSign * 0.04, rungY, ladderZ);
      container.add(rung);
    }

    // High-Poly Stainless Steel Prison Toilet & Integrated Sink Unit (Corner of Cell)
    const unitGroup = new THREE.Group();
    const toiletX = sideSign * 13.15;
    const toiletZ = zCenter + 1.05;
    unitGroup.position.set(toiletX, 0, toiletZ);
    unitGroup.rotation.y = sideSign === -1 ? Math.PI / 2 : -Math.PI / 2;

    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.92, 0.36), chromeMat);
    cabinet.position.set(0, 0.46, -0.22);
    cabinet.castShadow = true;

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.36, 16), chromeMat);
    pedestal.position.set(0, 0.18, 0.08);
    const bowlOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.15, 0.16, 18), chromeMat);
    bowlOuter.scale.set(0.9, 1, 1.2);
    bowlOuter.position.set(0, 0.40, 0.12);
    const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.032, 10, 20), darkTrimMat);
    bowlRim.rotation.x = Math.PI / 2;
    bowlRim.scale.set(0.9, 1.2, 1);
    bowlRim.position.set(0, 0.48, 0.12);
    const bowlWater = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), waterMat);
    bowlWater.rotation.x = -Math.PI / 2;
    bowlWater.position.set(0, 0.42, 0.12);

    const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12), steelBarMat);
    flushBtn.rotation.x = Math.PI / 2;
    flushBtn.position.set(0, 0.66, -0.03);

    const sinkBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.08, 16), darkTrimMat);
    sinkBasin.position.set(0, 0.90, -0.20);
    const faucetSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.11, 10), chromeMat);
    faucetSpout.rotation.x = 0.45;
    faucetSpout.position.set(0, 0.96, -0.32);

    unitGroup.add(cabinet, pedestal, bowlOuter, bowlRim, bowlWater, flushBtn, sinkBasin, faucetSpout);
    container.add(unitGroup);
    if (typeof registerCollider === "function") {
      registerCollider(cabinet, true);
    }

    // Cell Ceiling Light Bar
    const cellLamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.24), lightGlowMat);
    cellLamp.position.set(innerX, 3.29, zCenter);
    container.add(cellLamp);

    // Register Waypoint inside cell for NPC pathfinding
    if (typeof registerWaypoint === "function") {
      registerWaypoint(`cell_${cellIndex}`, innerX, 0, zCenter, cellIndex % 2 === 0 ? "rest" : "cover");
    }

    // Spawn 2 Class-D NPCs per Cell (Cell #1 spawns 1 cellmate + the local player!)
    if (typeof spawnNPC === "function") {
      const lookYaw = sideSign === -1 ? Math.PI / 2 : -Math.PI / 2;
      if (cellIndex !== 1) {
        spawnNPC("classD", innerX + sideSign * 0.4, 0, zCenter - 0.4, {
          yaw: lookYaw,
          objective: cellIndex % 3 === 0 ? "inspect_door" : "socialize"
        });
      }
      spawnNPC("classD", innerX - sideSign * 0.6, 0, zCenter + 0.55, {
        yaw: lookYaw,
        objective: cellIndex % 2 === 0 ? "scavenge_loot" : "avoid_guards"
      });
    }
  }

  for (let i = 0; i < 6; i++) {
    buildContainmentCell(i + 1, -1, cellZCenters[i]); // Cells 1..6 (West)
    buildContainmentCell(i + 7, 1, cellZCenters[i]);  // Cells 7..12 (East)
  }

  // =========================================================================
  // 3. CAFETERIA WING (SOUTH ATRIUM: Z = +6 TO +16.5) WITH SIT-ABLE CHAIRS
  // =========================================================================
  const tableTopMat = new THREE.MeshStandardMaterial({ color: 0xb8bec7, roughness: 0.4, metalness: 0.3 });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.6 });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.5 });

  // Interactive Sitting State (Press [E] on any cafe bench/chair to sit; [E] or [Space] to stand)
  let seatedBench = null;
  let preSitPosition = { x: 0, y: 0, z: 0 };

  function sitOnBench(benchMesh) {
    if (seatedBench === benchMesh) {
      standUpFromBench();
      return;
    }
    if (!seatedBench && typeof Player_X !== "undefined") {
      preSitPosition = { x: Player_X, y: Player_Y, z: Player_Z };
    }
    seatedBench = benchMesh;
    const seatWorldPos = new THREE.Vector3();
    benchMesh.getWorldPosition(seatWorldPos);
    const faceYaw = benchMesh.userData.faceTableYaw || 0;
    if (typeof setPlayerPosition === "function") {
      setPlayerPosition(seatWorldPos.x, -0.45, seatWorldPos.z, faceYaw);
    }
  }

  function standUpFromBench() {
    if (!seatedBench) return;
    const exitPos = seatedBench.userData.exitOffset || preSitPosition;
    seatedBench = null;
    if (typeof setPlayerPosition === "function") {
      setPlayerPosition(exitPos.x, 0, exitPos.z);
    }
  }

  // Cafeteria Dividing Low Half-Walls with Pass-Through
  makeBox(7.5, 1.2, 0.3, wallMat, -8.5, 0.6, 5.2, true);
  makeBox(7.5, 1.2, 0.3, wallMat, 8.5, 0.6, 5.2, true);

  // 6 High-Poly Cafeteria Tables with Interactive Sit-able Benches & Food Trays
  const tablePositions = [
    [-7.5, 8.2], [0, 8.2], [7.5, 8.2],
    [-7.5, 12.2], [0, 12.2], [7.5, 12.2]
  ];

  tablePositions.forEach(([tx, tz], idx) => {
    makeBox(3.2, 0.1, 1.1, tableTopMat, tx, 0.78, tz, true);
    for (const lx of [-1.3, 1.3]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.78, 12), darkTrimMat);
      leg.position.set(tx + lx, 0.39, tz);
      container.add(leg);
    }

    const northBench = makeBox(3.2, 0.08, 0.38, benchMat, tx, 0.45, tz - 0.85, false);
    northBench.userData = {
      faceTableYaw: Math.PI,
      exitOffset: { x: tx, y: 0, z: tz - 1.35 },
      onInteract: function (obj) {
        sitOnBench(obj);
      }
    };

    const southBench = makeBox(3.2, 0.08, 0.38, benchMat, tx, 0.45, tz + 0.85, false);
    southBench.userData = {
      faceTableYaw: 0,
      exitOffset: { x: tx, y: 0, z: tz + 1.35 },
      onInteract: function (obj) {
        sitOnBench(obj);
      }
    };

    for (const bx of [-1.2, 1.2]) {
      for (const bz of [tz - 0.85, tz + 0.85]) {
        const bLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 10), darkTrimMat);
        bLeg.position.set(tx + bx, 0.225, bz);
        container.add(bLeg);
      }
    }

    if (window.mapInteractables) {
      window.mapInteractables.push(northBench, southBench);
    }

    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.3), trayMat);
    tray.position.set(tx - 0.6 + (idx % 3) * 0.5, 0.845, tz + 0.15);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.11, 12), lightGlowMat);
    cup.position.set(tray.position.x + 0.14, 0.9, tray.position.z - 0.06);
    container.add(tray, cup);

    if (typeof registerWaypoint === "function") {
      registerWaypoint(`cafe_table_${idx + 1}`, tx, 0, tz - 1.3, "social");
    }
  });

  // Cafeteria Food Serving Counter & Sneeze Guard along South Wall (Z = 15.2)
  makeBox(14.0, 1.05, 1.2, darkTrimMat, 0, 0.525, 15.4, true);
  makeBox(14.2, 0.08, 1.35, steelBarMat, 0, 1.08, 15.4, false);
  const glassGuard = new THREE.Mesh(
    new THREE.BoxGeometry(13.8, 0.55, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xaad8ff, transparent: true, opacity: 0.35, roughness: 0.1 })
  );
  glassGuard.position.set(0, 1.38, 14.85);
  glassGuard.rotation.x = 0.25;
  container.add(glassGuard);

  // =========================================================================
  // 4. INDOOR RECREATION BASKETBALL COURT (EAST ANNEX: X = +14.3 TO +38.3, Z = -2 TO +17)
  // =========================================================================
  const courtCenterX = 26.3;
  const courtCenterZ = 7.5;
  const courtWidth = 24.0;
  const courtDepth = 19.0;

  const woodFloorMat = new THREE.MeshStandardMaterial({
    color: 0xb87c44,
    roughness: 0.42,
    metalness: 0.08
  });
  const courtLineMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.5
  });
  const paintKeyMat = new THREE.MeshStandardMaterial({
    color: 0xd95f18,
    roughness: 0.55
  });

  makeBox(courtWidth, 0.4, courtDepth, woodFloorMat, courtCenterX, -0.2, courtCenterZ, true, false, true);
  makeBox(courtWidth, 0.4, courtDepth, ceilingMat, courtCenterX, 7.6, courtCenterZ, true, false, false);

  makeBox(0.6, 7.8, courtDepth, wallMat, courtCenterX + courtWidth / 2, 3.8, courtCenterZ, true);
  makeBox(courtWidth, 7.8, 0.6, wallMat, courtCenterX, 3.8, courtCenterZ - courtDepth / 2, true);
  makeBox(courtWidth, 7.8, 0.6, wallMat, courtCenterX, 3.8, courtCenterZ + courtDepth / 2, true);
  makeBox(0.6, 7.8, 8.5, wallMat, 14.3, 3.8, 2.25, true);
  makeBox(0.6, 7.8, 3.5, wallMat, 14.3, 3.8, 15.25, true);
  makeBox(0.6, 4.2, 7.0, wallMat, 14.3, 5.5, 10.0, true);

  const lineY = 0.006;
  makeBox(21.0, 0.01, 0.12, courtLineMat, courtCenterX, lineY, courtCenterZ - 7.8, false, false, true);
  makeBox(21.0, 0.01, 0.12, courtLineMat, courtCenterX, lineY, courtCenterZ + 7.8, false, false, true);
  makeBox(0.12, 0.01, 15.6, courtLineMat, courtCenterX - 10.5, lineY, courtCenterZ, false, false, true);
  makeBox(0.12, 0.01, 15.6, courtLineMat, courtCenterX + 10.5, lineY, courtCenterZ, false, false, true);
  makeBox(0.12, 0.01, 15.6, courtLineMat, courtCenterX, lineY, courtCenterZ, false, false, true);

  const centerRing = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.88, 32), courtLineMat);
  centerRing.rotation.x = -Math.PI / 2;
  centerRing.position.set(courtCenterX, lineY + 0.002, courtCenterZ);
  container.add(centerRing);

  makeBox(4.2, 0.008, 3.6, paintKeyMat, courtCenterX - 8.4, lineY, courtCenterZ, false, false, true);
  makeBox(4.2, 0.008, 3.6, paintKeyMat, courtCenterX + 8.4, lineY, courtCenterZ, false, false, true);

  [-5.5, 5.5].forEach((offsetX) => {
    const gymLamp = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.15, 0.7), lightGlowMat);
    gymLamp.position.set(courtCenterX + offsetX, 7.3, courtCenterZ);
    const gymLight = new THREE.PointLight(0xfff4e0, 0.95, 24);
    gymLight.position.set(courtCenterX + offsetX, 6.8, courtCenterZ);
    container.add(gymLamp, gymLight);
  });

  // Digital Scoreboard
  let scoreLeft = 0;
  let scoreRight = 0;
  const sbCanvas = document.createElement("canvas");
  sbCanvas.width = 512;
  sbCanvas.height = 192;
  const sbCtx = sbCanvas.getContext("2d");
  const sbTexture = new THREE.CanvasTexture(sbCanvas);

  function updateScoreboardDisplay() {
    sbCtx.fillStyle = "#111318";
    sbCtx.fillRect(0, 0, 512, 192);
    sbCtx.strokeStyle = "#f97316";
    sbCtx.lineWidth = 8;
    sbCtx.strokeRect(6, 6, 500, 180);

    sbCtx.fillStyle = "#f8fafc";
    sbCtx.font = "bold 24px monospace";
    sbCtx.textAlign = "center";
    sbCtx.fillText("CDCZ REC COURT", 256, 36);

    sbCtx.fillStyle = "#fb923c";
    sbCtx.font = "bold 22px monospace";
    sbCtx.fillText("WEST HOOP", 130, 74);
    sbCtx.fillText("EAST HOOP", 382, 74);

    sbCtx.fillStyle = "#ef4444";
    sbCtx.font = "bold 68px monospace";
    sbCtx.fillText(String(scoreLeft).padStart(2, "0"), 130, 148);
    sbCtx.fillText(String(scoreRight).padStart(2, "0"), 382, 148);

    sbTexture.needsUpdate = true;
  }
  updateScoreboardDisplay();

  const scoreboardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.6, 0.2),
    new THREE.MeshBasicMaterial({ map: sbTexture })
  );
  scoreboardMesh.position.set(courtCenterX, 4.8, courtCenterZ - courtDepth / 2 + 0.42);
  container.add(scoreboardMesh);

  // Basketball Hoops
  const hoops = [];
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.35, metalness: 0.75 });
  const backboardGlassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.45,
    roughness: 0.1
  });
  const netMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, wireframe: true });

  function buildBasketballHoop(hoopX, dirSign, sideName) {
    makeBox(0.9, 1.1, 0.9, darkTrimMat, hoopX - dirSign * 0.7, 0.55, courtCenterZ, true);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.6, 14), darkTrimMat);
    pole.position.set(hoopX - dirSign * 0.7, 1.8, courtCenterZ);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.14), darkTrimMat);
    arm.position.set(hoopX - dirSign * 0.3, 3.35, courtCenterZ);

    const boardX = hoopX + dirSign * 0.15;
    const boardY = 3.45;
    const backboard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 1.85), backboardGlassMat);
    backboard.position.set(boardX, boardY, courtCenterZ);
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.2, 1.9), darkTrimMat);
    boardFrame.position.set(boardX - dirSign * 0.01, boardY, courtCenterZ);
    const innerSquare = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.45, 0.6), courtLineMat);
    innerSquare.position.set(boardX + dirSign * 0.005, boardY - 0.18, courtCenterZ);

    const rimRadius = 0.28;
    const rimX = boardX + dirSign * (rimRadius + 0.12);
    const rimY = 3.05;
    const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(rimRadius, 0.022, 12, 28), rimMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.set(rimX, rimY, courtCenterZ);

    const netMesh = new THREE.Mesh(new THREE.CylinderGeometry(rimRadius, rimRadius * 0.65, 0.44, 14, 3, true), netMat);
    netMesh.position.set(rimX, rimY - 0.22, courtCenterZ);

    container.add(pole, arm, boardFrame, backboard, innerSquare, rimMesh, netMesh);

    hoops.push({
      side: sideName,
      rimPos: new THREE.Vector3(rimX, rimY, courtCenterZ),
      rimRadius: rimRadius,
      boardX: boardX,
      dirSign: dirSign,
      scoredCooldown: 0
    });
  }

  buildBasketballHoop(courtCenterX - 10.2, 1, "LEFT");
  buildBasketballHoop(courtCenterX + 10.2, -1, "RIGHT");

  // Playable Basketball Physics
  function createBasketballTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#d95d16";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#18181b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(256, 64);
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 128);
    ctx.stroke();
    return new THREE.CanvasTexture(c);
  }

  const ballRadius = 0.15;
  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(ballRadius, 24, 24),
    new THREE.MeshStandardMaterial({ map: createBasketballTexture(), roughness: 0.55 })
  );
  ballMesh.castShadow = true;
  ballMesh.position.set(courtCenterX, ballRadius, courtCenterZ);
  container.add(ballMesh);

  const ballState = {
    pos: new THREE.Vector3(courtCenterX, ballRadius, courtCenterZ),
    vel: new THREE.Vector3(0, 0, 0),
    heldByPlayer: false,
    dribblePhase: 0
  };

  ballMesh.userData = {
    onInteract: function () {
      if (!ballState.heldByPlayer) {
        ballState.heldByPlayer = true;
        ballState.vel.set(0, 0, 0);
      } else {
        shootBasketball();
      }
    }
  };
  if (window.mapInteractables) {
    window.mapInteractables.push(ballMesh);
  }

  function shootBasketball() {
    if (!ballState.heldByPlayer || typeof camera === "undefined") return;
    ballState.heldByPlayer = false;

    const aimDir = new THREE.Vector3();
    camera.getWorldDirection(aimDir);

    let bestHoop = null;
    let bestAlign = 0.72;
    for (const h of hoops) {
      const toHoop = new THREE.Vector3().subVectors(h.rimPos, ballState.pos);
      const horizDist = Math.hypot(toHoop.x, toHoop.z);
      if (horizDist < 14.5) {
        toHoop.y = 0;
        toHoop.normalize();
        const flatAim = new THREE.Vector3(aimDir.x, 0, aimDir.z).normalize();
        const align = flatAim.dot(toHoop);
        if (align > bestAlign) {
          bestAlign = align;
          bestHoop = h;
        }
      }
    }

    if (bestHoop) {
      const dx = bestHoop.rimPos.x - ballState.pos.x;
      const dz = bestHoop.rimPos.z - ballState.pos.z;
      const dist = Math.hypot(dx, dz);
      const flightTime = Math.max(0.65, Math.min(1.25, dist * 0.11));
      const g = 14.5;
      const vy = (bestHoop.rimPos.y + 0.35 - ballState.pos.y + 0.5 * g * flightTime * flightTime) / flightTime;
      ballState.vel.set(dx / flightTime, vy, dz / flightTime);
    } else {
      const shotSpeed = 10.5;
      ballState.vel.set(aimDir.x * shotSpeed, Math.max(4.5, aimDir.y * shotSpeed + 4.8), aimDir.z * shotSpeed);
    }
  }

  const onCourtMouseDown = (e) => {
    if (e.button === 0 && ballState.heldByPlayer) {
      shootBasketball();
    }
  };
  const onCourtKeyDown = (e) => {
    if (e.code === "Space" && seatedBench) {
      standUpFromBench();
    }
  };
  window.addEventListener("mousedown", onCourtMouseDown);
  window.addEventListener("keydown", onCourtKeyDown);

  if (typeof registerWaypoint === "function") {
    registerWaypoint("basketball_court", courtCenterX, 0, courtCenterZ, "recreation");
  }

  // =========================================================================
  // 5. HIGH-POLY COSMETIC DETAILS (PIPES, PILLARS, CAMERAS, LIGHT FIXTURES)
  // =========================================================================
  for (const px of [-7.6, 7.6]) {
    for (const pz of [3.5, -3.5, -10.5, -17.5]) {
      makeBox(0.55, 6.0, 0.55, darkTrimMat, px, 3.0, pz, true);
      makeBox(0.62, 0.45, 0.62, hazardMat, px, 0.225, pz, false);
    }
  }

  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x4f5661, metalness: 0.75, roughness: 0.3 });
  for (const pipeX of [-4.2, -3.8, 3.8, 4.2]) {
    const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 38, 16), pipeMat);
    mainPipe.rotation.x = Math.PI / 2;
    mainPipe.position.set(pipeX, 5.65, -3);
    container.add(mainPipe);
  }

  const lightZs = [11.0, 3.0, -5.0, -13.0, -20.5];
  lightZs.forEach((lz, i) => {
    const fixture = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.55), darkTrimMat);
    fixture.position.set(0, 5.92, lz);
    const tube = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.4), lightGlowMat);
    tube.position.set(0, 5.84, lz);
    container.add(fixture, tube);

    if (i % 2 === 0) {
      const ptLight = new THREE.PointLight(0xdceaff, 0.9, 18);
      ptLight.position.set(0, 5.4, lz);
      container.add(ptLight);
    }
  });

  function addSecurityCamera(cx, cy, cz, rotY) {
    const camGroup = new THREE.Group();
    camGroup.position.set(cx, cy, cz);
    camGroup.rotation.y = rotY;

    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 10), darkTrimMat);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.32), steelBarMat);
    body.position.set(0, -0.14, 0.12);
    body.rotation.x = 0.35;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 14), darkTrimMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, -0.19, 0.27);
    const recLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xff1100, emissive: 0xff0000 })
    );
    recLed.position.set(0.05, -0.11, 0.27);

    camGroup.add(mount, body, lens, recLed);
    container.add(camGroup);
  }
  addSecurityCamera(-7.2, 4.4, -17.5, Math.PI / 4);
  addSecurityCamera(7.2, 4.4, -17.5, -Math.PI / 4);
  addSecurityCamera(-7.2, 4.4, 4.5, (3 * Math.PI) / 4);
  addSecurityCamera(7.2, 4.4, 4.5, -(3 * Math.PI) / 4);

  // =========================================================================
  // 6. NORTH ENTRANCE BLAST DOOR -> SECTOR 1 (REQUIRES LEVEL 2+ KEYCARD)
  // =========================================================================
  const blastDoorGroup = new THREE.Group();
  blastDoorGroup.position.set(0, 0, -22.8);

  const blastLeftLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.78, 3.15, 0.36), steelBarMat);
  blastLeftLeaf.position.set(-0.9, 1.575, 0);
  const blastRightLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.78, 3.15, 0.36), steelBarMat);
  blastRightLeaf.position.set(0.9, 1.575, 0);

  const leftStripe = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 0.4), hazardMat);
  leftStripe.position.set(-0.9, 1.4, 0);
  const rightStripe = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 0.4), hazardMat);
  rightStripe.position.set(0.9, 1.4, 0);

  blastDoorGroup.add(blastLeftLeaf, blastRightLeaf, leftStripe, rightStripe);
  container.add(blastDoorGroup);

  if (typeof registerCollider === "function") {
    registerCollider(blastDoorGroup, true);
  }

  // Keycard Reader Pedestal beside the Blast Door (X = 2.3, Z = -22.2)
  const readerPedestal = makeBox(0.28, 1.35, 0.28, darkTrimMat, 2.3, 0.675, -22.2, true);
  const readerScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x00aaff, emissive: 0x0055aa })
  );
  readerScreen.position.set(2.3, 1.25, -22.05);
  container.add(readerScreen);

  const VALID_SECTOR1_CARDS = new Set([
    "level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"
  ]);

  readerPedestal.userData = {
    isUnlocking: false,
    onInteract: function () {
      const heldItem = typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
        ? hotbar_items[item_held]
        : null;

      if (!heldItem || !VALID_SECTOR1_CARDS.has(heldItem)) {
        readerScreen.material.color.setHex(0xff2222);
        readerScreen.material.emissive.setHex(0xaa0000);
        console.warn("ACCESS DENIED: Hold a Level 2+ Keycard (or OmniCard) to open Sector 1 Blast Door!");
        setTimeout(() => {
          readerScreen.material.color.setHex(0x00aaff);
          readerScreen.material.emissive.setHex(0x0055aa);
        }, 1200);
        return;
      }

      if (readerPedestal.userData.isUnlocking) return;
      readerPedestal.userData.isUnlocking = true;

      readerScreen.material.color.setHex(0x22ff55);
      readerScreen.material.emissive.setHex(0x00aa22);
      console.log(`ACCESS GRANTED (${heldItem}): Opening Blast Door to Sector 1...`);

      let progress = 0;
      const openInterval = setInterval(() => {
        progress += 0.06;
        blastLeftLeaf.position.x = -0.9 - progress * 1.65;
        leftStripe.position.x = -0.9 - progress * 1.65;
        blastRightLeaf.position.x = 0.9 + progress * 1.65;
        rightStripe.position.x = 0.9 + progress * 1.65;

        if (progress >= 1) {
          clearInterval(openInterval);
          window.removeEventListener("mousedown", onCourtMouseDown);
          window.removeEventListener("keydown", onCourtKeyDown);
          if (typeof switchMap === "function") {
            switchMap("Sector1", 0, 0, 0);
          }
        }
      }, 30);
    }
  };

  if (window.mapInteractables) {
    window.mapInteractables.push(readerPedestal);
  }

  if (typeof registerWaypoint === "function") {
    registerWaypoint("sector1_blast_door", 0, 0, -21.0, "exit");
  }

  // =========================================================================
  // 7. SPAWN 7 FACILITY GUARDS + YELLOW LINE TERMINATION PROTOCOL
  // =========================================================================
  const cdczGuards = [];
  if (typeof spawnNPC === "function") {
    cdczGuards.push(
      spawnNPC("guard", -2.6, 0, -21.2, { yaw: 0, objective: "check_checkpoint" }),
      spawnNPC("guard", 2.6, 0, -21.2, { yaw: 0, objective: "check_checkpoint" }),
      spawnNPC("guard", -4.5, 0, -13.5, { yaw: Math.PI / 2, objective: "patrol_sector" }),
      spawnNPC("guard", 4.5, 0, -6.5, { yaw: -Math.PI / 2, objective: "patrol_sector" }),
      spawnNPC("guard", 0.0, 0, 1.5, { yaw: Math.PI, objective: "escort_duty" }),
      spawnNPC("guard", -4.2, 0, 5.8, { yaw: 0, objective: "patrol_sector" }),
      spawnNPC("guard", 4.2, 0, 13.5, { yaw: Math.PI, objective: "escort_duty" })
    );
  }

  // Yellow Line Perimeter Violation State
  let yellowLineBreached = false;
  let fireCooldown = 0;

  // Red Warning Light above Checkpoint
  const alarmBeaconLight = new THREE.PointLight(0xff1100, 0, 22);
  alarmBeaconLight.position.set(0, 4.8, -20.0);
  container.add(alarmBeaconLight);

  function updateYellowLineTermination(dt) {
    if (typeof Player_Z === "undefined" || typeof Player_X === "undefined") return;

    // Check if player is a Class-D and stepped past the yellow security line (Z < -18.5 inside atrium)
    const currentRole = typeof Player !== "undefined" ? Player : "Class-D";
    const isClassD = currentRole === "Class-D" || currentRole === "classD";
    const crossedLine = isClassD && Player_Z < YELLOW_LINE_Z && Math.abs(Player_X) < 14.0;

    if (crossedLine) {
      if (!yellowLineBreached) {
        yellowLineBreached = true;
        yellowLineMesh.material.emissive = new THREE.Color(0xff2200);
        yellowLineMesh.material.emissiveIntensity = 1.6;
        console.warn("[SECURITY ALERT] Class-D crossed the Yellow Line! Guards authorized to terminate!");
      }

      // Pulse red checkpoint alarm light
      alarmBeaconLight.intensity = 2.0 + Math.sin(performance.now() * 0.015) * 1.5;
      fireCooldown -= dt;

      for (let i = 0; i < cdczGuards.length; i++) {
        const g = cdczGuards[i];
        if (!g || !g.group) continue;

        // Override guard AI to pursue and terminate the Class-D
        g.objective = "terminate_classD";
        g.thought = "⚠️ CLASS-D CROSSED YELLOW LINE! TERMINATING!";
        g.targetPos = new THREE.Vector3(Player_X, 0, Player_Z);
        g.path = [new THREE.Vector3(Player_X, 0, Player_Z)];
        g.pathIndex = 0;

        const dist = Math.hypot(Player_X - g.group.position.x, Player_Z - g.group.position.z);

        // Guards deal lethal damage when within firing/engagement range
        if (fireCooldown <= 0 && dist < 14.0 && typeof health !== "undefined" && health > 0) {
          health = Math.max(0, health - 18);
          if (typeof updatePlayerHUD === "function") {
            updatePlayerHUD();
          }
          if (health <= 0) {
            g.thought = "Target terminated.";
            console.error("[TERMINATED] You were terminated by CDCZ Security for crossing the yellow line!");
          }
        }
      }

      if (fireCooldown <= 0) {
        fireCooldown = 0.65; // Rate of fire tick
      }
    } else if (yellowLineBreached) {
      // Player retreated back behind the yellow line: stand down to normal patrol
      yellowLineBreached = false;
      yellowLineMesh.material.emissive = new THREE.Color(0x000000);
      yellowLineMesh.material.emissiveIntensity = 0;
      alarmBeaconLight.intensity = 0;

      for (let i = 0; i < cdczGuards.length; i++) {
        const g = cdczGuards[i];
        if (!g) continue;
        g.objective = i < 2 ? "check_checkpoint" : "patrol_sector";
        g.thought = "Class-D back behind yellow line. Holding fire.";
        g.path = [];
      }
    }
  }

  // =========================================================================
  // 8. PER-FRAME ANIMATION: CELL DOORS, SEATING LOCK, YELLOW LINE & BASKETBALL
  // =========================================================================
  let lastFrameTime = performance.now();
  const prevOnBeforeRender = scene.onBeforeRender;

  scene.onBeforeRender = function (renderer, scene, camera, renderTarget) {
    if (typeof prevOnBeforeRender === "function") {
      prevOnBeforeRender.call(this, renderer, scene, camera, renderTarget);
    }

    const now = performance.now();
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;

    // 1. Smoothly slide cell doors
    for (let i = 0; i < doorAnimators.length; i++) {
      const door = doorAnimators[i];
      const targetZ = door.userData.isOpen ? door.userData.openZ : door.userData.closedZ;
      door.position.z += (targetZ - door.position.z) * 0.15;
    }

    // 2. Keep seated player anchored on the cafeteria bench
    if (seatedBench && typeof Player_X !== "undefined") {
      const seatPos = new THREE.Vector3();
      seatedBench.getWorldPosition(seatPos);
      if (typeof setPlayerPosition === "function") {
        setPlayerPosition(seatPos.x, -0.45, seatPos.z);
      }
    }

    // 3. Enforce Yellow Line Guard Termination Zone
    updateYellowLineTermination(dt);

    // 4. Basketball Dribbling, Trajectory, Rim/Backboard Collisions & Scoring
    if (ballState.heldByPlayer && typeof camera !== "undefined") {
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      ballState.dribblePhase += dt * 7.5;
      const bounceOffset = Math.abs(Math.sin(ballState.dribblePhase)) * 0.55;
      const camPos = new THREE.Vector3();
      camera.getWorldPosition(camPos);

      ballState.pos.set(
        camPos.x + forward.x * 0.72 + right.x * 0.34,
        Math.max(ballRadius, camPos.y - 0.85 + bounceOffset),
        camPos.z + forward.z * 0.72 + right.z * 0.34
      );
      ballMesh.rotation.x += dt * 6;
    } else {
      const prevY = ballState.pos.y;
      ballState.vel.y -= 14.5 * dt;
      ballState.pos.addScaledVector(ballState.vel, dt);

      ballMesh.rotation.z -= ballState.vel.x * dt * 3;
      ballMesh.rotation.x += ballState.vel.z * dt * 3;

      if (ballState.pos.y < ballRadius) {
        ballState.pos.y = ballRadius;
        if (Math.abs(ballState.vel.y) > 0.7) {
          ballState.vel.y = -ballState.vel.y * 0.72;
          ballState.vel.x *= 0.88;
          ballState.vel.z *= 0.88;
        } else {
          ballState.vel.y = 0;
          ballState.vel.x *= 0.94;
          ballState.vel.z *= 0.94;
        }
      }

      const minX = 14.7;
      const maxX = courtCenterX + courtWidth / 2 - 0.5;
      const minZ = courtCenterZ - courtDepth / 2 + 0.5;
      const maxZ = courtCenterZ + courtDepth / 2 - 0.5;
      if (ballState.pos.x < minX) { ballState.pos.x = minX; ballState.vel.x = Math.abs(ballState.vel.x) * 0.65; }
      if (ballState.pos.x > maxX) { ballState.pos.x = maxX; ballState.vel.x = -Math.abs(ballState.vel.x) * 0.65; }
      if (ballState.pos.z < minZ) { ballState.pos.z = minZ; ballState.vel.z = Math.abs(ballState.vel.z) * 0.65; }
      if (ballState.pos.z > maxZ) { ballState.pos.z = maxZ; ballState.vel.z = -Math.abs(ballState.vel.z) * 0.65; }

      for (const h of hoops) {
        if (h.scoredCooldown > 0) h.scoredCooldown -= dt;

        if (
          Math.abs(ballState.pos.x - h.boardX) < ballRadius + 0.08 &&
          Math.abs(ballState.pos.y - 3.45) < 0.65 &&
          Math.abs(ballState.pos.z - h.rimPos.z) < 0.95
        ) {
          ballState.pos.x = h.boardX + h.dirSign * (ballRadius + 0.09);
          ballState.vel.x = -ballState.vel.x * 0.6;
        }

        const dx = ballState.pos.x - h.rimPos.x;
        const dz = ballState.pos.z - h.rimPos.z;
        const radialDist = Math.hypot(dx, dz);

        if (
          h.scoredCooldown <= 0 &&
          prevY >= h.rimPos.y &&
          ballState.pos.y < h.rimPos.y &&
          radialDist < h.rimRadius - ballRadius * 0.25
        ) {
          h.scoredCooldown = 1.5;
          ballState.vel.x *= 0.35;
          ballState.vel.z *= 0.35;
          if (h.side === "LEFT") scoreLeft += 2;
          else scoreRight += 2;
          updateScoreboardDisplay();
          console.log(`SWISH! ${h.side} HOOP SCORES! (${scoreLeft} - ${scoreRight})`);
        } else if (
          Math.abs(ballState.pos.y - h.rimPos.y) < ballRadius + 0.04 &&
          Math.abs(radialDist - h.rimRadius) < ballRadius + 0.03
        ) {
          const nx = dx / (radialDist || 1);
          const nz = dz / (radialDist || 1);
          ballState.vel.x = nx * 2.8;
          ballState.vel.z = nz * 2.8;
          ballState.vel.y = Math.abs(ballState.vel.y) * 0.55 + 1.5;
        }
      }
    }

    ballMesh.position.copy(ballState.pos);
  };
};
