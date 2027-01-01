/*=========================================================/
/============[ MAPS / SECTOR2.JS - HIGH POLY ]=============/
/======[ Containment & Research Hub - Site-19 ]============/
/=========================================================*/

(function () {
  "use strict";

  const HALL_W = 6.0;
  const HALL_H = 4.6;
  let sector2Doors = [];
  let sector2VentCovers = [];
  let scp173OuterDoorObj = null;
  let scp173InnerDoorObj = null;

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

    for (let i = 0; i < 2400; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)";
      ctx.fillRect(gx, gy, 3, 3);
    }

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

    for (let y = 0; y < 512; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.045)" : "rgba(15,23,42,0.06)";
      ctx.fillRect(0, y, 512, 1);
    }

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

  function createWeatheredConcreteTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#4b5563";
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 3200; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      ctx.fillStyle = i % 3 === 0 ? "rgba(15,23,42,0.12)" : "rgba(226,232,240,0.06)";
      ctx.fillRect(gx, gy, 4, 4);
    }

    for (let s = 0; s < 22; s++) {
      const sx = Math.random() * 480;
      const sy = 260 + Math.random() * 220;
      ctx.fillStyle = s % 2 === 0 ? "rgba(120,53,15,0.22)" : "rgba(69,10,10,0.18)";
      ctx.beginPath();
      ctx.ellipse(sx, sy, 12 + Math.random() * 24, 6 + Math.random() * 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
  }

  const brushedMetalTex = createBrushedMetalTexture();
  const weatheredConcreteTex = createWeatheredConcreteTexture();

  // Shared High-Poly PBR Materials
  const MAT = {
    floorTile: new THREE.MeshStandardMaterial({
      map: createFloorTileTexture("#28303d", "#0f141d", "rgba(148,163,184,0.14)", 2, 2),
      roughness: 0.42,
      metalness: 0.25
    }),
    labFloor: new THREE.MeshStandardMaterial({
      map: createFloorTileTexture("#cbd5e1", "#64748b", "rgba(255,255,255,0.35)", 6, 5),
      roughness: 0.28,
      metalness: 0.15
    }),
    containmentFloor: new THREE.MeshStandardMaterial({
      map: weatheredConcreteTex,
      roughness: 0.88,
      metalness: 0.08
    }),
    weatheredWall: new THREE.MeshStandardMaterial({
      map: weatheredConcreteTex,
      color: 0x6b7280,
      roughness: 0.85,
      metalness: 0.1
    }),
    wallLower: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.68, metalness: 0.22 }),
    wallUpper: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.62, metalness: 0.14 }),
  ceiling: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82, metalness: 0.15 }),
    baseboardMetal: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.24, metalness: 0.88 }),
    baseboardTrim: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.18, metalness: 0.94 }),
    ventGalvanized: new THREE.MeshStandardMaterial({
      map: brushedMetalTex,
      color: 0x64748b,
      roughness: 0.3,
      metalness: 0.86
    }),
    stripeOrange: new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.38, metalness: 0.3 }),
    stripeTeal: new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.38, metalness: 0.3 }),
    stripeRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.3 }),
    darkTrim: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.75 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.26, metalness: 0.88 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.96 }),
    woodDesk: new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5, metalness: 0.1 }),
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
      opacity: 0.30,
      roughness: 0.08,
      metalness: 0.1
    }),
    emissiveTube: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    screenGlow: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    amberGlow: new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
    bioGreen: new THREE.MeshBasicMaterial({ color: 0x22c55e })
  };
  // 1. Auto-generate normalMap from a 128x128 canvas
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

  // 2. Load any .png, auto-resize to 128x128, and pass (colorTex, normalTex)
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

  // Connect wall.png -> MAT.wallUpper & MAT.wallLower
  loadPngTexture(["../assets/wall.png", "../../assets/wall.png", "assets/wall.png"], (colorTex, normalTex) => {
    MAT.wallUpper.color.setHex(0xffffff);
    MAT.wallUpper.map = colorTex;
    MAT.wallUpper.normalMap = normalTex;
    MAT.wallUpper.normalScale = new THREE.Vector2(1.15, 1.15);
    MAT.wallUpper.needsUpdate = true;

    MAT.wallLower.color.setHex(0x94a3b8);
    MAT.wallLower.map = colorTex;
    MAT.wallLower.normalMap = normalTex;
    MAT.wallLower.normalScale = new THREE.Vector2(1.15, 1.15);
    MAT.wallLower.needsUpdate = true;

    if (typeof renderer !== "undefined" && renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
  });

  // Connect ceiling.png -> MAT.ceiling
  loadPngTexture(["../assets/ceiling.png", "../../assets/ceiling.png", "assets/ceiling.png"], (colorTex, normalTex) => {
    MAT.ceiling.color.setHex(0xffffff);
    MAT.ceiling.map = colorTex;
    MAT.ceiling.normalMap = normalTex;
    MAT.ceiling.normalScale = new THREE.Vector2(1.0, 1.0);
    MAT.ceiling.needsUpdate = true;

    if (typeof renderer !== "undefined" && renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
  });

  // Connect glass.png -> MAT.glass (with transparency & depthWrite = false so rooms behind stay visible)
  loadPngTexture(["../assets/glass.png", "../../assets/glass.png", "assets/glass.png"], (colorTex) => {
    colorTex.wrapS = THREE.ClampToEdgeWrapping;
    colorTex.wrapT = THREE.ClampToEdgeWrapping;
    colorTex.needsUpdate = true;

    MAT.glass.color.setHex(0xffffff);
    MAT.glass.map = colorTex;
    MAT.glass.transparent = true;
    MAT.glass.opacity = 0.55;
    MAT.glass.depthWrite = false;
    MAT.glass.needsUpdate = true;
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

  // Connects glass panes cleanly to adjacent walls and splits wide glass into framed panels
  function addFramedGlassWindow(parent, span, glassH, x, yCenter, z, isNS, solid = true, panelWidth = 2.2) {
    const panels = Math.max(1, Math.round(span / panelWidth));
    const step = span / panels;

    // Top & bottom horizontal chrome sills connecting glass to upper/lower walls
    if (isNS) {
      addBox(parent, 0.22, 0.08, span, x, yCenter - glassH / 2, z, MAT.chrome, false);
      addBox(parent, 0.22, 0.08, span, x, yCenter + glassH / 2, z, MAT.chrome, false);
      addBox(parent, 0.08, glassH, span, x, yCenter, z, MAT.glass, solid, false);
      for (let i = 0; i <= panels; i++) {
        const pz = z - span / 2 + i * step;
        addBox(parent, 0.20, glassH, 0.10, x, yCenter, pz, MAT.baseboardMetal, false);
      }
    } else {
      addBox(parent, span, 0.08, 0.22, x, yCenter - glassH / 2, z, MAT.chrome, false);
      addBox(parent, span, 0.08, 0.22, x, yCenter + glassH / 2, z, MAT.chrome, false);
      addBox(parent, span, glassH, 0.08, x, yCenter, z, MAT.glass, solid, false);
      for (let i = 0; i <= panels; i++) {
        const px = x - span / 2 + i * step;
        addBox(parent, 0.10, glassH, 0.20, px, yCenter, z, MAT.baseboardMetal, false);
      }
    }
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

  function addTiledFloor(parent, w, d, cx, cz, baseMat, tileSize = 2.8) {
    const mat = baseMat.clone();
    if (mat.map) {
      mat.map = mat.map.clone();
      mat.map.needsUpdate = true;
      mat.map.repeat.set(Math.max(1, w / tileSize), Math.max(1, d / tileSize));
    }
    return addBox(parent, w, 0.4, d, cx, -0.2, cz, mat, true, false);
  }

  function addWallWithBaseboard(parent, len, h, x, z, isNSWall, stripeMat = MAT.stripeOrange, inwardSign = 1) {
    if (isNSWall) {
      addBox(parent, 0.4, 1.35, len, x, 0.675, z, MAT.wallLower, true);
      addBox(parent, 0.44, 0.22, len, x + inwardSign * 0.02, 1.46, z, stripeMat, false);
      addBox(parent, 0.4, h - 1.57, len, x, 1.57 + (h - 1.57) / 2, z, MAT.wallUpper, true);
      addBox(parent, 0.08, 0.20, len, x + inwardSign * 0.23, 0.10, z, MAT.baseboardMetal, false);
      addBox(parent, 0.10, 0.035, len, x + inwardSign * 0.24, 0.21, z, MAT.baseboardTrim, false);
    } else {
      addBox(parent, len, 1.35, 0.4, x, 0.675, z, MAT.wallLower, true);
      addBox(parent, len, 0.22, 0.44, x, 1.46, z + inwardSign * 0.02, stripeMat, false);
      addBox(parent, len, h - 1.57, 0.4, x, 1.57 + (h - 1.57) / 2, z, MAT.wallUpper, true);
      addBox(parent, len, 0.20, 0.08, x, 0.10, z + inwardSign * 0.23, MAT.baseboardMetal, false);
      addBox(parent, len, 0.035, 0.10, x, 0.21, z + inwardSign * 0.24, MAT.baseboardTrim, false);
    }
  }

  // Wall with a 1.32m tall x 1.50m wide recessed crouch-only vent opening at cutoutCoord!
  function addWallWithCrouchVentOpening(parent, len, h, wallCoord, centerCoord, cutoutCoord, isNSWall, stripeMat, inwardSign, ventLabel) {
    const cutW = 1.50;
    const cutH = 1.32;
    const halfLen = len / 2;
    const minC = centerCoord - halfLen;
    const maxC = centerCoord + halfLen;
    const leftLen = Math.max(0, (cutoutCoord - cutW / 2) - minC);
    const rightLen = Math.max(0, maxC - (cutoutCoord + cutW / 2));

    if (leftLen > 0.05) {
      const lc = minC + leftLen / 2;
      addWallWithBaseboard(parent, leftLen, h, isNSWall ? wallCoord : lc, isNSWall ? lc : wallCoord, isNSWall, stripeMat, inwardSign);
    }
    if (rightLen > 0.05) {
      const rc = maxC - rightLen / 2;
      addWallWithBaseboard(parent, rightLen, h, isNSWall ? wallCoord : rc, isNSWall ? rc : wallCoord, isNSWall, stripeMat, inwardSign);
    }

    const headerH = h - cutH;
    const headerY = cutH + headerH / 2;
    if (isNSWall) {
      addBox(parent, 0.44, 0.22, cutW, wallCoord + inwardSign * 0.02, 1.46, cutoutCoord, stripeMat, false);
      addBox(parent, 0.40, headerH, cutW, wallCoord, headerY, cutoutCoord, MAT.wallUpper, true);
      addBox(parent, 0.48, 0.08, cutW + 0.16, wallCoord, cutH + 0.04, cutoutCoord, MAT.chrome, false);
      addBox(parent, 0.48, cutH, 0.08, wallCoord, cutH / 2, cutoutCoord - cutW / 2 - 0.04, MAT.chrome, false);
      addBox(parent, 0.48, cutH, 0.08, wallCoord, cutH / 2, cutoutCoord + cutW / 2 + 0.04, MAT.chrome, false);
    } else {
      addBox(parent, cutW, 0.22, 0.44, cutoutCoord, 1.46, wallCoord + inwardSign * 0.02, stripeMat, false);
      addBox(parent, cutW, headerH, 0.40, cutoutCoord, headerY, wallCoord, MAT.wallUpper, true);
      addBox(parent, cutW + 0.16, 0.08, 0.48, cutoutCoord, cutH + 0.04, wallCoord, MAT.chrome, false);
      addBox(parent, 0.08, cutH, 0.48, cutoutCoord - cutW / 2 - 0.04, cutH / 2, wallCoord, MAT.chrome, false);
      addBox(parent, 0.08, cutH, 0.48, cutoutCoord + cutW / 2 + 0.04, cutH / 2, wallCoord, MAT.chrome, false);
    }

    // Hinged interactive Vent Grate Cover ([E] to swing open/shut)
    const gratePivot = new THREE.Group();
    if (isNSWall) {
      gratePivot.position.set(wallCoord, cutH, cutoutCoord);
      gratePivot.rotation.y = inwardSign > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      gratePivot.position.set(cutoutCoord, cutH, wallCoord);
      gratePivot.rotation.y = inwardSign > 0 ? 0 : Math.PI;
    }

    const grateFrame = addBox(gratePivot, cutW - 0.04, cutH - 0.04, 0.08, 0, -cutH / 2, 0, MAT.baseboardMetal, true);
    for (let s = -cutH + 0.16; s <= -0.14; s += 0.14) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(cutW - 0.18, 0.03, 0.11), MAT.chrome);
      slat.position.set(0, s, 0.01);
      slat.rotation.x = 0.35;
      gratePivot.add(slat);
    }

    const ventEntry = {
      pivot: gratePivot,
      isOpen: false
    };
    const toggleVent = () => {
      ventEntry.isOpen = !ventEntry.isOpen;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(
          ventEntry.isOpen
            ? `Vent grate opened (${ventLabel}) — Press [C] to crouch inside!`
            : "Vent grate closed.",
          "#38bdf8"
        );
      }
    };
    gratePivot.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = toggleVent;
    });
    grateFrame.userData.onInteract = toggleVent;

    sector2VentCovers.push(ventEntry);
    parent.add(gratePivot);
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
    ctx.font = "bold 36px monospace";
    ctx.textAlign = "center";
    ctx.fillText(text, 256, 82);
    if (subtext) {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 22px monospace";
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
  // IN-WALL & CEILING CROUCH VENTILATION SYSTEM
  // =========================================================
  function buildCrouchVentTunnel(parent, x1, z1, x2, z2, yFloor = 0.0) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isNS = Math.abs(dz) >= Math.abs(dx);
    const ductW = 1.54;
    const ductH = 1.32;

    if (isNS) {
      addBox(parent, ductW, 0.12, len, cx, yFloor - 0.06, cz, MAT.ventGalvanized, true, false);
      addBox(parent, ductW + 0.24, 0.20, len, cx, yFloor + ductH + 0.10, cz, MAT.ventGalvanized, true, false);
      addBox(parent, 0.14, ductH + 0.20, len, cx - ductW / 2 - 0.07, yFloor + (ductH + 0.20) / 2, cz, MAT.ventGalvanized, true);
      addBox(parent, 0.14, ductH + 0.20, len, cx + ductW / 2 + 0.07, yFloor + (ductH + 0.20) / 2, cz, MAT.ventGalvanized, true);

      const startZ = Math.min(z1, z2);
      const endZ = Math.max(z1, z2);
      for (let z = startZ + 1.5; z <= endZ - 1.0; z += 3.0) {
        addBox(parent, ductW - 0.06, 0.04, 0.10, cx, yFloor + ductH - 0.02, z, MAT.darkTrim, false);
        addBox(parent, 0.45, 0.02, 0.08, cx, yFloor + ductH - 0.01, z + 1.2, MAT.amberGlow, false, false);
      }
    } else {
      addBox(parent, len, 0.12, ductW, cx, yFloor - 0.06, cz, MAT.ventGalvanized, true, false);
      addBox(parent, len, 0.20, ductW + 0.24, cx, yFloor + ductH + 0.10, cz, MAT.ventGalvanized, true, false);
      addBox(parent, len, ductH + 0.20, 0.14, cx, yFloor + (ductH + 0.20) / 2, cz - ductW / 2 - 0.07, MAT.ventGalvanized, true);
      addBox(parent, len, ductH + 0.20, 0.14, cx, yFloor + (ductH + 0.20) / 2, cz + ductW / 2 + 0.07, MAT.ventGalvanized, true);

      const startX = Math.min(x1, x2);
      const endX = Math.max(x1, x2);
      for (let x = startX + 1.5; x <= endX - 1.0; x += 3.0) {
        addBox(parent, 0.10, 0.04, ductW - 0.06, x, yFloor + ductH - 0.02, cz, MAT.darkTrim, false);
        addBox(parent, 0.08, 0.02, 0.45, x + 1.2, yFloor + ductH - 0.01, cz, MAT.amberGlow, false, false);
      }
    }
  }

  function buildCrouchVentCorner(parent, cx, cz, openDirs, yFloor = 0.0) {
    const ductW = 1.54;
    const ductH = 1.32;
    const hw = ductW / 2;
    addBox(parent, ductW, 0.12, ductW, cx, yFloor - 0.06, cz, MAT.ventGalvanized, true, false);
    addBox(parent, ductW + 0.28, 0.20, ductW + 0.28, cx, yFloor + ductH + 0.10, cz, MAT.ventGalvanized, true, false);
    addBox(parent, 0.45, 0.02, 0.45, cx, yFloor + ductH - 0.01, cz, MAT.amberGlow, false, false);

    if (!openDirs.N) addBox(parent, ductW + 0.28, ductH + 0.20, 0.14, cx, yFloor + (ductH + 0.20) / 2, cz - hw - 0.07, MAT.ventGalvanized, true);
    if (!openDirs.S) addBox(parent, ductW + 0.28, ductH + 0.20, 0.14, cx, yFloor + (ductH + 0.20) / 2, cz + hw + 0.07, MAT.ventGalvanized, true);
    if (!openDirs.W) addBox(parent, 0.14, ductH + 0.20, ductW + 0.28, cx - hw - 0.07, yFloor + (ductH + 0.20) / 2, cz, MAT.ventGalvanized, true);
    if (!openDirs.E) addBox(parent, 0.14, ductH + 0.20, ductW + 0.28, cx + hw + 0.07, yFloor + (ductH + 0.20) / 2, cz, MAT.ventGalvanized, true);
  }

  // =========================================================
  // MODULAR HALLWAYS, JUNCTIONS (+, T, L) & DOORS
  // =========================================================

  function buildHallSegment(parent, x1, z1, x2, z2, stripeMat = MAT.stripeOrange, skipWalls = {}) {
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
      addBox(parent, HALL_W, 0.35, len, cx, HALL_H + 0.175, cz, MAT.wallUpper, true, false);
      addBox(parent, 0.24, 0.015, len, cx, 0.008, cz, stripeMat, false, false);

      if (!skipWalls.W) addWallWithBaseboard(parent, len, HALL_H, cx - hw - 0.2, cz, true, stripeMat, 1);
      if (!skipWalls.E) addWallWithBaseboard(parent, len, HALL_H, cx + hw + 0.2, cz, true, stripeMat, -1);

      addBox(parent, 0.75, 0.12, len, cx, HALL_H - 0.18, cz, MAT.darkTrim, false);
      [-hw + 0.32, hw - 0.32].forEach((px) => {
        const pipe = addCyl(parent, 0.09, 0.09, len, 14, cx + px, HALL_H - 0.38, cz, MAT.chrome, false);
        pipe.rotation.x = Math.PI / 2;
      });

      const startZ = Math.min(z1, z2);
      const endZ = Math.max(z1, z2);
      for (let z = startZ + 2.75; z <= endZ - 2.0; z += 5.5) {
        addBox(parent, HALL_W, 0.26, 0.32, cx, HALL_H - 0.13, z, MAT.darkTrim, false);
        if (!skipWalls.W) addBox(parent, 0.18, HALL_H - 0.25, 0.32, cx - hw + 0.08, (HALL_H - 0.25) / 2, z, MAT.baseboardMetal, false);
        if (!skipWalls.E) addBox(parent, 0.18, HALL_H - 0.25, 0.32, cx + hw - 0.08, (HALL_H - 0.25) / 2, z, MAT.baseboardMetal, false);
        addBox(parent, 2.4, 0.06, 0.30, cx, HALL_H - 0.03, z + 1.8, MAT.emissiveTube, false, false);
      }
    } else {
      addTiledFloor(parent, len, HALL_W, cx, cz, MAT.floorTile, 2.5);
      addBox(parent, len, 0.35, HALL_W, cx, HALL_H + 0.175, cz, MAT.wallUpper, true, false);
      addBox(parent, len, 0.015, 0.24, cx, 0.008, cz, stripeMat, false, false);

      if (!skipWalls.N) addWallWithBaseboard(parent, len, HALL_H, cx, cz - hw - 0.2, false, stripeMat, 1);
      if (!skipWalls.S) addWallWithBaseboard(parent, len, HALL_H, cx, cz + hw + 0.2, false, stripeMat, -1);

      addBox(parent, len, 0.12, 0.75, cx, HALL_H - 0.18, cz, MAT.darkTrim, false);
      [-hw + 0.32, hw - 0.32].forEach((pz) => {
        const pipe = addCyl(parent, 0.09, 0.09, len, 14, cx, HALL_H - 0.38, cz + pz, MAT.chrome, false);
        pipe.rotation.z = Math.PI / 2;
      });

      const startX = Math.min(x1, x2);
      const endX = Math.max(x1, x2);
      for (let x = startX + 2.75; x <= endX - 2.0; x += 5.5) {
        addBox(parent, 0.32, 0.26, HALL_W, x, HALL_H - 0.13, cz, MAT.darkTrim, false);
        if (!skipWalls.N) addBox(parent, 0.32, HALL_H - 0.25, 0.18, x, (HALL_H - 0.25) / 2, cz - hw + 0.08, MAT.baseboardMetal, false);
        if (!skipWalls.S) addBox(parent, 0.32, HALL_H - 0.25, 0.18, x, (HALL_H - 0.25) / 2, cz + hw - 0.08, MAT.baseboardMetal, false);
        addBox(parent, 0.30, 0.06, 2.4, x + 1.8, HALL_H - 0.03, cz, MAT.emissiveTube, false, false);
      }
    }
  }

  function buildJunction(parent, cx, cz, openDirs, stripeMat = MAT.stripeOrange) {
    const hw = HALL_W / 2;
    addTiledFloor(parent, HALL_W, HALL_W, cx, cz, MAT.floorTile, 2.5);
    addBox(parent, HALL_W, 0.35, HALL_W, cx, HALL_H + 0.175, cz, MAT.wallUpper, true, false);
    addBox(parent, 2.5, 0.06, 2.5, cx, HALL_H - 0.03, cz, MAT.emissiveTube, false, false);

    [
      [-hw - 0.2, -hw - 0.2],
      [hw + 0.2, -hw - 0.2],
      [-hw - 0.2, hw + 0.2],
      [hw + 0.2, hw + 0.2]
    ].forEach(([ox, oz]) => {
      addBox(parent, 0.56, HALL_H, 0.56, cx + ox, HALL_H / 2, cz + oz, MAT.darkTrim, true);
      addBox(parent, 0.66, 0.24, 0.66, cx + ox, 0.12, cz + oz, MAT.baseboardTrim, false);
    });

    if (!openDirs.N) addWallWithBaseboard(parent, HALL_W, HALL_H, cx, cz - hw - 0.2, false, stripeMat, 1);
    if (!openDirs.S) addWallWithBaseboard(parent, HALL_W, HALL_H, cx, cz + hw + 0.2, false, stripeMat, -1);
    if (!openDirs.W) addWallWithBaseboard(parent, HALL_W, HALL_H, cx - hw - 0.2, cz, true, stripeMat, 1);
    if (!openDirs.E) addWallWithBaseboard(parent, HALL_W, HALL_H, cx + hw + 0.2, cz, true, stripeMat, -1);
  }

  function buildMetallicBlastDoor(parent, x, z, rotY, labelText, requiredCards, onAuthorizedOpen) {
    const gate = new THREE.Group();
    gate.position.set(x, 0, z);
    gate.rotation.y = rotY;

    addBox(gate, 1.35, HALL_H, 0.78, -2.32, HALL_H / 2, 0, MAT.darkTrim, true);
    addBox(gate, 1.35, HALL_H, 0.78, 2.32, HALL_H / 2, 0, MAT.darkTrim, true);
    addBox(gate, 6.0, 1.25, 0.82, 0, HALL_H - 0.625, 0, MAT.darkTrim, true);
    addBox(gate, 6.0, 0.10, 0.88, 0, 3.36, 0, MAT.chrome, false);
    addBox(gate, 3.5, 0.04, 0.84, 0, 0.02, 0, MAT.baseboardTrim, false);

    const buildLeaf = (sideSign) => {
      const leafGroup = new THREE.Group();
      leafGroup.position.set(sideSign * 0.85, 0, 0);

      addBox(leafGroup, 1.70, 3.34, 0.32, 0, 1.67, 0, MAT.metallicDoor, true);
      addBox(leafGroup, 1.38, 1.25, 0.38, 0, 2.45, 0, MAT.metallicDoorDark, false);
      addBox(leafGroup, 1.38, 1.15, 0.38, 0, 0.85, 0, MAT.metallicDoorDark, false);
      addBox(leafGroup, 0.12, 3.34, 0.42, -sideSign * 0.80, 1.67, 0, MAT.chrome, false);
      addBox(leafGroup, 1.66, 0.14, 0.42, 0, 1.68, 0, MAT.baseboardMetal, false);
      addBox(leafGroup, 1.56, 0.06, 0.44, 0, 1.68, 0, MAT.hazardYellow, false, false);

      [-0.45, 0.45].forEach((bx) => {
        const bolt = addCyl(leafGroup, 0.04, 0.04, 0.44, 14, bx, 1.68, 0, MAT.chrome, false);
        bolt.rotation.x = Math.PI / 2;
      });

      return { group: leafGroup };
    };

    const leftData = buildLeaf(-1);
    const rightData = buildLeaf(1);
    gate.add(leftData.group, rightData.group);

    addBox(gate, 0.34, 1.28, 0.34, 2.25, 0.64, 0.68, MAT.baseboardMetal, true);
    addBox(gate, 0.38, 0.06, 0.38, 2.25, 1.29, 0.68, MAT.chrome, false);
    const scr1 = addBox(gate, 0.24, 0.30, 0.05, 2.25, 1.12, 0.86, MAT.hazardYellow, false, false);

    addBox(gate, 0.34, 1.28, 0.34, -2.25, 0.64, -0.68, MAT.baseboardMetal, true);
    addBox(gate, 0.38, 0.06, 0.38, -2.25, 1.29, -0.68, MAT.chrome, false);
    const scr2 = addBox(gate, 0.24, 0.30, 0.05, -2.25, 1.12, -0.86, MAT.hazardYellow, false, false);

    makeSignPlane(gate, labelText, `CLEARANCE: ${requiredCards[0].toUpperCase()}`, "#facc15", 3.4, 0.82, 0, 3.96, 0.43, 0);
    makeSignPlane(gate, labelText, `CLEARANCE: ${requiredCards[0].toUpperCase()}`, "#facc15", 3.4, 0.82, 0, 3.96, -0.43, Math.PI);

    const doorObj = {
      leftGroup: leftData.group,
      rightGroup: rightData.group,
      isOpen: false,
      toggleMode: false
    };

    const tryUnlock = () => {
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

      if (doorObj.toggleMode) {
        doorObj.isOpen = !doorObj.isOpen;
        scr1.material = new THREE.MeshBasicMaterial({ color: doorObj.isOpen ? 0x22c55e : 0xfacc15 });
        scr2.material = new THREE.MeshBasicMaterial({ color: doorObj.isOpen ? 0x22c55e : 0xfacc15 });
        if (typeof onAuthorizedOpen === "function") onAuthorizedOpen(doorObj.isOpen);
        return;
      }

      if (doorObj.isOpen) return;
      doorObj.isOpen = true;
      scr1.material = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      scr2.material = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      if (typeof onAuthorizedOpen === "function") onAuthorizedOpen(true);
    };

    gate.traverse((child) => {
      if (child.isMesh) child.userData.onInteract = tryUnlock;
    });

    sector2Doors.push(doorObj);
    parent.add(gate);
    return doorObj;
  }

  function buildMetallicRoomDoor(parent, x, z, rotY, roomSignText, accentHex) {
    const frame = new THREE.Group();
    frame.position.set(x, 0, z);
    frame.rotation.y = rotY;

    addBox(frame, 0.24, 3.1, 0.48, -1.12, 1.55, 0, MAT.baseboardMetal, true);
    addBox(frame, 0.24, 3.1, 0.48, 1.12, 1.55, 0, MAT.baseboardMetal, true);
    addBox(frame, 2.48, 0.22, 0.50, 0, 3.05, 0, MAT.chrome, true);
    addBox(frame, 2.1, 0.03, 0.50, 0, 0.015, 0, MAT.baseboardTrim, false);

    makeSignPlane(frame, roomSignText, "SECTOR 2", accentHex, 2.6, 0.65, 0, 3.65, 0.26, 0);
    makeSignPlane(frame, roomSignText, "SECTOR 2", accentHex, 2.6, 0.65, 0, 3.65, -0.26, Math.PI);

    const leafGroup = new THREE.Group();
    addBox(leafGroup, 2.0, 2.92, 0.14, 0, 1.46, 0, MAT.metallicDoor, true);
    addBox(leafGroup, 1.72, 1.05, 0.18, 0, 2.22, 0, MAT.metallicDoorDark, false);
    addBox(leafGroup, 1.72, 1.05, 0.18, 0, 0.72, 0, MAT.metallicDoorDark, false);
    addBox(leafGroup, 0.55, 0.72, 0.20, 0, 2.15, 0, MAT.glass, false);
    addBox(leafGroup, 1.55, 0.08, 0.24, 0, 1.25, 0, MAT.chrome, false);
    addBox(leafGroup, 0.12, 0.24, 0.22, -0.78, 1.25, 0, MAT.amberGlow, false, false);

    const doorState = { leafGroup, isOpen: false, closedX: 0, openX: 1.88 };
    const toggleRoomDoor = () => {
      doorState.isOpen = !doorState.isOpen;
    };
    leafGroup.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = toggleRoomDoor;
    });

    sector2Doors.push({ isRoomDoor: true, state: doorState });
    frame.add(leafGroup);
    parent.add(frame);
  }

  // =========================================================
  // COMMAND, PERSONNEL & CONTAINMENT CHAMBERS
  // =========================================================

  function buildCentralSecurityBooth(parent, cx, cz) {
    // Recessed cleanly inside the North-West corner behind the Central + Junction:
    // X = -7.6 to -3.2, Z = -7.6 to -3.2 (flush with the North and West corridor walls!)
    const bx = cx - 5.4;
    const bz = cz - 5.4;
    const bw = 4.4;
    const bd = 4.4;

    addTiledFloor(parent, bw, bd, bx, bz, MAT.floorTile, 2.0);
    addBox(parent, bw, 0.35, bd, bx, HALL_H + 0.175, bz, MAT.wallUpper, true, false);

    // Outer solid North & West perimeter walls of the recessed booth
    addWallWithBaseboard(parent, bw, HALL_H, bx, bz - bd / 2, false, MAT.stripeOrange, 1);
    addWallWithBaseboard(parent, bd, HALL_H, bx - bw / 2, bz, true, MAT.stripeOrange, 1);

    // South observation window flush with the West corridor's North wall (Z = -3.2)
    addBox(parent, bw, 1.15, 0.40, bx, 0.575, bz + bd / 2, MAT.baseboardMetal, true);
    addFramedGlassWindow(parent, bw, 1.85, bx, 2.08, bz + bd / 2, false, true);
    addBox(parent, bw, 1.60, 0.40, bx, 3.80, bz + bd / 2, MAT.darkTrim, true);

    // East wall flush with the North corridor's West wall (X = -3.2):
    // Observation window on the North half + metallic entry door on the South half
    addBox(parent, 0.40, 1.15, 2.2, bx + bw / 2, 0.575, bz - 1.1, MAT.baseboardMetal, true);
    addFramedGlassWindow(parent, 2.2, 1.85, bx + bw / 2, 2.08, bz - 1.1, true, true);
    addBox(parent, 0.40, 1.60, bd, bx + bw / 2, 3.80, bz, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, bx + bw / 2, bz + 1.1, Math.PI / 2, "SECURITY BOOTH", "#f59e0b");

    // Multi-Monitor Camera Array & Tactile Control Console overlooking the West & North halls
    addBox(parent, 3.2, 0.88, 0.85, bx, 0.44, bz + 1.45, MAT.darkTrim, true);
    addBox(parent, 3.3, 0.06, 0.92, bx, 0.91, bz + 1.45, MAT.chrome, false);

    [-1.0, 0, 1.0].forEach((mx) => {
      addBox(parent, 0.78, 0.48, 0.05, bx + mx, 1.24, bz + 1.65, MAT.darkTrim, false);
      addBox(parent, 0.70, 0.40, 0.02, bx + mx, 1.24, bz + 1.62, MAT.screenGlow, false, false);
      addBox(parent, 0.14, 0.04, 0.10, bx + mx - 0.15, 0.96, bz + 1.25, MAT.bioGreen, false, false);
      addBox(parent, 0.14, 0.04, 0.10, bx + mx + 0.15, 0.96, bz + 1.25, MAT.amberGlow, false, false);
    });
  }

  function buildScientistLabsAndOffice(parent, cx, cz) {
    const w = 22.0;
    const d = 16.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.labFloor, 2.2);
    addBox(parent, w, 0.35, d, cx, HALL_H + 0.175, cz, MAT.wallUpper, true, false);

    addWallWithBaseboard(parent, w, HALL_H, cx, cz - d / 2, false, MAT.stripeTeal, 1);
    addWallWithBaseboard(parent, w, HALL_H, cx, cz + d / 2, false, MAT.stripeTeal, -1);
    // West outer perimeter wall (X = -46.0) houses the in-wall crouch vent entrance at Z = -34.0!
    addWallWithCrouchVentOpening(parent, d, HALL_H, cx - w / 2, cz, -34.0, true, MAT.stripeTeal, 1, "Lab Perimeter Wall Vent");

    addWallWithBaseboard(parent, 6.8, HALL_H, cx + w / 2, cz - 4.6, true, MAT.stripeTeal, -1);
    addWallWithBaseboard(parent, 6.8, HALL_H, cx + w / 2, cz + 4.6, true, MAT.stripeTeal, -1);
    addBox(parent, 0.4, 1.65, 2.4, cx + w / 2, HALL_H - 0.825, cz, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, cx + w / 2, cz, Math.PI / 2, "SCIENTIST LABS & OFFICE", "#14b8a6");

    // Panoramic Observation Partition Dividing Lab & Executive Research Office
    addBox(parent, 0.24, 1.1, 10.0, cx - 2.0, 0.55, cz - 2.5, MAT.baseboardMetal, true);
    addFramedGlassWindow(parent, 10.0, 2.2, cx - 2.0, 2.2, cz - 2.5, true, false);

    const deskSpots = [
      [cx - 6.5, cz - 4.0],
      [cx - 6.5, cz + 4.0],
      [cx + 3.5, cz - 4.2],
      [cx + 3.5, cz + 4.2]
    ];
    deskSpots.forEach(([dx, dz]) => {
      addBox(parent, 3.6, 0.86, 1.35, dx, 0.43, dz, MAT.woodDesk, true);
      addBox(parent, 3.7, 0.06, 1.42, dx, 0.89, dz, MAT.chrome, false);
      addBox(parent, 0.85, 0.50, 0.06, dx - 0.8, 1.22, dz - 0.25, MAT.darkTrim, false);
      addBox(parent, 0.76, 0.42, 0.02, dx - 0.8, 1.22, dz - 0.21, MAT.screenGlow, false, false);
    });

    // Interactive Keycard Upgrade Machine (Upgrades Level 2 -> Level 3 Keycard!)
    const upgX = cx + 8.2;
    const upgZ = cz - 6.2;
    addBox(parent, 1.8, 2.3, 1.2, upgX, 1.15, upgZ, MAT.darkTrim, true);
    addBox(parent, 1.4, 0.9, 0.15, upgX, 1.45, upgZ + 0.55, MAT.screenGlow, false, false);
    const upgBtn = addBox(parent, 0.45, 0.22, 0.18, upgX, 0.82, upgZ + 0.62, MAT.bioGreen, false, false);
    makeSignPlane(parent, "KEYCARD UPGRADER", "LVL 2 -> LVL 3", "#22c55e", 1.6, 0.45, upgX, 2.55, upgZ + 0.62, 0);

    upgBtn.userData.onInteract = () => {
      if (typeof hotbar_items !== "undefined") {
        const idx = hotbar_items.indexOf("level2card");
        if (idx !== -1) {
          hotbar_items[idx] = "level3card";
          if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
          if (typeof updatePlayerHUD === "function") updatePlayerHUD();
          if (typeof window.showStatusToast === "function") {
            window.showStatusToast("KEYCARD UPGRADED: Level 2 -> Level 3!", "#22c55e");
          }
          return;
        }
      }
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("Place a Level 2 Keycard in your hotbar to upgrade.", "#f59e0b");
      }
    };

    if (typeof window.summonItem === "function") {
      window.summonItem("level3card", cx - 6.2, 0.96, cz - 3.8);
      window.summonItem("level3card", cx + 3.8, 0.96, cz + 4.0);
      window.summonItem("eye_drops", cx + 3.2, 0.96, cz - 4.0);
    }
  }

  function buildMTFArmory(parent, cx, cz) {
    const w = 20.0;
    const d = 16.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.floorTile, 2.2);
    addBox(parent, w, 0.35, d, cx, HALL_H + 0.175, cz, MAT.wallUpper, true, false);

    addWallWithBaseboard(parent, w, HALL_H, cx, cz - d / 2, false, MAT.stripeOrange, 1);
    addWallWithBaseboard(parent, w, HALL_H, cx, cz + d / 2, false, MAT.stripeOrange, -1);
    // East outer perimeter wall (X = +44.0) houses the in-wall crouch vent entrance at Z = -34.0!
    addWallWithCrouchVentOpening(parent, d, HALL_H, cx + w / 2, cz, -34.0, true, MAT.stripeOrange, -1, "Armory Perimeter Wall Vent");

    addWallWithBaseboard(parent, 6.8, HALL_H, cx - w / 2, cz - 4.6, true, MAT.stripeOrange, 1);
    addWallWithBaseboard(parent, 6.8, HALL_H, cx - w / 2, cz + 4.6, true, MAT.stripeOrange, 1);
    addBox(parent, 0.4, 1.65, 2.4, cx - w / 2, HALL_H - 0.825, cz, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, cx - w / 2, cz, -Math.PI / 2, "MTF STAGING & ARMORY", "#ef4444");

    for (let lx = cx - 6.5; lx <= cx + 6.5; lx += 1.6) {
      addBox(parent, 1.35, 2.45, 0.85, lx, 1.225, cz - d / 2 + 0.65, MAT.baseboardMetal, true);
      addBox(parent, 1.25, 2.30, 0.06, lx, 1.225, cz - d / 2 + 1.09, MAT.chrome, false);
    }

    [-3.5, 3.5].forEach((rx) => {
      addBox(parent, 3.8, 1.85, 0.65, cx + rx, 0.925, cz + 2.5, MAT.darkTrim, true);
      addBox(parent, 3.6, 0.08, 0.72, cx + rx, 1.05, cz + 2.5, MAT.chrome, false);
    });

    [
      [cx - 5.0, cz + 5.8],
      [cx - 3.6, cz + 5.8],
      [cx + 4.2, cz + 5.8]
    ].forEach(([bx, bz]) => {
      addBox(parent, 1.15, 0.85, 0.95, bx, 0.425, bz, MAT.metallicDoorDark, true);
      addBox(parent, 1.18, 0.10, 0.98, bx, 0.72, bz, MAT.hazardYellow, false, false);
    });

    if (typeof window.summonItem === "function") {
      window.summonItem("P90", cx - 3.5, 1.15, cz + 2.5);
      window.summonItem("302cal_ammo", cx - 2.4, 1.15, cz + 2.5);
      window.summonItem("tatical-vest", cx + 3.5, 1.15, cz + 2.5);
      window.summonItem("tatical-helmet", cx + 4.6, 1.15, cz + 2.5);
      window.summonItem("medkit", cx - 5.0, 0.92, cz + 5.8);
    }
  }

  function buildBiologicalSampleLab(parent, cx, cz) {
    // Positioned at (34.0, -19.0) so it stays completely clear of the Elevator Access corridor (Z = -18, X <= 24)!
    const w = 14.0;
    const d = 12.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.labFloor, 2.0);
    addBox(parent, w, 0.35, d, cx, HALL_H + 0.175, cz, MAT.wallUpper, true, false);

    addWallWithBaseboard(parent, w, HALL_H, cx, cz - d / 2, false, MAT.stripeTeal, 1);
    addWallWithBaseboard(parent, d, HALL_H, cx - w / 2, cz, true, MAT.stripeTeal, 1);
    addWallWithBaseboard(parent, d, HALL_H, cx + w / 2, cz, true, MAT.stripeTeal, -1);

    // Glass-walled South front with doorway opening onto the East Storage & Sample Wing
    addBox(parent, 5.8, 1.1, 0.3, cx - 4.1, 0.55, cz + d / 2, MAT.baseboardMetal, true);
    addFramedGlassWindow(parent, 5.8, 2.2, cx - 4.1, 2.2, cz + d / 2, false, false);
    addBox(parent, 5.8, 1.3, 0.3, cx - 4.1, 3.95, cz + d / 2, MAT.darkTrim, true);

    addBox(parent, 5.8, 1.1, 0.3, cx + 4.1, 0.55, cz + d / 2, MAT.baseboardMetal, true);
    addFramedGlassWindow(parent, 5.8, 2.2, cx + 4.1, 2.2, cz + d / 2, false, false);
    addBox(parent, 5.8, 1.3, 0.3, cx + 4.1, 3.95, cz + d / 2, MAT.darkTrim, true);

    buildMetallicRoomDoor(parent, cx, cz + d / 2, 0, "BIOLOGICAL SAMPLE LAB", "#22c55e");

    addBox(parent, 4.6, 0.92, 1.5, cx, 0.46, cz - 0.8, MAT.baseboardMetal, true);
    addBox(parent, 4.7, 0.06, 1.6, cx, 0.95, cz - 0.8, MAT.chrome, false);

    addBox(parent, 1.1, 0.72, 0.95, cx + 1.4, 1.34, cz - 0.8, MAT.glass, false);
    addBox(parent, 1.16, 0.06, 1.0, cx + 1.4, 1.72, cz - 0.8, MAT.hazardYellow, false, false);

    if (typeof window.summonItem === "function") {
      window.summonItem("vial", cx - 1.7, 1.04, cz - 0.8);
      window.summonItem("vial", cx - 1.1, 1.04, cz - 0.8);
      window.summonItem("vial", cx - 0.5, 1.04, cz - 0.8);
      window.summonItem("vial", cx + 0.1, 1.04, cz - 0.8);
      window.summonItem("008stained_vial", cx + 1.4, 1.04, cz - 0.8);
    }
  }

    function buildSCP207Chamber(parent, cx, cz) {
    const w = 12.0;
    const d = 12.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.labFloor, 2.0);
    addBox(parent, w, 0.35, d, cx, HALL_H + 0.175, cz, MAT.wallUpper, true, false);

    addWallWithBaseboard(parent, w, HALL_H, cx, cz - d / 2, false, MAT.stripeRed, 1);
    addWallWithBaseboard(parent, w, HALL_H, cx, cz + d / 2, false, MAT.stripeRed, -1);
    // East outer perimeter wall (X = +49.0) houses the in-wall crouch vent entrance at Z = -10.0
    addWallWithCrouchVentOpening(parent, d, HALL_H, cx + w / 2, cz, -10.0, true, MAT.stripeRed, -1, "SCP-207 Perimeter Wall Vent");

    // West entry wall facing the East Storage corridor (at cx - w/2 = 37.0)
    addWallWithBaseboard(parent, 4.8, HALL_H, cx - w / 2, cz - 3.6, true, MAT.stripeRed, 1);
    addWallWithBaseboard(parent, 4.8, HALL_H, cx - w / 2, cz + 3.6, true, MAT.stripeRed, 1);
    addBox(parent, 0.4, 1.65, 2.4, cx - w / 2, HALL_H - 0.825, cz, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, cx - w / 2, cz, Math.PI / 2, "SCP-207-1 STORAGE", "#ef4444");

    // Hollow High-Poly Containment Cabinet along North wall (Z = cz - 3.2) so bottles aren't inside a solid box
    const cabZ = cz - 3.2;
    addBox(parent, 4.2, 2.2, 0.12, cx, 1.1, cabZ - 0.49, MAT.baseboardMetal, true);  // Back wall
    addBox(parent, 0.12, 2.2, 1.1, cx - 2.04, 1.1, cabZ, MAT.baseboardMetal, true);  // Left side
    addBox(parent, 0.12, 2.2, 1.1, cx + 2.04, 1.1, cabZ, MAT.baseboardMetal, true);  // Right side
    addBox(parent, 4.2, 0.14, 1.1, cx, 2.13, cabZ, MAT.baseboardMetal, true);        // Top cap
    addBox(parent, 4.2, 0.35, 1.1, cx, 0.175, cabZ, MAT.baseboardMetal, true);       // Base plinth
    addBox(parent, 4.0, 0.06, 0.95, cx, 0.95, cabZ, MAT.chrome, false);              // Lower shelf
    addBox(parent, 4.0, 0.06, 0.95, cx, 1.55, cabZ, MAT.chrome, false);              // Upper shelf

    // Dual Hinged Glass Cabinet Doors using MAT.glass (swing open with [E])
    const buildGlassCabinetDoor = (hingeX, widthSign) => {
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, 1.22, cabZ + 0.54);

      const leafW = 1.96;
      const leafH = 1.72;
      const cxOff = widthSign * (leafW / 2);

      // Chrome perimeter frame + handle
      addBox(pivot, leafW, 0.06, 0.06, cxOff, leafH / 2 - 0.03, 0, MAT.chrome, false);
      addBox(pivot, leafW, 0.06, 0.06, cxOff, -leafH / 2 + 0.03, 0, MAT.chrome, false);
      addBox(pivot, 0.06, leafH, 0.06, widthSign * 0.03, 0, 0, MAT.chrome, false);
      addBox(pivot, 0.06, leafH, 0.06, widthSign * (leafW - 0.03), 0, 0, MAT.chrome, false);
      addBox(pivot, 0.04, 0.24, 0.08, widthSign * (leafW - 0.14), 0, 0.05, MAT.amberGlow, false, false);

      // Glass pane using MAT.glass (uses glass.png)
      const glassPane = addBox(pivot, leafW - 0.10, leafH - 0.10, 0.03, cxOff, 0, 0, MAT.glass, true, false);
      parent.add(pivot);
      return { pivot, glassPane };
    };

    const leftCabDoor = buildGlassCabinetDoor(cx - 1.98, 1);
    const rightCabDoor = buildGlassCabinetDoor(cx + 1.98, -1);

    const cabDoorState = {
      leftPivot: leftCabDoor.pivot,
      rightPivot: rightCabDoor.pivot,
      isOpen: false
    };

    const toggleCabinetDoors = () => {
      cabDoorState.isOpen = !cabDoorState.isOpen;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(
          cabDoorState.isOpen ? "SCP-207-1 glass cabinet unlocked and opened." : "SCP-207-1 glass cabinet closed.",
          "#38bdf8"
        );
      }
    };

    [leftCabDoor.pivot, rightCabDoor.pivot].forEach((p) => {
      p.traverse((c) => {
        if (c.isMesh) c.userData.onInteract = toggleCabinetDoors;
      });
    });

    sector2Doors.push({ isCabinetDoor: true, state: cabDoorState });

    // 6 SCP-207-1 Cola Bottles across the shelves (accessible once glass doors swing open)
    if (typeof window.summonItem === "function") {
      [-1.3, 0.0, 1.3].forEach((ox) => {
        window.summonItem("scp-207", cx + ox, 1.08, cabZ + 0.05);
        window.summonItem("scp-207", cx + ox, 1.68, cabZ + 0.05);
      });
    }
  }

  function buildBreachShelter(parent, cx, cz) {
    const w = 14.0;
    const d = 14.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.floorTile, 2.2);
    addBox(parent, w, 0.35, d, cx, HALL_H + 0.175, cz, MAT.darkTrim, true, false);

    addWallWithBaseboard(parent, w, HALL_H, cx, cz - d / 2, false, MAT.stripeOrange, 1);
    addWallWithBaseboard(parent, w, HALL_H, cx, cz + d / 2, false, MAT.stripeOrange, -1);
    // West outer perimeter wall (X = -36.0) houses the in-wall crouch vent entrance at Z = +34.0!
    addWallWithCrouchVentOpening(parent, d, HALL_H, cx - w / 2, cz, 34.0, true, MAT.stripeOrange, 1, "Shelter Perimeter Wall Vent");

    addWallWithBaseboard(parent, 4.0, HALL_H, cx + w / 2, cz - 5.0, true, MAT.stripeOrange, -1);
    addWallWithBaseboard(parent, 4.0, HALL_H, cx + w / 2, cz + 5.0, true, MAT.stripeOrange, -1);
    const shelterDoor = buildMetallicBlastDoor(
      parent,
      cx + w / 2,
      cz,
      Math.PI / 2,
      "BREACH SHELTER",
      ["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"],
      (opened) => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(
            opened ? "Breach Shelter blast door opened." : "Breach Shelter blast door sealed.",
            "#38bdf8"
          );
        }
      }
    );
    shelterDoor.toggleMode = true;

    [-3.5, 3.5].forEach((bz) => {
      addBox(parent, 4.2, 0.52, 0.75, cx - 1.5, 0.26, cz + bz, MAT.steel, true);
    });
    addBox(parent, 1.4, 1.1, 0.9, cx - 4.8, 0.55, cz - 3.5, MAT.baseboardMetal, true);

    if (typeof window.summonItem === "function") {
      window.summonItem("medkit", cx - 4.8, 1.16, cz - 3.7);
      window.summonItem("water", cx - 4.8, 1.16, cz - 3.25);
    }
  }

  function buildSCP173ChamberAndBooth(parent, cx, cz) {
    // 18m x 18m SCP-173 Concrete Containment Cell (cx = 39.0, cz = 34.0 -> X: 30..48, Z: 25..43)
    // Preceded by a 6m Airlock Vestibule (X: 24..30, Z: 31..37) with Double Blast Doors (Outer at X=24, Inner at X=30)
    // And an enclosed Observation & Control Booth behind reinforced glass (X: 22..30, Z: 37..43)!
    const w = 18.0;
    const d = 18.0;

    // 1. DOUBLE BLAST DOOR AIRLOCK VESTIBULE (X: 24.0 to 30.0, Z: 34.0)
    buildHallSegment(parent, 24.0, 34.0, 30.0, 34.0, MAT.stripeRed, { S: true });
    // North wall of vestibule has the metallic entry door into the Observation Booth (at X = 26.5, Z = 37.2)
       addWallWithBaseboard(parent, 3.6, HALL_H, 23.6, 37.2, false, MAT.stripeRed, 1);
    addWallWithBaseboard(parent, 2.5, HALL_H, 28.75, 37.2, false, MAT.stripeRed, 1);
    addBox(parent, 2.0, 1.65, 0.4, 26.5, HALL_H - 0.825, 37.2, MAT.darkTrim, true);
    buildMetallicRoomDoor(parent, 26.5, 37.2, 0, "173 OBSERVATION BOOTH", "#f59e0b");

    // Outer Hydraulic Blast Door (X = 24.0, Z = 34.0)
    scp173OuterDoorObj = buildMetallicBlastDoor(
      parent,
      24.0,
      34.0,
      Math.PI / 2,
      "173 AIRLOCK (OUTER)",
      ["level3card", "level4card", "level5card", "level6card", "OmniCard"],
      (opened) => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(
            opened ? "Outer 173 Airlock Blast Door opened." : "Outer 173 Airlock Blast Door sealed.",
            "#38bdf8"
          );
        }
      }
    );
    scp173OuterDoorObj.toggleMode = true;

    // Inner Hydraulic Blast Door (X = 30.0, Z = 34.0) — directly seals SCP-173's cell!
    scp173InnerDoorObj = buildMetallicBlastDoor(
      parent,
      30.0,
      34.0,
      Math.PI / 2,
      "173 CELL (INNER)",
      ["level3card", "level4card", "level5card", "level6card", "OmniCard"],
      (opened) => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(
            opened
              ? "⚠️ INNER 173 CHAMBER OPENED — MAINTAIN EYE CONTACT!"
              : "Inner 173 Containment Blast Door sealed.",
            opened ? "#ef4444" : "#22c55e"
          );
        }
      }
    );
    scp173InnerDoorObj.toggleMode = true;

    // 2. ENCLOSED OBSERVATION & CONTROL BOOTH BEHIND GLASS (X: 22.0 to 30.0, Z: 37.2 to 43.0)
    const bx = 26.0;
    const bz = 40.1;
    const bw = 8.0;
    const bd = 5.8;
    addTiledFloor(parent, bw, bd, bx, bz, MAT.floorTile, 2.0);
    addBox(parent, bw, 0.35, bd, bx, HALL_H + 0.175, bz, MAT.wallUpper, true, false);
    addBox(parent, 3.2, 0.06, 1.2, bx, HALL_H - 0.03, bz, MAT.emissiveTube, false, false);

    // West & South solid concrete walls of the Observation Booth
    addWallWithBaseboard(parent, bd, HALL_H, bx - bw / 2, bz, true, MAT.stripeRed, 1);
    addWallWithBaseboard(parent, bw, HALL_H, bx, bz + bd / 2, false, MAT.stripeRed, -1);

    // Wide Panoramic Observation Glass on the East wall (X = 30.0, Z = 37.2 to 43.0) looking straight into SCP-173's cell!
    addBox(parent, 0.45, 1.15, bd, 30.0, 0.575, bz, MAT.baseboardMetal, true);
    addFramedGlassWindow(parent, bd, 2.05, 30.0, 2.175, bz, true, true);
    addBox(parent, 0.45, 1.40, bd, 30.0, 3.90, bz, MAT.darkTrim, true);

    // Multi-Monitor Control Desk & Remote Blast-Door Override Switch inside Observation Booth
    addBox(parent, 1.0, 0.88, 4.4, 29.1, 0.44, bz, MAT.darkTrim, true);
    addBox(parent, 1.1, 0.06, 4.5, 29.1, 0.91, bz, MAT.chrome, false);

    [-1.3, 0, 1.3].forEach((mz) => {
      addBox(parent, 0.06, 0.46, 0.74, 29.35, 1.22, bz + mz, MAT.darkTrim, false);
      addBox(parent, 0.02, 0.38, 0.66, 29.31, 1.22, bz + mz, MAT.screenGlow, false, false);
    });

    // Remote Dual-Blast-Door Override Console Button inside Booth
    const remoteBtn = addBox(parent, 0.24, 0.14, 0.44, 28.85, 0.99, bz - 1.5, MAT.amberGlow, false, false);
    makeSignPlane(parent, "173 REMOTE LOCK", "CYCLE AIRLOCK DOORS", "#f59e0b", 1.8, 0.52, 26.0, 2.8, 42.75, Math.PI);
    remoteBtn.userData.onInteract = () => {
      const nextState = !(scp173OuterDoorObj.isOpen || scp173InnerDoorObj.isOpen);
      scp173OuterDoorObj.isOpen = nextState;
      scp173InnerDoorObj.isOpen = nextState;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(
          nextState ? "⚠️ Remote Override: Both 173 Blast Doors OPENED!" : "Remote Override: Both 173 Blast Doors SEALED.",
          nextState ? "#ef4444" : "#22c55e"
        );
      }
    };

    if (typeof window.summonItem === "function") {
      window.summonItem("eye_drops", 29.0, 0.98, bz + 1.4);
      window.summonItem("level3card", 29.0, 0.98, bz + 0.5);
    }

    // 3. SCP-173 BRIGHTLY LIT WEATHERED CONCRETE CONTAINMENT CELL (X: 30.0 to 48.0, Z: 25.0 to 43.0)
    addTiledFloor(parent, w, d, cx, cz, MAT.containmentFloor, 3.0);
    addBox(parent, w, 0.35, d, cx, HALL_H + 1.0, cz, MAT.wallUpper, true, false);

    [-4.5, 4.5].forEach((lx) => {
      addBox(parent, 3.6, 0.08, 1.4, cx + lx, HALL_H + 0.80, cz - 3.0, MAT.emissiveTube, false, false);
      addBox(parent, 3.6, 0.08, 1.4, cx + lx, HALL_H + 0.80, cz + 3.0, MAT.emissiveTube, false, false);
    });
    const cellLight = new THREE.PointLight(0xffffff, 1.4, 26);
    cellLight.position.set(cx, HALL_H + 0.4, cz);
    parent.add(cellLight);

    // North, South & East Weathered Concrete Cell Walls
    addBox(parent, w, HALL_H + 1.0, 0.5, cx, (HALL_H + 1.0) / 2, cz - d / 2, MAT.weatheredWall, true);
    addBox(parent, w, HALL_H + 1.0, 0.5, cx, (HALL_H + 1.0) / 2, cz + d / 2, MAT.weatheredWall, true);
    addBox(parent, 0.5, HALL_H + 1.0, d, cx + w / 2, (HALL_H + 1.0) / 2, cz, MAT.weatheredWall, true);

    // West Cell Wall South Segment (Z = 25.0 to 31.0, adjacent to Inner Blast Door at Z = 34.0)
    addBox(parent, 0.5, HALL_H + 1.0, 6.0, 30.0, (HALL_H + 1.0) / 2, 28.0, MAT.weatheredWall, true);

    // Floor Drainage Grates inside cell
    [
      [cx - 3.5, cz - 3.5],
      [cx + 3.5, cz - 3.5],
      [cx - 3.5, cz + 3.5],
      [cx + 3.5, cz + 3.5]
    ].forEach(([gx, gz]) => {
      addBox(parent, 1.2, 0.02, 1.2, gx, 0.012, gz, MAT.darkTrim, false, false);
    });

    if (typeof window.spawnNPC === "function") {
      const scp173 = window.spawnNPC("scp173", cx + 3.0, 0, cz + 2.0, { name: "SCP-173" });
      if (scp173) {
        scp173.isContainedInCell = true;
        scp173.cellBounds = {
          minX: 30.8,
          maxX: cx + w / 2 - 0.8,
          minZ: cz - d / 2 + 0.8,
          maxZ: cz + d / 2 - 0.8
        };
      }
    }
  }

  // =========================================================
  // MAIN SECTOR 2 INITIALIZER
  // =========================================================
  window.init_Sector2 = function (mapContainer, sceneRef) {
    if (!mapContainer) return;

    sector2Doors = [];
    sector2VentCovers = [];
    scp173OuterDoorObj = null;
    scp173InnerDoorObj = null;

    if (typeof renderer !== "undefined" && renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = true;
    }

    if (sceneRef) {
      const sectorLight = new THREE.DirectionalLight(0xf1f5f9, 1.12);
      sectorLight.position.set(24, 40, 20);
      sectorLight.castShadow = true;
      sectorLight.shadow.mapSize.set(2048, 2048);
      sectorLight.shadow.radius = 2.5;
      sectorLight.shadow.camera.near = 1;
      sectorLight.shadow.camera.far = 185;
      sectorLight.shadow.camera.left = -90;
      sectorLight.shadow.camera.right = 90;
      sectorLight.shadow.camera.top = 90;
      sectorLight.shadow.camera.bottom = -90;
      sectorLight.shadow.camera.updateProjectionMatrix();
      mapContainer.add(sectorLight);
    }

    const hw = HALL_W / 2; // 3.0m

    // ---------------------------------------------------------
    // 1. CENTRAL + JUNCTION (SECURITY HUB) & BOOTH AT (0, 0)
    // ---------------------------------------------------------
    buildJunction(mapContainer, 0, 0, { N: true, S: true, E: true, W: true });
    buildCentralSecurityBooth(mapContainer, 0, 0);

    // ---------------------------------------------------------
    // 2. UPPER TRANSIT CORRIDOR -> SECTOR 1 ENTRANCE & ELEVATOR ACCESS
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, 0, -hw, 0, -7.6, MAT.stripeOrange, { W: true });
    buildHallSegment(mapContainer, 0, -7.6, 0, -18.0 + hw, MAT.stripeOrange);
    buildJunction(mapContainer, 0, -18.0, { N: true, S: true, E: true, W: true });
    buildHallSegment(mapContainer, 0, -18.0 - hw, 0, -34.0 + hw);

    // West branch off upper transit corridor (at Z = -18) -> Sector 1 Return Airlock
    buildHallSegment(mapContainer, -hw, -18.0, -23.6, -18.0);
    buildMetallicBlastDoor(
      mapContainer,
      -24.0,
      -18.0,
      Math.PI / 2,
      "SECTOR 1 CHECKPOINT",
      ["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"],
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("Returning to Sector 1...", "#38bdf8");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("Sector1", 32.0, 0.05, -51.0, Math.PI);
          }
        }, 900);
      }
    );

    // East branch off upper transit corridor (at Z = -18) -> Elevator Access Door (Level 3)
    buildHallSegment(mapContainer, hw, -18.0, 23.6, -18.0);
    addBox(mapContainer, 18.0, 0.02, 0.85, 13.5, 0.015, -18.0, MAT.hazardYellow, false, false);
    buildMetallicBlastDoor(
      mapContainer,
      24.0,
      -18.0,
      Math.PI / 2,
      "ELEVATOR ACCESS",
      ["level3card", "level4card", "level5card", "level6card", "OmniCard"],
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("LEVEL 3 ACCEPTED — Boarding Facility Elevator...", "#22c55e");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("elevator", 0, 0.05, 0, 0);
          }
        }, 900);
      }
    );

    // ---------------------------------------------------------
    // 3. NORTH T-JUNCTION (RESEARCH WING) AT (0, -34)
    // ---------------------------------------------------------
    buildJunction(mapContainer, 0, -34.0, { N: false, S: true, E: true, W: true }, MAT.stripeTeal);

    buildHallSegment(mapContainer, -hw, -34.0, -24.0, -34.0, MAT.stripeTeal);
    buildScientistLabsAndOffice(mapContainer, -24.0 - 11.0, -34.0);

    buildHallSegment(mapContainer, hw, -34.0, 24.0, -34.0);
    buildMTFArmory(mapContainer, 24.0 + 10.0, -34.0);

    // ---------------------------------------------------------
    // 4. EAST L-JUNCTION (STORAGE & SAMPLE WING) AT (+34, 0)
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, hw, 0, 34.0 - hw, 0, MAT.stripeTeal);
    buildJunction(mapContainer, 34.0, 0, { N: true, S: false, E: false, W: true }, MAT.stripeTeal);
    addBox(mapContainer, 5.2, 0.02, 0.35, 34.0, 0.015, 2.4, MAT.hazardYellow, false, false);
    addBox(mapContainer, 0.35, 0.02, 5.2, 36.4, 0.015, 0.0, MAT.hazardYellow, false, false);

    buildHallSegment(mapContainer, 34.0, -hw, 34.0, -10.0 + hw, MAT.stripeTeal);
    buildJunction(mapContainer, 34.0, -10.0, { N: true, S: true, E: true, W: false }, MAT.stripeTeal);

    buildBiologicalSampleLab(mapContainer, 34.0, -10.0 - hw - 6.0);
    buildSCP207Chamber(mapContainer, 34.0 + hw + 6.0, -10.0);

    // ---------------------------------------------------------
    // 5. SOUTH T-JUNCTION (CONTAINMENT WING) AT (0, +34)
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, 0, hw, 0, 34.0 - hw, MAT.stripeRed);
    buildJunction(mapContainer, 0, 34.0, { N: true, S: false, E: true, W: true }, MAT.stripeRed);

    buildHallSegment(mapContainer, -hw, 34.0, -22.0, 34.0);
    buildBreachShelter(mapContainer, -22.0 - 7.0, 34.0);

    buildHallSegment(mapContainer, hw, 34.0, 23.6, 34.0, MAT.stripeRed);
    buildSCP173ChamberAndBooth(mapContainer, 39.0, 34.0);
    // GrapeGreen Easter egg outside the South wall of the 173 Observation Booth (Z = 43.0)
    const eggGroup = new THREE.Group();
    eggGroup.name = "GrapeGreenEasterEgg";
    eggGroup.position.set(29.1, 0, 44.5);

    // Small ledge so you don't fall through the void while inspecting it
    addBox(eggGroup, 2.4, 0.25, 2.2, 0, -0.125, -0.3, MAT.darkTrim, true, false);

    // 3D Grape cluster + stem & leaf
    const grapeMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x581c87, emissiveIntensity: 0.28, roughness: 0.25 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.25, roughness: 0.45 });
    [
      [0, 0.28, 0], [-0.09, 0.24, 0.06], [0.09, 0.24, 0.06],
      [-0.08, 0.24, -0.07], [0.08, 0.24, -0.07], [-0.05, 0.14, 0.04],
      [0.05, 0.14, 0.04], [0, 0.14, -0.06], [0, 0.06, 0]
    ].forEach(([gx, gy, gz]) => {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), grapeMat);
      berry.position.set(-0.22 + gx, gy, gz);
      eggGroup.add(berry);
    });
    const stem = addCyl(eggGroup, 0.015, 0.02, 0.14, 8, -0.22, 0.38, 0, leafMat, false);
    stem.rotation.z = 0.2;
    const leaf = addBox(eggGroup, 0.14, 0.015, 0.09, -0.14, 0.40, 0.02, leafMat, false);
    leaf.rotation.z = -0.25;

    // Small clipboard next to the grape saying "grapegreen"
    const board = new THREE.Group();
    board.position.set(0.24, 0.03, 0.05);
    board.rotation.y = -0.35;
    addBox(board, 0.28, 0.02, 0.38, 0, 0, 0, MAT.woodDesk, false);
    addBox(board, 0.12, 0.035, 0.04, 0, 0.02, -0.16, MAT.chrome, false);

    const pc = document.createElement("canvas");
    pc.width = 256;
    pc.height = 340;
    const pctx = pc.getContext("2d");
    pctx.fillStyle = "#f8fafc";
    pctx.fillRect(0, 0, 256, 340);
    pctx.strokeStyle = "#22c55e";
    pctx.lineWidth = 8;
    pctx.strokeRect(8, 8, 240, 324);
    pctx.fillStyle = "#16a34a";
    pctx.font = "bold 32px monospace";
    pctx.textAlign = "center";
    pctx.fillText("grapegreen", 128, 110);
    pctx.fillStyle = "#334155";
    pctx.font = "bold 16px monospace";
    pctx.fillText("HELLO_its_me // v1.5", 128, 160);
    pctx.fillStyle = "#7e22ce";
    pctx.fillText("- Marcus", 128, 210);

    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.33),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pc) })
    );
    sheet.rotation.x = -Math.PI / 2;
    sheet.position.set(0, 0.012, 0.01);
    board.add(sheet);
    eggGroup.add(board);

    eggGroup.traverse((c) => {
      if (c.isMesh && c.geometry.parameters?.width !== 2.4) {
        c.userData.onInteract = () => {
          if (typeof window.showStatusToast === "function") {
            window.showStatusToast('🍇 Clipboard: "grapegreen // HELLO_its_me" - Marcus', "#a855f7");
          }
        };
      }
    });

    parent.add(eggGroup);
    // ---------------------------------------------------------
    // 6. WEST WING -> SECTOR 3 HEAVY CONTAINMENT CHECKPOINT
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, -hw, 0, -7.6, 0, MAT.stripeRed, { N: true });
    buildHallSegment(mapContainer, -7.6, 0, -25.6, 0, MAT.stripeRed);
    buildMetallicBlastDoor(
      mapContainer,
      -26.0,
      0,
      Math.PI / 2,
      "SECTOR 3 HEAVY CONTAINMENT",
      ["level4card", "level5card", "level6card", "OmniCard"],
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("LEVEL 4 ACCEPTED — Entering Sector 3...", "#22c55e");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("Sector3", 0, 0.05, 0, 0);
          }
        }, 900);
      }
    );

    // ---------------------------------------------------------
    // 7. IN-WALL & OVERHEAD CEILING CROUCH VENTILATION SYSTEM
    // ---------------------------------------------------------
    // Route 1 (West Outer Wall): Scientist Labs (-46, -34) -> Breach Shelter (-36, +34)
    buildCrouchVentTunnel(mapContainer, -46.0, -34.0, -49.0, -34.0, 0.0);
    buildCrouchVentCorner(mapContainer, -49.0, -34.0, { N: false, S: true, E: true, W: false }, 0.0);
    buildCrouchVentTunnel(mapContainer, -49.0, -34.0 + 0.77, -49.0, 34.0 - 0.77, 0.0);
    buildCrouchVentCorner(mapContainer, -49.0, 34.0, { N: true, S: false, E: true, W: false }, 0.0);
    buildCrouchVentTunnel(mapContainer, -49.0 + 0.77, 34.0, -36.0, 34.0, 0.0);

    // Route 2 (North & East Outer Perimeter Wall): Scientist Labs (-49, -34) -> MTF Armory (+44, -34) -> SCP-207 Storage (+49, -10)
    buildCrouchVentCorner(mapContainer, -49.0, -34.0, { N: true, S: true, E: true, W: false }, 0.0);
    buildCrouchVentTunnel(mapContainer, -49.0, -34.0 - 0.77, -49.0, -47.0 + 0.77, 0.0);
    buildCrouchVentCorner(mapContainer, -49.0, -47.0, { N: false, S: true, E: true, W: false }, 0.0);
    buildCrouchVentTunnel(mapContainer, -49.0 + 0.77, -47.0, 52.0 - 0.77, -47.0, 0.0);
    buildCrouchVentCorner(mapContainer, 52.0, -47.0, { N: false, S: true, E: false, W: true }, 0.0);
    buildCrouchVentTunnel(mapContainer, 52.0, -47.0 + 0.77, 52.0, -10.0 - 0.77, 0.0);
    buildCrouchVentTunnel(mapContainer, 44.0, -34.0, 52.0 - 0.77, -34.0, 0.0);
    buildCrouchVentCorner(mapContainer, 52.0, -10.0, { N: true, S: false, E: false, W: true }, 0.0);
    buildCrouchVentTunnel(mapContainer, 49.0, -10.0, 52.0 - 0.77, -10.0, 0.0);

    // ---------------------------------------------------------
    // 8. SPAWN SECTOR 2 STAFF, ROAMING HALLWAY SCIENTISTS, GUARDS & MTF
    // ---------------------------------------------------------
    if (typeof window.spawnNPC === "function") {
      // 2 Guards inside the recessed Central Security Booth
      window.spawnNPC("guard", -5.8, 0, -5.8, { name: "S2-Booth-Guard-1" });
      window.spawnNPC("guard", -4.8, 0, -5.0, { name: "S2-Booth-Guard-2" });

      // Corridor & Checkpoint Guards
      window.spawnNPC("guard", -18.0, 0, -18.0, { name: "S2-Checkpoint-Guard" });
      window.spawnNPC("guard", 18.0, 0, -18.0, { name: "S2-Elevator-Guard" });
      window.spawnNPC("guard", 18.0, 0, 34.0, { name: "S2-Containment-Guard" });

      // 3 Scientists inside the Research Labs + 1 inside SCP-173 Observation Booth behind glass!
      window.spawnNPC("scientest", -36.5, 0, -37.0, { name: "Dr. Kondraki" });
      window.spawnNPC("scientest", -31.5, 0, -31.0, { name: "Dr. Rights" });
      window.spawnNPC("scientest", -38.0, 0, -31.0, { name: "Dr. Dan" });
      window.spawnNPC("scientest", 27.5, 0, 40.2, { name: "Dr. Gears (173 Booth)" });

      // 4 Roaming Scientists patrolling the Sector 2 Hallways
      window.spawnNPC("scientest", 0.0, 0, -12.0, { name: "Dr. Glass (Transit)" });
      window.spawnNPC("scientest", -12.0, 0, -34.0, { name: "Dr. Clef (Research)" });
      window.spawnNPC("scientest", 18.0, 0, 0.0, { name: "Dr. Bridge (Sample Wing)" });
      window.spawnNPC("scientest", 0.0, 0, 14.0, { name: "Dr. Light (Containment)" });

      // 3 MTF Units
      window.spawnNPC("MTF", 33.0, 0, -36.0, { name: "NTF-Sergeant-1" });
      window.spawnNPC("MTF", 36.5, 0, -32.0, { name: "NTF-Trooper-2" });
      window.spawnNPC("MTF", 0.0, 0, 22.0, { name: "NTF-Patrol-3" });
    }

    // ---------------------------------------------------------
    // 9. DOOR, VENT GRATE & SCP-173 CELL CONTAINMENT LOCK HOOK
    // ---------------------------------------------------------
    function updateSector2Frame(dt) {
      if (typeof current_map !== "undefined" && current_map !== "Sector2") return;

           for (let i = 0; i < sector2Doors.length; i++) {
        const d = sector2Doors[i];
        if (d.isCabinetDoor) {
          const targetAngle = d.state.isOpen ? Math.PI * 0.62 : 0;
          d.state.leftPivot.rotation.y += (-targetAngle - d.state.leftPivot.rotation.y) * Math.min(1, dt * 8);
          d.state.rightPivot.rotation.y += (targetAngle - d.state.rightPivot.rotation.y) * Math.min(1, dt * 8);
        } else if (d.isRoomDoor) {
          const tx = d.state.isOpen ? d.state.openX : d.state.closedX;
          d.state.leafGroup.position.x += (tx - d.state.leafGroup.position.x) * Math.min(1, dt * 7);
        } else {
          const targetLeft = d.isOpen ? -2.45 : -0.85;
          const targetRight = d.isOpen ? 2.45 : 0.85;
          d.leftGroup.position.x += (targetLeft - d.leftGroup.position.x) * Math.min(1, dt * 4);
          d.rightGroup.position.x += (targetRight - d.rightGroup.position.x) * Math.min(1, dt * 4);
        }
      }

      for (let i = 0; i < sector2VentCovers.length; i++) {
        const v = sector2VentCovers[i];
        const targetRot = v.isOpen ? Math.PI * 0.62 : 0;
        v.pivot.rotation.x += (targetRot - v.pivot.rotation.x) * Math.min(1, dt * 8);
      }

      // Enforce hard containment lock on SCP-173 while the Inner Chamber Blast Door is closed
      if (scp173InnerDoorObj && typeof activeNPCs !== "undefined") {
        const innerOpen = !!scp173InnerDoorObj.isOpen;
        for (let i = 0; i < activeNPCs.length; i++) {
          const npc = activeNPCs[i];
          if (!npc || !npc.isSCP || npc.scpType !== "scp173" || !npc.cellBounds) continue;

          if (!innerOpen && npc.isContainedInCell) {
            npc.group.position.x = Math.max(npc.cellBounds.minX, Math.min(npc.cellBounds.maxX, npc.group.position.x));
            npc.group.position.z = Math.max(npc.cellBounds.minZ, Math.min(npc.cellBounds.maxZ, npc.group.position.z));
            npc.path = [];
            npc.attackCooldown = 0.5;
          } else if (innerOpen) {
            npc.isContainedInCell = false;
          }
        }
      }
    }

    if (typeof window.registerEngineFrameHook === "function") {
      window.registerEngineFrameHook(updateSector2Frame);
    }

    // ---------------------------------------------------------
    // 10. DEFAULT ENTRY SPAWN POINT (FROM SECTOR 1 CHECKPOINT)
    // ---------------------------------------------------------
    if (typeof window.setPlayerPosition === "function") {
      window.setPlayerPosition(-20.5, 0.05, -18.0, -Math.PI / 2);
    }
  };
})();
