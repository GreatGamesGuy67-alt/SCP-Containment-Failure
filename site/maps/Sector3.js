\/*=========================================================/
/=====[ MAPS / SECTOR3.JS - ULTRA HIGH-POLY MCZ/HCZ ]======/
/====[ Heavy Containment & Biohazard Wing - Site-19 ]======/
/=========================================================*/

(function () {
  "use strict";

  // =========================================================
  // 1. ARCHITECTURAL DIMENSIONS & KEYCARD CLEARANCE TIERS
  // =========================================================
  const HALL_W = 6.4;
  const HALL_H = 6.4; // Generous overhead clearance above 3.2m catwalks
  const CATWALK_Y = 3.2;

  const CARDS_L2 = ["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"];
  const CARDS_L3 = ["level3card", "level4card", "level5card", "level6card", "OmniCard"];
  const CARDS_L4 = ["level4card", "level5card", "level6card", "OmniCard"];

  let sector3Doors = [];
  let sector3Vents = [];
  let catwalkDecks = [];
  let atriumElevator = null;
  let scp999Trails = [];

  // =========================================================
  // 2. PROCEDURAL TEXTURES, SOBEL BUMPMAPS & ROOT PNG LOADERS
  // =========================================================
  function createFloorTileTexture(baseHex, groutHex, accentHex, repeatX, repeatZ) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Industrial stone/polymer micro-grain
    for (let i = 0; i < 2800; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)";
      ctx.fillRect(gx, gy, 3, 3);
    }

    // 4x4 beveled floor plates with recessed grout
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
        ctx.strokeRect(tx + 6, ty + 6, step - 12, step - 12);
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

    // Anisotropic brushed steel grain
    for (let y = 0; y < 512; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.07)";
      ctx.fillRect(0, y, 512, 1);
    }

    // Recessed armor seams & corner rivets
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 5;
    ctx.strokeRect(12, 12, 488, 488);
    ctx.strokeRect(32, 32, 448, 212);
    ctx.strokeRect(32, 268, 448, 212);

    ctx.fillStyle = "#cbd5e1";
    [22, 490].forEach((rx) => {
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

  function createFallbackWallCanvas() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.09)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 240);
    ctx.strokeRect(24, 24, 208, 96);
    ctx.strokeRect(24, 136, 208, 96);

    ctx.fillStyle = "#cbd5e1";
    [16, 240].forEach((rx) => {
      for (let ry = 20; ry <= 236; ry += 36) {
        ctx.beginPath();
        ctx.arc(rx, ry, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    return c;
  }

  function createFallbackGrateTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 246);

    ctx.fillStyle = "#475569";
    for (let x = 0; x < 256; x += 32) {
      ctx.fillRect(x, 0, 8, 256);
    }
    ctx.fillStyle = "#94a3b8";
    for (let y = 0; y < 256; y += 32) {
      ctx.fillRect(0, y, 256, 6);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function createBumpAndNormalMaps(sourceCanvas, strength = 2.8) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const srcData = sourceCanvas.getContext("2d").getImageData(0, 0, w, h).data;

    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = w;
    bumpCanvas.height = h;
    const bumpCtx = bumpCanvas.getContext("2d");
    const bumpImg = bumpCtx.createImageData(w, h);

    const normCanvas = document.createElement("canvas");
    normCanvas.width = w;
    normCanvas.height = h;
    const normCtx = normCanvas.getContext("2d");
    const normImg = normCtx.createImageData(w, h);

    const heightAt = (x, y) => {
      const wx = (x + w) % w;
      const wy = (y + h) % h;
      const idx = (wy * w + wx) * 4;
      return (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const lum = Math.round(heightAt(x, y) * 255);
        const outIdx = (y * w + x) * 4;
        bumpImg.data[outIdx] = lum;
        bumpImg.data[outIdx + 1] = lum;
        bumpImg.data[outIdx + 2] = lum;
        bumpImg.data[outIdx + 3] = 255;

        const tl = heightAt(x - 1, y - 1), t = heightAt(x, y - 1), tr = heightAt(x + 1, y - 1);
        const l = heightAt(x - 1, y),                              r = heightAt(x + 1, y);
        const bl = heightAt(x - 1, y + 1), b = heightAt(x, y + 1), br = heightAt(x + 1, y + 1);

        const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
        const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

        let nx = -dX * strength;
        let ny = -dY * strength;
        let nz = 1.0;
        const invLen = 1.0 / Math.hypot(nx, ny, nz);
        nx *= invLen;
        ny *= invLen;
        nz *= invLen;

        normImg.data[outIdx] = Math.round((nx * 0.5 + 0.5) * 255);
        normImg.data[outIdx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        normImg.data[outIdx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        normImg.data[outIdx + 3] = 255;
      }
    }

    bumpCtx.putImageData(bumpImg, 0, 0);
    normCtx.putImageData(normImg, 0, 0);

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.needsUpdate = true;

    const normalTex = new THREE.CanvasTexture(normCanvas);
    normalTex.wrapS = THREE.RepeatWrapping;
    normalTex.wrapT = THREE.RepeatWrapping;
    normalTex.minFilter = THREE.LinearMipmapLinearFilter;
    normalTex.magFilter = THREE.LinearFilter;
    normalTex.generateMipmaps = true;
    normalTex.needsUpdate = true;

    return { bumpTex, normalTex };
  }

  function loadPngWithMaps(paths, onReady, size = 256, bumpStrength = 2.8) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    let idx = 0;

    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      c.getContext("2d").drawImage(img, 0, 0, size, size);

      const colorTex = new THREE.CanvasTexture(c);
      colorTex.wrapS = THREE.RepeatWrapping;
      colorTex.wrapT = THREE.RepeatWrapping;
      colorTex.minFilter = THREE.LinearMipmapLinearFilter;
      colorTex.magFilter = THREE.LinearFilter;
      colorTex.generateMipmaps = true;
      colorTex.colorSpace = THREE.SRGBColorSpace;
      colorTex.needsUpdate = true;

      const { bumpTex, normalTex } = createBumpAndNormalMaps(c, bumpStrength);
      onReady(colorTex, bumpTex, normalTex);
    };

    img.onerror = () => {
      idx++;
      if (idx < paths.length) img.src = paths[idx];
    };

    img.src = paths[0];
  }

  const fallbackWallCanvas = createFallbackWallCanvas();
  const fallbackWallTex = new THREE.CanvasTexture(fallbackWallCanvas);
  fallbackWallTex.wrapS = THREE.RepeatWrapping;
  fallbackWallTex.wrapT = THREE.RepeatWrapping;
  const fallbackMaps = createBumpAndNormalMaps(fallbackWallCanvas, 2.8);
  const brushedMetalTex = createBrushedMetalTexture();

  const MAT = {
    floorTile: new THREE.MeshStandardMaterial({
      map: createFloorTileTexture("#1e2530", "#090d16", "rgba(148,163,184,0.16)", 2, 2),
      roughness: 0.45,
      metalness: 0.28
    }),
    labFloor: new THREE.MeshStandardMaterial({
      map: createFloorTileTexture("#e2e8f0", "#64748b", "rgba(56,189,248,0.22)", 5, 5),
      roughness: 0.25,
      metalness: 0.15
    }),
    wallPrimary: new THREE.MeshStandardMaterial({
      map: fallbackWallTex,
      bumpMap: fallbackMaps.bumpTex,
      bumpScale: 0.045,
      normalMap: fallbackMaps.normalTex,
      normalScale: new THREE.Vector2(1.35, 1.35),
      color: 0xffffff,
      roughness: 0.65,
      metalness: 0.22
    }),
    wallLower: new THREE.MeshStandardMaterial({
      map: fallbackWallTex,
      bumpMap: fallbackMaps.bumpTex,
      bumpScale: 0.045,
      normalMap: fallbackMaps.normalTex,
      normalScale: new THREE.Vector2(1.35, 1.35),
      color: 0x94a3b8,
      roughness: 0.68,
      metalness: 0.28
    }),
    ceiling: new THREE.MeshStandardMaterial({
      map: fallbackWallTex,
      bumpMap: fallbackMaps.bumpTex,
      bumpScale: 0.03,
      normalMap: fallbackMaps.normalTex,
      normalScale: new THREE.Vector2(1.1, 1.1),
      color: 0x64748b,
      roughness: 0.78,
      metalness: 0.22
    }),
    doorMetal: new THREE.MeshStandardMaterial({
      map: brushedMetalTex,
      color: 0x94a3b8,
      roughness: 0.24,
      metalness: 0.92
    }),
    doorDark: new THREE.MeshStandardMaterial({
      map: brushedMetalTex,
      color: 0x475569,
      roughness: 0.28,
      metalness: 0.88
    }),
    ventGalvanized: new THREE.MeshStandardMaterial({
      map: brushedMetalTex,
      color: 0x64748b,
      roughness: 0.30,
      metalness: 0.86
    }),
    grateCatwalk: new THREE.MeshStandardMaterial({
      map: createFallbackGrateTexture(),
      color: 0xcbd5e1,
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.32,
      metalness: 0.85
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.45,
      depthWrite: false
    }),
    airtightSteel: new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.94,
      metalness: 0.12
    }),
    darkBeam: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.82 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.95 }),
    hazardYellow: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xfacc15,
      emissiveIntensity: 0.3,
      roughness: 0.35
    }),
    stripeRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.3 }),
    stripeBio: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.38, metalness: 0.3 }),
    stripeAmber: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.3 }),
    victorianWood: new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.48, metalness: 0.08 }),
    victorianVelvet: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.82 }),
    emissiveTube: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    screenGlow: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    bioGlow: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
    alarmRed: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    amberGlow: new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  };

  loadPngWithMaps(["../assets/wall.png", "../../assets/wall.png", "/assets/wall.png", "assets/wall.png"], (col, bump, norm) => {
    [MAT.wallPrimary, MAT.wallLower].forEach((m) => {
      m.map = col;
      m.bumpMap = bump;
      m.bumpScale = 0.05;
      m.normalMap = norm;
      m.normalScale = new THREE.Vector2(1.4, 1.4);
      m.needsUpdate = true;
    });
  }, 256, 3.0);

  loadPngWithMaps(["../assets/ceiling.png", "../../assets/ceiling.png", "/assets/ceiling.png", "assets/ceiling.png"], (col, bump, norm) => {
    MAT.ceiling.color.setHex(0xffffff);
    MAT.ceiling.map = col;
    MAT.ceiling.bumpMap = bump;
    MAT.ceiling.bumpScale = 0.035;
    MAT.ceiling.normalMap = norm;
    MAT.ceiling.normalScale = new THREE.Vector2(1.15, 1.15);
    MAT.ceiling.needsUpdate = true;
  }, 256, 2.2);

  loadPngWithMaps(["../assets/catwalk_grate.png", "../../assets/catwalk_grate.png", "/assets/catwalk_grate.png", "assets/catwalk_grate.png", "../assets/grate_catwalk.png"], (col, bump) => {
    MAT.grateCatwalk.color.setHex(0xffffff);
    MAT.grateCatwalk.map = col;
    MAT.grateCatwalk.bumpMap = bump;
    MAT.grateCatwalk.bumpScale = 0.025;
    MAT.grateCatwalk.transparent = true;
    MAT.grateCatwalk.alphaTest = 0.35;
    MAT.grateCatwalk.needsUpdate = true;
  }, 256, 2.0);

  loadPngWithMaps(["../assets/glass.png", "../../assets/glass.png", "/assets/glass.png", "assets/glass.png"], (col) => {
    col.wrapS = THREE.ClampToEdgeWrapping;
    col.wrapT = THREE.ClampToEdgeWrapping;
    MAT.glass.color.setHex(0xffffff);
    MAT.glass.map = col;
    MAT.glass.transparent = true;
    MAT.glass.opacity = 0.52;
    MAT.glass.depthWrite = false;
    MAT.glass.needsUpdate = true;
  }, 256, 1.0);

  // =========================================================
  // 3. HIGH-POLY GEOMETRY, WALL, GLASS & SIGNAGE HELPERS
  // =========================================================
  function applyBoxUVTiling(geom, w, h, d, tileSize = 1.4) {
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
    if (mat === MAT.wallPrimary || mat === MAT.wallLower || mat === MAT.ceiling || mat === MAT.grateCatwalk) {
      applyBoxUVTiling(geom, w, h, d, mat === MAT.grateCatwalk ? 1.2 : 1.5);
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

  function addTiledFloor(parent, w, d, cx, cz, baseMat, yTop = 0.0, tileSize = 2.8) {
    const mat = baseMat.clone();
    if (mat.map) {
      mat.map = mat.map.clone();
      mat.map.needsUpdate = true;
      mat.map.repeat.set(Math.max(1, w / tileSize), Math.max(1, d / tileSize));
    }
    return addBox(parent, w, 0.4, d, cx, yTop - 0.2, cz, mat, true, false);
  }

  function addIndustrialWall(parent, len, h, x, z, isNS, stripeMat = MAT.stripeRed, inwardSign = 1, yBase = 0) {
    if (isNS) {
      addBox(parent, 0.44, 1.45, len, x, yBase + 0.725, z, MAT.wallLower, true);
      addBox(parent, 0.48, 0.22, len, x + inwardSign * 0.02, yBase + 1.56, z, stripeMat, false);
      addBox(parent, 0.44, h - 1.67, len, x, yBase + 1.67 + (h - 1.67) / 2, z, MAT.wallPrimary, true);
      addBox(parent, 0.14, 0.14, len, x + inwardSign * 0.25, yBase + 2.65, z, MAT.darkBeam, false);
      addBox(parent, 0.09, 0.22, len, x + inwardSign * 0.24, yBase + 0.11, z, MAT.darkBeam, false);
      const conduit = addCyl(parent, 0.032, 0.032, len, 10, x + inwardSign * 0.25, yBase + 2.82, z, MAT.chrome, false);
      conduit.rotation.x = Math.PI / 2;
    } else {
      addBox(parent, len, 1.45, 0.44, x, yBase + 0.725, z, MAT.wallLower, true);
      addBox(parent, len, 0.22, 0.48, x, yBase + 1.56, z + inwardSign * 0.02, stripeMat, false);
      addBox(parent, len, h - 1.67, 0.44, x, yBase + 1.67 + (h - 1.67) / 2, z, MAT.wallPrimary, true);
      addBox(parent, len, 0.14, 0.14, x, yBase + 2.65, z + inwardSign * 0.25, MAT.darkBeam, false);
      addBox(parent, len, 0.22, 0.09, x, yBase + 0.11, z + inwardSign * 0.24, MAT.darkBeam, false);
      const conduit = addCyl(parent, 0.032, 0.032, len, 10, x, yBase + 2.82, z + inwardSign * 0.25, MAT.chrome, false);
      conduit.rotation.z = Math.PI / 2;
    }
  }

  function addReinforcedGlassPane(parent, span, glassH, x, yCenter, z, isNS, solid = true) {
    const panels = Math.max(1, Math.round(span / 2.2));
    const step = span / panels;
    if (isNS) {
      addBox(parent, 0.24, 0.10, span, x, yCenter - glassH / 2, z, MAT.chrome, false);
      addBox(parent, 0.24, 0.10, span, x, yCenter + glassH / 2, z, MAT.chrome, false);
      addBox(parent, 0.08, glassH, span, x, yCenter, z, MAT.glass, solid, false);
      for (let i = 0; i <= panels; i++) {
        addBox(parent, 0.22, glassH, 0.12, x, yCenter, z - span / 2 + i * step, MAT.darkBeam, false);
      }
    } else {
      addBox(parent, span, 0.10, 0.24, x, yCenter - glassH / 2, z, MAT.chrome, false);
      addBox(parent, span, 0.10, 0.24, x, yCenter + glassH / 2, z, MAT.chrome, false);
      addBox(parent, span, glassH, 0.08, x, yCenter, z, MAT.glass, solid, false);
      for (let i = 0; i <= panels; i++) {
        addBox(parent, 0.12, glassH, 0.22, x - span / 2 + i * step, yCenter, z, MAT.darkBeam, false);
      }
    }
  }

  function makeSignPlane(parent, text, subtext, accentHex, w, h, x, y, z, rotY) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 500, 180);
    ctx.fillStyle = accentHex;
    ctx.font = "bold 34px monospace";
    ctx.textAlign = "center";
    ctx.fillText(text, 256, 82);
    if (subtext) {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 20px monospace";
      ctx.fillText(subtext, 256, 138);
    }
    const tex = new THREE.CanvasTexture(c);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    parent.add(mesh);
    return mesh;
  }

  // =========================================================
  // 4. POCKET-SLIDING VENT GRATES & CROUCH VENT TUNNELS
  // =========================================================
  function buildSlidingVentGrate(parent, x, z, rotY, ventLabel) {
    const cutW = 1.54;
    const cutH = 1.32;

    const frame = new THREE.Group();
    frame.position.set(x, 0, z);
    frame.rotation.y = rotY;

    // Chrome perimeter vent collar & recessed slide track
    addBox(frame, cutW + 0.18, 0.08, 0.46, 0, cutH + 0.04, 0, MAT.chrome, false);
    addBox(frame, 0.08, cutH, 0.46, -cutW / 2 - 0.04, cutH / 2, 0, MAT.chrome, false);
    addBox(frame, 0.08, cutH, 0.46, cutW / 2 + 0.04, cutH / 2, 0, MAT.chrome, false);

    // Pocket-sliding louvered steel grate (slides sideways into the wall pocket)
    const grateSlide = new THREE.Group();
    grateSlide.position.set(0, 0, 0);

    addBox(grateSlide, cutW - 0.04, cutH - 0.04, 0.08, 0, cutH / 2, 0, MAT.doorDark, true);
    for (let sy = 0.16; sy <= cutH - 0.16; sy += 0.14) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(cutW - 0.18, 0.032, 0.12), MAT.chrome);
      louver.position.set(0, sy, 0);
      louver.rotation.x = 0.38;
      grateSlide.add(louver);
    }
    const latch = addBox(grateSlide, 0.10, 0.28, 0.14, -cutW / 2 + 0.16, cutH / 2, 0, MAT.screenGlow, false, false);

    const ventState = {
      slideGroup: grateSlide,
      latch: latch,
      isOpen: false
    };

    const toggleVent = () => {
      ventState.isOpen = !ventState.isOpen;
      latch.material = ventState.isOpen ? MAT.bioGlow : MAT.screenGlow;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(
          ventState.isOpen
            ? `Vent grate slid OPEN (${ventLabel}) — Press [C] to crouch inside!`
            : `Vent grate slid CLOSED (${ventLabel}).`,
          "#38bdf8"
        );
      }
    };

    grateSlide.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = toggleVent;
    });

    frame.add(grateSlide);
    sector3Vents.push(ventState);
    parent.add(frame);
    return ventState;
  }

  function addWallWithSlidingVent(parent, len, h, wallCoord, centerCoord, cutoutCoord, isNS, stripeMat, inwardSign, ventLabel) {
    const cutW = 1.54;
    const cutH = 1.32;
    const halfLen = len / 2;
    const minC = centerCoord - halfLen;
    const maxC = centerCoord + halfLen;
    const leftLen = Math.max(0, (cutoutCoord - cutW / 2) - minC);
    const rightLen = Math.max(0, maxC - (cutoutCoord + cutW / 2));

    if (leftLen > 0.05) {
      const lc = minC + leftLen / 2;
      addIndustrialWall(parent, leftLen, h, isNS ? wallCoord : lc, isNS ? lc : wallCoord, isNS, stripeMat, inwardSign);
    }
    if (rightLen > 0.05) {
      const rc = maxC - rightLen / 2;
      addIndustrialWall(parent, rightLen, h, isNS ? wallCoord : rc, isNS ? rc : wallCoord, isNS, stripeMat, inwardSign);
    }

    const headerH = h - cutH;
    const headerY = cutH + headerH / 2;
    if (isNS) {
      addBox(parent, 0.48, 0.22, cutW, wallCoord + inwardSign * 0.02, 1.56, cutoutCoord, stripeMat, false);
      addBox(parent, 0.44, headerH, cutW, wallCoord, headerY, cutoutCoord, MAT.wallPrimary, true);
      buildSlidingVentGrate(parent, wallCoord, cutoutCoord, inwardSign > 0 ? Math.PI / 2 : -Math.PI / 2, ventLabel);
    } else {
      addBox(parent, cutW, 0.22, 0.48, cutoutCoord, 1.56, wallCoord + inwardSign * 0.02, stripeMat, false);
      addBox(parent, cutW, headerH, 0.44, cutoutCoord, headerY, wallCoord, MAT.wallPrimary, true);
      buildSlidingVentGrate(parent, cutoutCoord, wallCoord, inwardSign > 0 ? 0 : Math.PI, ventLabel);
    }
  }

  function buildCrouchVentTunnel(parent, x1, z1, x2, z2, yFloor = 0.0) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isNS = Math.abs(dz) >= Math.abs(dx);
    const ductW = 1.58;
    const ductH = 1.32;

    if (isNS) {
      addBox(parent, ductW, 0.14, len, cx, yFloor - 0.07, cz, MAT.ventGalvanized, true, false);
      addBox(parent, ductW + 0.28, 0.20, len, cx, yFloor + ductH + 0.10, cz, MAT.ventGalvanized, true, false);
      addBox(parent, 0.16, ductH + 0.20, len, cx - ductW / 2 - 0.08, yFloor + (ductH + 0.20) / 2, cz, MAT.ventGalvanized, true);
      addBox(parent, 0.16, ductH + 0.20, len, cx + ductW / 2 + 0.08, yFloor + (ductH + 0.20) / 2, cz, MAT.ventGalvanized, true);

      for (let z = Math.min(z1, z2) + 1.6; z <= Math.max(z1, z2) - 1.0; z += 3.2) {
        addBox(parent, ductW - 0.06, 0.04, 0.12, cx, yFloor + ductH - 0.02, z, MAT.darkBeam, false);
        addBox(parent, 0.45, 0.02, 0.08, cx, yFloor + ductH - 0.01, z + 1.3, MAT.amberGlow, false, false);
      }
    } else {
      addBox(parent, len, 0.14, ductW, cx, yFloor - 0.07, cz, MAT.ventGalvanized, true, false);
      addBox(parent, len, 0.20, ductW + 0.28, cx, yFloor + ductH + 0.10, cz, MAT.ventGalvanized, true, false);
      addBox(parent, len, ductH + 0.20, 0.16, cx, yFloor + (ductH + 0.20) / 2, cz - ductW / 2 - 0.08, MAT.ventGalvanized, true);
      addBox(parent, len, ductH + 0.20, 0.16, cx, yFloor + (ductH + 0.20) / 2, cz + ductW / 2 + 0.08, MAT.ventGalvanized, true);

      for (let x = Math.min(x1, x2) + 1.6; x <= Math.max(x1, x2) - 1.0; x += 3.2) {
        addBox(parent, 0.12, 0.04, ductW - 0.06, x, yFloor + ductH - 0.02, cz, MAT.darkBeam, false);
        addBox(parent, 0.08, 0.02, 0.45, x + 1.3, yFloor + ductH - 0.01, cz, MAT.amberGlow, false, false);
      }
    }
  }

  function buildCrouchVentElbow(parent, cx, cz, openDirs, yFloor = 0.0) {
    const ductW = 1.58;
    const ductH = 1.32;
    const hw = ductW / 2;
    addBox(parent, ductW, 0.14, ductW, cx, yFloor - 0.07, cz, MAT.ventGalvanized, true, false);
    addBox(parent, ductW + 0.32, 0.20, ductW + 0.32, cx, yFloor + ductH + 0.10, cz, MAT.ventGalvanized, true, false);
    addBox(parent, 0.45, 0.02, 0.45, cx, yFloor + ductH - 0.01, cz, MAT.amberGlow, false, false);

    if (!openDirs.N) addBox(parent, ductW + 0.32, ductH + 0.20, 0.16, cx, yFloor + (ductH + 0.20) / 2, cz - hw - 0.08, MAT.ventGalvanized, true);
    if (!openDirs.S) addBox(parent, ductW + 0.32, ductH + 0.20, 0.16, cx, yFloor + (ductH + 0.20) / 2, cz + hw + 0.08, MAT.ventGalvanized, true);
    if (!openDirs.W) addBox(parent, 0.16, ductH + 0.20, ductW + 0.32, cx - hw - 0.08, yFloor + (ductH + 0.20) / 2, cz, MAT.ventGalvanized, true);
    if (!openDirs.E) addBox(parent, 0.16, ductH + 0.20, ductW + 0.32, cx + hw + 0.08, yFloor + (ductH + 0.20) / 2, cz, MAT.ventGalvanized, true);
  }

  // =========================================================
  // 5. WALL-SIDE CATWALKS, CAGED LADDERS & T-JUNCTION PROPS
  // =========================================================
  function registerWalkableCatwalkDeck(minX, maxX, minZ, maxZ, deckY) {
    catwalkDecks.push({
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minZ: Math.min(minZ, maxZ),
      maxZ: Math.max(minZ, maxZ),
      deckY: deckY
    });
  }

  function buildCatwalkBridge(parent, x1, z1, x2, z2, yDeck = CATWALK_Y, width = 2.0, wallSide = null) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isNS = Math.abs(dz) >= Math.abs(dx);
    const hw = width / 2;

    if (isNS) {
      registerWalkableCatwalkDeck(cx - hw + 0.08, cx + hw - 0.08, Math.min(z1, z2), Math.max(z1, z2), yDeck);
      addBox(parent, width, 0.14, len, cx, yDeck - 0.07, cz, MAT.grateCatwalk, true, true);

      if (wallSide === "W" || wallSide === "E") {
        const signDir = wallSide === "W" ? -1 : 1;
        for (let z = Math.min(z1, z2) + 0.8; z <= Math.max(z1, z2) - 0.5; z += 2.6) {
          addBox(parent, width - 0.15, 0.12, 0.10, cx, yDeck - 0.18, z, MAT.darkBeam, false);
          const strut = addBox(parent, 0.10, 0.85, 0.10, cx + signDir * (hw - 0.35), yDeck - 0.50, z, MAT.darkBeam, false);
          strut.rotation.z = signDir * 0.55;
        }
      }

      [
        { ox: -hw + 0.06, side: "W" },
        { ox: hw - 0.06, side: "E" }
      ].forEach(({ ox, side }) => {
        addBox(parent, 0.10, 0.20, len, cx + ox, yDeck - 0.15, cz, MAT.darkBeam, false);
        addBox(parent, 0.05, 0.14, len, cx + ox, yDeck + 0.07, cz, MAT.hazardYellow, false, false);
        if (wallSide !== side) {
          addBox(parent, 0.05, 0.05, len, cx + ox, yDeck + 1.05, cz, MAT.chrome, true, false);
          addBox(parent, 0.04, 0.04, len, cx + ox, yDeck + 0.55, cz, MAT.chrome, false, false);
          for (let z = Math.min(z1, z2); z <= Math.max(z1, z2) + 0.05; z += 2.2) {
            addBox(parent, 0.05, 1.08, 0.05, cx + ox, yDeck + 0.54, z, MAT.darkBeam, false);
          }
        }
      });
    } else {
      registerWalkableCatwalkDeck(Math.min(x1, x2), Math.max(x1, x2), cz - hw + 0.08, cz + hw - 0.08, yDeck);
      addBox(parent, len, 0.14, width, cx, yDeck - 0.07, cz, MAT.grateCatwalk, true, true);

      if (wallSide === "N" || wallSide === "S") {
        const signDir = wallSide === "N" ? -1 : 1;
        for (let x = Math.min(x1, x2) + 0.8; x <= Math.max(x1, x2) - 0.5; x += 2.6) {
          addBox(parent, 0.10, 0.12, width - 0.15, x, yDeck - 0.18, cz, MAT.darkBeam, false);
          const strut = addBox(parent, 0.10, 0.85, 0.10, x, yDeck - 0.50, cz + signDir * (hw - 0.35), MAT.darkBeam, false);
          strut.rotation.x = -signDir * 0.55;
        }
      }

      [
        { oz: -hw + 0.06, side: "N" },
        { oz: hw - 0.06, side: "S" }
      ].forEach(({ oz, side }) => {
        addBox(parent, len, 0.20, 0.10, cx, yDeck - 0.15, cz + oz, MAT.darkBeam, false);
        addBox(parent, len, 0.14, 0.05, cx, yDeck + 0.07, cz + oz, MAT.hazardYellow, false, false);
        if (wallSide !== side) {
          addBox(parent, len, 0.05, 0.05, cx, yDeck + 1.05, cz + oz, MAT.chrome, true, false);
          addBox(parent, len, 0.04, 0.04, cx, yDeck + 0.55, cz + oz, MAT.chrome, false, false);
          for (let x = Math.min(x1, x2); x <= Math.max(x1, x2) + 0.05; x += 2.2) {
            addBox(parent, 0.05, 1.08, 0.05, x, yDeck + 0.54, cz + oz, MAT.darkBeam, false);
          }
        }
      });
    }
  }

  function buildCagedLadder(parent, x, z, rotY, yBottom = 0, yTop = CATWALK_Y) {
    const ladder = new THREE.Group();
    ladder.position.set(x, 0, z);
    ladder.rotation.y = rotY;
    const h = yTop - yBottom;

    addBox(ladder, 0.06, h + 1.1, 0.08, -0.28, yBottom + (h + 1.1) / 2, 0, MAT.hazardYellow, false);
    addBox(ladder, 0.06, h + 1.1, 0.08, 0.28, yBottom + (h + 1.1) / 2, 0, MAT.hazardYellow, false);

    for (let ry = yBottom + 0.3; ry <= yTop + 0.2; ry += 0.32) {
      const rung = addCyl(ladder, 0.02, 0.02, 0.56, 10, 0, ry, 0, MAT.chrome, false);
      rung.rotation.z = Math.PI / 2;
    }

    for (let cy = Math.max(yBottom + 1.8, 2.0); cy <= yTop + 1.0; cy += 0.65) {
      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.02, 8, 16, Math.PI * 1.25),
        MAT.hazardYellow
      );
      hoop.rotation.x = Math.PI / 2;
      hoop.rotation.z = -Math.PI * 0.12;
      hoop.position.set(0, cy, -0.32);
      ladder.add(hoop);
    }

    const climbZone = addBox(ladder, 0.90, h + 0.6, 0.90, 0, yBottom + h / 2, -0.20, MAT.darkBeam, false, false);
    climbZone.material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false });
    climbZone.userData.onInteract = () => {
      const goingUp = (typeof Player_Y !== "undefined" ? Player_Y : 0) < (yBottom + yTop) * 0.5;
      const destY = goingUp ? yTop + 0.04 : yBottom + 0.05;
      const forwardOffset = goingUp ? 1.05 : -1.05;
      const wx = x + Math.sin(rotY) * forwardOffset;
      const wz = z + Math.cos(rotY) * forwardOffset;
      if (typeof window.setPlayerPosition === "function") {
        window.setPlayerPosition(wx, destY, wz, Player_Yaw || 0);
      }
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(goingUp ? "Climbed onto Upper Catwalk." : "Descended to Main Deck.", "#38bdf8");
      }
    };

    parent.add(ladder);
  }

  function buildTJunctionProps(parent, cx, cz, wallSide) {
    const hw = HALL_W / 2;
    let wx = cx;
    let wz = cz;
    let rotY = 0;

    if (wallSide === "N") {
      wz = cz - hw + 0.06;
      rotY = 0;
    } else if (wallSide === "S") {
      wz = cz + hw - 0.06;
      rotY = Math.PI;
    } else if (wallSide === "W") {
      wx = cx - hw + 0.06;
      rotY = Math.PI / 2;
    } else {
      wx = cx + hw - 0.06;
      rotY = -Math.PI / 2;
    }

    const propGroup = new THREE.Group();
    propGroup.position.set(wx, 0, wz);
    propGroup.rotation.y = rotY;

    // Electrical junction box
    addBox(propGroup, 0.72, 0.92, 0.24, -1.1, 1.45, 0.12, MAT.darkBeam, true);
    addBox(propGroup, 0.64, 0.84, 0.04, -1.1, 1.45, 0.25, MAT.chrome, false);
    addBox(propGroup, 0.12, 0.08, 0.04, -1.25, 1.72, 0.27, MAT.bioGlow, false, false);
    addBox(propGroup, 0.12, 0.08, 0.04, -1.05, 1.72, 0.27, MAT.hazardYellow, false, false);
    addCyl(propGroup, 0.035, 0.035, 2.8, 10, -1.1, 3.2, 0.10, MAT.chrome, false);

    // Wall-mounted fire extinguisher
    addBox(propGroup, 0.28, 0.72, 0.06, 1.1, 1.25, 0.03, MAT.chrome, false);
    addCyl(propGroup, 0.095, 0.095, 0.54, 18, 1.1, 1.22, 0.14, MAT.stripeRed, false);
    addCyl(propGroup, 0.04, 0.095, 0.08, 16, 1.1, 1.53, 0.14, MAT.stripeRed, false);
    addBox(propGroup, 0.14, 0.06, 0.06, 1.1, 1.60, 0.14, MAT.darkBeam, false);

    // Convex corner security mirror
    addCyl(propGroup, 0.025, 0.025, 0.36, 10, 0, 3.35, 0.18, MAT.darkBeam, false).rotation.x = Math.PI / 2;
    const mirrorRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 24), MAT.hazardYellow);
    mirrorRim.position.set(0, 3.35, 0.36);
    mirrorRim.rotation.x = 0.35;
    const mirrorDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.41, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.35),
      MAT.chrome
    );
    mirrorDome.position.set(0, 3.35, 0.16);
    mirrorDome.rotation.x = Math.PI / 2 + 0.35;
    propGroup.add(mirrorRim, mirrorDome);

    parent.add(propGroup);
  }

  // =========================================================
  // 6. MODULAR CORRIDORS, JUNCTIONS, DOORS & GUARD BOOTH
  // =========================================================
  function buildHallSegment(parent, x1, z1, x2, z2, stripeMat = MAT.stripeRed, skipWalls = {}, hallH = HALL_H) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isNS = Math.abs(dz) >= Math.abs(dx);
    const hw = HALL_W / 2;

    if (isNS) {
      addTiledFloor(parent, HALL_W, len, cx, cz, MAT.floorTile, 0, 2.6);
      addBox(parent, HALL_W, 0.35, len, cx, hallH + 0.175, cz, MAT.ceiling, true, false);
      addBox(parent, 0.24, 0.015, len, cx, 0.008, cz, stripeMat, false, false);

      if (!skipWalls.W) addIndustrialWall(parent, len, hallH, cx - hw - 0.22, cz, true, stripeMat, 1);
      if (!skipWalls.E) addIndustrialWall(parent, len, hallH, cx + hw + 0.22, cz, true, stripeMat, -1);

      [-hw + 0.38, hw - 0.38].forEach((px) => {
        const pipe = addCyl(parent, 0.10, 0.10, len, 14, cx + px, hallH - 0.42, cz, MAT.chrome, false);
        pipe.rotation.x = Math.PI / 2;
      });

      for (let z = Math.min(z1, z2) + 2.8; z <= Math.max(z1, z2) - 2.0; z += 5.6) {
        addBox(parent, HALL_W, 0.28, 0.36, cx, hallH - 0.14, z, MAT.darkBeam, false);
        if (!skipWalls.W) addBox(parent, 0.22, hallH - 0.28, 0.36, cx - hw + 0.1, (hallH - 0.28) / 2, z, MAT.darkBeam, false);
        if (!skipWalls.E) addBox(parent, 0.22, hallH - 0.28, 0.36, cx + hw - 0.1, (hallH - 0.28) / 2, z, MAT.darkBeam, false);
        addBox(parent, 2.5, 0.06, 0.32, cx, hallH - 0.03, z + 1.8, MAT.emissiveTube, false, false);
      }
    } else {
      addTiledFloor(parent, len, HALL_W, cx, cz, MAT.floorTile, 0, 2.6);
      addBox(parent, len, 0.35, HALL_W, cx, hallH + 0.175, cz, MAT.ceiling, true, false);
      addBox(parent, len, 0.015, 0.24, cx, 0.008, cz, stripeMat, false, false);

      if (!skipWalls.N) addIndustrialWall(parent, len, hallH, cx, cz - hw - 0.22, false, stripeMat, 1);
      if (!skipWalls.S) addIndustrialWall(parent, len, hallH, cx, cz + hw + 0.22, false, stripeMat, -1);

      [-hw + 0.38, hw - 0.38].forEach((pz) => {
        const pipe = addCyl(parent, 0.10, 0.10, len, 14, cx, hallH - 0.42, cz + pz, MAT.chrome, false);
        pipe.rotation.z = Math.PI / 2;
      });

      for (let x = Math.min(x1, x2) + 2.8; x <= Math.max(x1, x2) - 2.0; x += 5.6) {
        addBox(parent, 0.36, 0.28, HALL_W, x, hallH - 0.14, cz, MAT.darkBeam, false);
        if (!skipWalls.N) addBox(parent, 0.36, hallH - 0.28, 0.22, x, (hallH - 0.28) / 2, cz - hw + 0.1, MAT.darkBeam, false);
        if (!skipWalls.S) addBox(parent, 0.36, hallH - 0.28, 0.22, x, (hallH - 0.28) / 2, cz + hw - 0.1, MAT.darkBeam, false);
        addBox(parent, 0.32, 0.06, 2.5, x + 1.8, hallH - 0.03, cz, MAT.emissiveTube, false, false);
      }
    }
  }

  function buildJunction(parent, cx, cz, openDirs, stripeMat = MAT.stripeRed, size = HALL_W, height = HALL_H) {
    const hw = size / 2;
    addTiledFloor(parent, size, size, cx, cz, MAT.floorTile, 0, 2.6);
    addBox(parent, size, 0.35, size, cx, height + 0.175, cz, MAT.ceiling, true, false);
    addBox(parent, size * 0.45, 0.08, size * 0.45, cx, height - 0.04, cz, MAT.emissiveTube, false, false);

    [
      [-hw - 0.22, -hw - 0.22],
      [hw + 0.22, -hw - 0.22],
      [-hw - 0.22, hw + 0.22],
      [hw + 0.22, hw + 0.22]
    ].forEach(([ox, oz]) => {
      addBox(parent, 0.62, height, 0.62, cx + ox, height / 2, cz + oz, MAT.darkBeam, true);
      addBox(parent, 0.72, 0.25, 0.72, cx + ox, 0.125, cz + oz, MAT.chrome, false);
    });

    if (!openDirs.N) addIndustrialWall(parent, size, height, cx, cz - hw - 0.22, false, stripeMat, 1);
    if (!openDirs.S) addIndustrialWall(parent, size, height, cx, cz + hw + 0.22, false, stripeMat, -1);
    if (!openDirs.W) addIndustrialWall(parent, size, height, cx - hw - 0.22, cz, true, stripeMat, 1);
    if (!openDirs.E) addIndustrialWall(parent, size, height, cx + hw + 0.22, cz, true, stripeMat, -1);
  }

  // Hydraulic Blast Door (toggles open/close & auto-closes after timer)
  function buildHydraulicBlastDoor(parent, x, z, rotY, labelText, requiredCards, onAuthorizedOpen, autoClose = true) {
    const gate = new THREE.Group();
    gate.position.set(x, 0, z);
    gate.rotation.y = rotY;

    addBox(gate, 1.55, HALL_H, 0.85, -2.42, HALL_H / 2, 0, MAT.wallPrimary, true);
    addBox(gate, 1.55, HALL_H, 0.85, 2.42, HALL_H / 2, 0, MAT.wallPrimary, true);
    addBox(gate, HALL_W, HALL_H - 3.45, 0.88, 0, 3.45 + (HALL_H - 3.45) / 2, 0, MAT.darkBeam, true);
    addBox(gate, 3.6, 0.04, 0.90, 0, 0.02, 0, MAT.hazardYellow, false, false);

    const beacon1 = addCyl(gate, 0.14, 0.16, 0.22, 14, -1.6, 3.65, 0.45, MAT.alarmRed, false, false);
    const beacon2 = addCyl(gate, 0.14, 0.16, 0.22, 14, 1.6, 3.65, -0.45, MAT.alarmRed, false, false);

    const buildLeaf = (sideSign) => {
      const leaf = new THREE.Group();
      leaf.position.set(sideSign * 0.85, 0, 0);
       addBox(leaf, 1.70, 3.42, 0.22, 0, 1.71, 0, MAT.doorMetal, true);
   addBox(leaf, 1.42, 1.30, 0.26, 0, 2.50, 0, MAT.doorDark, false);
   addBox(leaf, 1.42, 1.18, 0.26, 0, 0.88, 0, MAT.doorDark, false);
   addBox(leaf, 1.60, 0.08, 0.28, 0, 1.71, 0, MAT.hazardYellow, false, false);
      const piston = addCyl(leaf, 0.055, 0.055, 0.85, 14, -sideSign * 0.45, 2.5, 0, MAT.chrome, false);
      piston.rotation.z = Math.PI / 2;
      return leaf;
    };

    const leftLeaf = buildLeaf(-1);
    const rightLeaf = buildLeaf(1);
    gate.add(leftLeaf, rightLeaf);

    addBox(gate, 0.36, 1.32, 0.36, 2.35, 0.66, 0.72, MAT.darkBeam, true);
    const scr1 = addBox(gate, 0.24, 0.32, 0.05, 2.35, 1.14, 0.91, MAT.hazardYellow, false, false);
    addBox(gate, 0.36, 1.32, 0.36, -2.35, 0.66, -0.72, MAT.darkBeam, true);
    const scr2 = addBox(gate, 0.24, 0.32, 0.05, -2.35, 1.14, -0.91, MAT.hazardYellow, false, false);

    makeSignPlane(gate, labelText, `REQ: ${requiredCards[0].toUpperCase()}`, "#facc15", 3.5, 0.85, 0, 4.10, 0.46, 0);
    makeSignPlane(gate, labelText, `REQ: ${requiredCards[0].toUpperCase()}`, "#facc15", 3.5, 0.85, 0, 4.10, -0.46, Math.PI);

    const doorObj = {
      leftGroup: leftLeaf,
      rightGroup: rightLeaf,
      isOpen: false,
      timer: 0,
      autoClose: autoClose,
      scr1: scr1,
      scr2: scr2,
      beacon1: beacon1,
      beacon2: beacon2
    };

    const toggleDoor = () => {
      const held = typeof hotbar_items !== "undefined" && typeof item_held !== "undefined" ? hotbar_items[item_held] : null;
      const owned = [
        ...(typeof hotbar_items !== "undefined" ? hotbar_items : []),
        ...(typeof invetory !== "undefined" ? invetory : [])
      ];
      const allowed = new Set(requiredCards);
      if (!allowed.has(held) && !owned.some((it) => allowed.has(it))) {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(`ACCESS DENIED: Requires ${requiredCards[0]}!`, "#ef4444");
        }
        return;
      }

      doorObj.isOpen = !doorObj.isOpen;
      doorObj.timer = doorObj.isOpen && doorObj.autoClose ? 5.5 : 0;
      scr1.material = doorObj.isOpen ? MAT.bioGlow : MAT.hazardYellow;
      scr2.material = doorObj.isOpen ? MAT.bioGlow : MAT.hazardYellow;
      beacon1.material = doorObj.isOpen ? MAT.bioGlow : MAT.alarmRed;
      beacon2.material = doorObj.isOpen ? MAT.bioGlow : MAT.alarmRed;

      if (doorObj.isOpen && typeof onAuthorizedOpen === "function") {
        onAuthorizedOpen();
      }
    };

    gate.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = toggleDoor;
    });

    sector3Doors.push(doorObj);
    parent.add(gate);
    return doorObj;
  }

  // Standard Brushed-Steel Corridor Door (Level 2 Keycard, no "choke door" label)
  function buildRandomHallDoor(parent, x, z, rotY, doorTitle, bonusItem, crateX, crateZ) {
    const doorway = new THREE.Group();
    doorway.position.set(x, 0, z);
    doorway.rotation.y = rotY;

    addBox(doorway, 2.2, HALL_H, 0.52, -2.1, HALL_H / 2, 0, MAT.wallPrimary, true);
    addBox(doorway, 2.2, HALL_H, 0.52, 2.1, HALL_H / 2, 0, MAT.wallPrimary, true);
    addBox(doorway, 2.0, HALL_H - 3.0, 0.52, 0, 3.0 + (HALL_H - 3.0) / 2, 0, MAT.darkBeam, true);
    addBox(doorway, 2.1, 0.04, 0.54, 0, 0.02, 0, MAT.chrome, false);

    // Brushed Steel Sliding Door Leaf with Armor Panels, Frosted Viewport & Chrome Push-Bar
    const leafGroup = new THREE.Group();
    addBox(leafGroup, 2.0, 2.98, 0.16, 0, 1.49, 0, MAT.doorMetal, true);
    addBox(leafGroup, 1.72, 1.08, 0.22, 0, 2.22, 0, MAT.doorDark, false);
    addBox(leafGroup, 1.72, 1.05, 0.22, 0, 0.72, 0, MAT.doorDark, false);
    addBox(leafGroup, 0.58, 0.74, 0.24, 0, 2.15, 0, MAT.glass, false);
    addBox(leafGroup, 1.60, 0.08, 0.26, 0, 1.25, 0, MAT.chrome, false);
    addBox(leafGroup, 0.12, 0.24, 0.26, -0.78, 1.25, 0, MAT.amberGlow, false, false);
    doorway.add(leafGroup);

    addBox(doorway, 0.32, 1.18, 0.32, 1.45, 0.59, 0.45, MAT.darkBeam, true);
    const reader = addBox(doorway, 0.20, 0.26, 0.05, 1.45, 0.98, 0.63, MAT.screenGlow, false, false);
    makeSignPlane(doorway, doorTitle, "LEVEL 2 KEYCARD", "#38bdf8", 2.3, 0.62, 0, 3.55, 0.28, 0);

    const doorState = {
      singleLeaf: true,
      leafGroup: leafGroup,
      isOpen: false,
      timer: 0,
      autoClose: true,
      reader: reader
    };

    const toggleSingleDoor = () => {
      const held = typeof hotbar_items !== "undefined" && typeof item_held !== "undefined" ? hotbar_items[item_held] : null;
      const owned = [
        ...(typeof hotbar_items !== "undefined" ? hotbar_items : []),
        ...(typeof invetory !== "undefined" ? invetory : [])
      ];
      const allowed = new Set(CARDS_L2);
      if (!allowed.has(held) && !owned.some((it) => allowed.has(it))) {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("ACCESS DENIED: Level 2 Keycard required!", "#ef4444");
        }
        return;
      }
      doorState.isOpen = !doorState.isOpen;
      doorState.timer = doorState.isOpen ? 6.0 : 0;
      reader.material = doorState.isOpen ? MAT.bioGlow : MAT.screenGlow;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(doorState.isOpen ? `${doorTitle} opened.` : `${doorTitle} closed.`, "#22c55e");
      }
    };

    doorway.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = toggleSingleDoor;
    });

    sector3Doors.push(doorState);
    parent.add(doorway);

    // Supply crate placed behind the door
    addBox(parent, 1.15, 0.78, 0.95, crateX, 0.39, crateZ, MAT.darkBeam, true);
    addBox(parent, 1.18, 0.08, 0.98, crateX, 0.72, crateZ, MAT.hazardYellow, false, false);
    if (typeof window.summonItem === "function") {
      window.summonItem(bonusItem, crateX, 0.85, crateZ);
    }
  }

  // Recessed Security Guard Booth overlooking West Corridor & Central Atrium
  function buildCentralGuardBooth(parent, bx, bz) {
    const bw = 4.6;
    const bd = 4.6;
    addTiledFloor(parent, bw, bd, bx, bz, MAT.floorTile, 0, 2.0);
    addBox(parent, bw, 0.35, bd, bx, HALL_H + 0.175, bz, MAT.ceiling, true, false);
    addBox(parent, 2.4, 0.06, 1.0, bx, HALL_H - 0.03, bz, MAT.emissiveTube, false, false);

    addIndustrialWall(parent, bw, HALL_H, bx, bz - bd / 2, false, MAT.stripeAmber, 1);
    addIndustrialWall(parent, bd, HALL_H, bx - bw / 2, bz, true, MAT.stripeAmber, 1);

    addBox(parent, bw, 1.15, 0.40, bx, 0.575, bz + bd / 2, MAT.darkBeam, true);
    addReinforcedGlassPane(parent, bw, 1.85, bx, 2.08, bz + bd / 2, false, true);
    addBox(parent, bw, HALL_H - 3.0, 0.40, bx, 3.0 + (HALL_H - 3.0) / 2, bz + bd / 2, MAT.wallPrimary, true);
    makeSignPlane(parent, "HCZ GUARD BOOTH", "SECURITY CHECKPOINT", "#f59e0b", 2.4, 0.62, bx, 3.55, bz + bd / 2 + 0.22, 0);

     // East wall of Guard Booth: observation window on North half + unlocked sliding booth door on South half
 addBox(parent, 0.40, 1.15, 2.4, bx + bw / 2, 0.575, bz - 1.1, MAT.darkBeam, true);
 addReinforcedGlassPane(parent, 2.4, 1.85, bx + bw / 2, 2.08, bz - 1.1, true, true);
 addBox(parent, 0.40, HALL_H - 3.0, bd, bx + bw / 2, 3.0 + (HALL_H - 3.0) / 2, bz, MAT.wallPrimary, true);

 const boothDoorLeaf = addBox(parent, 0.16, 2.98, 2.0, bx + bw / 2, 1.49, bz + 1.2, MAT.doorMetal, true);
 const boothDoorState = { singleLeaf: true, leafGroup: boothDoorLeaf, isOpen: false, timer: 0, autoClose: true };
 boothDoorLeaf.userData.onInteract = () => {
   boothDoorState.isOpen = !boothDoorState.isOpen;
   boothDoorState.timer = boothDoorState.isOpen ? 6.0 : 0;
 };
 sector3Doors.push(boothDoorState);

    addBox(parent, 2.8, 0.88, 0.85, bx - 0.7, 0.44, bz + 1.45, MAT.darkBeam, true);
    addBox(parent, 2.9, 0.06, 0.92, bx - 0.7, 0.91, bz + 1.45, MAT.chrome, false);
    [-1.4, -0.6, 0.2].forEach((mx) => {
      addBox(parent, 0.68, 0.44, 0.05, bx + mx, 1.22, bz + 1.65, MAT.darkBeam, false);
      addBox(parent, 0.60, 0.36, 0.02, bx + mx, 1.22, bz + 1.62, MAT.screenGlow, false, false);
    });

    if (typeof window.summonItem === "function") {
      window.summonItem("level3card", bx - 1.3, 0.98, bz + 1.35);
      window.summonItem("glock16", bx + 0.1, 0.98, bz + 1.35);
      window.summonItem("medkit", bx - 1.8, 0.35, bz - 1.5);
    }
  }

  // =========================================================
  // 7. THREE-STORY CENTRAL ATRIUM & WALL-SIDE CATWALK NETWORK
  // =========================================================
  function buildThreeStoryAtriumAndElevator(parent, cx, cz) {
    const atriumSize = 18.0;
    const atriumH = 12.6;
    const hw = atriumSize / 2;

      addTiledFloor(parent, atriumSize, atriumSize, cx, cz, MAT.floorTile, 0, 3.0);

    addBox(parent, atriumSize, 0.45, atriumSize, cx, atriumH + 0.225, cz, MAT.ceiling, true, false);
    addBox(parent, atriumSize - 1.0, 0.42, 0.65, cx, atriumH - 0.6, cz, MAT.hazardYellow, false);
    addBox(parent, 1.4, 0.55, 1.4, cx, atriumH - 0.9, cz, MAT.darkBeam, false);

    [
      [-hw + 0.6, -hw + 0.6],
      [hw - 0.6, -hw + 0.6],
      [-hw + 0.6, hw - 0.6],
      [hw - 0.6, hw - 0.6]
    ].forEach(([px, pz]) => {
      addBox(parent, 1.2, atriumH, 1.2, cx + px, atriumH / 2, cz + pz, MAT.wallPrimary, true);
      addBox(parent, 1.32, 0.35, 1.32, cx + px, CATWALK_Y, cz + pz, MAT.hazardYellow, false);
      addBox(parent, 1.32, 0.35, 1.32, cx + px, CATWALK_Y * 2, cz + pz, MAT.hazardYellow, false);
    });

    const sideSeg = (atriumSize - HALL_W) / 2;
    const sideOff = HALL_W / 2 + sideSeg / 2;
    [-sideOff, sideOff].forEach((off) => {
      addIndustrialWall(parent, sideSeg, atriumH, cx + off, cz - hw - 0.22, false, MAT.stripeRed, 1);
      addIndustrialWall(parent, sideSeg, atriumH, cx + off, cz + hw + 0.22, false, MAT.stripeRed, -1);
      addIndustrialWall(parent, sideSeg, atriumH, cx - hw - 0.22, cz + off, true, MAT.stripeRed, 1);
      addIndustrialWall(parent, sideSeg, atriumH, cx + hw + 0.22, cz + off, true, MAT.stripeRed, -1);
    });

    const headerH = atriumH - HALL_H;
    addBox(parent, HALL_W, headerH, 0.44, cx, HALL_H + headerH / 2, cz - hw - 0.22, MAT.wallPrimary, true);
    addBox(parent, HALL_W, headerH, 0.44, cx, HALL_H + headerH / 2, cz + hw + 0.22, MAT.wallPrimary, true);
    addBox(parent, 0.44, headerH, HALL_W, cx - hw - 0.22, HALL_H + headerH / 2, cz, MAT.wallPrimary, true);
    addBox(parent, 0.44, headerH, HALL_W, cx + hw + 0.22, HALL_H + headerH / 2, cz, MAT.wallPrimary, true);

    // Non-overlapping Atrium Side-Wall Catwalks + East Corridor Side-Wall Catwalk
    buildCatwalkBridge(parent, cx - 7.8, cz - 7.8, cx + 7.8, cz - 7.8, CATWALK_Y, 2.0, "N");
    buildCatwalkBridge(parent, cx - 7.8, cz + 7.8, cx + 7.8, cz + 7.8, CATWALK_Y, 2.0, "S");
    buildCatwalkBridge(parent, cx - 7.8, cz - 6.8, cx - 7.8, cz + 6.8, CATWALK_Y, 2.0, "W");
    buildCatwalkBridge(parent, cx + 7.8, cz - 6.8, cx + 7.8, cz + 6.8, CATWALK_Y, 2.0, "E");
    buildCatwalkBridge(parent, cx + 8.8, cz - 2.1, cx + 33.5, cz - 2.1, CATWALK_Y, 2.0, "N");

    buildCagedLadder(parent, cx - 7.8, cz + 5.6, Math.PI, 0, CATWALK_Y);
    buildCagedLadder(parent, cx + 22.0, cz - 1.1, 0, 0, CATWALK_Y);

    // Freight & Personnel Cage Elevator
    const cageGroup = new THREE.Group();
    cageGroup.position.set(cx + 3.2, 0.05, cz + 3.2);

    addBox(cageGroup, 3.0, 0.16, 3.0, 0, 0, 0, MAT.grateCatwalk, true, true);
    addBox(cageGroup, 3.0, 0.16, 3.0, 0, 2.85, 0, MAT.darkBeam, false);
    [
      [-1.4, -1.4],
      [1.4, -1.4],
      [-1.4, 1.4],
      [1.4, 1.4]
    ].forEach(([px, pz]) => {
      addBox(cageGroup, 0.12, 2.85, 0.12, px, 1.425, pz, MAT.hazardYellow, false);
    });
    addBox(cageGroup, 2.8, 2.6, 0.05, 0, 1.4, -1.42, MAT.grateCatwalk, true, false);
    addBox(cageGroup, 0.05, 2.6, 2.8, 1.42, 1.4, 0, MAT.grateCatwalk, true, false);
    addBox(cageGroup, 2.8, 2.6, 0.05, 0, 1.4, 1.42, MAT.grateCatwalk, true, false);

    addBox(cageGroup, 0.25, 0.95, 0.25, -1.15, 1.1, -1.15, MAT.darkBeam, true);
    const callBtn = addBox(cageGroup, 0.18, 0.22, 0.10, -1.15, 1.35, -1.00, MAT.bioGlow, false, false);

    [-0.4, 0.4].forEach((ox) => {
      addCyl(parent, 0.025, 0.025, atriumH, 10, cx + 3.2 + ox, atriumH / 2, cz + 3.2, MAT.chrome, false);
    });
    const counterweight = addBox(parent, 0.9, 1.8, 0.28, cx + 4.9, 4.5, cz + 3.2, MAT.darkBeam, false);

    atriumElevator = {
      cage: cageGroup,
      counterweight: counterweight,
      atUpperFloor: false,
      targetY: 0.05
    };

    const toggleElevator = () => {
      atriumElevator.atUpperFloor = !atriumElevator.atUpperFloor;
      atriumElevator.targetY = atriumElevator.atUpperFloor ? CATWALK_Y + 0.05 : 0.05;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(
          atriumElevator.atUpperFloor ? "Freight Elevator ascending to Catwalk Level..." : "Freight Elevator descending to Main Deck...",
          "#facc15"
        );
      }
    };
    callBtn.userData.onInteract = toggleElevator;

    parent.add(cageGroup);
  }

  // =========================================================
  // 8. SCP-096 ISOLATED WINDOWLESS L-JUNCTION CUBE (LEVEL 3)
  // =========================================================
  function buildSCP096ContainmentWing(parent, cx, cz) {
    const w = 14.0;
    const d = 14.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.floorTile, 0, 2.0);
    addBox(parent, w, 0.4, d, cx, HALL_H + 0.2, cz, MAT.airtightSteel, true, false);

    addBox(parent, w, HALL_H, 0.55, cx, HALL_H / 2, cz - d / 2, MAT.airtightSteel, true);
    addBox(parent, w, HALL_H, 0.55, cx, HALL_H / 2, cz + d / 2, MAT.airtightSteel, true);
    addBox(parent, 0.55, HALL_H, d, cx - w / 2, HALL_H / 2, cz, MAT.airtightSteel, true);

    const flankLen = (d - HALL_W) / 2;
    const flankOff = HALL_W / 2 + flankLen / 2;
    addBox(parent, 0.55, HALL_H, flankLen, cx + w / 2, HALL_H / 2, cz - flankOff, MAT.airtightSteel, true);
    addBox(parent, 0.55, HALL_H, flankLen, cx + w / 2, HALL_H / 2, cz + flankOff, MAT.airtightSteel, true);

    [-4.0, 0, 4.0].forEach((rz) => {
      addBox(parent, 0.18, HALL_H - 0.4, 0.35, cx - w / 2 + 0.36, HALL_H / 2, cz + rz, MAT.darkBeam, false);
    });
    [-2.5, 2.5].forEach((ox) => {
      [-2.5, 2.5].forEach((oz) => {
        addBox(parent, 1.8, 0.03, 1.8, cx + ox, 0.015, cz + oz, MAT.darkBeam, false, false);
        addBox(parent, 1.84, 0.015, 0.08, cx + ox, 0.02, cz + oz + 0.88, MAT.alarmRed, false, false);
      });
    });

    const dimLight = new THREE.PointLight(0x7f1d1d, 0.42, 15);
    dimLight.position.set(cx, HALL_H - 0.5, cz);
    parent.add(dimLight);

    buildHydraulicBlastDoor(parent, cx + w / 2 + 4.5, cz, Math.PI / 2, "SCP-096 OUTER AIRLOCK", CARDS_L3, null, false);
    buildHydraulicBlastDoor(
      parent,
      cx + w / 2,
      cz,
      Math.PI / 2,
      "SCP-096 CELL (NO GLASS)",
      CARDS_L3,
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("⚠️ SCP-096 CELL BREACHED — DO NOT LOOK AT ITS FACE!", "#ef4444");
        }
      },
      false
    );

    if (typeof window.spawnNPC === "function") {
      window.spawnNPC("scp096", cx - 2.5, 0, cz, { name: "SCP-096" });
    }
  }

  // =========================================================
  // 9. SCP-049 U-JUNCTION VICTORIAN CONTAINMENT & UPPER DECK
  // =========================================================
  function buildSCP049Chamber(parent, cx, cz) {
    const w = 15.6;
    const d = 7.6;
    const totalH = 7.8;

    addTiledFloor(parent, w, d, cx, cz, MAT.floorTile, 0, 2.2);
    addBox(parent, w, 0.4, d, cx, totalH + 0.2, cz, MAT.ceiling, true, false);

    addIndustrialWall(parent, w, totalH, cx, cz - d / 2, false, MAT.stripeRed, 1);
    addIndustrialWall(parent, w, totalH, cx, cz + d / 2, false, MAT.stripeRed, -1);
    addIndustrialWall(parent, d, totalH, cx + w / 2, cz, true, MAT.stripeRed, -1);

    const westFlank = (d - HALL_W) / 2;
    const westOff = HALL_W / 2 + westFlank / 2;
    addIndustrialWall(parent, westFlank, totalH, cx - w / 2, cz - westOff, true, MAT.stripeRed, 1);
    addIndustrialWall(parent, westFlank, totalH, cx - w / 2, cz + westOff, true, MAT.stripeRed, 1);
    addBox(parent, 0.44, totalH - HALL_H, HALL_W, cx - w / 2, HALL_H + (totalH - HALL_H) / 2, cz, MAT.wallPrimary, true);

    const cellX = cx + 2.2;
    const cellW = 10.8;
    addTiledFloor(parent, cellW, d - 0.6, cellX, cz, MAT.victorianWood, 0.02, 1.8);

    // Victorian Examination Table, Surgical Tools & Leather Bookshelves
    addBox(parent, 2.4, 0.88, 1.1, cellX + 1.0, 0.44, cz, MAT.victorianWood, true);
    addBox(parent, 2.2, 0.08, 0.95, cellX + 1.0, 0.90, cz, MAT.victorianVelvet, false);
    addBox(parent, 0.65, 0.04, 0.45, cellX + 1.0, 0.96, cz - 0.25, MAT.chrome, false);
    addBox(parent, 0.22, 0.02, 0.03, cellX + 0.95, 0.99, cz - 0.28, MAT.chrome, false);
    addBox(parent, 0.18, 0.02, 0.03, cellX + 1.05, 0.99, cz - 0.20, MAT.chrome, false);

    [-2.0, 2.0].forEach((bz) => {
      addBox(parent, 0.75, 2.6, 1.8, cx + w / 2 - 0.65, 1.3, cz + bz, MAT.victorianWood, true);
      for (let sy = 0.5; sy <= 2.1; sy += 0.52) {
        addBox(parent, 0.55, 0.28, 1.5, cx + w / 2 - 0.60, sy, cz + bz, MAT.victorianVelvet, false);
      }
    });

    // Upper Observation Deck
    const obsX = cx - 5.3;
    const obsW = 4.6;
    registerWalkableCatwalkDeck(obsX - obsW / 2 + 0.1, obsX + obsW / 2 - 0.1, cz - d / 2 + 0.2, cz + d / 2 - 0.2, CATWALK_Y);
    addBox(parent, obsW, 0.22, d - 0.5, obsX, CATWALK_Y - 0.11, cz, MAT.grateCatwalk, true);
    buildCagedLadder(parent, obsX - 1.1, cz + 2.4, Math.PI, 0, CATWALK_Y);

    const divX = cx - 3.0;
    addBox(parent, 0.45, CATWALK_Y + 1.05, d - 0.4, divX, (CATWALK_Y + 1.05) / 2, cz, MAT.wallPrimary, true);
    addReinforcedGlassPane(parent, d - 0.8, 1.95, divX, CATWALK_Y + 2.02, cz, true, true);
    addBox(parent, 0.45, totalH - (CATWALK_Y + 3.0), d - 0.4, divX, CATWALK_Y + 3.0 + (totalH - (CATWALK_Y + 3.0)) / 2, cz, MAT.wallPrimary, true);

    addBox(parent, 0.95, 0.88, 4.8, divX - 0.75, CATWALK_Y + 0.44, cz, MAT.darkBeam, true);
    addBox(parent, 1.05, 0.06, 4.9, divX - 0.75, CATWALK_Y + 0.91, cz, MAT.chrome, false);
    [-1.4, 0, 1.4].forEach((mz) => {
      addBox(parent, 0.06, 0.48, 0.76, divX - 0.55, CATWALK_Y + 1.24, cz + mz, MAT.darkBeam, false);
      addBox(parent, 0.02, 0.40, 0.68, divX - 0.59, CATWALK_Y + 1.24, cz + mz, MAT.screenGlow, false, false);
    });
    addCyl(parent, 0.02, 0.02, 0.35, 10, divX - 0.85, CATWALK_Y + 1.1, cz - 0.8, MAT.chrome, false);

    buildHydraulicBlastDoor(parent, cx - w / 2, cz, Math.PI / 2, "SCP-049 CHAMBER", CARDS_L3, null, false);

    if (typeof window.spawnNPC === "function") {
      window.spawnNPC("scp049", cellX + 0.5, 0, cz + 1.2, { name: "SCP-049" });
    }
  }

  // =========================================================
  // 10. BIOHAZARD WING: AIRLOCKS (L3), 008 VAULT & 500-1 LAB (L4)
  // =========================================================
  function buildBiohazardWing(parent, cx, cz) {
    buildHallSegment(parent, cx, cz - 13.6, cx, cz - 3.0, MAT.stripeBio);

    [-11.0, -6.5].forEach((zOff) => {
      const az = cz + zOff;
      const cylWall = new THREE.Mesh(
        new THREE.CylinderGeometry(2.75, 2.75, HALL_H, 28, 1, true),
        MAT.glass
      );
      cylWall.position.set(cx, HALL_H / 2, az);
      parent.add(cylWall);

      addBox(parent, 5.4, 0.08, 3.8, cx, 0.04, az, MAT.grateCatwalk, true, false);

      [-0.8, 0.8].forEach((nx) => {
        [-0.8, 0.8].forEach((nz) => {
          addCyl(parent, 0.08, 0.14, 0.18, 12, cx + nx, HALL_H - 0.1, az + nz, MAT.chrome, false);
        });
      });

      [-2.5, 2.5].forEach((lx) => {
        addBox(parent, 0.65, 2.3, 1.3, cx + lx, 1.15, az, MAT.stripeAmber, true);
        addBox(parent, 0.05, 1.9, 1.0, cx + lx - Math.sign(lx) * 0.34, 1.15, az, MAT.glass, false);
      });
    });

    buildHydraulicBlastDoor(parent, cx, cz - 13.6, 0, "BIOHAZARD AIRLOCK 01", CARDS_L3);
    buildHydraulicBlastDoor(parent, cx, cz - 3.0, 0, "SCP-008 VAULT AIRLOCK 02", CARDS_L3);

    // SCP-008 Cryogenic Vial Vault
    const vaultZ = cz + 4.0;
    const vw = 16.0;
    const vd = 14.0;
    addTiledFloor(parent, vw, vd, cx, vaultZ, MAT.labFloor, 0, 2.0);
    addBox(parent, vw, 0.4, vd, cx, HALL_H + 0.2, vaultZ, MAT.ceiling, true, false);

    addIndustrialWall(parent, vw, HALL_H, cx, vaultZ + vd / 2, false, MAT.stripeBio, -1);
    addWallWithSlidingVent(parent, vd, HALL_H, cx - vw / 2, vaultZ, vaultZ, true, MAT.stripeBio, 1, "SCP-008 Vault Duct");

    const nFlank = (vw - HALL_W) / 2;
    const nOff = HALL_W / 2 + nFlank / 2;
    addIndustrialWall(parent, nFlank, HALL_H, cx - nOff, vaultZ - vd / 2, false, MAT.stripeBio, 1);
    addIndustrialWall(parent, nFlank, HALL_H, cx + nOff, vaultZ - vd / 2, false, MAT.stripeBio, 1);

    [-4.2, 0.0, 4.2].forEach((px, pIdx) => {
      addBox(parent, 1.5, 1.05, 1.5, cx + px, 0.525, vaultZ + 1.5, MAT.darkBeam, true);
      addBox(parent, 1.62, 0.08, 1.62, cx + px, 1.08, vaultZ + 1.5, MAT.chrome, false);
      const cryoTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 1.55, 24),
        MAT.glass
      );
      cryoTube.position.set(cx + px, 1.88, vaultZ + 1.5);
      parent.add(cryoTube);
      addBox(parent, 1.35, 0.14, 1.35, cx + px, 2.72, vaultZ + 1.5, MAT.darkBeam, false);

      if (typeof window.summonItem === "function") {
        window.summonItem(pIdx === 1 ? "008stained_vial" : "vial", cx + px, 1.18, vaultZ + 1.5);
      }
    });

    // SCP-500-1 Synthesis Lab (ONLY door requiring LEVEL 4 KEYCARD!)
    const labX = cx + 14.0;
    const lw = 12.0;
    addTiledFloor(parent, lw, vd, labX, vaultZ, MAT.labFloor, 0, 2.0);
    addBox(parent, lw, 0.4, vd, labX, HALL_H + 0.2, vaultZ, MAT.ceiling, true, false);
    addIndustrialWall(parent, lw, HALL_H, labX, vaultZ - vd / 2, false, MAT.stripeBio, 1);
    addIndustrialWall(parent, lw, HALL_H, labX, vaultZ + vd / 2, false, MAT.stripeBio, -1);
    addIndustrialWall(parent, vd, HALL_H, labX + lw / 2, vaultZ, true, MAT.stripeBio, -1);

    const splitX = cx + vw / 2;
    const winSpan = vd - HALL_W;
    const winZ = vaultZ - HALL_W / 2;
    addBox(parent, 0.44, 1.1, winSpan, splitX, 0.55, winZ, MAT.wallLower, true);
    addReinforcedGlassPane(parent, winSpan, 2.1, splitX, 2.15, winZ, true, true);
    addBox(parent, 0.44, HALL_H - 3.2, winSpan, splitX, 3.2 + (HALL_H - 3.2) / 2, winZ, MAT.wallPrimary, true);

    buildHydraulicBlastDoor(
      parent,
      splitX,
      vaultZ + winSpan / 2,
      Math.PI / 2,
      "SCP-500-1 SYNTHESIS LAB",
      CARDS_L4,
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("LEVEL 4 VERIFIED — SCP-500-1 Synthesis Lab unlocked.", "#22c55e");
        }
      },
      false
    );

    addBox(parent, 4.4, 0.92, 1.4, labX, 0.46, vaultZ - 3.8, MAT.darkBeam, true);
    addBox(parent, 4.5, 0.06, 1.5, labX, 0.95, vaultZ - 3.8, MAT.chrome, false);
    addCyl(parent, 0.35, 0.42, 0.45, 20, labX - 1.2, 1.20, vaultZ - 3.8, MAT.chrome, false);
    addCyl(parent, 0.08, 0.14, 0.42, 16, labX, 1.18, vaultZ - 3.8, MAT.chrome, false);
    addBox(parent, 0.75, 0.65, 0.65, labX + 1.2, 1.30, vaultZ - 3.8, MAT.screenGlow, false, false);

    const safeX = labX + 3.8;
    const safeZ = vaultZ + 3.5;
    addBox(parent, 1.5, 2.1, 1.2, safeX, 1.05, safeZ, MAT.darkBeam, true);
    addBox(parent, 1.2, 1.7, 0.08, safeX - 0.76, 1.05, safeZ, MAT.chrome, false);
    makeSignPlane(parent, "SCP-500-1 SAFE", "ANTIVIRAL SYNTHESIS", "#22c55e", 1.5, 0.45, safeX - 0.78, 2.35, safeZ, -Math.PI / 2);

    if (typeof window.summonItem === "function") {
      window.summonItem("scp-500-1", safeX - 1.1, 0.35, safeZ - 0.3);
      window.summonItem("scp-500-1", safeX - 1.1, 0.35, safeZ + 0.3);
      window.summonItem("medkit", labX, 1.04, vaultZ - 3.8);
      window.summonItem("SCRAMBLE_goggles", labX + 2.5, 0.35, vaultZ - 5.2);
    }
  }

  // =========================================================
  // 11. MAIN SECTOR 3 INITIALIZER (COMPLETE CONNECTED FACILITY)
  // =========================================================
  window.init_Sector3 = function (mapContainer, sceneRef) {
    if (!mapContainer) return;

    sector3Doors = [];
    sector3Vents = [];
    catwalkDecks = [];
    atriumElevator = null;
    scp999Trails = [];

    if (sceneRef) {
      sceneRef.fog = new THREE.FogExp2(0x070b12, 0.014);
      const dirLight = new THREE.DirectionalLight(0xe2e8f0, 1.08);
      dirLight.position.set(25, 48, 22);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.set(2048, 2048);
      dirLight.shadow.camera.near = 1;
      dirLight.shadow.camera.far = 210;
      dirLight.shadow.camera.left = -100;
      dirLight.shadow.camera.right = 100;
      dirLight.shadow.camera.top = 100;
      dirLight.shadow.camera.bottom = -100;
      dirLight.shadow.camera.updateProjectionMatrix();
      mapContainer.add(dirLight);
    }

    const hw = HALL_W / 2;

    // 1. THREE-STORY CENTRAL ATRIUM & WALL-SIDE CATWALK RING AT (0, 0)
    buildThreeStoryAtriumAndElevator(mapContainer, 0, 0);

    // 2. RECESSED CENTRAL GUARD BOOTH AT (-11.5, -5.5)
    buildCentralGuardBooth(mapContainer, -11.5, -5.5);

    // 3. WEST TRANSIT -> ENCLOSED SECTOR 2 AIRLOCK VESTIBULE (LEVEL 2 KEYCARD)
    buildHallSegment(mapContainer, -9.0, 0, -18.0 + hw, 0, MAT.stripeAmber, { N: true });
    buildJunction(mapContainer, -18.0, 0, { N: true, S: false, E: true, W: true }, MAT.stripeAmber);
    buildTJunctionProps(mapContainer, -18.0, 0, "S");
    buildHallSegment(mapContainer, -18.0 - hw, 0, -37.0, 0, MAT.stripeAmber);
    addIndustrialWall(mapContainer, HALL_W, HALL_H, -37.0, 0, true, MAT.stripeAmber, 1);

        if (typeof window.summonItem === "function") {
      window.summonItem("level2card", -26.0, 0.25, -2.2);
    }

    buildHydraulicBlastDoor(
      mapContainer,
      -32.0,
      0,
      Math.PI / 2,
      "SECTOR 2 TRANSIT AIRLOCK",
      CARDS_L2,
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("LEVEL 2 ACCEPTED — Returning to Sector 2...", "#38bdf8");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("Sector2", -22.5, 0.05, 0, -Math.PI / 2);
          }
        }, 1700);
      }
    );

    // 4. NORTH-WEST ISOLATED L-JUNCTION WING -> SCP-096 CUBE (LEVEL 3)
    buildHallSegment(mapContainer, -18.0, -hw, -18.0, -24.0 + hw, MAT.stripeRed);
    buildJunction(mapContainer, -18.0, -24.0, { N: false, S: true, E: false, W: true }, MAT.stripeRed);
    buildHallSegment(mapContainer, -18.0 - hw, -24.0, -28.0, -24.0, MAT.stripeRed);
    buildSCP096ContainmentWing(mapContainer, -35.0, -24.0);

    // 5. NORTH WING -> (U) LOOP CORRIDOR & SCP-049 CHAMBER (LEVEL 3)
    buildHallSegment(mapContainer, 0, -9.0, 0, -22.0 + hw, MAT.stripeRed);
    buildJunction(mapContainer, 0, -22.0, { N: true, S: true, E: true, W: false }, MAT.stripeRed);
    buildTJunctionProps(mapContainer, 0, -22.0, "W");

    buildHallSegment(mapContainer, 0, -22.0 - hw, 0, -36.0 + hw, MAT.stripeRed);
    buildJunction(mapContainer, 0, -36.0, { N: false, S: true, E: true, W: false }, MAT.stripeRed);
    buildHallSegment(mapContainer, hw, -36.0, 22.0 - hw, -36.0, MAT.stripeRed);
    buildJunction(mapContainer, 22.0, -36.0, { N: false, S: true, E: false, W: true }, MAT.stripeRed);
    buildHallSegment(mapContainer, 22.0, -36.0 + hw, 22.0, -22.0 - hw, MAT.stripeRed);
    buildJunction(mapContainer, 22.0, -22.0, { N: true, S: false, E: false, W: true }, MAT.stripeRed);
    buildHallSegment(mapContainer, hw, -22.0, 22.0 - hw, -22.0, MAT.stripeRed);

    buildSCP049Chamber(mapContainer, 11.0, -29.0);

     // 6. SOUTH WING -> BIOHAZARD HUB, SLIDING CROUCH VENT & 008 / 500-1
 buildHallSegment(mapContainer, 0, 9.0, 0, 20.0 - hw, MAT.stripeBio);
 buildJunction(mapContainer, 0, 20.0, { N: true, S: true, E: false, W: true }, MAT.stripeBio);
 addWallWithSlidingVent(mapContainer, HALL_W, HALL_H, -hw - 0.22, 20.0, 20.0, true, MAT.stripeBio, 1, "Biohazard Hub Vent");
 addBox(mapContainer, 5.8, 0.02, 0.45, 0, 0.015, 22.2, MAT.hazardYellow, false, false);
 addBox(mapContainer, 5.8, 0.02, 0.45, 0, 0.015, 22.8, MAT.darkBeam, false, false);

 buildBiohazardWing(mapContainer, 0, 36.8);

 // Crouch Vent Duct connecting Biohazard Hub (-3.42, 20.0) into SCP-008 Vault (-8.0, 40.8)
 buildCrouchVentTunnel(mapContainer, -3.42, 20.0, -12.0 + 0.79, 20.0, 0.0);
 buildCrouchVentElbow(mapContainer, -12.0, 20.0, { N: false, S: true, E: true, W: false }, 0.0);
 buildCrouchVentTunnel(mapContainer, -12.0, 20.0 + 0.79, -12.0, 40.8 - 0.79, 0.0);
 buildCrouchVentElbow(mapContainer, -12.0, 40.8, { N: true, S: false, E: true, W: false }, 0.0);
 buildCrouchVentTunnel(mapContainer, -12.0 + 0.79, 40.8, -8.0, 40.8, 0.0);

    // 7. EAST WING -> ENCLOSED ELEVATOR VESTIBULE (L2) & SECTOR 4 AIRLOCK VESTIBULE (L3)
    buildHallSegment(mapContainer, 9.0, 0, 22.0 - hw, 0, MAT.stripeRed);
    buildJunction(mapContainer, 22.0, 0, { N: false, S: true, E: true, W: true }, MAT.stripeRed);
    buildHallSegment(mapContainer, 22.0 + hw, 0, 42.0, 0, MAT.stripeRed);
    addIndustrialWall(mapContainer, HALL_W, HALL_H, 42.0, 0, true, MAT.stripeRed, -1);

    // Transit Elevator Access + Enclosed Vestibule (Z = 16.0 to 21.0)
    buildHallSegment(mapContainer, 22.0, hw, 22.0, 21.0, MAT.stripeAmber);
    addIndustrialWall(mapContainer, HALL_W, HALL_H, 22.0, 21.0, false, MAT.stripeAmber, -1);
    buildHydraulicBlastDoor(
      mapContainer,
      22.0,
      16.0,
      0,
      "TRANSIT ELEVATOR AIRLOCK",
      CARDS_L2,
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("LEVEL 2 ACCEPTED — Boarding Transit Elevator...", "#22c55e");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("elevator", 0, 0.05, 0, 0);
          }
        }, 900);
      }
    );

    // Security Turrets flanking Sector 4 Quarantine Bulkhead
    [-2.4, 2.4].forEach((tz) => {
      addBox(mapContainer, 0.85, 1.35, 0.85, 33.8, 0.675, tz, MAT.darkBeam, true);
      addCyl(mapContainer, 0.28, 0.34, 0.45, 16, 33.8, 1.55, tz, MAT.chrome, false);
      const barrel = addCyl(mapContainer, 0.06, 0.06, 0.95, 12, 33.3, 1.55, tz, MAT.alarmRed, false);
      barrel.rotation.z = Math.PI / 2;
    });

    buildHydraulicBlastDoor(
      mapContainer,
      36.0,
      0,
      Math.PI / 2,
      "SECTOR 4 HCZ QUARANTINE AIRLOCK",
      CARDS_L3,
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("LEVEL 3 ACCEPTED — Entering Sector 4 (HCZ)...", "#22c55e");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("Sector4", -16.0, 0.05, 10.0, 0);
          }
        }, 900);
      }
    );

    // 8. RANDOM LEVEL 2 HALLWAY SECURITY DOOR (NO "CHOKE DOOR" LABEL)
    const doorSpots = [
      { x: 11.0, z: -36.0, rotY: Math.PI / 2, title: "NORTH BYPASS DOOR", item: "medkit", cx: 14.0, cz: -36.0 },
      { x: 0.0, z: 14.5, rotY: 0, title: "SOUTH WING DOOR", item: "SCRAMBLE_goggles", cx: 1.8, cz: 17.5 },
      { x: 28.5, z: 0.0, rotY: Math.PI / 2, title: "EAST CORRIDOR DOOR", item: "scp-207", cx: 31.0, cz: 1.8 }
    ];
    const picked = doorSpots[Math.floor(Math.random() * doorSpots.length)];
    buildRandomHallDoor(mapContainer, picked.x, picked.z, picked.rotY, picked.title, picked.item, picked.cx, picked.cz);

    // 9. ROAMING ANOMALIES & SECTOR 3 SECURITY / SCIENCE ROSTER
       // 9. ROAMING ANOMALIES & SECTOR 3 SECURITY / SCIENCE ROSTER
    if (typeof window.spawnNPC === "function") {
      window.spawnNPC("scp999", -3.5, 0, 2.5, { name: "SCP-999" });
      window.spawnNPC("scp131a", -6.0, 0, -4.0, { name: "SCP-131-A" });
      window.spawnNPC("scp131b", 6.0, 0, -4.0, { name: "SCP-131-B" });

      // West Transit & Atrium Guards (immediately visible on entry)
      window.spawnNPC("guard", -11.5, 0, -5.5, { name: "MCZ-Booth-Officer" });
      window.spawnNPC("guard", -18.0, 0, 0.0, { name: "MCZ-West-Guard" });
      window.spawnNPC("guard", -4.5, 0, -4.5, { name: "MCZ-Atrium-Guard" });

      // Roaming Scientists & Task Force Units across Atrium, North & East Wings
      window.spawnNPC("scientest", 4.0, 0, -3.0, { name: "Dr. Langford (MCZ)" });
      window.spawnNPC("scientest", 0.0, 0, -15.0, { name: "Dr. Gears (North Wing)" });
      window.spawnNPC("scientest", 5.2, CATWALK_Y, -29.0, { name: "Dr. Hamm (049 Deck)" });

      window.spawnNPC("NU-7", 14.0, 0, 0.0, { name: "Nu7-Sergeant-Alpha" });
      window.spawnNPC("NU-7", 28.0, 0, 0.0, { name: "Nu7-Turret-Guard" });
      window.spawnNPC("beta7", 0.0, 0, 15.0, { name: "Beta7-Bio-Lead" });
      window.spawnNPC("beta7", 13.5, 0, 41.0, { name: "Beta7-Synthesis-Spec" });
    }

        // 10. PER-FRAME CATWALK FLOOR, DOORS AUTO-CLOSE & SLIDING VENTS
    let trailSpawnTimer = 0;

    function updateSector3Frame(dt) {
      if (typeof current_map !== "undefined" && current_map !== "Sector3") return;

      // Catwalk & Freight Elevator Y support (snaps flush to deckY so script.js stays grounded)
      if (typeof Player_X !== "undefined" && typeof Player_Z !== "undefined" && typeof Player_Y !== "undefined") {
        let supportedDeckY = null;

        if (atriumElevator && atriumElevator.cage) {
          const cx = atriumElevator.cage.position.x;
          const cz = atriumElevator.cage.position.z;
          const deckY = atriumElevator.cage.position.y;
          if (Math.abs(Player_X - cx) <= 1.45 && Math.abs(Player_Z - cz) <= 1.45) {
            if (Player_Y >= deckY - 0.45 && Player_Y <= deckY + 0.25) {
              supportedDeckY = deckY;
            }
          }
        }

        if (supportedDeckY === null) {
          for (let i = 0; i < catwalkDecks.length; i++) {
            const z = catwalkDecks[i];
            if (Player_X >= z.minX && Player_X <= z.maxX && Player_Z >= z.minZ && Player_Z <= z.maxZ) {
              if (Player_Y >= z.deckY - 0.55 && Player_Y <= z.deckY + 0.12) {
                supportedDeckY = z.deckY;
                break;
              }
            }
          }
        }

        if (supportedDeckY !== null && Player_Y <= supportedDeckY + 0.04) {
          Player_Y = supportedDeckY;
          if (typeof velocityY !== "undefined" && velocityY < 0) velocityY = 0;
          if (typeof isGrounded !== "undefined") isGrounded = true;
          if (typeof camera !== "undefined" && camera) {
            const eyeH = typeof isCrouching !== "undefined" && isCrouching ? 0.80 : 1.68;
            camera.position.y = Player_Y + eyeH;
          }
        }
      }

      // Doors open smoothly & auto-close after timer
      for (let i = 0; i < sector3Doors.length; i++) {
        const d = sector3Doors[i];
        if (d.isOpen && d.autoClose && d.timer > 0) {
          d.timer -= dt;
          if (d.timer <= 0) {
            d.isOpen = false;
            if (d.scr1) {
              d.scr1.material = MAT.hazardYellow;
              d.scr2.material = MAT.hazardYellow;
              d.beacon1.material = MAT.alarmRed;
              d.beacon2.material = MAT.alarmRed;
            }
            if (d.reader) {
              d.reader.material = MAT.screenGlow;
            }
          }
        }

        if (d.singleLeaf) {
          const targetX = d.isOpen ? 1.88 : 0;
          d.leafGroup.position.x += (targetX - d.leafGroup.position.x) * Math.min(1, dt * 6);
          d.leafGroup.updateMatrixWorld(true);
        } else {
                const targetL = d.isOpen ? -2.65 : -0.85;
       const targetR = d.isOpen ? 2.65 : 0.85;
          d.leftGroup.position.x += (targetL - d.leftGroup.position.x) * Math.min(1, dt * 5);
          d.rightGroup.position.x += (targetR - d.rightGroup.position.x) * Math.min(1, dt * 5);
          d.leftGroup.updateMatrixWorld(true);
          d.rightGroup.updateMatrixWorld(true);
        }
      }

      // Pocket-sliding vent grates slide sideways like a door
      for (let i = 0; i < sector3Vents.length; i++) {
        const v = sector3Vents[i];
        const targetX = v.isOpen ? 1.50 : 0;
        v.slideGroup.position.x += (targetX - v.slideGroup.position.x) * Math.min(1, dt * 7);
        v.slideGroup.updateMatrixWorld(true);
      }

      // Freight Cage Elevator vertical lift
      if (atriumElevator && atriumElevator.cage) {
        const dy = atriumElevator.targetY - atriumElevator.cage.position.y;
        if (Math.abs(dy) > 0.01) {
          const step = Math.sign(dy) * Math.min(Math.abs(dy), 2.4 * dt);
          atriumElevator.cage.position.y += step;
          if (atriumElevator.counterweight) {
            atriumElevator.counterweight.position.y -= step;
          }
          if (
            typeof Player_X !== "undefined" &&
            Math.abs(Player_X - atriumElevator.cage.position.x) <= 1.45 &&
            Math.abs(Player_Z - atriumElevator.cage.position.z) <= 1.45
          ) {
            Player_Y = atriumElevator.cage.position.y + 0.04;
          }
        }
      }

      // Dynamic translucent orange wet-slime trails left behind by SCP-999
      trailSpawnTimer += dt;
      if (trailSpawnTimer >= 0.45 && Array.isArray(activeNPCs)) {
        trailSpawnTimer = 0;
        const scp999 = activeNPCs.find((n) => n && !n.isDead && n.scpType === "scp999");
        if (scp999 && scp999.group) {
          const decal = new THREE.Mesh(
            new THREE.CircleGeometry(0.32 + Math.random() * 0.14, 14),
            new THREE.MeshBasicMaterial({
              color: 0xf97316,
              transparent: true,
              opacity: 0.45,
              depthWrite: false
            })
          );
          decal.rotation.x = -Math.PI / 2;
          decal.position.set(scp999.group.position.x, 0.014, scp999.group.position.z);
          mapContainer.add(decal);
          scp999Trails.push({ mesh: decal, life: 6.5 });
        }
      }

      for (let i = scp999Trails.length - 1; i >= 0; i--) {
        scp999Trails[i].life -= dt;
        scp999Trails[i].mesh.material.opacity = Math.max(0, (scp999Trails[i].life / 6.5) * 0.45);
        if (scp999Trails[i].life <= 0) {
          mapContainer.remove(scp999Trails[i].mesh);
          scp999Trails[i].mesh.geometry.dispose();
          scp999Trails[i].mesh.material.dispose();
          scp999Trails.splice(i, 1);
        }
      }
    }

    if (typeof window.registerEngineFrameHook === "function") {
      if (window._activeSector3Hook && Array.isArray(window.engineFrameHooks)) {
        const oldIdx = window.engineFrameHooks.indexOf(window._activeSector3Hook);
        if (oldIdx !== -1) window.engineFrameHooks.splice(oldIdx, 1);
      }
      window._activeSector3Hook = updateSector3Frame;
      window.registerEngineFrameHook(updateSector3Frame);
    }

    if (typeof window.setPlayerPosition === "function") {
      window.setPlayerPosition(-28.5, 0.05, 0, -Math.PI / 2);
    }
  };
})();
