/*=========================================================/
/============[ MAPS / SECTOR1.JS - HIGH POLY ]=============/
/=====[ Light Containment, Research & Security Wing ]======/
/=========================================================*/

(function () {
  "use strict";

  const HALL_W = 6.0;
  const HALL_H = 4.6;
  let sector1Doors = [];

  // =========================================================
  // PROCEDURAL HIGH-DETAIL FLOOR TILE & METALLIC TEXTURES
  // =========================================================
  function createFloorTileTexture(baseHex, groutHex, accentHex, repeatX, repeatZ) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle brushed grain & speckled stone/polymer fleck
    for (let i = 0; i < 2400; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)";
      ctx.fillRect(gx, gy, 3, 3);
    }

    // 4x4 grid of beveled tiles with dark grout lines & corner rivets
    const step = 128;
    ctx.strokeStyle = groutHex;
    ctx.lineWidth = 6;
    for (let x = 0; x <= 512; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Inner highlight bevel on each tile
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2;
    for (let tx = 0; tx < 512; tx += step) {
      for (let ty = 0; ty < 512; ty += step) {
        ctx.strokeRect(tx + 5, ty + 5, step - 10, step - 10);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatZ);
    tex.anisotropy = 4;
    return tex;
  }

  function createBrushedMetalTexture() {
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

    // Horizontal metallic brush streaks
    for (let y = 0; y < 512; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.045)" : "rgba(15,23,42,0.06)";
      ctx.fillRect(0, y, 512, 1);
    }

    // Armor panel seam lines & rivets
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 5;
    ctx.strokeRect(14, 14, 484, 484);
    ctx.strokeRect(36, 36, 440, 210);
    ctx.strokeRect(36, 266, 440, 210);

    ctx.fillStyle = "#cbd5e1";
    [24, 488].forEach((rx) => {
      for (let ry = 32; ry <= 480; ry += 64) {
        ctx.beginPath();
        ctx.arc(rx, ry, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  const brushedMetalTex = createBrushedMetalTexture();

  // Shared High-Poly PBR Materials
  const MAT = {
    floorTile: new THREE.MeshStandardMaterial({
      map: createFloorTileTexture("#2c333f", "#11161f", "rgba(148,163,184,0.14)", 2, 2),
      roughness: 0.42,
      metalness: 0.25
    }),
    labFloor: new THREE.MeshStandardMaterial({
      map: createFloorTileTexture("#cbd5e1", "#64748b", "rgba(255,255,255,0.35)", 6, 5),
      roughness: 0.28,
      metalness: 0.15
    }),
    cafeFloor: new THREE.MeshStandardMaterial({
      map: createFloorTileTexture("#334155", "#0f172a", "rgba(226,232,240,0.16)", 6, 5),
      roughness: 0.36,
      metalness: 0.2
    }),
    carpet: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.05 }),
    auditoriumCarpet: new THREE.MeshStandardMaterial({ color: 0x450a0a, roughness: 0.92, metalness: 0.05 }),
    auditoriumVelvet: new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85, metalness: 0.06 }),
    auditoriumVelvetTrim: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.78, metalness: 0.1 }),
    wallLower: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.68, metalness: 0.22 }),
    wallUpper: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.62, metalness: 0.14 }),
 ceiling: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82, metalness: 0.15 }),
    baseboardMetal: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.24, metalness: 0.88 }),
    baseboardTrim: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.18, metalness: 0.94 }),
    stripeBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38, metalness: 0.3 }),
    stripeGold: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.3, metalness: 0.65 }),
    darkTrim: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.75 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.26, metalness: 0.88 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.96 }),
    woodDesk: new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5, metalness: 0.1 }),
    orangeSeat: new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48, metalness: 0.12 }),
    metallicDoor: new THREE.MeshStandardMaterial({
      map: brushedMetalTex,
      color: 0x94a3b8,
      roughness: 0.24,
      metalness: 0.92
    }),
    metallicDoorDark: new THREE.MeshStandardMaterial({
      map: brushedMetalTex,
      color: 0x475569,
      roughness: 0.28,
      metalness: 0.9
    }),
    hazardYellow: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xfacc15,
      emissiveIntensity: 0.32,
      roughness: 0.38,
      metalness: 0.25
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      metalness: 0.1
    }),
    emissiveTube: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    screenGlow: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    amberGlow: new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  };
  function createNormalMapFromCanvas(sourceCanvas, strength = 2.2) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const srcData = sourceCanvas.getContext("2d").getImageData(0, 0, w, h).data;

    const normCanvas = document.createElement("canvas");
    normCanvas.width = w;
    normCanvas.height = h;
    const normCtx = normCanvas.getContext("2d");
    const outImg = normCtx.createImageData(w, h);
    const dst = outImg.data;

    const heightAt = (x, y) => {
      const wx = (x + w) % w;
      const wy = (y + h) % h;
      const idx = (wy * w + wx) * 4;
      return (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const tl = heightAt(x - 1, y - 1), t = heightAt(x, y - 1), tr = heightAt(x + 1, y - 1);
        const l  = heightAt(x - 1, y),                             r  = heightAt(x + 1, y);
        const bl = heightAt(x - 1, y + 1), b = heightAt(x, y + 1), br = heightAt(x + 1, y + 1);

        const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
        const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

        let nx = -dX * strength, ny = -dY * strength, nz = 1.0;
        const invLen = 1.0 / Math.hypot(nx, ny, nz);
        nx *= invLen; ny *= invLen; nz *= invLen;

        const outIdx = (y * w + x) * 4;
        dst[outIdx]     = Math.round((nx * 0.5 + 0.5) * 255);
        dst[outIdx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        dst[outIdx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        dst[outIdx + 3] = 255;
      }
    }
    normCtx.putImageData(outImg, 0, 0);

    const normalTex = new THREE.CanvasTexture(normCanvas);
    normalTex.wrapS = THREE.RepeatWrapping;
    normalTex.wrapT = THREE.RepeatWrapping;
    normalTex.minFilter = THREE.LinearMipmapLinearFilter;
    normalTex.magFilter = THREE.LinearFilter;
    normalTex.generateMipmaps = true;
    normalTex.needsUpdate = true;
    return normalTex;
  }

  function loadPngTexture(paths, onReady) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    let idx = 0;

    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      c.getContext("2d").drawImage(img, 0, 0, 128, 128);

      const colorTex = new THREE.CanvasTexture(c);
      colorTex.wrapS = THREE.RepeatWrapping;
      colorTex.wrapT = THREE.RepeatWrapping;
      colorTex.minFilter = THREE.LinearMipmapLinearFilter;
      colorTex.magFilter = THREE.LinearFilter;
      colorTex.generateMipmaps = true;
      colorTex.colorSpace = THREE.SRGBColorSpace;
      colorTex.needsUpdate = true;

      onReady(colorTex, createNormalMapFromCanvas(c, 2.2));
    };

    img.onerror = () => {
      idx++;
      if (idx < paths.length) img.src = paths[idx];
    };

    img.src = paths[0];
  }

  // Load wall.png onto wallUpper & wallLower
  loadPngTexture(["../assets/wall.png", "../../assets/wall.png", "assets/wall.png"], (colorTex, normalTex) => {
    MAT.wallUpper.color.setHex(0xffffff);
    MAT.wallUpper.map = colorTex;
    MAT.wallUpper.normalMap = normalTex;
    MAT.wallUpper.normalScale = new THREE.Vector2(1.15, 1.15);
    MAT.wallUpper.needsUpdate = true;

    MAT.wallLower.color.setHex(0x94a3b8); // Darker wainscot tint for lower wall band
    MAT.wallLower.map = colorTex;
    MAT.wallLower.normalMap = normalTex;
    MAT.wallLower.normalScale = new THREE.Vector2(1.15, 1.15);
    MAT.wallLower.needsUpdate = true;

    if (typeof renderer !== "undefined" && renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
  });

  // Load ceiling.png onto MAT.ceiling
  loadPngTexture(["../assets/ceiling.png", "../../assets/ceiling.png", "assets/ceiling.png"], (colorTex, normalTex) => {
    MAT.ceiling.color.setHex(0xffffff);
    MAT.ceiling.map = colorTex;
    MAT.ceiling.normalMap = normalTex;
    MAT.ceiling.normalScale = new THREE.Vector2(1.0, 1.0);
    MAT.ceiling.needsUpdate = true;

    if (typeof renderer !== "undefined" && renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
  });

  function applyBoxUVTiling(geom, w, h, d, tileSize = 1.2) {
    const uv = geom.attributes.uv;
    const pos = geom.attributes.position;
    const norm = geom.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const nx = Math.abs(norm.getX(i));
      const ny = Math.abs(norm.getY(i));
      let u, v;
      if (nx > 0.5) {
        u = (pos.getZ(i) + d * 0.5) / tileSize;
        v = (pos.getY(i) + h * 0.5) / tileSize;
      } else if (ny > 0.5) {
        u = (pos.getX(i) + w * 0.5) / tileSize;
        v = (pos.getZ(i) + d * 0.5) / tileSize;
      } else {
        u = (pos.getX(i) + w * 0.5) / tileSize;
        v = (pos.getY(i) + h * 0.5) / tileSize;
      }
      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
  }

  function addBox(parent, w, h, d, x, y, z, mat, solid = true, castShadow = true) {
    const geom = new THREE.BoxGeometry(w, h, d);
    if (mat === MAT.wallUpper || mat === MAT.wallLower || mat === MAT.ceiling) {
      applyBoxUVTiling(geom, w, h, d, mat === MAT.ceiling ? 1.6 : 1.2);
    }

    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (solid && typeof window.registerCollider === "function") {
      window.registerCollider(mesh);
    }
    return mesh;
  }
  function addCyl(parent, rTop, rBot, h, segs, x, y, z, mat, solid = false, castShadow = true) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (solid && typeof window.registerCollider === "function") {
      window.registerCollider(mesh);
    }
    return mesh;
  }

  // =========================================================
  // ULTRA HIGH-POLY FURNITURE BUILDERS (AUDITORIUM, LAB, CAFE)
  // =========================================================

  function buildHighPolyAuditoriumSeat(parent, x, yBase, z, rotY) {
    const seatGroup = new THREE.Group();
    seatGroup.position.set(x, yBase, z);
    seatGroup.rotation.y = rotY;

    // Cast-aluminum central floor stanchion with beveled base flange
    const baseFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.035, 24), MAT.darkTrim);
    baseFlange.position.set(0, 0.0175, 0);
    baseFlange.castShadow = true;
    baseFlange.receiveShadow = true;
    seatGroup.add(baseFlange);

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.10), MAT.baseboardMetal);
    post.position.set(0, 0.22, -0.04);
    post.castShadow = true;
    seatGroup.add(post);

    // Under-seat pivot bracket & perforated acoustic pan
    const seatPan = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.46), MAT.darkTrim);
    seatPan.position.set(0, 0.42, 0.04);
    seatPan.castShadow = true;
    seatGroup.add(seatPan);

    // Sculpted plush velvet seat cushion with rounded front waterfall bolster
    const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.09, 0.42), MAT.auditoriumVelvet);
    seatCushion.position.set(0, 0.475, 0.03);
    seatCushion.castShadow = true;
    seatCushion.receiveShadow = true;
    seatGroup.add(seatCushion);

    const frontBolster = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.50, 24), MAT.auditoriumVelvet);
    frontBolster.rotation.z = Math.PI / 2;
    frontBolster.position.set(0, 0.475, 0.235);
    frontBolster.castShadow = true;
    seatGroup.add(frontBolster);

    // Contoured lumbar backrest shell + dual-bolster padded cushion + stitched headrest
    const backShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.64, 24, 1, false, Math.PI * 0.74, Math.PI * 0.52),
      MAT.darkTrim
    );
    backShell.position.set(0, 0.78, 0.16);
    backShell.rotation.x = -0.14;
    backShell.castShadow = true;
    seatGroup.add(backShell);

    const backPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.362, 0.362, 0.58, 24, 1, false, Math.PI * 0.76, Math.PI * 0.48),
      MAT.auditoriumVelvet
    );
    backPad.position.set(0, 0.78, 0.168);
    backPad.rotation.x = -0.14;
    backPad.castShadow = true;
    backPad.receiveShadow = true;
    seatGroup.add(backPad);

    // Rounded top headrest pillow
    const headrest = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.44, 20), MAT.auditoriumVelvetTrim);
    headrest.rotation.z = Math.PI / 2;
    headrest.position.set(0, 1.09, -0.21);
    headrest.castShadow = true;
    seatGroup.add(headrest);

    // Side lumbar bolsters
    [-0.22, 0.22].forEach((bx) => {
      const sideBolster = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.54, 16), MAT.auditoriumVelvetTrim);
      sideBolster.position.set(bx, 0.78, -0.14);
      sideBolster.rotation.x = -0.14;
      sideBolster.castShadow = true;
      seatGroup.add(sideBolster);
    });

    // Dual curved wooden armrests with chrome uprights & integrated front cupholder
    [-0.29, 0.29].forEach((ax, idx) => {
      const armSupport = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.06), MAT.chrome);
      armSupport.position.set(ax, 0.54, -0.02);
      armSupport.castShadow = true;
      seatGroup.add(armSupport);

      const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.036, 0.42), MAT.woodDesk);
      armRest.position.set(ax, 0.67, 0.06);
      armRest.castShadow = true;
      seatGroup.add(armRest);

      if (idx === 1) {
        const cupHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.06, 18), MAT.darkTrim);
        cupHolder.position.set(ax, 0.66, 0.28);
        seatGroup.add(cupHolder);
      }
    });

    parent.add(seatGroup);
  }

  function buildHighPolyCafeChair(parent, x, z, rotY) {
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);
    chair.rotation.y = rotY;

    // 4 splayed tubular chrome legs + rubber floor glides
    [
      [-0.21, -0.21, 0.06, 0.06],
      [0.21, -0.21, -0.06, 0.06],
      [-0.21, 0.21, 0.06, -0.06],
      [0.21, 0.21, -0.06, -0.06]
    ].forEach(([lx, lz, rx, rz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.46, 16), MAT.chrome);
      leg.position.set(lx, 0.23, lz);
      leg.rotation.set(rz, 0, rx);
      leg.castShadow = true;
      chair.add(leg);

      const glide = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.018, 16), MAT.darkTrim);
      glide.position.set(lx * 1.06, 0.009, lz * 1.06);
      chair.add(glide);
    });

    // Contoured seat pan & cushioned waterfall pad
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.44), MAT.darkSteel);
    seatBase.position.set(0, 0.445, 0);
    seatBase.castShadow = true;
    chair.add(seatBase);

    const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.045, 0.40), MAT.orangeSeat);
    seatPad.position.set(0, 0.475, -0.01);
    seatPad.castShadow = true;
    chair.add(seatPad);

    const frontBolster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.44, 20), MAT.orangeSeat);
    frontBolster.rotation.z = Math.PI / 2;
    frontBolster.position.set(0, 0.472, 0.19);
    chair.add(frontBolster);

    // Dual backrest uprights + curved backrest shell & cushion
    [-0.17, 0.17].forEach((bx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 16), MAT.chrome);
      post.position.set(bx, 0.67, -0.21);
      post.rotation.x = -0.14;
      post.castShadow = true;
      chair.add(post);
    });

    const backPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.268, 0.268, 0.22, 24, 1, false, Math.PI * 0.74, Math.PI * 0.52),
      MAT.orangeSeat
    );
    backPad.position.set(0, 0.78, 0.045);
    backPad.castShadow = true;
    chair.add(backPad);

    parent.add(chair);
  }

  function buildHighPolyLabStool(parent, x, z) {
    const stool = new THREE.Group();
    stool.position.set(x, 0, z);

    // 5-star chrome caster base
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.28), MAT.chrome);
      spoke.position.set(Math.sin(ang) * 0.14, 0.06, Math.cos(ang) * 0.14);
      spoke.rotation.y = ang;
      spoke.castShadow = true;
      stool.add(spoke);

      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 14), MAT.darkTrim);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(Math.sin(ang) * 0.26, 0.024, Math.cos(ang) * 0.26);
      stool.add(wheel);
    }

    // Pneumatic cylinder & circular footrest ring
    addCyl(stool, 0.026, 0.03, 0.46, 18, 0, 0.29, 0, MAT.chrome, false);
    const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 12, 24), MAT.chrome);
    footRing.rotation.x = Math.PI / 2;
    footRing.position.set(0, 0.22, 0);
    stool.add(footRing);

    // Plush round swivel cushion
    addCyl(stool, 0.21, 0.21, 0.075, 24, 0, 0.55, 0, MAT.darkTrim, false);
    parent.add(stool);
  }

  // Helper to build a tiled floor slab with proper UV tiling proportional to size
  function addTiledFloor(parent, w, d, cx, cz, baseMat, tileSize = 3.0) {
    const mat = baseMat.clone();
    if (mat.map) {
      mat.map = mat.map.clone();
      mat.map.needsUpdate = true;
      mat.map.repeat.set(Math.max(1, w / tileSize), Math.max(1, d / tileSize));
    }
    return addBox(parent, w, 0.4, d, cx, -0.2, cz, mat, true, false);
  }

  // Helper to build a wall with a heavy metallic baseboard + chrome top lip
  function addWallWithBaseboard(parent, len, h, x, z, isNSWall, stripeMat = MAT.stripeBlue, inwardSign = 1) {
    if (isNSWall) {
      // Wall runs along Z (West or East wall)
      addBox(parent, 0.4, 1.35, len, x, 0.675, z, MAT.wallLower, true);
      addBox(parent, 0.44, 0.22, len, x + inwardSign * 0.02, 1.46, z, stripeMat, false);
      addBox(parent, 0.4, h - 1.57, len, x, 1.57 + (h - 1.57) / 2, z, MAT.wallUpper, true);

      // Metallic Baseboard + Beveled Chrome Cap Strip
      addBox(parent, 0.08, 0.20, len, x + inwardSign * 0.23, 0.10, z, MAT.baseboardMetal, false);
      addBox(parent, 0.10, 0.035, len, x + inwardSign * 0.24, 0.21, z, MAT.baseboardTrim, false);
    } else {
      // Wall runs along X (North or South wall)
      addBox(parent, len, 1.35, 0.4, x, 0.675, z, MAT.wallLower, true);
      addBox(parent, len, 0.22, 0.44, x, 1.46, z + inwardSign * 0.02, stripeMat, false);
      addBox(parent, len, h - 1.57, 0.4, x, 1.57 + (h - 1.57) / 2, z, MAT.wallUpper, true);

      // Metallic Baseboard + Beveled Chrome Cap Strip
      addBox(parent, len, 0.20, 0.08, x, 0.10, z + inwardSign * 0.23, MAT.baseboardMetal, false);
      addBox(parent, len, 0.035, 0.10, x, 0.21, z + inwardSign * 0.24, MAT.baseboardTrim, false);
    }
  }

  function makeSignPlane(parent, text, subtext, accentHex, w, h, x, y, z, rotY) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 192;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 500, 180);
    ctx.fillStyle = accentHex;
    ctx.font = "bold 38px monospace";
    ctx.textAlign = "center";
    ctx.fillText(text, 256, 82);
    if (subtext) {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 23px monospace";
      ctx.fillText(subtext, 256, 138);
    }
    const tex = new THREE.CanvasTexture(canvas);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    parent.add(mesh);
    return mesh;
  }

  // =========================================================
  // MODULAR LONG HALLWAYS & JUNCTIONS (+, T, L)
  // =========================================================

  function buildHallSegment(parent, x1, z1, x2, z2, stripeMat = MAT.stripeBlue) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isNS = Math.abs(dz) >= Math.abs(dx);
    const hw = HALL_W / 2;

        if (isNS) {
      addTiledFloor(parent, HALL_W, len, cx, cz, MAT.floorTile, 2.5);
      addBox(parent, HALL_W, 0.35, len, cx, HALL_H + 0.175, cz, MAT.ceiling, true, false);


      // Center floor guide strip
      addBox(parent, 0.24, 0.015, len, cx, 0.008, cz, stripeMat, false, false);

      // West & East walls with baseboards
      addWallWithBaseboard(parent, len, HALL_H, cx - hw - 0.2, cz, true, stripeMat, 1);
      addWallWithBaseboard(parent, len, HALL_H, cx + hw + 0.2, cz, true, stripeMat, -1);

      // Overhead coolant pipes along both upper corners
      [-hw + 0.32, hw - 0.32].forEach((px) => {
        const pipe = addCyl(parent, 0.09, 0.09, len, 14, cx + px, HALL_H - 0.38, cz, MAT.chrome, false);
        pipe.rotation.x = Math.PI / 2;
      });

      // Ceiling ribs, vertical wall pilasters & fluorescent lights every 5.5m
      const startZ = Math.min(z1, z2);
      const endZ = Math.max(z1, z2);
      for (let z = startZ + 2.75; z <= endZ - 2.0; z += 5.5) {
        addBox(parent, HALL_W, 0.26, 0.32, cx, HALL_H - 0.13, z, MAT.darkTrim, false);
        addBox(parent, 0.16, HALL_H - 0.25, 0.28, cx - hw + 0.06, (HALL_H - 0.25) / 2, z, MAT.baseboardMetal, false);
        addBox(parent, 0.16, HALL_H - 0.25, 0.28, cx + hw - 0.06, (HALL_H - 0.25) / 2, z, MAT.baseboardMetal, false);
        addBox(parent, 2.5, 0.06, 0.30, cx, HALL_H - 0.03, z + 1.8, MAT.emissiveTube, false, false);
      }
        } else {
      addTiledFloor(parent, len, HALL_W, cx, cz, MAT.floorTile, 2.5);
      addBox(parent, len, 0.35, HALL_W, cx, HALL_H + 0.175, cz, MAT.ceiling, true, false);

      // Center floor guide strip
      addBox(parent, len, 0.015, 0.24, cx, 0.008, cz, stripeMat, false, false);

      // North & South walls with baseboards
      addWallWithBaseboard(parent, len, HALL_H, cx, cz - hw - 0.2, false, stripeMat, 1);
      addWallWithBaseboard(parent, len, HALL_H, cx, cz + hw + 0.2, false, stripeMat, -1);

      // Overhead coolant pipes
      [-hw + 0.32, hw - 0.32].forEach((pz) => {
        const pipe = addCyl(parent, 0.09, 0.09, len, 14, cx, HALL_H - 0.38, cz + pz, MAT.chrome, false);
        pipe.rotation.z = Math.PI / 2;
      });

      const startX = Math.min(x1, x2);
      const endX = Math.max(x1, x2);
      for (let x = startX + 2.75; x <= endX - 2.0; x += 5.5) {
        addBox(parent, 0.32, 0.26, HALL_W, x, HALL_H - 0.13, cz, MAT.darkTrim, false);
        addBox(parent, 0.28, HALL_H - 0.25, 0.16, x, (HALL_H - 0.25) / 2, cz - hw + 0.06, MAT.baseboardMetal, false);
        addBox(parent, 0.28, HALL_H - 0.25, 0.16, x, (HALL_H - 0.25) / 2, cz + hw - 0.06, MAT.baseboardMetal, false);
        addBox(parent, 0.30, 0.06, 2.5, x + 1.8, HALL_H - 0.03, cz, MAT.emissiveTube, false, false);
      }
    }
  }

  // openDirs: { N: bool, S: bool, E: bool, W: bool }
    function buildJunction(parent, cx, cz, openDirs, stripeMat = MAT.stripeBlue) {
    const hw = HALL_W / 2;
    addTiledFloor(parent, HALL_W, HALL_W, cx, cz, MAT.floorTile, 2.5);
    addBox(parent, HALL_W, 0.35, HALL_W, cx, HALL_H + 0.175, cz, MAT.ceiling, true, false);
    addBox(parent, 2.5, 0.06, 2.5, cx, HALL_H - 0.03, cz, MAT.emissiveTube, false, false);

    // 4 Corner Structural Columns with Metallic Base Collars
    [
      [-hw - 0.2, -hw - 0.2],
      [hw + 0.2, -hw - 0.2],
      [-hw - 0.2, hw + 0.2],
      [hw + 0.2, hw + 0.2]
    ].forEach(([ox, oz]) => {
      addBox(parent, 0.52, HALL_H, 0.52, cx + ox, HALL_H / 2, cz + oz, MAT.darkTrim, true);
      addBox(parent, 0.62, 0.24, 0.62, cx + ox, 0.12, cz + oz, MAT.baseboardTrim, false);
    });

    if (!openDirs.N) addWallWithBaseboard(parent, HALL_W, HALL_H, cx, cz - hw - 0.2, false, stripeMat, 1);
    if (!openDirs.S) addWallWithBaseboard(parent, HALL_W, HALL_H, cx, cz + hw + 0.2, false, stripeMat, -1);
    if (!openDirs.W) addWallWithBaseboard(parent, HALL_W, HALL_H, cx - hw - 0.2, cz, true, stripeMat, 1);
    if (!openDirs.E) addWallWithBaseboard(parent, HALL_W, HALL_H, cx + hw + 0.2, cz, true, stripeMat, -1);
  }

  // =========================================================
  // HIGH-POLY METALLIC KEYCARD BLAST & FACILITY DOORS
  // =========================================================

  function buildMetallicBlastDoor(parent, x, z, rotY, labelText, requiredCards, onAuthorizedOpen) {
    const gate = new THREE.Group();
    gate.position.set(x, 0, z);
    gate.rotation.y = rotY;

    // Heavy armored metallic frame & overhead pneumatic housing
    addBox(gate, 1.35, HALL_H, 0.78, -2.32, HALL_H / 2, 0, MAT.darkTrim, true);
    addBox(gate, 1.35, HALL_H, 0.78, 2.32, HALL_H / 2, 0, MAT.darkTrim, true);
    addBox(gate, 6.0, 1.25, 0.82, 0, HALL_H - 0.625, 0, MAT.darkTrim, true);
    addBox(gate, 6.0, 0.10, 0.88, 0, 3.36, 0, MAT.chrome, false);

    // Metallic floor threshold plate with beveled edges
    addBox(gate, 3.5, 0.04, 0.84, 0, 0.02, 0, MAT.baseboardTrim, false);

    // Dual High-Poly Brushed Metallic Sliding Leaves with 3D Armor Ribs & Chrome Trim
    const buildLeaf = (sideSign) => {
      const leafGroup = new THREE.Group();
      leafGroup.position.set(sideSign * 0.85, 0, 0);

      // Core brushed steel slab
      const slab = addBox(leafGroup, 1.70, 3.34, 0.32, 0, 1.67, 0, MAT.metallicDoor, true);

      // Raised metallic armor plates on front and back
      addBox(leafGroup, 1.38, 1.25, 0.38, 0, 2.45, 0, MAT.metallicDoorDark, false);
      addBox(leafGroup, 1.38, 1.15, 0.38, 0, 0.85, 0, MAT.metallicDoorDark, false);

      // Chrome vertical interlocking center seal & horizontal reinforcement bars
      addBox(leafGroup, 0.12, 3.34, 0.42, -sideSign * 0.80, 1.67, 0, MAT.chrome, false);
      addBox(leafGroup, 1.66, 0.14, 0.42, 0, 1.68, 0, MAT.baseboardMetal, false);
      addBox(leafGroup, 1.56, 0.06, 0.44, 0, 1.68, 0, MAT.hazardYellow, false, false);

      // Decorative cylindrical hydraulic locking bolts
      [-0.45, 0.45].forEach((bx) => {
        const bolt = addCyl(leafGroup, 0.04, 0.04, 0.44, 14, bx, 1.68, 0, MAT.chrome, false);
        bolt.rotation.x = Math.PI / 2;
      });

      return { group: leafGroup, slab };
    };

    const leftData = buildLeaf(-1);
    const rightData = buildLeaf(1);
    gate.add(leftData.group);
    gate.add(rightData.group);

    // Brushed Steel Keycard Pedestals on both sides of the door
    const ped1 = addBox(gate, 0.34, 1.28, 0.34, 2.25, 0.64, 0.68, MAT.baseboardMetal, true);
    addBox(gate, 0.38, 0.06, 0.38, 2.25, 1.29, 0.68, MAT.chrome, false);
    const scr1 = addBox(gate, 0.24, 0.30, 0.05, 2.25, 1.12, 0.86, MAT.hazardYellow, false, false);

    const ped2 = addBox(gate, 0.34, 1.28, 0.34, -2.25, 0.64, -0.68, MAT.baseboardMetal, true);
    addBox(gate, 0.38, 0.06, 0.38, -2.25, 1.29, -0.68, MAT.chrome, false);
    const scr2 = addBox(gate, 0.24, 0.30, 0.05, -2.25, 1.12, -0.86, MAT.hazardYellow, false, false);

    makeSignPlane(gate, labelText, `CLEARANCE: ${requiredCards[0].toUpperCase()}`, "#facc15", 3.4, 0.82, 0, 3.96, 0.43, 0);
    makeSignPlane(gate, labelText, `CLEARANCE: ${requiredCards[0].toUpperCase()}`, "#facc15", 3.4, 0.82, 0, 3.96, -0.43, Math.PI);

    const doorObj = {
      leftGroup: leftData.group,
      rightGroup: rightData.group,
      isOpen: false
    };

    const tryUnlock = () => {
      if (doorObj.isOpen) return;
      const heldItem =
        typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
          ? hotbar_items[item_held]
          : null;
      const allOwned = [
        ...(typeof hotbar_items !== "undefined" ? hotbar_items : []),
        ...(typeof invetory !== "undefined" ? invetory : [])
      ];
      const allowedSet = new Set(requiredCards);
      const hasCard = allowedSet.has(heldItem) || allOwned.some((it) => allowedSet.has(it));

      if (!hasCard) {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(`ACCESS DENIED: Requires ${requiredCards[0]}!`, "#ef4444");
        }
        return;
      }

      doorObj.isOpen = true;
      scr1.material = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      scr2.material = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      if (typeof onAuthorizedOpen === "function") {
        onAuthorizedOpen();
      }
    };

    gate.traverse((child) => {
      if (child.isMesh) {
        child.userData.onInteract = tryUnlock;
      }
    });

    sector1Doors.push(doorObj);
    parent.add(gate);
    return doorObj;
  }

  // Interactive Metallic Room Door (unlocked, slides smoothly with [E])
  function buildMetallicRoomDoor(parent, x, z, rotY, roomSignText, accentHex) {
    const frame = new THREE.Group();
    frame.position.set(x, 0, z);
    frame.rotation.y = rotY;

    // Metallic Door Frame & Header
    addBox(frame, 0.24, 3.1, 0.48, -1.12, 1.55, 0, MAT.baseboardMetal, true);
    addBox(frame, 0.24, 3.1, 0.48, 1.12, 1.55, 0, MAT.baseboardMetal, true);
    addBox(frame, 2.48, 0.22, 0.50, 0, 3.05, 0, MAT.chrome, true);
    addBox(frame, 2.1, 0.03, 0.50, 0, 0.015, 0, MAT.baseboardTrim, false);

    makeSignPlane(frame, roomSignText, "SECTOR 1 FACILITY", accentHex, 2.6, 0.65, 0, 3.65, 0.26, 0);
    makeSignPlane(frame, roomSignText, "SECTOR 1 FACILITY", accentHex, 2.6, 0.65, 0, 3.65, -0.26, Math.PI);

    // Sliding Metallic Door Leaf with Reinforced Armor Panels, Frosted Vision Slit & Handle
    const leafGroup = new THREE.Group();
    leafGroup.position.set(0, 0, 0);

    addBox(leafGroup, 2.0, 2.92, 0.14, 0, 1.46, 0, MAT.metallicDoor, true);
    addBox(leafGroup, 1.72, 1.05, 0.18, 0, 2.22, 0, MAT.metallicDoorDark, false);
    addBox(leafGroup, 1.72, 1.05, 0.18, 0, 0.72, 0, MAT.metallicDoorDark, false);
    // Frosted armored viewport window
    addBox(leafGroup, 0.55, 0.72, 0.20, 0, 2.15, 0, MAT.glass, false);
    // Chrome push-bar & handle
    addBox(leafGroup, 1.55, 0.08, 0.24, 0, 1.25, 0, MAT.chrome, false);
    addBox(leafGroup, 0.12, 0.24, 0.22, -0.78, 1.25, 0, MAT.amberGlow, false, false);

    const doorState = {
      leafGroup,
      isOpen: false,
      closedX: 0,
      openX: 1.88
    };

    const toggleRoomDoor = () => {
      doorState.isOpen = !doorState.isOpen;
    };

    leafGroup.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = toggleRoomDoor;
    });

    sector1Doors.push({
      isRoomDoor: true,
      state: doorState
    });

    frame.add(leafGroup);
    parent.add(frame);
  }

  // =========================================================
  // HIGH-POLY FACILITY ROOMS (LAB, STAFF CAFE, AUDITORIUM, RANGE)
  // =========================================================

    function buildResearchLab(parent, cx, cz) {
    // 22m x 16m Research Lab on West side (doorway on East wall at cx + 11)
    const w = 22.0;
    const d = 16.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.labFloor, 2.2);
    addBox(parent, w, 0.35, d, cx, HALL_H + 0.175, cz, MAT.ceiling, true, false);

    addWallWithBaseboard(parent, w, HALL_H, cx, cz - d / 2, false, MAT.stripeBlue, 1);
    addWallWithBaseboard(parent, w, HALL_H, cx, cz + d / 2, false, MAT.stripeBlue, -1);
    addWallWithBaseboard(parent, d, HALL_H, cx - w / 2, cz, true, MAT.stripeBlue, 1);

    // East wall with metallic room doorway at cz
    addWallWithBaseboard(parent, 6.8, HALL_H, cx + w / 2, cz - 4.6, true, MAT.stripeBlue, -1);
    addWallWithBaseboard(parent, 6.8, HALL_H, cx + w / 2, cz + 4.6, true, MAT.stripeBlue, -1);
    addBox(parent, 0.4, 1.65, 2.4, cx + w / 2, HALL_H - 0.825, cz, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, cx + w / 2, cz, Math.PI / 2, "ANOMALY RESEARCH LAB", "#38bdf8");

    // High-Poly Lab Workbenches with Microscopes, Swivel Stools, Monitors & Sample Cylinders
    const benchCoords = [
      [cx - 6.0, cz - 4.2],
      [cx + 1.5, cz - 4.2],
      [cx - 6.0, cz + 4.2],
      [cx + 1.5, cz + 4.2]
    ];
    benchCoords.forEach(([bx, bz]) => {
      addBox(parent, 4.8, 0.92, 1.45, bx, 0.46, bz, MAT.baseboardMetal, true);
      addBox(parent, 4.9, 0.06, 1.55, bx, 0.95, bz, MAT.chrome, false);
      // Dual Widescreen Monitors
      addBox(parent, 0.85, 0.50, 0.06, bx - 1.3, 1.30, bz - 0.25, MAT.darkTrim, false);
      addBox(parent, 0.76, 0.42, 0.02, bx - 1.3, 1.30, bz - 0.21, MAT.screenGlow, false, false);
      // Microscope & Glass Containment Cylinders
      addCyl(parent, 0.08, 0.14, 0.44, 16, bx + 0.1, 1.20, bz, MAT.chrome, false);
      addCyl(parent, 0.26, 0.26, 0.70, 20, bx + 1.4, 1.33, bz, MAT.glass, false);
      addCyl(parent, 0.28, 0.28, 0.06, 20, bx + 1.4, 1.69, bz, MAT.chrome, false);

      // High-poly swivel lab stools at each workbench
      buildHighPolyLabStool(parent, bx - 1.2, bz + 1.05);
      buildHighPolyLabStool(parent, bx + 1.2, bz - 1.05);
    });

    // Mainframe Data Servers along West Lab Wall
    [-4.2, -1.4, 1.4, 4.2].forEach((sz) => {
      addBox(parent, 0.95, 2.6, 1.1, cx - w / 2 + 0.75, 1.3, cz + sz, MAT.darkTrim, true);
      addBox(parent, 0.04, 2.2, 0.85, cx - w / 2 + 1.24, 1.3, cz + sz, MAT.screenGlow, false, false);
    });

    // Overhead Lab Light Panels
    [-5.5, 2.0].forEach((lx) => {
      addBox(parent, 4.2, 0.06, 1.3, cx + lx, HALL_H - 0.04, cz - 4.2, MAT.emissiveTube, false, false);
      addBox(parent, 4.2, 0.06, 1.3, cx + lx, HALL_H - 0.04, cz + 4.2, MAT.emissiveTube, false, false);
    });

    if (typeof window.summonItem === "function") {
      window.summonItem("level2card", cx - 6.0, 1.02, cz - 3.9);
      window.summonItem("eye_drops", cx + 1.5, 1.02, cz + 3.9);
      window.summonItem("vial", cx - 6.0, 1.02, cz + 3.9);
    }
  }

    function buildStaffCafeteria(parent, cx, cz) {
    // 22m x 16m Staff Cafeteria on West side (doorway on East wall at cx + 11)
    const w = 22.0;
    const d = 16.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.cafeFloor, 2.4);
    addBox(parent, w, 0.35, d, cx, HALL_H + 0.175, cz, MAT.ceiling, true, false);

    addWallWithBaseboard(parent, w, HALL_H, cx, cz - d / 2, false, MAT.stripeBlue, 1);
    addWallWithBaseboard(parent, w, HALL_H, cx, cz + d / 2, false, MAT.stripeBlue, -1);
    addWallWithBaseboard(parent, d, HALL_H, cx - w / 2, cz, true, MAT.stripeBlue, 1);

    addWallWithBaseboard(parent, 6.8, HALL_H, cx + w / 2, cz - 4.6, true, MAT.stripeBlue, -1);
    addWallWithBaseboard(parent, 6.8, HALL_H, cx + w / 2, cz + 4.6, true, MAT.stripeBlue, -1);
    addBox(parent, 0.4, 1.65, 2.4, cx + w / 2, HALL_H - 0.825, cz, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, cx + w / 2, cz, Math.PI / 2, "FOUNDATION STAFF CAFE", "#22c55e");

    // Espresso & Bistro Serving Counter along West wall
    addBox(parent, 1.4, 1.08, 11.5, cx - 9.2, 0.54, cz, MAT.woodDesk, true);
    addBox(parent, 1.5, 0.08, 11.6, cx - 9.2, 1.12, cz, MAT.chrome, false);
    [-3.5, 0, 3.5].forEach((oz) => {
      addBox(parent, 0.72, 0.68, 0.82, cx - 9.2, 1.48, cz + oz, MAT.baseboardMetal, false);
    });

    // 6 High-Poly Round Dining Tables with 4 Ergonomic Curved-Back Cafe Chairs Each
    const sets = [
      [cx - 4.2, cz - 4.2],
      [cx + 1.8, cz - 4.2],
      [cx + 7.2, cz - 4.2],
      [cx - 4.2, cz + 4.2],
      [cx + 1.8, cz + 4.2],
      [cx + 7.2, cz + 4.2]
    ];
    sets.forEach(([tx, tz]) => {
      addCyl(parent, 1.0, 1.0, 0.06, 28, tx, 0.76, tz, MAT.woodDesk, true);
      addCyl(parent, 0.08, 0.36, 0.74, 20, tx, 0.37, tz, MAT.chrome, false);
      buildHighPolyCafeChair(parent, tx - 1.25, tz, Math.PI / 2);
      buildHighPolyCafeChair(parent, tx + 1.25, tz, -Math.PI / 2);
      buildHighPolyCafeChair(parent, tx, tz - 1.25, 0);
      buildHighPolyCafeChair(parent, tx, tz + 1.25, Math.PI);
    });

    if (typeof window.summonItem === "function") {
      window.summonItem("pizza", cx - 4.2, 0.81, cz - 4.2);
      window.summonItem("coffee-beans", cx + 1.8, 0.81, cz + 4.2);
      window.summonItem("water", cx + 7.2, 0.81, cz - 4.2);
    }
  }

    function buildAuditorium(parent, cx, cz) {
    // 22m x 20m Tiered Briefing Auditorium on East side (doorway on West wall at cx - 11)
    const w = 22.0;
    const d = 20.0;
    addBox(parent, w, 0.4, d, cx, -0.2, cz, MAT.auditoriumCarpet, true, false);
    addBox(parent, w, 0.35, d, cx, HALL_H + 1.4, cz, MAT.ceiling, true, false);

    addWallWithBaseboard(parent, w, HALL_H + 1.4, cx, cz - d / 2, false, MAT.stripeBlue, 1);
    addWallWithBaseboard(parent, w, HALL_H + 1.4, cx, cz + d / 2, false, MAT.stripeBlue, -1);
    addWallWithBaseboard(parent, d, HALL_H + 1.4, cx + w / 2, cz, true, MAT.stripeBlue, -1);

    // West entry wall with metallic doorway at cz
    addWallWithBaseboard(parent, 8.8, HALL_H + 1.4, cx - w / 2, cz - 5.6, true, MAT.stripeBlue, 1);
    addWallWithBaseboard(parent, 8.8, HALL_H + 1.4, cx - w / 2, cz + 5.6, true, MAT.stripeBlue, 1);
    addBox(parent, 0.4, 3.05, 2.4, cx - w / 2, HALL_H + 0.02, cz, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, cx - w / 2, cz, -Math.PI / 2, "BRIEFING AUDITORIUM", "#a855f7");

    // East Presentation Stage with Hardwood Apron, Dual Side Steps, Detailed Podium & Giant Briefing Screen
    addBox(parent, 4.8, 0.55, 14.5, cx + 7.8, 0.275, cz, MAT.woodDesk, true);
    addBox(parent, 4.9, 0.08, 14.6, cx + 7.8, 0.55, cz, MAT.chrome, false);

    // Stage access stairs on North & South ends
    [-7.8, 7.8].forEach((sz) => {
      addBox(parent, 1.4, 0.28, 1.1, cx + 7.2, 0.14, cz + sz, MAT.darkSteel, true);
      addBox(parent, 0.7, 0.55, 1.1, cx + 7.55, 0.275, cz + sz, MAT.darkSteel, true);
    });

    // Detailed Speaker's Podium with Gooseneck Mic, Telemetry Screen & Foundation Crest
    addBox(parent, 0.90, 1.28, 1.0, cx + 6.2, 1.18, cz, MAT.darkTrim, true);
    addBox(parent, 0.98, 0.08, 1.12, cx + 6.2, 1.84, cz, MAT.woodDesk, false);
    addBox(parent, 0.42, 0.28, 0.04, cx + 6.32, 1.96, cz, MAT.screenGlow, false, false);
    addCyl(parent, 0.012, 0.016, 0.34, 12, cx + 5.95, 2.02, cz - 0.25, MAT.chrome, false);

    // Giant Briefing Screen & Flanking Acoustic Speaker Arrays
    addBox(parent, 0.25, 3.0, 9.6, cx + 10.2, 2.85, cz, MAT.darkTrim, false);
    addBox(parent, 0.10, 2.6, 9.0, cx + 10.08, 2.85, cz, MAT.screenGlow, false, false);
    [-5.6, 5.6].forEach((spz) => {
      addBox(parent, 0.55, 2.4, 0.85, cx + 9.8, 2.6, cz + spz, MAT.baseboardMetal, false);
      addCyl(parent, 0.22, 0.22, 0.06, 20, cx + 9.52, 3.1, cz + spz, MAT.darkTrim, false).rotation.z = Math.PI / 2;
      addCyl(parent, 0.26, 0.26, 0.06, 20, cx + 9.52, 2.1, cz + spz, MAT.darkTrim, false).rotation.z = Math.PI / 2;
    });

    // Overhead Stage Spotlight Truss
    addCyl(parent, 0.06, 0.06, 13.0, 14, cx + 6.5, HALL_H + 0.8, cz, MAT.chrome, false);
    [-4.0, 0, 4.0].forEach((lz) => {
      const can = addCyl(parent, 0.14, 0.18, 0.36, 16, cx + 6.5, HALL_H + 0.55, cz + lz, MAT.darkTrim, false);
      can.rotation.z = -0.5;
    });

    // 4 Tiered Stadium Seating Rows with Center Aisle Step Lights & 32 High-Poly Velvet Theater Seats
    for (let row = 0; row < 4; row++) {
      const rx = cx + 2.6 - row * 2.5;
      const tierH = 0.22 * (row + 1);
      addBox(parent, 2.2, tierH, 15.0, rx, tierH / 2, cz, MAT.darkSteel, true);
      // Warm amber aisle step lights along center walkway
      addBox(parent, 0.08, 0.06, 0.75, rx + 1.11, tierH - 0.05, cz, MAT.amberGlow, false, false);

      // Split lecture desks on North & South wings of each row (leaving center aisle clear!)
      [-4.1, 4.1].forEach((wingZ) => {
        addBox(parent, 0.44, 0.72, 6.2, rx + 0.68, tierH + 0.36, cz + wingZ, MAT.woodDesk, true);
        addBox(parent, 0.48, 0.05, 6.25, rx + 0.68, tierH + 0.72, cz + wingZ, MAT.chrome, false);
      });

      // 8 Ultra High-Poly Velvet Theater Chairs per row (4 North wing, 4 South wing) facing East stage (+X)
      const seatZOffsets = [-6.2, -4.75, -3.3, -1.85, 1.85, 3.3, 4.75, 6.2];
      for (let idx = 0; idx < seatZOffsets.length; idx++) {
        buildHighPolyAuditoriumSeat(parent, rx - 0.12, tierH, cz + seatZOffsets[idx], Math.PI / 2);
      }
    }
  }

    function buildShootingRange(parent, cx, cz) {
    // 24m x 18m Tactical Shooting Range on East side (doorway on West wall at cx - 12)
    const w = 24.0;
    const d = 18.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.floorTile, 2.5);
    addBox(parent, w, 0.35, d, cx, HALL_H + 0.175, cz, MAT.ceiling, true, false);

    addWallWithBaseboard(parent, w, HALL_H, cx, cz - d / 2, false, MAT.stripeBlue, 1);
    addWallWithBaseboard(parent, w, HALL_H, cx, cz + d / 2, false, MAT.stripeBlue, -1);
    addWallWithBaseboard(parent, d, HALL_H, cx + w / 2, cz, true, MAT.stripeBlue, -1);

    addWallWithBaseboard(parent, 7.8, HALL_H, cx - w / 2, cz - 5.1, true, MAT.stripeBlue, 1);
    addWallWithBaseboard(parent, 7.8, HALL_H, cx - w / 2, cz + 5.1, true, MAT.stripeBlue, 1);
    addBox(parent, 0.4, 1.65, 2.4, cx - w / 2, HALL_H - 0.825, cz, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, cx - w / 2, cz, -Math.PI / 2, "MTF FIRING RANGE", "#ef4444");

    // 4 Firing Lanes with Ballistic Glass Dividers, Counter & Silhouette Targets
    const laneZ = [cz - 5.6, cz - 1.9, cz + 1.9, cz + 5.6];
    const firingX = cx - 5.2;

    addBox(parent, 1.15, 1.04, 15.6, firingX, 0.52, cz, MAT.baseboardMetal, true);
    addBox(parent, 1.25, 0.08, 15.7, firingX, 1.06, cz, MAT.hazardYellow, false);

    laneZ.forEach((lz, idx) => {
      addBox(parent, 2.4, 2.5, 0.14, firingX + 0.45, 1.25, lz - 1.85, MAT.darkTrim, true);
      addBox(parent, 2.0, 1.15, 0.04, firingX + 0.45, 1.72, lz - 1.85, MAT.glass, false);

      const targetX = cx + 4.8 + (idx % 2) * 4.4;
      addCyl(parent, 0.04, 0.04, 2.1, 12, targetX, 1.05, lz, MAT.chrome, false);
      addBox(parent, 0.06, 0.88, 0.60, targetX, 1.38, lz, MAT.wallUpper, false);
      const bullseye = addCyl(parent, 0.16, 0.16, 0.07, 20, targetX - 0.04, 1.45, lz, new THREE.MeshBasicMaterial({ color: 0xef4444 }), false, false);
      bullseye.rotation.z = Math.PI / 2;
    });

    addBox(parent, 0.85, 3.8, 16.8, cx + 11.2, 1.9, cz, MAT.metallicDoorDark, true);

    if (typeof window.summonItem === "function") {
      window.summonItem("302cal_ammo", firingX, 1.14, laneZ[0]);
      window.summonItem("50cal_ammo", firingX, 1.14, laneZ[3]);
    }
  }

  // =========================================================
  // MAIN EXPANDED SECTOR 1 INITIALIZER
  // =========================================================
  window.init_Sector1 = function (mapContainer, sceneRef) {
    if (!mapContainer) return;

    sector1Doors = [];

    if (typeof renderer !== "undefined" && renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = true;
    }

    if (sceneRef) {
      const sectorLight = new THREE.DirectionalLight(0xf1f5f9, 1.12);
      sectorLight.position.set(22, 38, 18);
      sectorLight.castShadow = true;
      sectorLight.shadow.mapSize.set(2048, 2048);
      sectorLight.shadow.radius = 2.5;
      sectorLight.shadow.camera.near = 1;
      sectorLight.shadow.camera.far = 175;
      sectorLight.shadow.camera.left = -85;
      sectorLight.shadow.camera.right = 85;
      sectorLight.shadow.camera.top = 85;
      sectorLight.shadow.camera.bottom = -85;
      sectorLight.shadow.camera.updateProjectionMatrix();
      mapContainer.add(sectorLight);
    }

    const hw = HALL_W / 2; // 3.0m

    // ---------------------------------------------------------
    // 1. EXPANSIVE SECTOR 1 NETWORK (+, T, AND L JUNCTIONS)
    // ---------------------------------------------------------
    // Central + Junction Hub at (0, 0)
    buildJunction(mapContainer, 0, 0, { N: true, S: true, E: true, W: true });

    // South Spine -> CDCZ Entrance Airlock at (0, +38)
    buildHallSegment(mapContainer, 0, hw, 0, 38.0 - hw);
    buildJunction(mapContainer, 0, 38.0, { N: true, S: false, E: false, W: false });
    buildMetallicBlastDoor(
      mapContainer,
      0,
      40.8,
      0,
      "CDCZ ENTRANCE",
      ["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"],
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("Returning to CDCZ...", "#38bdf8");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("CDCZ", 0, 0, -21.0, 0);
          }
        }, 900);
      }
    );

    // North Spine -> Long Corridor to North T-Junction at (0, -38)
    buildHallSegment(mapContainer, 0, -hw, 0, -38.0 + hw);
    buildJunction(mapContainer, 0, -38.0, { N: false, S: true, E: true, W: true });

    // North-West Branch -> L-Junction at (-32, -38) -> North to O5 Sector Entrance (Level 5 Card)
    buildHallSegment(mapContainer, -hw, -38.0, -32.0 + hw, -38.0, MAT.stripeGold);
    buildJunction(mapContainer, -32.0, -38.0, { N: true, S: false, E: true, W: false }, MAT.stripeGold);
    buildHallSegment(mapContainer, -32.0, -38.0 - hw, -32.0, -56.0, MAT.stripeGold);
    buildMetallicBlastDoor(
      mapContainer,
      -32.0,
      -56.0,
      0,
      "O5 COMMAND SECTOR",
      ["level5card", "level6card", "OmniCard"],
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("O5 COMMAND OVERRIDE ACCEPTED — Entering O5 Wing...", "#facc15");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("O5_wing", 0, 0, 0, 0);
          }
        }, 950);
      }
    );

    // North-East Branch -> L-Junction at (+32, -38) -> North to Sector 2 Entrance (Level 2 Card)
    buildHallSegment(mapContainer, hw, -38.0, 32.0 - hw, -38.0);
    buildJunction(mapContainer, 32.0, -38.0, { N: true, S: false, E: false, W: true });
    buildHallSegment(mapContainer, 32.0, -38.0 - hw, 32.0, -56.0);
    buildMetallicBlastDoor(
      mapContainer,
      32.0,
      -56.0,
      0,
      "SECTOR 2 ENTRANCE",
      ["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"],
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("ACCESS GRANTED — Entering Sector 2...", "#22c55e");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("Sector2", 0, 0, 0, 0);
          }
        }, 950);
      }
    );

    // West Wing -> Long Corridor to West T-Junction at (-30, 0)
    buildHallSegment(mapContainer, -hw, 0, -30.0 + hw, 0);
    buildJunction(mapContainer, -30.0, 0, { N: true, S: true, E: true, W: false });

    // West-North Leg -> L-Junction at (-30, -16) opening West into Research Lab
    buildHallSegment(mapContainer, -30.0, -hw, -30.0, -16.0 + hw);
    buildJunction(mapContainer, -30.0, -16.0, { N: false, S: true, E: false, W: true });
    buildResearchLab(mapContainer, -30.0 - hw - 11.0, -16.0);

    // West-South Leg -> L-Junction at (-30, +18) opening West into Staff Cafeteria
    buildHallSegment(mapContainer, -30.0, hw, -30.0, 18.0 - hw);
    buildJunction(mapContainer, -30.0, 18.0, { N: true, S: false, E: false, W: true });
    buildStaffCafeteria(mapContainer, -30.0 - hw - 11.0, 18.0);

    // East Wing -> Long Corridor to East T-Junction at (+30, 0)
    buildHallSegment(mapContainer, hw, 0, 30.0 - hw, 0);
    buildJunction(mapContainer, 30.0, 0, { N: true, S: true, E: false, W: true });

    // East-North Leg -> L-Junction at (+30, -16) opening East into Shooting Range
    buildHallSegment(mapContainer, 30.0, -hw, 30.0, -16.0 + hw);
    buildJunction(mapContainer, 30.0, -16.0, { N: false, S: true, E: true, W: false });
    buildShootingRange(mapContainer, 30.0 + hw + 12.0, -16.0);

    // East-South Leg -> L-Junction at (+30, +18) opening East into Auditorium
    buildHallSegment(mapContainer, 30.0, hw, 30.0, 18.0 - hw);
    buildJunction(mapContainer, 30.0, 18.0, { N: true, S: false, E: true, W: false });
    buildAuditorium(mapContainer, 30.0 + hw + 11.0, 18.0);

    // ---------------------------------------------------------
    // 2. SPAWN NPCs (5 SCIENTISTS, 7 GUARDS, 1 PATROL MTF + 3 RANGE MTF)
    // ---------------------------------------------------------
    if (typeof window.spawnNPC === "function") {
      // 5 Scientists in the Research Lab (-44.0, -16.0)
      const labScientists = [
        [-47.5, -19.5, "Dr. Glass"],
        [-41.5, -19.5, "Dr. Gears"],
        [-47.5, -12.5, "Dr. Bright"],
        [-41.5, -12.5, "Dr. Clef"],
        [-44.5, -16.0, "Dr. Maynard"]
      ];
      labScientists.forEach(([sx, sz, sName]) => {
        window.spawnNPC("scientest", sx, 0, sz, { name: sName });
      });

      // 7 Facility Guards patrolling Sector 1 junctions & checkpoints
      const guardSpawns = [
        [-2.0, 32.0, "S1-Guard-1"],
        [2.0, 32.0, "S1-Guard-2"],
        [0.0, 0.0, "S1-Guard-3"],
        [-16.0, 0.0, "S1-Guard-4"],
        [16.0, 0.0, "S1-Guard-5"],
        [-16.0, -38.0, "S1-Guard-6"],
        [16.0, -38.0, "S1-Guard-7"]
      ];
      guardSpawns.forEach(([gx, gz, gName]) => {
        window.spawnNPC("guard", gx, 0, gz, { name: gName });
      });

      // 1 MTF Security Officer patrolling the North Spine / T-Junction
      window.spawnNPC("MTF", 0.0, 0, -22.0, { name: "MTF-Alpha-Leader" });

      // 3 MTF Troopers stationed inside the Firing Range (+45.0, -16.0)
      const rangeMTF = [
        [38.5, -21.6, "MTF-Range-1"],
        [38.5, -16.0, "MTF-Range-2"],
        [38.5, -10.4, "MTF-Range-3"]
      ];
      rangeMTF.forEach(([mx, mz, mName]) => {
        window.spawnNPC("MTF", mx, 0, mz, { name: mName });
      });
    }

    // ---------------------------------------------------------
    // 3. METALLIC BLAST & ROOM DOOR ANIMATION HOOK
    // ---------------------------------------------------------
    function updateSector1Frame(dt) {
      if (typeof current_map !== "undefined" && current_map !== "Sector1") return;
      for (let i = 0; i < sector1Doors.length; i++) {
        const d = sector1Doors[i];
        if (d.isRoomDoor) {
          const tx = d.state.isOpen ? d.state.openX : d.state.closedX;
          d.state.leafGroup.position.x += (tx - d.state.leafGroup.position.x) * Math.min(1, dt * 7);
        } else if (d.isOpen) {
          d.leftGroup.position.x += (-2.45 - d.leftGroup.position.x) * Math.min(1, dt * 4);
          d.rightGroup.position.x += (2.45 - d.rightGroup.position.x) * Math.min(1, dt * 4);
        }
      }
    }

    if (typeof window.registerEngineFrameHook === "function") {
      window.registerEngineFrameHook(updateSector1Frame);
    }

    // ---------------------------------------------------------
    // 4. AUTOMATIC ENTRY SPAWN POINT DETECTION
    // ---------------------------------------------------------
    // If entering from Sector 2 (spawned near Z < -45), place at Sector 2 Entrance (+32, 0, -52.5)
    // Otherwise (exiting CDCZ or default spawn), place at CDCZ Entrance (0, 0, +37.5) facing North
    if (typeof window.setPlayerPosition === "function") {
      const comingFromSector2 = typeof Player_Z !== "undefined" && Player_Z < -45.0;
      if (comingFromSector2) {
        window.setPlayerPosition(32.0, 0, -52.5, Math.PI);
      } else {
        window.setPlayerPosition(0, 0, 37.5, 0);
      }
    }
  };
})();
