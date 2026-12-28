window.init_CDCZ = function (mapContainer, scene, registerCollider, spawnNPC, registerWaypoint) {
  const cdczGroup = new THREE.Group();
  cdczGroup.name = "CDCZ_Facility";
  mapContainer.add(cdczGroup);

  const concreteFloorMat = new THREE.MeshStandardMaterial({ color: 0x383c42, roughness: 0.85, metalness: 0.1 });
  const wallConcreteMat = new THREE.MeshStandardMaterial({ color: 0x525760, roughness: 0.8, metalness: 0.1 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.6, metalness: 0.4 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x8a939e, roughness: 0.3, metalness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.15, metalness: 0.95 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xd95f18, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xaad8ff, transparent: true, opacity: 0.35, roughness: 0.1 });
  const yellowLineMat = new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0x854d0e, emissiveIntensity: 0.4, roughness: 0.4 });
  const woodFloorMat = new THREE.MeshStandardMaterial({ color: 0xb57c43, roughness: 0.45, metalness: 0.05 });

  function addBox(w, h, d, x, y, z, mat, collide = true, dynamic = false, parent = cdczGroup) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (collide && registerCollider) registerCollider(mesh, dynamic);
    return mesh;
  }

  // Main Cell Block & Cafeteria Floor / Ceiling
  addBox(28.6, 0.4, 41.0, 0, -0.2, -3.0, concreteFloorMat, true);
  addBox(28.6, 0.4, 41.0, 0, 5.2, -3.0, wallConcreteMat, false);

  // Perimeter Walls
  addBox(0.6, 5.2, 41.0, -14.3, 2.6, -3.0, wallConcreteMat, true);
  addBox(0.6, 5.2, 27.5, 14.3, 2.6, -9.75, wallConcreteMat, true);
  addBox(0.6, 5.2, 4.0, 14.3, 2.6, 15.5, wallConcreteMat, true);
  addBox(28.6, 5.2, 0.6, 0, 2.6, 17.5, wallConcreteMat, true);
  addBox(11.3, 5.2, 0.6, -8.65, 2.6, -23.5, wallConcreteMat, true);
  addBox(11.3, 5.2, 0.6, 8.65, 2.6, -23.5, wallConcreteMat, true);
  addBox(6.0, 1.4, 0.6, 0, 4.5, -23.5, wallConcreteMat, true);

  // High-Poly Architectural Pillars, Overhead Pipes & Security Cameras
  for (let z = -18; z <= 14; z += 8) {
    [-7.6, 7.6].forEach((px) => {
      addBox(0.55, 5.2, 0.55, px, 2.6, z, darkTrimMat, true);
      addBox(0.62, 0.35, 0.62, px, 0.25, z, yellowLineMat, false);
    });
    const lightFixture = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.45), new THREE.MeshBasicMaterial({ color: 0xeef6ff }));
    lightFixture.position.set(0, 4.95, z);
    cdczGroup.add(lightFixture);
    const pLight = new THREE.PointLight(0xdbeafe, 0.55, 14);
    pLight.position.set(0, 4.6, z);
    cdczGroup.add(pLight);
  }

  [-6.2, 6.2].forEach((pipeX) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 39.5, 12), steelMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(pipeX, 4.65, -3.0);
    cdczGroup.add(pipe);
  });

  [[-13.7, 4.5, -18.5], [13.7, 4.5, -18.5], [-13.7, 4.5, 6.5], [13.7, 4.5, 15.0]].forEach(([cx, cy, cz]) => {
    const camGroup = new THREE.Group();
    camGroup.position.set(cx, cy, cz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.38), darkTrimMat);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10), chromeMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.2;
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff1e1e }));
    led.position.set(0.08, 0.06, 0.19);
    camGroup.add(body, lens, led);
    camGroup.lookAt(0, 1.5, cz + (cz < 0 ? 4 : -4));
    cdczGroup.add(camGroup);
  });

  // Yellow Security Line (Warning + Guard Alert Only, No Auto-Terminate)
  const yellowLineMesh = addBox(15.2, 0.03, 0.35, 0, 0.015, -18.5, yellowLineMat, false);
  const beaconLight = new THREE.PointLight(0xff2200, 0, 16);
  beaconLight.position.set(0, 4.2, -19.5);
  cdczGroup.add(beaconLight);

  // Build Bunk Bed Helper
  function buildBunkBed(x, y, z, rotY) {
    const bunk = new THREE.Group();
    bunk.position.set(x, y, z);
    bunk.rotation.y = rotY;
    const frameMat = darkTrimMat;
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 });
    const blanketMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });

    [[-0.48, -0.98], [0.48, -0.98], [-0.48, 0.98], [0.48, 0.98]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.05, 8), frameMat);
      post.position.set(px, 1.025, pz);
      bunk.add(post);
    });
    [0.38, 1.42].forEach((by) => {
      const pan = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 1.96), frameMat);
      pan.position.set(0, by, 0);
      const matt = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 1.88), mattressMat);
      matt.position.set(0, by + 0.09, 0);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.13, 1.15), blanketMat);
      blanket.position.set(0, by + 0.095, 0.34);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.34), pillowMat);
      pillow.position.set(0, by + 0.17, -0.68);
      bunk.add(pan, matt, blanket, pillow);
    });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 1.45), frameMat);
    rail.position.set(0.48, 1.66, -0.15);
    bunk.add(rail);
    [-0.22, 0.22].forEach((lx) => {
      const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.65, 6), frameMat);
      stile.position.set(lx, 0.825, 1.02);
      bunk.add(stile);
    });
    for (let ry = 0.35; ry <= 1.45; ry += 0.28) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 6), frameMat);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(0, ry, 1.02);
      bunk.add(rung);
    }
    cdczGroup.add(bunk);
    if (registerCollider) {
      const colBox = addBox(1.02, 2.05, 2.04, x, y + 1.025, z, frameMat, true, false);
      colBox.visible = false;
    }
  }

  // Build Stainless Steel Prison Toilet + Integrated Sink Unit
  function buildPrisonToiletUnit(x, y, z, rotY) {
    const unit = new THREE.Group();
    unit.position.set(x, y, z);
    unit.rotation.y = rotY;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 14), chromeMat);
    ped.position.set(0, 0.21, 0.08);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.18, 16), chromeMat);
    bowl.scale.set(0.95, 1, 1.25);
    bowl.position.set(0, 0.44, 0.14);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.48, 0.14);
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.34), chromeMat);
    cabinet.position.set(0, 0.46, -0.18);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 14), darkTrimMat);
    basin.position.set(0, 0.93, -0.16);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8), steelMat);
    spout.position.set(0, 0.98, -0.28);
    const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 10), steelMat);
    flushBtn.rotation.x = Math.PI / 2;
    flushBtn.position.set(0.14, 0.72, -0.01);
    unit.add(ped, bowl, water, cabinet, basin, spout, flushBtn);
    cdczGroup.add(unit);
    if (registerCollider) {
      const col = addBox(0.52, 0.96, 0.68, x, y + 0.48, z, chromeMat, true, false);
      col.visible = false;
    }
  }

  // Build 12 Containment Cells (6 West, 6 East) + Sliding Barred Doors
  const slidingDoors = [];
  const cellZPositions = [2.0, -1.6, -5.2, -8.8, -12.4, -16.0];
  let cellNumber = 1;

  [-1, 1].forEach((side) => {
    const cellCenterX = side * 11.0;
    const frontWallX = side * 7.8;
    const backWallX = side * 14.0;

    // Back and outer divider walls
    cellZPositions.forEach((cz) => {
      addBox(6.2, 4.2, 0.28, cellCenterX, 2.1, cz - 1.8, wallConcreteMat, true);
      addBox(6.2, 4.2, 0.28, cellCenterX, 2.1, cz + 1.8, wallConcreteMat, true);

      // Front wall segments beside 1.3m doorway
      addBox(0.32, 4.2, 1.15, frontWallX, 2.1, cz - 1.225, wallConcreteMat, true);
      addBox(0.32, 4.2, 1.15, frontWallX, 2.1, cz + 1.225, wallConcreteMat, true);
      addBox(0.32, 1.4, 1.3, frontWallX, 3.5, cz, wallConcreteMat, true);

      // Interactive Sliding Barred Door
      const doorGroup = new THREE.Group();
      doorGroup.position.set(frontWallX, 0, cz);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.32), darkTrimMat);
      topRail.position.y = 2.73;
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.32), darkTrimMat);
      botRail.position.y = 0.07;
      doorGroup.add(topRail, botRail);

      for (let b = -0.54; b <= 0.54; b += 0.18) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.66, 8), steelMat);
        bar.position.set(0, 1.4, b);
        doorGroup.add(bar);
      }

      const hitPanel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.75, 1.3), new THREE.MeshBasicMaterial({ visible: false }));
      hitPanel.position.y = 1.38;
      doorGroup.add(hitPanel);

      const doorState = { group: doorGroup, closedZ: cz, openZ: cz + 1.22, isOpen: false };
      hitPanel.userData = {
        onInteract: () => {
          doorState.isOpen = !doorState.isOpen;
        }
      };

      cdczGroup.add(doorGroup);
      if (registerCollider) registerCollider(hitPanel, true);
      if (window.mapInteractables) window.mapInteractables.push(hitPanel);
      slidingDoors.push(doorState);

      // Bunk bed & toilet inside each cell
      buildBunkBed(backWallX - side * 0.7, 0, cz - 0.65, side === -1 ? Math.PI / 2 : -Math.PI / 2);
      buildPrisonToiletUnit(backWallX - side * 0.55, 0, cz + 1.15, side === -1 ? Math.PI / 2 : -Math.PI / 2);

      if (registerWaypoint) registerWaypoint(`cell_${cellNumber}`, frontWallX - side * 1.4, 0, cz, "cell");

      // Spawn 2 Class-D per cell (Cell #1 has 1 NPC + Player spawn)
      if (spawnNPC) {
        if (cellNumber === 1) {
          spawnNPC("classD", cellCenterX - 0.4, 0, cz - 0.5, { name: "D-9341", objective: "inspect_door" });
        } else {
          spawnNPC("classD", cellCenterX - 0.4, 0, cz - 0.5, { objective: "explore_hallway" });
          spawnNPC("classD", cellCenterX + 0.4, 0, cz + 0.5, { objective: "socialize" });
        }
      }
      cellNumber++;
    });
  });

  // Cafeteria Wing (South: Z = +6 to +16.5) with Sit-able Benches
  let seatedBench = null;
  let preSitPos = new THREE.Vector3();

  function sitOnBench(benchMesh, faceDir) {
    if (seatedBench === benchMesh) {
      standUpFromBench();
      return;
    }
    preSitPos.set(Player_X, Player_Y, Player_Z);
    seatedBench = benchMesh;
    const wp = new THREE.Vector3();
    benchMesh.getWorldPosition(wp);
    if (typeof setPlayerPosition === "function") {
      setPlayerPosition(wp.x, wp.y + 0.05, wp.z, faceDir);
    }
  }

  function standUpFromBench() {
    if (!seatedBench) return;
    seatedBench = null;
    if (typeof setPlayerPosition === "function") {
      setPlayerPosition(preSitPos.x, preSitPos.y, preSitPos.z);
    }
  }

  window.addEventListener("keydown", (e) => {
    if (seatedBench && (e.code === "Space" || e.code === "KeyW" || e.code === "KeyS")) {
      standUpFromBench();
    }
  });

  // Serving Counter & Glass Sneeze Guard
  addBox(10.0, 1.05, 1.1, -6.5, 0.525, 15.2, steelMat, true);
  addBox(10.0, 0.55, 0.08, -6.5, 1.32, 14.75, glassMat, false);

  // 6 Cafeteria Tables + 12 Interactive Sit-able Benches + Trays
  const tableCoords = [[-7.5, 8.2], [-2.2, 8.2], [3.2, 8.2], [-7.5, 11.8], [-2.2, 11.8], [3.2, 11.8]];
  tableCoords.forEach(([tx, tz], idx) => {
    addBox(2.6, 0.08, 1.0, tx, 0.78, tz, steelMat, true);
    addBox(0.14, 0.76, 0.14, tx - 1.0, 0.38, tz, darkTrimMat, false);
    addBox(0.14, 0.76, 0.14, tx + 1.0, 0.38, tz, darkTrimMat, false);

    // Trays & Cups
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.3), orangeMat);
    tray.position.set(tx - 0.55, 0.835, tz - 0.18);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.11, 10), chromeMat);
    cup.position.set(tx - 0.38, 0.89, tz - 0.22);
    cdczGroup.add(tray, cup);

    // North & South Sit-able Orange Benches
    [[-0.82, Math.PI], [0.82, 0]].forEach(([offsetZ, faceYaw]) => {
      const bench = addBox(2.5, 0.08, 0.38, tx, 0.46, tz + offsetZ, orangeMat, true);
      addBox(0.1, 0.44, 0.1, tx - 0.95, 0.22, tz + offsetZ, darkTrimMat, false);
      addBox(0.1, 0.44, 0.1, tx + 0.95, 0.22, tz + offsetZ, darkTrimMat, false);
      bench.userData = {
        onInteract: () => sitOnBench(bench, faceYaw)
      };
      if (window.mapInteractables) window.mapInteractables.push(bench);
    });

    if (registerWaypoint) registerWaypoint(`cafe_table_${idx + 1}`, tx, 0, tz - 1.3, "cafe");
  });

  // Indoor Basketball Court Wing (East: X = +14.3 to +38.3, Z = +2.0 to +17.5)
  const courtCenterX = 26.3, courtCenterZ = 9.75;
  addBox(24.0, 0.4, 15.5, courtCenterX, -0.2, courtCenterZ, woodFloorMat, true);
  addBox(24.0, 0.4, 15.5, courtCenterX, 6.4, courtCenterZ, wallConcreteMat, false);
  addBox(0.6, 6.4, 15.5, 38.3, 3.2, courtCenterZ, wallConcreteMat, true);
  addBox(24.0, 6.4, 0.6, courtCenterX, 3.2, 2.0, wallConcreteMat, true);
  addBox(24.0, 6.4, 0.6, courtCenterX, 3.2, 17.5, wallConcreteMat, true);

  // Court Markings
  const linePaintMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  addBox(0.12, 0.01, 14.2, courtCenterX, 0.01, courtCenterZ, linePaintMat, false);
  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.82, 32), linePaintMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.set(courtCenterX, 0.012, courtCenterZ);
  cdczGroup.add(centerCircle);

  // Hoops (West & East ends of court)
  const hoops = [];
  [-1, 1].forEach((endSide) => {
    const hoopX = courtCenterX + endSide * 10.6;
    const rimX = hoopX - endSide * 0.65;
    addBox(0.22, 3.4, 0.22, hoopX + endSide * 0.4, 1.7, courtCenterZ, darkTrimMat, true);
    addBox(0.8, 0.16, 0.16, hoopX + endSide * 0.1, 3.15, courtCenterZ, darkTrimMat, false);
    const backboard = addBox(0.08, 1.15, 1.8, hoopX - endSide * 0.25, 3.35, courtCenterZ, glassMat, true);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 10, 24), orangeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(rimX, 3.05, courtCenterZ);
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true }));
    net.position.set(rimX, 2.84, courtCenterZ);
    cdczGroup.add(rim, net);
    hoops.push({ rimPos: new THREE.Vector3(rimX, 3.05, courtCenterZ), backboard: backboard, side: endSide });
  });

  // Live Scoreboard
  let homeScore = 0, guestScore = 0;
  const scoreCanvas = document.createElement("canvas");
  scoreCanvas.width = 512;
  scoreCanvas.height = 192;
  const scoreCtx = scoreCanvas.getContext("2d");
  const scoreTex = new THREE.CanvasTexture(scoreCanvas);

  function redrawScoreboard() {
    scoreCtx.fillStyle = "#090d16";
    scoreCtx.fillRect(0, 0, 512, 192);
    scoreCtx.strokeStyle = "#f97316";
    scoreCtx.lineWidth = 6;
    scoreCtx.strokeRect(6, 6, 500, 180);
    scoreCtx.fillStyle = "#94a3b8";
    scoreCtx.font = "bold 24px monospace";
    scoreCtx.textAlign = "center";
    scoreCtx.fillText("CDCZ REC COURT", 256, 42);
    scoreCtx.fillStyle = "#f97316";
    scoreCtx.font = "bold 64px monospace";
    scoreCtx.fillText(`${String(homeScore).padStart(2, "0")}  :  ${String(guestScore).padStart(2, "0")}`, 256, 128);
    scoreTex.needsUpdate = true;
  }
  redrawScoreboard();

  const sbMesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 0.15), new THREE.MeshBasicMaterial({ map: scoreTex }));
  sbMesh.position.set(courtCenterX, 4.5, 2.38);
  cdczGroup.add(sbMesh);

  // Interactive Playable Basketball
  const ballRadius = 0.13;
  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(ballRadius, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 })
  );
  ballMesh.position.set(courtCenterX, ballRadius, courtCenterZ);
  ballMesh.castShadow = true;
  cdczGroup.add(ballMesh);

  const ballState = {
    held: false,
    vel: new THREE.Vector3(0, 0, 0),
    dribblePhase: 0,
    scoreCooldown: 0
  };

  function shootBasketball() {
    if (!ballState.held) return;
    ballState.held = false;
    const fX = -Math.sin(playerYaw), fZ = -Math.cos(playerYaw);
    ballMesh.position.set(Player_X + fX * 0.65, Player_Y + 1.55, Player_Z + fZ * 0.65);
    const speed = 9.2;
    ballState.vel.set(fX * speed, 5.4 + (Y_Dir * 3.2), fZ * speed);
  }

  ballMesh.userData = {
    onInteract: () => {
      if (!ballState.held) {
        ballState.held = true;
        ballState.vel.set(0, 0, 0);
      } else {
        shootBasketball();
      }
    }
  };
  if (window.mapInteractables) window.mapInteractables.push(ballMesh);

  window.addEventListener("mousedown", (e) => {
    if (e.button === 0 && ballState.held) shootBasketball();
  });

  // Level 2 Keycard Blast Door to Sector 1 (North End: Z = -23.2)
  const leftLeaf = addBox(3.0, 3.6, 0.35, -1.5, 1.8, -23.2, steelMat, true, true);
  const rightLeaf = addBox(3.0, 3.6, 0.35, 1.5, 1.8, -23.2, steelMat, true, true);
  addBox(6.2, 0.25, 0.45, 0, 3.7, -23.2, yellowLineMat, false);

  let blastDoorOpen = false;
  let sectorTransitionTriggered = false;

  // Keycard Reader Pedestal
  addBox(0.32, 1.25, 0.32, 3.6, 0.625, -22.2, darkTrimMat, true);
  const readerScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.28, 0.05),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
  );
  readerScreen.position.set(3.6, 1.25, -22.02);
  cdczGroup.add(readerScreen);

  const validSector1Cards = ["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"];
  readerScreen.userData = {
    onInteract: () => {
      const hasClearance = Array.isArray(hotbar_items) && hotbar_items.some((item) => validSector1Cards.includes(item));
      if (hasClearance) {
        blastDoorOpen = true;
        readerScreen.material.color.setHex(0x22c55e);
      } else {
        readerScreen.material.color.setHex(0xef4444);
        setTimeout(() => { if (!blastDoorOpen) readerScreen.material.color.setHex(0x3b82f6); }, 900);
      }
    }
  };
  if (window.mapInteractables) window.mapInteractables.push(readerScreen);

  // Spawn 7 Facility Guards across CDCZ
  if (spawnNPC) {
    spawnNPC("guard", -3.8, 0, -20.5, { name: "SEC-01", yaw: 0, objective: "check_checkpoint" });
    spawnNPC("guard", 3.8, 0, -20.5, { name: "SEC-02", yaw: 0, objective: "check_checkpoint" });
    spawnNPC("guard", -4.5, 0, -11.0, { name: "SEC-03", objective: "patrol_sector" });
    spawnNPC("guard", 4.5, 0, -5.0, { name: "SEC-04", objective: "watch_classD" });
    spawnNPC("guard", -4.5, 0, 1.5, { name: "SEC-05", objective: "patrol_sector" });
    spawnNPC("guard", -8.5, 0, 13.5, { name: "SEC-06", objective: "escort_duty" });
    spawnNPC("guard", 6.5, 0, 11.5, { name: "SEC-07", objective: "watch_classD" });
  }

  if (registerWaypoint) {
    registerWaypoint("cdcz_north_hall", 0, 0, -15.0, "patrol");
    registerWaypoint("cdcz_mid_hall", 0, 0, -4.0, "patrol");
    registerWaypoint("cdcz_south_hall", 0, 0, 5.0, "patrol");
    registerWaypoint("cdcz_exit_door", 0, 0, -21.5, "exit");
  }

  // Spawn Player inside Cell #1 facing the closed cell door
  if (Player === "classD" && typeof setPlayerPosition === "function") {
    setPlayerPosition(-10.4, 0, 2.0, -Math.PI / 2);
  }

  // CDCZ Real-Time Simulation Hook (Doors, Yellow Line Alert, Basketball Physics, Blast Door)
  let prevTime = performance.now();
  let yellowAlertCooldown = 0;

  function updateCDCZLoop() {
    if (!cdczGroup.parent) return;
    const now = performance.now();
    const dt = Math.min((now - prevTime) / 1000, 0.1);
    prevTime = now;

    // Smooth sliding cell doors
    for (let i = 0; i < slidingDoors.length; i++) {
      const d = slidingDoors[i];
      const targetZ = d.isOpen ? d.openZ : d.closedZ;
      d.group.position.z += (targetZ - d.group.position.z) * Math.min(1, dt * 8);
    }

    // Yellow Line Warning & Guard Alert (No Auto-Terminate)
    if (yellowAlertCooldown > 0) yellowAlertCooldown -= dt;
    if (Player === "classD" && Player_Z < -18.5 && Player_X > -8.0 && Player_X < 8.0) {
      yellowLineMat.emissive.setHex(0xdc2626);
      yellowLineMat.emissiveIntensity = 1.2;
      beaconLight.intensity = 1.5 + Math.sin(now * 0.015) * 1.2;
      if (yellowAlertCooldown <= 0) {
        yellowAlertCooldown = 2.0;
        if (typeof alertGuardsInLineOfSight === "function") {
          alertGuardsInLineOfSight(null);
        }
      }
    } else {
      yellowLineMat.emissive.setHex(0x854d0e);
      yellowLineMat.emissiveIntensity = 0.4;
      beaconLight.intensity = 0;
    }

    // Basketball Dribble & Rim Physics
    if (ballState.scoreCooldown > 0) ballState.scoreCooldown -= dt;
    if (ballState.held) {
      ballState.dribblePhase += dt * 9;
      const rX = Math.cos(playerYaw), rZ = -Math.sin(playerYaw);
      const fX = -Math.sin(playerYaw), fZ = -Math.cos(playerYaw);
      const bounceY = Math.abs(Math.sin(ballState.dribblePhase)) * 0.72 + ballRadius;
      ballMesh.position.set(Player_X + fX * 0.55 + rX * 0.32, Player_Y + bounceY, Player_Z + fZ * 0.55 + rZ * 0.32);
    } else {
      ballState.vel.y -= 14.5 * dt;
      ballMesh.position.addScaledVector(ballState.vel, dt);
      ballMesh.rotation.x += ballState.vel.z * dt * 2;
      ballMesh.rotation.z -= ballState.vel.x * dt * 2;

      if (ballMesh.position.y <= ballRadius) {
        ballMesh.position.y = ballRadius;
        if (Math.abs(ballState.vel.y) > 0.8) ballState.vel.y = -ballState.vel.y * 0.72;
        else ballState.vel.y = 0;
        ballState.vel.x *= 0.96;
        ballState.vel.z *= 0.96;
      }

      // Court boundary bounce
      if (ballMesh.position.x < 14.8) { ballMesh.position.x = 14.8; ballState.vel.x *= -0.7; }
      if (ballMesh.position.x > 37.8) { ballMesh.position.x = 37.8; ballState.vel.x *= -0.7; }
      if (ballMesh.position.z < 2.5) { ballMesh.position.z = 2.5; ballState.vel.z *= -0.7; }
      if (ballMesh.position.z > 17.0) { ballMesh.position.z = 17.0; ballState.vel.z *= -0.7; }

      // Hoop backboard & scoring check
      hoops.forEach((h) => {
        const dxB = Math.abs(ballMesh.position.x - h.backboard.position.x);
        const dyB = Math.abs(ballMesh.position.y - h.backboard.position.y);
        const dzB = Math.abs(ballMesh.position.z - h.backboard.position.z);
        if (dxB < 0.22 && dyB < 0.62 && dzB < 0.95) {
          ballState.vel.x *= -0.65;
          ballMesh.position.x -= h.side * 0.15;
        }
        const distRim = ballMesh.position.distanceTo(h.rimPos);
        if (distRim < 0.24 && ballState.vel.y < 0 && ballState.scoreCooldown <= 0) {
          ballState.scoreCooldown = 1.5;
          if (h.side === -1) homeScore += 2;
          else guestScore += 2;
          redrawScoreboard();
        }
      });
    }

    // Blast Door Slide & Sector 1 Transition
    if (blastDoorOpen) {
      leftLeaf.position.x += (-4.3 - leftLeaf.position.x) * Math.min(1, dt * 4);
      rightLeaf.position.x += (4.3 - rightLeaf.position.x) * Math.min(1, dt * 4);
      if (!sectorTransitionTriggered && Player_Z < -23.0 && Math.abs(Player_X) < 2.8) {
        sectorTransitionTriggered = true;
        if (typeof window.switchMap === "function") {
          window.switchMap("Sector1", 0, 0, 0);
        }
      }
    }

    requestAnimationFrame(updateCDCZLoop);
  }
  requestAnimationFrame(updateCDCZLoop);
};
