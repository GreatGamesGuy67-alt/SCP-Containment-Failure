/*=========================================================/
/=============[ MAPS / ELEVATOR.JS - HIGH POLY ]===========/
/========[ Site-19 Heavy Transit Elevator Cabin ]==========/
/=========================================================*/

(function () {
  "use strict";

  const CABIN_W = 4.2;
  const CABIN_D = 4.6;
  const CABIN_H = 3.4;

  let leftDoorMesh = null;
  let rightDoorMesh = null;
  let doorOpenProgress = 1.0; // 1.0 = open on arrival, 0.0 = sealed during transit
  let targetDoorOpen = 1.0;

  let isTransiting = false;
  let transitTimer = 0;
  let transitDuration = 4.5;
  let currentFloorLabel = "SECTOR 2";
  let destinationFloorLabel = "SECTOR 2";
  let destinationSectorKey = null;

  let indicatorCanvas = null;
  let indicatorTex = null;
  let shaftLines = [];

  // =========================================================
  // PROCEDURAL METALLIC & RUBBER DIAMOND-PLATE TEXTURES
  // =========================================================
  function createBrushedSteelTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, "#475569");
    grad.addColorStop(0.5, "#64748b");
    grad.addColorStop(1, "#334155");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.07)";
      ctx.fillRect(0, y, 512, 1);
    }

    // Recessed architectural wall seams & corner rivets
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 5;
    ctx.strokeRect(12, 12, 488, 488);
    ctx.strokeRect(28, 28, 456, 215);
    ctx.strokeRect(28, 268, 456, 215);

    ctx.fillStyle = "#cbd5e1";
    [20, 492].forEach((rx) => {
      for (let ry = 28; ry <= 484; ry += 64) {
        ctx.beginPath();
        ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function createDiamondRubberFloorTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#181c24";
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "#2b3240";
    for (let y = 0; y < 256; y += 16) {
      for (let x = 0; x < 256; x += 16) {
        ctx.save();
        ctx.translate(x + ((y / 16) % 2) * 8, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-4, -2, 8, 4);
        ctx.restore();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    tex.anisotropy = 4;
    return tex;
  }

  const steelTex = createBrushedSteelTexture();
  const floorTex = createDiamondRubberFloorTexture();

  const MAT = {
    floor: new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.65,
      metalness: 0.25
    }),
    wallSteel: new THREE.MeshStandardMaterial({
      map: steelTex,
      color: 0x94a3b8,
      roughness: 0.28,
      metalness: 0.88
    }),
    darkTrim: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.42,
      metalness: 0.82
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.96
    }),
    doorSteel: new THREE.MeshStandardMaterial({
      map: steelTex,
      color: 0x64748b,
      roughness: 0.25,
      metalness: 0.92
    }),
    hazardYellow: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xfacc15,
      emissiveIntensity: 0.28,
      roughness: 0.4,
      metalness: 0.2
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.26,
      roughness: 0.08,
      metalness: 0.1,
      depthWrite: false
    }),
    ceilingPanel: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    shaftWall: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.2
    }),
    btnIdle: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.3
    }),
    btnActive: new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.2,
      roughness: 0.2
    }),
    btnWarn: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.8,
      roughness: 0.25
    })
  };

  function addBox(parent, w, h, d, x, y, z, mat, solid = true, castShadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (solid && typeof window.registerCollider === "function") {
      window.registerCollider(mesh);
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
      window.registerCollider(mesh);
    }
    return mesh;
  }

  function makeLabelPlane(parent, title, subtitle, colorHex, w, h, x, y, z, rotY) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#060911";
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 148);

    ctx.fillStyle = colorHex;
    ctx.font = "bold 36px monospace";
    ctx.textAlign = "center";
    ctx.fillText(title, 256, 68);

    if (subtitle) {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 22px monospace";
      ctx.fillText(subtitle, 256, 118);
    }

    const tex = new THREE.CanvasTexture(c);
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    plane.position.set(x, y, z);
    plane.rotation.y = rotY;
    parent.add(plane);
    return plane;
  }

  // =========================================================
  // LIVE OVERHEAD DIGITAL FLOOR DISPLAY
  // =========================================================
  function updateFloorIndicatorDisplay() {
    if (!indicatorCanvas || !indicatorTex) return;
    const ctx = indicatorCanvas.getContext("2d");

    ctx.fillStyle = "#04070e";
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = isTransiting ? "#f59e0b" : "#38bdf8";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 148);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText("SITE-19 HEAVY TRANSIT LIFT", 256, 38);

    if (isTransiting) {
      const goingDown = destinationSectorKey === "Sector3";
      const arrow = goingDown ? "▼ DESCENDING ▼" : "▲ ASCENDING ▲";
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 26px monospace";
      ctx.fillText(arrow, 256, 82);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 34px monospace";
      ctx.fillText(`TO: ${destinationFloorLabel}`, 256, 130);
    } else {
      ctx.fillStyle = "#22c55e";
      ctx.font = "bold 42px monospace";
      ctx.fillText(currentFloorLabel, 256, 102);

      ctx.fillStyle = "#64748b";
      ctx.font = "18px monospace";
      ctx.fillText("LOOK AT CONTROL PANEL & PRESS [E]", 256, 138);
    }

    indicatorTex.needsUpdate = true;
  }

  // =========================================================
  // INTERACTIVE FLOOR-SELECTOR CONTROL PANEL (EAST WALL)
  // =========================================================
  function buildElevatorControlConsole(parent) {
    const panelX = CABIN_W / 2 - 0.06; // Right wall inside cabin
    const panelZ = -0.85;

    // Brushed Steel Recessed Housing & Chrome Frame
    addBox(parent, 0.12, 1.55, 0.72, panelX, 1.25, panelZ, MAT.darkTrim, false);
    addBox(parent, 0.14, 1.60, 0.05, panelX, 1.25, panelZ - 0.36, MAT.chrome, false);
    addBox(parent, 0.14, 1.60, 0.05, panelX, 1.25, panelZ + 0.36, MAT.chrome, false);
    addBox(parent, 0.14, 0.05, 0.76, panelX, 2.03, panelZ, MAT.chrome, false);
    addBox(parent, 0.14, 0.05, 0.76, panelX, 0.47, panelZ, MAT.chrome, false);

    // Header Plaque on Panel
    makeLabelPlane(
      parent,
      "FLOOR SELECT",
      "PRESS [E] ON BUTTON",
      "#38bdf8",
      0.62,
      0.20,
      panelX - 0.065,
      1.86,
      panelZ,
      -Math.PI / 2
    );

    const btnSec2 = addBox(parent, 0.08, 0.24, 0.54, panelX - 0.05, 1.54, panelZ, MAT.btnIdle, false, false);
    makeLabelPlane(
      parent,
      "[ SECTOR 2 ]",
      "LIGHT / RESEARCH HUB",
      "#38bdf8",
      0.50,
      0.20,
      panelX - 0.095,
      1.54,
      panelZ,
      -Math.PI / 2
    );

    const btnSec3 = addBox(parent, 0.08, 0.24, 0.54, panelX - 0.05, 1.20, panelZ, MAT.btnIdle, false, false);
    makeLabelPlane(
      parent,
      "[ SECTOR 3 ]",
      "HEAVY CONTAINMENT",
      "#f59e0b",
      0.50,
      0.20,
      panelX - 0.095,
      1.20,
      panelZ,
      -Math.PI / 2
    );

    // Emergency Door Open/Close Button at bottom of panel
    const btnDoor = addBox(parent, 0.08, 0.18, 0.54, panelX - 0.05, 0.86, panelZ, MAT.btnWarn, false, false);
    makeLabelPlane(
      parent,
      "<|  DOORS  |>",
      "CYCLE CABIN DOORS",
      "#facc15",
      0.50,
      0.15,
      panelX - 0.095,
      0.86,
      panelZ,
      -Math.PI / 2
    );

    // Helper to begin realistic elevator ride to target sector
    const selectFloorDestination = (targetKey, floorTitle, activeBtnMesh) => {
      if (isTransiting) {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(`Elevator in motion to ${destinationFloorLabel}...`, "#f59e0b");
        }
        return;
      }

      isTransiting = true;
      transitTimer = transitDuration;
      destinationSectorKey = targetKey;
      destinationFloorLabel = floorTitle;
      targetDoorOpen = 0.0; // Seal doors shut before moving

      btnSec2.material = MAT.btnIdle;
      btnSec3.material = MAT.btnIdle;
      if (activeBtnMesh) activeBtnMesh.material = MAT.btnActive;

      updateFloorIndicatorDisplay();

      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(`🔒 Sealing doors — Transit to ${floorTitle}...`, "#38bdf8");
      }
    };

    // Attach [E] interact handlers to both the 3D buttons and their label planes
    const bindInteract = (obj, fn) => {
      if (obj) obj.userData.onInteract = fn;
    };

    bindInteract(btnSec2, () => selectFloorDestination("Sector2", "SECTOR 2", btnSec2));
    bindInteract(btnSec3, () => selectFloorDestination("Sector3", "SECTOR 3", btnSec3));
    bindInteract(btnDoor, () => {
      if (isTransiting) return;
      targetDoorOpen = targetDoorOpen > 0.5 ? 0.0 : 1.0;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(
          targetDoorOpen > 0.5 ? "Opening elevator doors." : "Closing elevator doors.",
          "#38bdf8"
        );
      }
    });

    // Also allow clicking/pressing [E] directly on the text planes over each button
    parent.children.forEach((child) => {
      if (!child.isMesh || child.userData.onInteract) return;
      if (Math.abs(child.position.x - (panelX - 0.095)) < 0.02) {
        if (Math.abs(child.position.y - 1.54) < 0.05) {
          child.userData.onInteract = () => selectFloorDestination("Sector2", "SECTOR 2", btnSec2);
        } else if (Math.abs(child.position.y - 1.20) < 0.05) {
          child.userData.onInteract = () => selectFloorDestination("Sector3", "SECTOR 3", btnSec3);
        } else if (Math.abs(child.position.y - 0.86) < 0.05) {
          child.userData.onInteract = btnDoor.userData.onInteract;
        }
      }
    });
  }

  // =========================================================
  // MAIN ELEVATOR INITIALIZER (NO NPCs)
  // =========================================================
  window.init_elevator = function (mapContainer, sceneRef) {
    if (!mapContainer) return;

    leftDoorMesh = null;
    rightDoorMesh = null;
    doorOpenProgress = 1.0;
    targetDoorOpen = 1.0;
    isTransiting = false;
    transitTimer = 0;
    currentFloorLabel = "SECTOR 2";
    destinationFloorLabel = "SECTOR 2";
    destinationSectorKey = null;
    shaftLines = [];

    if (typeof renderer !== "undefined" && renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = true;
    }

    // 1. CABIN FLOOR, RECESSED CEILING & FLUORESCENT LIGHT GRIDS
    addBox(mapContainer, CABIN_W, 0.3, CABIN_D, 0, -0.15, 0, MAT.floor, true, false);
    addBox(mapContainer, CABIN_W, 0.28, CABIN_D, 0, CABIN_H + 0.14, 0, MAT.darkTrim, true, false);

    // Dual Recessed Light Diffuser Panels + Warm Overhead PointLight
    [-0.95, 0.95].forEach((lx) => {
      addBox(mapContainer, 0.95, 0.06, 3.2, lx, CABIN_H - 0.03, 0, MAT.ceilingPanel, false, false);
      addBox(mapContainer, 1.05, 0.08, 0.08, lx, CABIN_H - 0.04, -1.62, MAT.chrome, false);
      addBox(mapContainer, 1.05, 0.08, 0.08, lx, CABIN_H - 0.04, 1.62, MAT.chrome, false);
    });

    const cabinLight = new THREE.PointLight(0xe0f2fe, 1.45, 14);
    cabinLight.position.set(0, CABIN_H - 0.35, 0);
    cabinLight.castShadow = true;
    mapContainer.add(cabinLight);

    // 2. THREE BRUSHED STEEL CABIN WALLS (SOUTH BACK, WEST LEFT, EAST RIGHT)
    const hw = CABIN_W / 2;
    const hd = CABIN_D / 2;

    // South Back Wall (Z = +hd) with Panoramic Reinforced Observation Window into Shaft
    addBox(mapContainer, CABIN_W, 1.15, 0.24, 0, 0.575, hd + 0.12, MAT.wallSteel, true);
    addBox(mapContainer, CABIN_W, 1.15, 0.24, 0, CABIN_H - 0.575, hd + 0.12, MAT.wallSteel, true);
    addBox(mapContainer, 0.75, 1.10, 0.24, -hw + 0.375, 1.70, hd + 0.12, MAT.wallSteel, true);
    addBox(mapContainer, 0.75, 1.10, 0.24, hw - 0.375, 1.70, hd + 0.12, MAT.wallSteel, true);
    addBox(mapContainer, CABIN_W - 1.5, 1.10, 0.06, 0, 1.70, hd + 0.12, MAT.glass, true, false);
    addBox(mapContainer, CABIN_W - 1.4, 0.06, 0.26, 0, 1.15, hd + 0.12, MAT.chrome, false);
    addBox(mapContainer, CABIN_W - 1.4, 0.06, 0.26, 0, 2.25, hd + 0.12, MAT.chrome, false);

    // West Left Wall (X = -hw) & East Right Wall (X = +hw)
    addBox(mapContainer, 0.24, CABIN_H, CABIN_D, -hw - 0.12, CABIN_H / 2, 0, MAT.wallSteel, true);
    addBox(mapContainer, 0.24, CABIN_H, CABIN_D, hw + 0.12, CABIN_H / 2, 0, MAT.wallSteel, true);

    // Chrome Baseboards, Corner Pillars & Wrap-Around Handrails
    [
      [-hw + 0.05, -hd + 0.05],
      [hw - 0.05, -hd + 0.05],
      [-hw + 0.05, hd - 0.05],
      [hw - 0.05, hd - 0.05]
    ].forEach(([cx, cz]) => {
      addBox(mapContainer, 0.12, CABIN_H, 0.12, cx, CABIN_H / 2, cz, MAT.chrome, false);
    });

    // Side Chrome Handrails (Y = 0.92m)
    [-hw + 0.11, hw - 0.11].forEach((rx) => {
      const rail = addCyl(mapContainer, 0.025, 0.025, CABIN_D - 0.6, 14, rx, 0.92, 0, MAT.chrome, false);
      rail.rotation.x = Math.PI / 2;
      [-1.4, 0, 1.4].forEach((bz) => {
        addBox(mapContainer, 0.10, 0.04, 0.04, rx - Math.sign(rx) * 0.05, 0.92, bz, MAT.darkTrim, false);
      });
    });

    // Rear Chrome Handrail across South Window Sill
    const rearRail = addCyl(mapContainer, 0.025, 0.025, CABIN_W - 0.6, 14, 0, 0.92, hd - 0.11, MAT.chrome, false);
    rearRail.rotation.z = Math.PI / 2;

    // 3. NORTH ELEVATOR ENTRANCE FRAME, SLIDING DOUBLE DOORS & DIGITAL HEADER (Z = -hd)
    addBox(mapContainer, 0.95, CABIN_H, 0.36, -hw + 0.475, CABIN_H / 2, -hd - 0.18, MAT.darkTrim, true);
    addBox(mapContainer, 0.95, CABIN_H, 0.36, hw - 0.475, CABIN_H / 2, -hd - 0.18, MAT.darkTrim, true);
    addBox(mapContainer, CABIN_W, 0.72, 0.38, 0, CABIN_H - 0.36, -hd - 0.18, MAT.darkTrim, true);
    addBox(mapContainer, 2.35, 0.04, 0.38, 0, 0.02, -hd - 0.18, MAT.hazardYellow, false, false);

    // Sliding Center-Parting Brushed Steel Doors
    leftDoorMesh = addBox(mapContainer, 1.15, 2.66, 0.14, -0.58, 1.33, -hd - 0.14, MAT.doorSteel, true);
    rightDoorMesh = addBox(mapContainer, 1.15, 2.66, 0.14, 0.58, 1.33, -hd - 0.14, MAT.doorSteel, true);

    // Invisible invisible front barrier so player stays safely inside cabin when doors are open
    const frontSafetyBarrier = addBox(mapContainer, 2.4, 2.7, 0.16, 0, 1.35, -hd - 0.42, MAT.darkTrim, true, false);
    frontSafetyBarrier.visible = false;

    // Live Overhead Digital Floor Indicator above the doors
    indicatorCanvas = document.createElement("canvas");
    indicatorCanvas.width = 512;
    indicatorCanvas.height = 160;
    indicatorTex = new THREE.CanvasTexture(indicatorCanvas);
    const indicatorPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.52),
      new THREE.MeshBasicMaterial({ map: indicatorTex })
    );
    indicatorPlane.position.set(0, 3.02, -hd + 0.02);
    mapContainer.add(indicatorPlane);
    updateFloorIndicatorDisplay();

    // 4. EXTERIOR VERTICAL ELEVATOR SHAFT & MOVING STEEL GUIDE RAILS (VISIBLE THROUGH REAR GLASS)
    addBox(mapContainer, 7.0, 28.0, 0.4, 0, 4.0, hd + 3.2, MAT.shaftWall, false, false);
    addBox(mapContainer, 0.4, 28.0, 7.0, -3.5, 4.0, hd + 0.2, MAT.shaftWall, false, false);
    addBox(mapContainer, 0.4, 28.0, 7.0, 3.5, 4.0, hd + 0.2, MAT.shaftWall, false, false);

    // Vertical T-beam guide rails & illuminated shaft depth markers that scroll during transit!
    [-1.4, 1.4].forEach((gx) => {
      addBox(mapContainer, 0.14, 28.0, 0.18, gx, 4.0, hd + 2.9, MAT.chrome, false, false);
    });
    for (let sy = -8; sy <= 16; sy += 3.0) {
      const marker = addBox(mapContainer, 2.4, 0.10, 0.08, 0, sy, hd + 2.95, MAT.hazardYellow, false, false);
      shaftLines.push(marker);
    }

    // 5. BUILD THE INTERACTIVE FLOOR-SELECTOR PANEL
    buildElevatorControlConsole(mapContainer);

    // 6. PER-FRAME ANIMATION & TRANSIT HOOK (NO NPCs SPAWNED)
    function updateElevatorFrame(dt) {
      if (typeof current_map !== "undefined" && current_map !== "elevator") return;

      // Smoothly slide double doors open or shut
      doorOpenProgress += (targetDoorOpen - doorOpenProgress) * Math.min(1, dt * 4.5);
      if (leftDoorMesh && rightDoorMesh) {
        leftDoorMesh.position.x = -0.58 - doorOpenProgress * 1.05;
        rightDoorMesh.position.x = 0.58 + doorOpenProgress * 1.05;
      }

      // Handle active elevator ride between sectors
      if (isTransiting) {
        transitTimer -= dt;

        // Scroll exterior shaft markers & add subtle cabin vibration while moving
        const dirSign = destinationSectorKey === "Sector3" ? 1 : -1;
        for (let i = 0; i < shaftLines.length; i++) {
          shaftLines[i].position.y += dirSign * 9.5 * dt;
          if (shaftLines[i].position.y > 16) shaftLines[i].position.y -= 24;
          if (shaftLines[i].position.y < -8) shaftLines[i].position.y += 24;
        }

        if (typeof camera !== "undefined" && camera) {
          camera.position.y += Math.sin(performance.now() * 0.045) * 0.004;
        }

        if (transitTimer <= 0) {
          isTransiting = false;
          currentFloorLabel = destinationFloorLabel;
          targetDoorOpen = 1.0;
          updateFloorIndicatorDisplay();

          if (typeof window.showStatusToast === "function") {
            window.showStatusToast(`🔔 Arrived at ${destinationFloorLabel} — Doors opening...`, "#22c55e");
          }

          const dest = destinationSectorKey;
          setTimeout(() => {
            if (typeof window.SwitchSector === "function" && dest) {
              if (dest === "Sector2") {
                // Exit at Sector 2's Elevator Access corridor (X = 20.5, Z = -18.0) facing West
                window.SwitchSector("Sector2", 20.5, 0.05, -18.0, Math.PI / 2);
              } else {
                // Enter Sector 3
                window.SwitchSector(dest, 0, 0.05, 0, 0);
              }
            }
          }, 950);
        }
      }
    }

    if (typeof window.registerEngineFrameHook === "function") {
      window.registerEngineFrameHook(updateElevatorFrame);
    }

    // Spawn player inside the center of the elevator cabin facing the control panel / doors
    if (typeof window.setPlayerPosition === "function") {
      window.setPlayerPosition(0, 0.05, 0.4, -0.35);
    }
  };
})();
