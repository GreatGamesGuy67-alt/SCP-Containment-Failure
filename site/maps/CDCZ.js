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
 * - Main Atrium / Cell Block (X: -14 to +14, Z: -22 to +14)
 * - 12 Containment Cells (6 along West wall X = -11, 6 along East wall X = +11)
 * - Each cell has 2 bunk beds, sink/toilet unit, sliding steel-bar door (open/close with [E]), and 2 Class-D NPCs (24 total)
 * - Cafeteria Wing on the South end (Z: +6 to +16) with high-poly tables, benches, serving counter, trays, and vending machines
 * - North Security Checkpoint & Heavy Blast Door (Z = -22) requiring Level 2+ Keycard (or OmniCard) to transition to Sector1
 * - 7 Facility Guards stationed/patrolling around the block, catwalk, cafeteria, and blast door
 */
window.init_CDCZ = function (container, scene, registerCollider, spawnNPC, registerWaypoint) {
  // Set player default spawn inside Cell #1 (West side, front cell) so Class-D starts inside a cell
  if (typeof setPlayerPosition === "function") {
    setPlayerPosition(-10.5, 0, 2.0, -Math.PI / 2);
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
  makeBox(0.6, 6.4, 40, wallMat, 14.0, 3.0, -3, true);  // East Outer Wall
  makeBox(28.6, 6.4, 0.6, wallMat, 0, 3.0, 17.0, true); // South Cafeteria Back Wall

  // North Blast Door Bulkhead Wall (with central 3.6m wide x 3.2m tall doorway gap at X: -1.8..1.8)
  makeBox(12.2, 6.4, 0.8, wallMat, -7.9, 3.0, -23.0, true); // North-West Wall
  makeBox(12.2, 6.4, 0.8, wallMat, 7.9, 3.0, -23.0, true);  // North-East Wall
  makeBox(3.6, 3.2, 0.8, wallMat, 0, 4.6, -23.0, true);     // North Header above Blast Door

  // Class-D Orange Containment Stripe along Lower Atrium Walls & Pillars
  makeBox(0.05, 0.28, 38, orangeStripeMat, -13.68, 1.15, -3, false, false, false);
  makeBox(0.05, 0.28, 38, orangeStripeMat, 13.68, 1.15, -3, false, false, false);

  // Yellow "DO NOT CROSS" Security Perimeter Line near North Checkpoint (Z = -18.5)
  makeBox(16.0, 0.015, 0.22, hazardMat, 0, 0.008, -18.5, false, false, true);

  // =========================================================================
  // 2. TWELVE CONTAINMENT CELLS (6 WEST, 6 EAST) + SLIDING DOORS + 24 CLASS-D
  // =========================================================================
  const cellZCenters = [2.0, -1.6, -5.2, -8.8, -12.4, -16.0];
  const cellDepth = 3.6;
  const cellWidth = 5.4;
  const doorAnimators = [];

  function buildContainmentCell(cellIndex, sideSign, zCenter) {
    // sideSign: -1 for West cells (X: -13.7 to -8.3), +1 for East cells (X: +8.3 to +13.7)
    const wallX = sideSign * 8.3;
    const innerX = sideSign * 11.0;

    // Partition walls between cells (North & South walls of each cell)
    makeBox(cellWidth, 3.4, 0.22, wallMat, innerX, 1.7, zCenter - cellDepth / 2, true);
    makeBox(cellWidth, 3.4, 0.22, wallMat, innerX, 1.7, zCenter + cellDepth / 2, true);

    // Cell Ceiling Slab (allows a second-tier catwalk feel above Y = 3.4m)
    makeBox(cellWidth, 0.25, cellDepth, darkTrimMat, innerX, 3.45, zCenter, true);

    // Front Cell Wall Segments framing a 1.3m wide doorway
    makeBox(0.24, 3.4, 1.15, wallMat, wallX, 1.7, zCenter - 1.225, true);
    makeBox(0.24, 3.4, 1.15, wallMat, wallX, 1.7, zCenter + 1.225, true);
    makeBox(0.24, 1.0, 1.3, wallMat, wallX, 2.9, zCenter, true); // Door transom

    // High-Poly Steel Bar Sliding Cell Door
    const doorGroup = new THREE.Group();
    const closedZ = zCenter;
    const openZ = zCenter - 1.25;
    doorGroup.position.set(wallX, 0, closedZ);
    doorGroup.userData = {
      isOpen: cellIndex === 1, // Cell #1 (player's starting cell) starts unlocked/ajar
      closedZ: closedZ,
      openZ: openZ,
      onInteract: function (obj) {
        obj.userData.isOpen = !obj.userData.isOpen;
        console.log(`Cell #${cellIndex} door ${obj.userData.isOpen ? "OPENED" : "CLOSED"}`);
      }
    };
    if (doorGroup.userData.isOpen) {
      doorGroup.position.z = openZ;
    }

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

    // Cell Interior Furniture: Double-Tier Bunk Bed + Stainless Sink/Toilet Unit
    const bedX = sideSign * 12.8;
    const bedZ = zCenter - 0.75;
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0x7c838c, roughness: 0.9 });
    // Bunk posts
    for (const px of [-0.45, 0.45]) {
      for (const pz of [-0.9, 0.9]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.1, 8), darkTrimMat);
        post.position.set(bedX + px, 1.05, bedZ + pz);
        container.add(post);
      }
    }
    // Lower & Upper Bunks
    makeBox(0.95, 0.14, 1.85, mattressMat, bedX, 0.55, bedZ, true);
    makeBox(0.95, 0.14, 1.85, mattressMat, bedX, 1.55, bedZ, false);

    // High-Poly Stainless Sink & Toilet Combo
    const unitX = sideSign * 13.1;
    const unitZ = zCenter + 1.05;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.45, 16), steelBarMat);
    bowl.position.set(unitX, 0.225, unitZ);
    const sinkBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.15, 16), steelBarMat);
    sinkBasin.position.set(unitX, 0.85, unitZ - 0.35);
    container.add(bowl, sinkBasin);

    // Register Waypoint inside cell for NPC pathfinding
    if (typeof registerWaypoint === "function") {
      registerWaypoint(`cell_${cellIndex}`, innerX, 0, zCenter, cellIndex % 2 === 0 ? "rest" : "cover");
    }

    // Spawn 2 Class-D NPCs per Cell (12 cells * 2 = 24 Class-D NPCs)
    if (typeof spawnNPC === "function") {
      const lookYaw = sideSign === -1 ? Math.PI / 2 : -Math.PI / 2;
      spawnNPC("classD", innerX + sideSign * 0.4, 0, zCenter - 0.5, {
        yaw: lookYaw,
        objective: cellIndex % 3 === 0 ? "inspect_door" : "socialize"
      });
      spawnNPC("classD", innerX - sideSign * 0.6, 0, zCenter + 0.6, {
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
  // 3. CAFETERIA WING (SOUTH ATRIUM: Z = +6 TO +16.5)
  // =========================================================================
  const tableTopMat = new THREE.MeshStandardMaterial({ color: 0xb8bec7, roughness: 0.4, metalness: 0.3 });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.6 });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.5 });

  // Cafeteria Dividing Low Half-Walls with Pass-Through
  makeBox(7.5, 1.2, 0.3, wallMat, -8.5, 0.6, 5.2, true);
  makeBox(7.5, 1.2, 0.3, wallMat, 8.5, 0.6, 5.2, true);

  // 6 High-Poly Cafeteria Tables with Attached Benches & Food Trays
  const tablePositions = [
    [-7.5, 8.2], [0, 8.2], [7.5, 8.2],
    [-7.5, 12.2], [0, 12.2], [7.5, 12.2]
  ];

  tablePositions.forEach(([tx, tz], idx) => {
    // Table Top & Cylindrical Steel Legs
    makeBox(3.2, 0.1, 1.1, tableTopMat, tx, 0.78, tz, true);
    for (const lx of [-1.3, 1.3]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.78, 12), darkTrimMat);
      leg.position.set(tx + lx, 0.39, tz);
      container.add(leg);
    }
    // Dual Benches
    makeBox(3.2, 0.08, 0.38, benchMat, tx, 0.45, tz - 0.85, true);
    makeBox(3.2, 0.08, 0.38, benchMat, tx, 0.45, tz + 0.85, true);

    // Cosmetic Food Trays & Cups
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
  // 4. HIGH-POLY COSMETIC DETAILS (PIPES, PILLARS, CAMERAS, LIGHT FIXTURES)
  // =========================================================================
  // Structural I-Beam Pillars along the Atrium
  for (const px of [-7.6, 7.6]) {
    for (const pz of [3.5, -3.5, -10.5, -17.5]) {
      makeBox(0.55, 6.0, 0.55, darkTrimMat, px, 3.0, pz, true);
      // Hazard base trim
      makeBox(0.62, 0.45, 0.62, hazardMat, px, 0.225, pz, false);
    }
  }

  // Overhead High-Poly Industrial Pipes & Conduit Trusses
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x4f5661, metalness: 0.75, roughness: 0.3 });
  for (const pipeX of [-4.2, -3.8, 3.8, 4.2]) {
    const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 38, 16), pipeMat);
    mainPipe.rotation.x = Math.PI / 2;
    mainPipe.position.set(pipeX, 5.65, -3);
    container.add(mainPipe);
  }

  // Overhead Industrial Fluorescent Light Fixtures + Point Lights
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

  // High-Poly Security Cameras Mounted on Corners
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
  // 5. NORTH ENTRANCE BLAST DOOR -> SECTOR 1 (REQUIRES LEVEL 2+ KEYCARD)
  // =========================================================================
  const blastDoorGroup = new THREE.Group();
  blastDoorGroup.position.set(0, 0, -22.8);

  const blastLeftLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.78, 3.15, 0.36), steelBarMat);
  blastLeftLeaf.position.set(-0.9, 1.575, 0);
  const blastRightLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.78, 3.15, 0.36), steelBarMat);
  blastRightLeaf.position.set(0.9, 1.575, 0);

  // Heavy Reinforced Ribs & Hazard Stripes on Blast Door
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

      // Slide blast door leaves open, then transition player to Sector1
      let progress = 0;
      const openInterval = setInterval(() => {
        progress += 0.06;
        blastLeftLeaf.position.x = -0.9 - progress * 1.65;
        leftStripe.position.x = -0.9 - progress * 1.65;
        blastRightLeaf.position.x = 0.9 + progress * 1.65;
        rightStripe.position.x = 0.9 + progress * 1.65;

        if (progress >= 1) {
          clearInterval(openInterval);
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
  // 6. SPAWN 7 FACILITY GUARDS AT KEY POSTS & PATROL ROUTES
  // =========================================================================
  if (typeof spawnNPC === "function") {
    // 2 Guards flanking the North Sector 1 Blast Door
    spawnNPC("guard", -2.6, 0, -21.2, { yaw: 0, objective: "check_checkpoint" });
    spawnNPC("guard", 2.6, 0, -21.2, { yaw: 0, objective: "check_checkpoint" });

    // 3 Guards patrolling the Central Cell Block Atrium
    spawnNPC("guard", -4.5, 0, -13.5, { yaw: Math.PI / 2, objective: "patrol_sector" });
    spawnNPC("guard", 4.5, 0, -6.5, { yaw: -Math.PI / 2, objective: "patrol_sector" });
    spawnNPC("guard", 0.0, 0, 1.5, { yaw: Math.PI, objective: "escort_duty" });

    // 2 Guards overseeing the Cafeteria Entrance & Serving Area
    spawnNPC("guard", -4.2, 0, 5.8, { yaw: 0, objective: "patrol_sector" });
    spawnNPC("guard", 4.2, 0, 13.5, { yaw: Math.PI, objective: "escort_duty" });
  }

  // Smoothly animate cell doors each frame via scene onBeforeRender hook
  const prevOnBeforeRender = scene.onBeforeRender;
  scene.onBeforeRender = function (renderer, scene, camera, renderTarget) {
    if (typeof prevOnBeforeRender === "function") {
      prevOnBeforeRender.call(this, renderer, scene, camera, renderTarget);
    }
    for (let i = 0; i < doorAnimators.length; i++) {
      const door = doorAnimators[i];
      const targetZ = door.userData.isOpen ? door.userData.openZ : door.userData.closedZ;
      door.position.z += (targetZ - door.position.z) * 0.15;
    }
  };
};
