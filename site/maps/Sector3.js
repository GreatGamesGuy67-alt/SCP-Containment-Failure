/*=========================================================/
/========[ MAPS / SECTOR3.JS - HIGH POLY MCZ / HCZ ]=======/
/====[ Heavy Containment & Biohazard Wing - Site-19 ]======/
/=========================================================*/

(function () {
  "use strict";

  const HALL_W = 6.4;
  const HALL_H = 4.8;
  const CATWALK_Y = 3.2;

  let sector3Doors = [];
  let sector3Vents = [];
  let atriumElevator = null;
  let scp096OuterDoor = null;
  let scp096InnerDoor = null;
  let bioAirlockDoor1 = null;
  let bioAirlockDoor2 = null;
  let scp999Trails = [];

  // =========================================================
  // 1. PROCEDURAL TEXTURES, SOBEL BUMPMAPS & PNG ASSET LOADERS
  // =========================================================
  function createFloorTileTexture(baseHex, groutHex, accentHex, repeatX, repeatZ) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 2600; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)";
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

  // Generates a Sobel tangent-space normalMap + greyscale bumpMap from any canvas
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

  // Initialize materials with procedural fallback maps so bump/normal relief is active immediately
  const fallbackWallCanvas = createFallbackWallCanvas();
  const fallbackWallTex = new THREE.CanvasTexture(fallbackWallCanvas);
  fallbackWallTex.wrapS = THREE.RepeatWrapping;
  fallbackWallTex.wrapT = THREE.RepeatWrapping;
  const fallbackMaps = createBumpAndNormalMaps(fallbackWallCanvas, 2.8);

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
      color: 0x0f172a,
      roughness: 0.92,
      metalness: 0.15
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
    alarmRed: new THREE.MeshBasicMaterial({ color: 0xef4444 })
  };

  // Load real PNG textures + generate matching Bump & Normal maps for wall.png and ceiling.png
  loadPngWithMaps(["../assets/wall.png", "../../assets/wall.png", "assets/wall.png"], (col, bump, norm) => {
    [MAT.wallPrimary, MAT.wallLower].forEach((m) => {
      m.map = col;
      m.bumpMap = bump;
      m.bumpScale = 0.05;
      m.normalMap = norm;
      m.normalScale = new THREE.Vector2(1.4, 1.4);
      m.needsUpdate = true;
    });
  }, 256, 3.0);

  loadPngWithMaps(["../assets/ceiling.png", "../../assets/ceiling.png", "assets/ceiling.png"], (col, bump, norm) => {
    MAT.ceiling.color.setHex(0xffffff);
    MAT.ceiling.map = col;
    MAT.ceiling.bumpMap = bump;
    MAT.ceiling.bumpScale = 0.035;
    MAT.ceiling.normalMap = norm;
    MAT.ceiling.normalScale = new THREE.Vector2(1.15, 1.15);
    MAT.ceiling.needsUpdate = true;
  }, 256, 2.2);

  loadPngWithMaps(["../assets/grate_catwalk.png", "../../assets/grate_catwalk.png", "assets/grate_catwalk.png"], (col, bump) => {
    MAT.grateCatwalk.color.setHex(0xffffff);
    MAT.grateCatwalk.map = col;
    MAT.grateCatwalk.bumpMap = bump;
    MAT.grateCatwalk.bumpScale = 0.025;
    MAT.grateCatwalk.transparent = true;
    MAT.grateCatwalk.alphaTest = 0.35;
    MAT.grateCatwalk.needsUpdate = true;
  }, 256, 2.0);

  loadPngWithMaps(["../assets/glass.png", "../../assets/glass.png", "assets/glass.png"], (col) => {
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
  // 2. GEOMETRY & HIGH-POLY INDUSTRIAL PROP BUILDERS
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

  // Beveled Industrial Wall with wall.png bump/normal maps, cable tray & hazard trim
  function addIndustrialWall(parent, len, h, x, z, isNS, stripeMat = MAT.stripeRed, inwardSign = 1, yBase = 0) {
    const yMid = yBase + h / 2;
    if (isNS) {
      addBox(parent, 0.44, 1.45, len, x, yBase + 0.725, z, MAT.wallLower, true);
      addBox(parent, 0.48, 0.22, len, x + inwardSign * 0.02, yBase + 1.56, z, stripeMat, false);
      addBox(parent, 0.44, h - 1.67, len, x, yBase + 1.67 + (h - 1.67) / 2, z, MAT.wallPrimary, true);
      // Cable tray & steel baseboard
      addBox(parent, 0.12, 0.14, len, x + inwardSign * 0.25, yBase + 2.65, z, MAT.darkBeam, false);
      addBox(parent, 0.09, 0.22, len, x + inwardSign * 0.24, yBase + 0.11, z, MAT.darkBeam, false);
    } else {
      addBox(parent, len, 1.45, 0.44, x, yBase + 0.725, z, MAT.wallLower, true);
      addBox(parent, len, 0.22, 0.48, x, yBase + 1.56, z + inwardSign * 0.02, stripeMat, false);
      addBox(parent, len, h - 1.67, 0.44, x, yBase + 1.67 + (h - 1.67) / 2, z, MAT.wallPrimary, true);
      addBox(parent, len, 0.14, 0.12, x, yBase + 2.65, z + inwardSign * 0.25, MAT.darkBeam, false);
      addBox(parent, len, 0.22, 0.09, x, yBase + 0.11, z + inwardSign * 0.24, MAT.darkBeam, false);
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
  // 3. ELEVATED CATWALK NETWORK & CAGED VERTICAL LADDERS
  // =========================================================
  function buildCatwalkBridge(parent, x1, z1, x2, z2, yDeck = CATWALK_Y, width = 2.4) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isNS = Math.abs(dz) >= Math.abs(dx);
    const hw = width / 2;

    if (isNS) {
      // grate_catwalk.png walkway deck
      addBox(parent, width, 0.14, len, cx, yDeck - 0.07, cz, MAT.grateCatwalk, true, true);
      // Steel I-beam stringers + yellow toe-boards + safety railings
      [-hw + 0.06, hw - 0.06].forEach((ox) => {
        addBox(parent, 0.12, 0.22, len, cx + ox, yDeck - 0.16, cz, MAT.darkBeam, false);
        addBox(parent, 0.05, 0.14, len, cx + ox, yDeck + 0.07, cz, MAT.hazardYellow, false, false);
        addBox(parent, 0.05, 0.05, len, cx + ox, yDeck + 1.05, cz, MAT.chrome, true, false);
        addBox(parent, 0.04, 0.04, len, cx + ox, yDeck + 0.55, cz, MAT.chrome, false, false);
      });
      const startZ = Math.min(z1, z2);
      const endZ = Math.max(z1, z2);
      for (let z = startZ; z <= endZ + 0.05; z += 2.2) {
        addBox(parent, 0.05, 1.08, 0.05, cx - hw + 0.06, yDeck + 0.54, z, MAT.darkBeam, false);
        addBox(parent, 0.05, 1.08, 0.05, cx + hw - 0.06, yDeck + 0.54, z, MAT.darkBeam, false);
      }
    } else {
      addBox(parent, len, 0.14, width, cx, yDeck - 0.07, cz, MAT.grateCatwalk, true, true);
      [-hw + 0.06, hw - 0.06].forEach((oz) => {
        addBox(parent, len, 0.22, 0.12, cx, yDeck - 0.16, cz + oz, MAT.darkBeam, false);
        addBox(parent, len, 0.14, 0.05, cx, yDeck + 0.07, cz + oz, MAT.hazardYellow, false, false);
        addBox(parent, len, 0.05, 0.05, cx, yDeck + 1.05, cz + oz, MAT.chrome, true, false);
        addBox(parent, len, 0.04, 0.04, cx, yDeck + 0.55, cz + oz, MAT.chrome, false, false);
      });
      const startX = Math.min(x1, x2);
      const endX = Math.max(x1, x2);
      for (let x = startX; x <= endX + 0.05; x += 2.2) {
        addBox(parent, 0.05, 1.08, 0.05, x, yDeck + 0.54, cz - hw + 0.06, MAT.darkBeam, false);
        addBox(parent, 0.05, 1.08, 0.05, x, yDeck + 0.54, cz + hw - 0.06, MAT.darkBeam, false);
      }
    }
  }

  function buildCagedLadder(parent, x, z, rotY, yBottom = 0, yTop = CATWALK_Y) {
    const ladder = new THREE.Group();
    ladder.position.set(x, 0, z);
    ladder.rotation.y = rotY;
    const h = yTop - yBottom;

    // Side rails + rungs
    addBox(ladder, 0.06, h + 1.1, 0.08, -0.28, yBottom + (h + 1.1) / 2, 0, MAT.hazardYellow, false);
    addBox(ladder, 0.06, h + 1.1, 0.08, 0.28, yBottom + (h + 1.1) / 2, 0, MAT.hazardYellow, false);

    for (let ry = yBottom + 0.3; ry <= yTop + 0.2; ry += 0.32) {
      const rung = addCyl(ladder, 0.02, 0.02, 0.56, 10, 0, ry, 0, MAT.chrome, false);
      rung.rotation.z = Math.PI / 2;
    }

    // Safety cage hoops above 2.0m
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

    // Interactive climb trigger ([E] ascends/descends cleanly onto catwalk)
    const climbZone = addBox(ladder, 0.85, h + 0.5, 0.85, 0, yBottom + h / 2, -0.25, MAT.glass, false, false);
    climbZone.visible = false;
    climbZone.userData.onInteract = () => {
      const goingUp = (typeof Player_Y !== "undefined" ? Player_Y : 0) < (yBottom + yTop) * 0.5;
      const destY = goingUp ? yTop + 0.08 : yBottom + 0.05;
      const forwardOffset = goingUp ? 1.1 : -1.1;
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

  // =========================================================
  // 4. MODULAR CORRIDORS, JUNCTIONS (+, T, U, L) & BLAST DOORS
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

      // Overhead coolant pipes & beveled I-beam ribs
      [-hw + 0.38, hw - 0.38].forEach((px) => {
        const pipe = addCyl(parent, 0.10, 0.10, len, 14, cx + px, hallH - 0.42, cz, MAT.chrome, false);
        pipe.rotation.x = Math.PI / 2;
      });

      const startZ = Math.min(z1, z2);
      const endZ = Math.max(z1, z2);
      for (let z = startZ + 2.8; z <= endZ - 2.0; z += 5.6) {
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

      const startX = Math.min(x1, x2);
      const endX = Math.max(x1, x2);
      for (let x = startX + 2.8; x <= endX - 2.0; x += 5.6) {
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
    // Domed ceiling housing with ceiling.png
    addBox(parent, size, 0.35, size, cx, height + 0.175, cz, MAT.ceiling, true, false);
    addBox(parent, size * 0.45, 0.08, size * 0.45, cx, height - 0.04, cz, MAT.emissiveTube, false, false);

    // Corner structural I-beam pillars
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

  function buildHydraulicBlastDoor(parent, x, z, rotY, labelText, requiredCards, onAuthorizedOpen) {
    const gate = new THREE.Group();
    gate.position.set(x, 0, z);
    gate.rotation.y = rotY;

    // Heavy wall.png bulkhead framing + animated locking pistons
    addBox(gate, 1.55, HALL_H, 0.85, -2.42, HALL_H / 2, 0, MAT.wallPrimary, true);
    addBox(gate, 1.55, HALL_H, 0.85, 2.42, HALL_H / 2, 0, MAT.wallPrimary, true);
    addBox(gate, HALL_W, 1.35, 0.88, 0, HALL_H - 0.675, 0, MAT.darkBeam, true);
    addBox(gate, 3.6, 0.04, 0.90, 0, 0.02, 0, MAT.hazardYellow, false, false);

    // Overhead status beacons
    const beacon1 = addCyl(gate, 0.14, 0.16, 0.22, 12, -1.6, 3.65, 0.45, MAT.alarmRed, false, false);
    const beacon2 = addCyl(gate, 0.14, 0.16, 0.22, 12, 1.6, 3.65, -0.45, MAT.alarmRed, false, false);

    const buildLeaf = (sideSign) => {
      const leaf = new THREE.Group();
      leaf.position.set(sideSign * 0.85, 0, 0);
      addBox(leaf, 1.70, 3.42, 0.36, 0, 1.71, 0, MAT.wallLower, true);
      addBox(leaf, 1.42, 1.30, 0.42, 0, 2.50, 0, MAT.darkBeam, false);
      addBox(leaf, 1.42, 1.18, 0.42, 0, 0.88, 0, MAT.darkBeam, false);
      addBox(leaf, 1.60, 0.08, 0.46, 0, 1.71, 0, MAT.hazardYellow, false, false);
      // Hydraulic locking piston rods
      const piston = addCyl(leaf, 0.055, 0.055, 0.85, 12, -sideSign * 0.45, 2.5, 0, MAT.chrome, false);
      piston.rotation.z = Math.PI / 2;
      return { group: leaf };
    };

    const leftData = buildLeaf(-1);
    const rightData = buildLeaf(1);
    gate.add(leftData.group, rightData.group);

    // Dual Keycard Readers
    addBox(gate, 0.36, 1.32, 0.36, 2.35, 0.66, 0.72, MAT.darkBeam, true);
    const scr1 = addBox(gate, 0.24, 0.32, 0.05, 2.35, 1.14, 0.91, MAT.hazardYellow, false, false);
    addBox(gate, 0.36, 1.32, 0.36, -2.35, 0.66, -0.72, MAT.darkBeam, true);
    const scr2 = addBox(gate, 0.24, 0.32, 0.05, -2.35, 1.14, -0.91, MAT.hazardYellow, false, false);

    makeSignPlane(gate, labelText, `REQ: ${requiredCards[0].toUpperCase()}`, "#facc15", 3.5, 0.85, 0, 4.10, 0.46, 0);
    makeSignPlane(gate, labelText, `REQ: ${requiredCards[0].toUpperCase()}`, "#facc15", 3.5, 0.85, 0, 4.10, -0.46, Math.PI);

    const doorObj = {
      leftGroup: leftData.group,
      rightGroup: rightData.group,
      isOpen: false,
      toggleMode: false
    };

    const tryUnlock = () => {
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

      if (doorObj.toggleMode) {
        doorObj.isOpen = !doorObj.isOpen;
        const mat = doorObj.isOpen ? MAT.bioGlow : MAT.hazardYellow;
        scr1.material = mat;
        scr2.material = mat;
        beacon1.material = doorObj.isOpen ? MAT.bioGlow : MAT.alarmRed;
        beacon2.material = doorObj.isOpen ? MAT.bioGlow : MAT.alarmRed;
        if (typeof onAuthorizedOpen === "function") onAuthorizedOpen(doorObj.isOpen);
        return;
      }

      if (doorObj.isOpen) return;
      doorObj.isOpen = true;
      scr1.material = MAT.bioGlow;
      scr2.material = MAT.bioGlow;
      beacon1.material = MAT.bioGlow;
      beacon2.material = MAT.bioGlow;
      if (typeof onAuthorizedOpen === "function") onAuthorizedOpen(true);
    };

    gate.traverse((c) => {
      if (c.isMesh) c.userData.onInteract = tryUnlock;
    });

    sector3Doors.push(doorObj);
    parent.add(gate);
    return doorObj;
  }

  // =========================================================
  // 5. THREE-STORY CENTRAL ATRIUM & FREIGHT CAGE ELEVATOR
  // =========================================================
  function buildThreeStoryAtriumAndElevator(parent, cx, cz) {
    const atriumSize = 18.0;
    const atriumH = 12.6; // Three-story vertical shaft
    const hw = atriumSize / 2;

    // Lower deck floor + sub-floor maintenance trench with grate_catwalk.png
    addTiledFloor(parent, atriumSize, atriumSize, cx, cz, MAT.floorTile, 0, 3.0);
    addBox(parent, 5.4, 0.08, 5.4, cx - 5.2, 0.04, cz - 5.2, MAT.grateCatwalk, true, false);
    addBox(parent, 5.4, 0.08, 5.4, cx + 5.2, 0.04, cz + 5.2, MAT.grateCatwalk, true, false);

    // Towering 3-story ceiling dome with ceiling.png + overhead gantry crane
    addBox(parent, atriumSize, 0.45, atriumSize, cx, atriumH + 0.225, cz, MAT.ceiling, true, false);
    addBox(parent, atriumSize - 1.0, 0.42, 0.65, cx, atriumH - 0.6, cz, MAT.hazardYellow, false);
    addBox(parent, 1.4, 0.55, 1.4, cx, atriumH - 0.9, cz, MAT.darkBeam, false);

    // 4 Giant Corner Structural Pillars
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

    // Perimeter walls with 6.4m corridor openings on N, S, E, W
    const sideSeg = (atriumSize - HALL_W) / 2;
    const sideOff = HALL_W / 2 + sideSeg / 2;
    [-sideOff, sideOff].forEach((off) => {
      addIndustrialWall(parent, sideSeg, atriumH, cx + off, cz - hw - 0.22, false, MAT.stripeRed, 1);
      addIndustrialWall(parent, sideSeg, atriumH, cx + off, cz + hw + 0.22, false, MAT.stripeRed, -1);
      addIndustrialWall(parent, sideSeg, atriumH, cx - hw - 0.22, cz + off, true, MAT.stripeRed, 1);
      addIndustrialWall(parent, sideSeg, atriumH, cx + hw + 0.22, cz + off, true, MAT.stripeRed, -1);
    });
    // Header walls above the 4.8m corridor openings up to 12.6m
    const headerH = atriumH - HALL_H;
    addBox(parent, HALL_W, headerH, 0.44, cx, HALL_H + headerH / 2, cz - hw - 0.22, MAT.wallPrimary, true);
    addBox(parent, HALL_W, headerH, 0.44, cx, HALL_H + headerH / 2, cz + hw + 0.22, MAT.wallPrimary, true);
    addBox(parent, 0.44, headerH, HALL_W, cx - hw - 0.22, HALL_H + headerH / 2, cz, MAT.wallPrimary, true);
    addBox(parent, 0.44, headerH, HALL_W, cx + hw + 0.22, HALL_H + headerH / 2, cz, MAT.wallPrimary, true);

    // 2nd-Story Perimeter Catwalk Ring (Y = 3.2m) + Caged Ladders
    buildCatwalkBridge(parent, cx - 6.5, cz - 6.5, cx + 6.5, cz - 6.5, CATWALK_Y, 2.2);
    buildCatwalkBridge(parent, cx - 6.5, cz + 6.5, cx + 6.5, cz + 6.5, CATWALK_Y, 2.2);
    buildCatwalkBridge(parent, cx - 6.5, cz - 5.4, cx - 6.5, cz + 5.4, CATWALK_Y, 2.2);
    buildCatwalkBridge(parent, cx + 6.5, cz - 5.4, cx + 6.5, cz + 5.4, CATWALK_Y, 2.2);

    buildCagedLadder(parent, cx - 6.5, cz + 5.2, Math.PI, 0, CATWALK_Y);
    buildCagedLadder(parent, cx + 6.5, cz - 5.2, 0, 0, CATWALK_Y);

    // Central Freight & Personnel Cage Elevator (grate_catwalk.png floor, steel cage, counterweights & cables)
    const cageGroup = new THREE.Group();
    cageGroup.position.set(cx + 4.2, 0.05, cz + 4.2);

    addBox(cageGroup, 3.2, 0.16, 3.2, 0, 0, 0, MAT.grateCatwalk, true, true);
    addBox(cageGroup, 3.2, 0.16, 3.2, 0, 2.85, 0, MAT.darkBeam, false);
    [
      [-1.5, -1.5],
      [1.5, -1.5],
      [-1.5, 1.5],
      [1.5, 1.5]
    ].forEach(([px, pz]) => {
      addBox(cageGroup, 0.12, 2.85, 0.12, px, 1.425, pz, MAT.hazardYellow, false);
    });
    // Wire mesh cage walls on 3 sides
    addBox(cageGroup, 3.0, 2.6, 0.05, 0, 1.4, -1.52, MAT.grateCatwalk, true, false);
    addBox(cageGroup, 0.05, 2.6, 3.0, 1.52, 1.4, 0, MAT.grateCatwalk, true, false);
    addBox(cageGroup, 3.0, 2.6, 0.05, 0, 1.4, 1.52, MAT.grateCatwalk, true, false);

    // Elevator call/ride control box inside cage
    addBox(cageGroup, 0.25, 0.95, 0.25, -1.25, 1.1, -1.25, MAT.darkBeam, true);
    const callBtn = addBox(cageGroup, 0.14, 0.18, 0.06, -1.25, 1.35, -1.11, MAT.bioGlow, false, false);

    // Hoist cables & counterweights running up to 12.6m ceiling
    [-0.4, 0.4].forEach((ox) => {
      addCyl(parent, 0.025, 0.025, atriumH, 8, cx + 4.2 + ox, atriumH / 2, cz + 4.2, MAT.chrome, false);
    });
    const counterweight = addBox(parent, 0.9, 1.8, 0.28, cx + 6.1, 4.5, cz + 4.2, MAT.darkBeam, false);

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
  // 6. SCP-096 ISOLATED WINDOWLESS L-JUNCTION CHAMBER
  // =========================================================
  function buildSCP096ContainmentWing(parent, cx, cz) {
    // Windowless airtight steel cube (14m x 14m) — ZERO glass or reflective surfaces
    const w = 14.0;
    const d = 14.0;
    addTiledFloor(parent, w, d, cx, cz, MAT.floorTile, 0, 2.0);
    addBox(parent, w, 0.4, d, cx, HALL_H + 0.2, cz, MAT.airtightSteel, true, false);

    // Stripped, matte airtight steel walls on all 4 sides
    addBox(parent, w, HALL_H, 0.55, cx, HALL_H / 2, cz - d / 2, MAT.airtightSteel, true);
    addBox(parent, w, HALL_H, 0.55, cx, HALL_H / 2, cz + d / 2, MAT.airtightSteel, true);
    addBox(parent, 0.55, HALL_H, d, cx + w / 2, HALL_H / 2, cz, MAT.airtightSteel, true);

    // West entry wall with double-layered steel blast doors (at cx - w/2 = -42.0)
    addBox(parent, 0.55, HALL_H, 4.0, cx - w / 2, HALL_H / 2, cz - 5.0, MAT.airtightSteel, true);
    addBox(parent, 0.55, HALL_H, 4.0, cx - w / 2, HALL_H / 2, cz + 5.0, MAT.airtightSteel, true);

    // Floor-mounted pressure sensor plates
    [-2.5, 2.5].forEach((ox) => {
      [-2.5, 2.5].forEach((oz) => {
        addBox(parent, 1.8, 0.03, 1.8, cx + ox, 0.015, cz + oz, MAT.darkBeam, false, false);
        addBox(parent, 1.84, 0.015, 0.08, cx + ox, 0.02, cz + oz + 0.88, MAT.alarmRed, false, false);
      });
    });

    // Dim red emergency strobe light inside cell
    const dimLight = new THREE.PointLight(0x991b1b, 0.55, 16);
    dimLight.position.set(cx, HALL_H - 0.5, cz);
    parent.add(dimLight);

    // Double-layered blast doors (Outer at X = -46.5, Inner at X = -42.0)
    scp096OuterDoor = buildHydraulicBlastDoor(
      parent,
      cx - w / 2 - 4.5,
      cz,
      Math.PI / 2,
      "SCP-096 AIRLOCK (OUTER)",
      ["level4card", "level5card", "level6card", "OmniCard"]
    );
    scp096OuterDoor.toggleMode = true;

    scp096InnerDoor = buildHydraulicBlastDoor(
      parent,
      cx - w / 2,
      cz,
      Math.PI / 2,
      "SCP-096 CELL (NO GLASS)",
      ["level4card", "level5card", "level6card", "OmniCard"],
      (opened) => {
        if (opened && typeof window.showStatusToast === "function") {
          window.showStatusToast("⚠️ SCP-096 CELL BREACHED — DO NOT LOOK AT ITS FACE!", "#ef4444");
        }
      }
    );
    scp096InnerDoor.toggleMode = true;

    if (typeof window.spawnNPC === "function") {
      window.spawnNPC("scp096", cx + 2.5, 0, cz, { name: "SCP-096" });
    }
  }

  // =========================================================
  // 7. SCP-049 U-JUNCTION VICTORIAN CONTAINMENT & UPPER DECK
  // =========================================================
  function buildSCP049Chamber(parent, cx, cz) {
    const w = 16.0;
    const d = 14.0;
    const totalH = 7.4;

    addTiledFloor(parent, w, d, cx, cz, MAT.floorTile, 0, 2.2);
    addBox(parent, w, 0.4, d, cx, totalH + 0.2, cz, MAT.ceiling, true, false);

    // Exterior walls
    addIndustrialWall(parent, w, totalH, cx, cz - d / 2, false, MAT.stripeRed, 1);
    addIndustrialWall(parent, w, totalH, cx, cz + d / 2, false, MAT.stripeRed, -1);
    addIndustrialWall(parent, d, totalH, cx - w / 2, cz, true, MAT.stripeRed, 1);
    addIndustrialWall(parent, d, totalH, cx + w / 2, cz, true, MAT.stripeRed, -1);

    // Lower Victorian-furnished containment cell (East side: cx + 2.0, width 11.0)
    const cellX = cx + 2.2;
    const cellW = 11.2;
    addTiledFloor(parent, cellW, d - 0.6, cellX, cz, MAT.victorianWood, 0.02, 1.8);

    // Victorian Examination Table, Antique Bookcases & Velvet Chair
    addBox(parent, 2.4, 0.88, 1.1, cellX + 1.2, 0.44, cz, MAT.victorianWood, true);
    addBox(parent, 2.2, 0.08, 0.95, cellX + 1.2, 0.90, cz, MAT.victorianVelvet, false);
    // Surgical tools tray
    addBox(parent, 0.65, 0.04, 0.45, cellX + 1.2, 0.96, cz - 0.25, MAT.chrome, false);

    // Leather-bound bookshelves along East wall
    [-3.2, 3.2].forEach((bz) => {
      addBox(parent, 0.75, 2.6, 2.4, cx + w / 2 - 0.65, 1.3, cz + bz, MAT.victorianWood, true);
      for (let sy = 0.5; sy <= 2.1; sy += 0.52) {
        addBox(parent, 0.55, 0.28, 2.1, cx + w / 2 - 0.60, sy, cz + bz, MAT.victorianVelvet, false);
      }
    });

    // Upper Observation Deck (West side: cx - 5.5, Y = CATWALK_Y) looking through glass.png
    const obsX = cx - 5.5;
    const obsW = 4.6;
    addBox(parent, obsW, 0.22, d - 0.6, obsX, CATWALK_Y - 0.11, cz, MAT.grateCatwalk, true);
    addCagedLadder(parent, obsX - 1.2, cz + 4.8, Math.PI, 0, CATWALK_Y);

    // Dividing wall between Observation Deck & Lower Cell with thick glass.png viewing pane
    const divX = cx - 3.2;
    addBox(parent, 0.45, CATWALK_Y + 1.05, d - 0.4, divX, (CATWALK_Y + 1.05) / 2, cz, MAT.wallPrimary, true);
    addReinforcedGlassPane(parent, d - 1.2, 1.95, divX, CATWALK_Y + 2.02, cz, true, true);
    addBox(parent, 0.45, totalH - (CATWALK_Y + 3.0), d - 0.4, divX, CATWALK_Y + 3.0 + (totalH - (CATWALK_Y + 3.0)) / 2, cz, MAT.wallPrimary, true);

    // Observation Console, Monitors & Microphone Array on Upper Deck
    addBox(parent, 0.95, 0.88, 6.4, divX - 0.75, CATWALK_Y + 0.44, cz, MAT.darkBeam, true);
    addBox(parent, 1.05, 0.06, 6.5, divX - 0.75, CATWALK_Y + 0.91, cz, MAT.chrome, false);
    [-1.8, 0, 1.8].forEach((mz) => {
      addBox(parent, 0.06, 0.48, 0.76, divX - 0.55, CATWALK_Y + 1.24, cz + mz, MAT.darkBeam, false);
      addBox(parent, 0.02, 0.40, 0.68, divX - 0.59, CATWALK_Y + 1.24, cz + mz, MAT.screenGlow, false, false);
    });
    // Intercom Microphone
    addCyl(parent, 0.02, 0.02, 0.35, 8, divX - 0.85, CATWALK_Y + 1.1, cz - 0.8, MAT.chrome, false);

    // Cell Entry Door on South-West lower deck
    const cellDoor = buildHydraulicBlastDoor(
      parent,
      cx - w / 2,
      cz - 3.5,
      Math.PI / 2,
      "SCP-049 CHAMBER",
      ["level4card", "level5card", "level6card", "OmniCard"]
    );
    cellDoor.toggleMode = true;

    if (typeof window.spawnNPC === "function") {
      window.spawnNPC("scp049", cellX + 0.5, 0, cz + 1.5, { name: "SCP-049" });
    }
  }

  // =========================================================
  // 8. BIOHAZARD WING (DOUBLE AIRLOCK, SCP-008 VAULT & SCP-500-1 LAB)
  // =========================================================
  function buildBiohazardWing(parent, cx, cz) {
    // 1. DOUBLE CYLINDRICAL DECONTAMINATION AIRLOCK (cz - 14.0 to cz - 4.0)
    [-11.0, -6.5].forEach((zOff, idx) => {
      const az = cz + zOff;
      // Cylindrical glass & steel decontamination chamber
      const cylWall = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.6, HALL_H, 24, 1, true),
        MAT.glass
      );
      cylWall.position.set(cx, HALL_H / 2, az);
      parent.add(cylWall);

      addBox(parent, 5.2, 0.14, 5.2, cx, 0.07, az, MAT.grateCatwalk, true, false);
      addBox(parent, 5.4, 0.35, 5.4, cx, HALL_H + 0.175, az, MAT.ceiling, true, false);

      // Overhead decontamination mist nozzle array
      [-0.8, 0.8].forEach((nx) => {
        [-0.8, 0.8].forEach((nz) => {
          addCyl(parent, 0.08, 0.14, 0.18, 10, cx + nx, HALL_H - 0.1, az + nz, MAT.chrome, false);
        });
      });

      // Wall-mounted Hazmat Suit Lockers flanking airlock
      [-3.1, 3.1].forEach((lx) => {
        addBox(parent, 0.9, 2.3, 1.4, cx + lx, 1.15, az, MAT.stripeAmber, true);
        addBox(parent, 0.06, 1.9, 1.1, cx + lx - Math.sign(lx) * 0.46, 1.15, az, MAT.glass, false);
      });
    });

    bioAirlockDoor1 = buildHydraulicBlastDoor(
      parent,
      cx,
      cz - 13.6,
      0,
      "BIOHAZARD AIRLOCK 01",
      ["level4card", "level5card", "level6card", "OmniCard"]
    );
    bioAirlockDoor1.toggleMode = true;

    bioAirlockDoor2 = buildHydraulicBlastDoor(
      parent,
      cx,
      cz - 4.0,
      0,
      "SCP-008 VAULT AIRLOCK 02",
      ["level4card", "level5card", "level6card", "OmniCard"]
    );
    bioAirlockDoor2.toggleMode = true;

    // 2. SCP-008 NEGATIVE-PRESSURE VIAL VAULT (cx, cz + 4.0, width 16, depth 14)
    const vaultZ = cz + 4.0;
    const vw = 16.0;
    const vd = 14.0;
    addTiledFloor(parent, vw, vd, cx, vaultZ, MAT.labFloor, 0, 2.0);
    addBox(parent, vw, 0.4, vd, cx, HALL_H + 0.2, vaultZ, MAT.ceiling, true, false);

    addIndustrialWall(parent, vw, HALL_H, cx, vaultZ + vd / 2, false, MAT.stripeBio, -1);
    addIndustrialWall(parent, vd, HALL_H, cx - vw / 2, vaultZ, true, MAT.stripeBio, 1);
    // North entry wall with airlock opening
    addIndustrialWall(parent, (vw - HALL_W) / 2, HALL_H, cx - HALL_W / 2 - (vw - HALL_W) / 4, vaultZ - vd / 2, false, MAT.stripeBio, 1);
    addIndustrialWall(parent, (vw - HALL_W) / 2, HALL_H, cx + HALL_W / 2 + (vw - HALL_W) / 4, vaultZ - vd / 2, false, MAT.stripeBio, 1);

    // Rows of Cryogenic Containment Pedestals with frost-covered glass.png cylinders
    [-4.2, 0.0, 4.2].forEach((px, pIdx) => {
      addBox(parent, 1.5, 1.05, 1.5, cx + px, 0.525, vaultZ + 1.5, MAT.darkBeam, true);
      addBox(parent, 1.62, 0.08, 1.62, cx + px, 1.08, vaultZ + 1.5, MAT.chrome, false);
      const cryoTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 1.55, 20),
        MAT.glass
      );
      cryoTube.position.set(cx + px, 1.88, vaultZ + 1.5);
      parent.add(cryoTube);
      addBox(parent, 1.35, 0.14, 1.35, cx + px, 2.72, vaultZ + 1.5, MAT.darkBeam, false);

      if (typeof window.summonItem === "function") {
        window.summonItem(pIdx === 1 ? "008stained_vial" : "vial", cx + px, 1.18, vaultZ + 1.5);
      }
    });

    // 3. SCP-500-1 SYNTHESIS LAB (East of 008 Vault: cx + 14.0, vaultZ, width 12, depth 14)
    const labX = cx + 14.0;
    const lw = 12.0;
    addTiledFloor(parent, lw, vd, labX, vaultZ, MAT.labFloor, 0, 2.0);
    addBox(parent, lw, 0.4, vd, labX, HALL_H + 0.2, vaultZ, MAT.ceiling, true, false);
    addIndustrialWall(parent, lw, HALL_H, labX, vaultZ - vd / 2, false, MAT.stripeBio, 1);
    addIndustrialWall(parent, lw, HALL_H, labX, vaultZ + vd / 2, false, MAT.stripeBio, -1);
    addIndustrialWall(parent, vd, HALL_H, labX + lw / 2, vaultZ, true, MAT.stripeBio, -1);

    // Sterilized glass.png pass-through window & cleanroom door dividing 008 Vault & 500-1 Lab (at cx + 8.0)
    const splitX = cx + vw / 2;
    addBox(parent, 0.4, 1.1, 8.0, splitX, 0.55, vaultZ - 2.5, MAT.wallLower, true);
    addReinforcedGlassPane(parent, 8.0, 2.1, splitX, 2.15, vaultZ - 2.5, true, true);
    addBox(parent, 0.4, 1.6, 8.0, splitX, 4.0, vaultZ - 2.5, MAT.wallPrimary, true);
    addBox(parent, 0.4, 1.6, 6.0, splitX, 4.0, vaultZ + 4.0, MAT.wallPrimary, true);

    const labDoor = buildHydraulicBlastDoor(
      parent,
      splitX,
      vaultZ + 4.0,
      Math.PI / 2,
      "SCP-500-1 SYNTHESIS LAB",
      ["level4card", "level5card", "level6card", "OmniCard"]
    );
    labDoor.toggleMode = true;

    // High-Poly Centrifuges, Microscopes, Bio-Printers & Reinforced Medical Safe
    addBox(parent, 4.4, 0.92, 1.4, labX, 0.46, vaultZ - 3.8, MAT.darkBeam, true);
    addBox(parent, 4.5, 0.06, 1.5, labX, 0.95, vaultZ - 3.8, MAT.chrome, false);
    // Centrifuge & Bio-printer housings
    addCyl(parent, 0.35, 0.42, 0.45, 16, labX - 1.2, 1.20, vaultZ - 3.8, MAT.chrome, false);
    addBox(parent, 0.75, 0.65, 0.65, labX + 1.1, 1.30, vaultZ - 3.8, MAT.screenGlow, false, false);

    // Reinforced Medical Safe holding SCP-500-1 & Medkits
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
  // 9. MAIN SECTOR 3 INITIALIZER
  // =========================================================
  window.init_Sector3 = function (mapContainer, sceneRef) {
    if (!mapContainer) return;

    sector3Doors = [];
    sector3Vents = [];
    atriumElevator = null;
    scp096OuterDoor = null;
    scp096InnerDoor = null;
    bioAirlockDoor1 = null;
    bioAirlockDoor2 = null;
    scp999Trails = [];

    if (sceneRef) {
      sceneRef.fog = new THREE.FogExp2(0x070b12, 0.016);
      const dirLight = new THREE.DirectionalLight(0xe2e8f0, 1.05);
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

    const hw = HALL_W / 2; // 3.2m

    // ---------------------------------------------------------
    // 1. THREE-STORY CENTRAL ATRIUM & ELEVATOR AT (0, 0)
    // ---------------------------------------------------------
    buildThreeStoryAtriumAndElevator(mapContainer, 0, 0);

    // ---------------------------------------------------------
    // 2. WEST TRANSIT -> SECTOR 2 BLAST DOOR (X = -32, Z = 0)
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, -9.0, 0, -18.0 + hw, 0, MAT.stripeAmber);
    buildJunction(mapContainer, -18.0, 0, { N: true, S: false, E: true, W: true }, MAT.stripeAmber);
    buildHallSegment(mapContainer, -18.0 - hw, 0, -31.6, 0, MAT.stripeAmber);

    buildHydraulicBlastDoor(
      mapContainer,
      -32.0,
      0,
      Math.PI / 2,
      "SECTOR 2 TRANSIT BULKHEAD",
      ["level4card", "level5card", "level6card", "OmniCard"],
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("Returning to Sector 2...", "#38bdf8");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("Sector2", -22.5, 0.05, 0, -Math.PI / 2);
          }
        }, 900);
      }
    );

    // ---------------------------------------------------------
    // 3. NORTH-WEST ISOLATED L-JUNCTION WING -> SCP-096 CUBE
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, -18.0, -hw, -18.0, -24.0 + hw, MAT.stripeRed);
    buildJunction(mapContainer, -18.0, -24.0, { N: false, S: true, E: false, W: true }, MAT.stripeRed);
    // Long windowless corridor to SCP-096 double blast doors
    buildHallSegment(mapContainer, -18.0 - hw, -24.0, -35.0, -24.0, MAT.stripeRed);
    buildSCP096ContainmentWing(mapContainer, -35.0, -24.0);

    // ---------------------------------------------------------
    // 4. NORTH WING -> (U) LOOP CORRIDOR & SCP-049 CHAMBER
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, 0, -9.0, 0, -22.0 + hw, MAT.stripeRed);
    buildJunction(mapContainer, 0, -22.0, { N: true, S: true, E: true, W: false }, MAT.stripeRed);

    // U-Loop Corridor wrapping around SCP-049 Containment Block
    buildHallSegment(mapContainer, 0, -22.0 - hw, 0, -36.0 + hw, MAT.stripeRed);
    buildJunction(mapContainer, 0, -36.0, { N: false, S: true, E: true, W: false }, MAT.stripeRed);
    buildHallSegment(mapContainer, hw, -36.0, 22.0 - hw, -36.0, MAT.stripeRed);
    buildJunction(mapContainer, 22.0, -36.0, { N: false, S: true, E: false, W: true }, MAT.stripeRed);
    buildHallSegment(mapContainer, 22.0, -36.0 + hw, 22.0, -22.0 - hw, MAT.stripeRed);
    buildJunction(mapContainer, 22.0, -22.0, { N: true, S: false, E: false, W: true }, MAT.stripeRed);
    buildHallSegment(mapContainer, hw, -22.0, 22.0 - hw, -22.0, MAT.stripeRed);

    // SCP-049 Victorian Chamber inside the U-loop checkpoint (X = 11, Z = -29)
    buildSCP049Chamber(mapContainer, 11.0, -29.0);

    // ---------------------------------------------------------
    // 5. SOUTH WING -> (+) BIOHAZARD HUB, 008 VAULT & 500-1 LAB
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, 0, 9.0, 0, 20.0 - hw, MAT.stripeBio);
    buildJunction(mapContainer, 0, 20.0, { N: true, S: true, E: false, W: false }, MAT.stripeBio);
    // Glowing yellow-and-black biohazard floor warning strips
    addBox(mapContainer, 5.8, 0.02, 0.45, 0, 0.015, 22.6, MAT.hazardYellow, false, false);
    addBox(mapContainer, 5.8, 0.02, 0.45, 0, 0.015, 23.4, MAT.darkBeam, false, false);

    buildBiohazardWing(mapContainer, 0, 36.8);

    // ---------------------------------------------------------
    // 6. EAST WING -> SECTOR 4 HEAVY CONTAINMENT BULKHEAD (X = +36, Z = 0)
    // ---------------------------------------------------------
    buildHallSegment(mapContainer, 9.0, 0, 22.0 - hw, 0, MAT.stripeRed);
    buildJunction(mapContainer, 22.0, 0, { N: true, S: false, E: true, W: true }, MAT.stripeRed);
    buildHallSegment(mapContainer, 22.0 + hw, 0, 35.6, 0, MAT.stripeRed);

    // Upper Catwalk spanning East Transit Corridor & overlooking the East (T) Junction
    buildCatwalkBridge(mapContainer, 9.0, 0, 24.0, 0, CATWALK_Y, 2.2);
    buildCagedLadder(mapContainer, 23.5, 2.2, 0, 0, CATWALK_Y);

    // Flanking security turrets & observation windows before Sector 4 Bulkhead
    [-2.4, 2.4].forEach((tz) => {
      addBox(mapContainer, 0.85, 1.35, 0.85, 33.8, 0.675, tz, MAT.darkBeam, true);
      addCyl(mapContainer, 0.28, 0.34, 0.45, 14, 33.8, 1.55, tz, MAT.chrome, false);
      const barrel = addCyl(mapContainer, 0.06, 0.06, 0.95, 10, 33.3, 1.55, tz, MAT.alarmRed, false);
      barrel.rotation.z = Math.PI / 2;
    });

    buildHydraulicBlastDoor(
      mapContainer,
      36.0,
      0,
      Math.PI / 2,
      "SECTOR 4 HCZ QUARANTINE BULKHEAD",
      ["level5card", "level6card", "OmniCard"],
      () => {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("LEVEL 5 ACCEPTED — Entering Sector 4 (HCZ)...", "#22c55e");
        }
        setTimeout(() => {
          if (typeof window.SwitchSector === "function") {
            window.SwitchSector("Sector4", -16.0, 0.05, 10.0, 0);
          }
        }, 900);
      }
    );

    // ---------------------------------------------------------
    // 7. ROAMING ENTITIES, SECURITY & SCP-999 SLIME TRAILS
    // ---------------------------------------------------------
    if (typeof window.spawnNPC === "function") {
      window.spawnNPC("scp999", -3.5, 0, 2.5, { name: "SCP-999" });
      window.spawnNPC("scp131a", -6.0, 0, -4.0, { name: "SCP-131-A" });
      window.spawnNPC("scp131b", 6.0, 0, -4.0, { name: "SCP-131-B" });

      window.spawnNPC("NU-7", 14.0, 0, -12.0, { name: "Nu7-Sergeant-Alpha" });
      window.spawnNPC("NU-7", 28.0, 0, 0.0, { name: "Nu7-Turret-Guard" });
      window.spawnNPC("beta7", 0.0, 0, 16.0, { name: "Beta7-Bio-Lead" });
      window.spawnNPC("guard", -18.0, 0, 0.0, { name: "MCZ-West-Guard" });
      window.spawnNPC("scientest", 5.5, CATWALK_Y + 0.05, -29.0, { name: "Dr. Hamm (049 Deck)" });
    }

    // ---------------------------------------------------------
    // 8. PER-FRAME DOOR ANIMATION, ELEVATOR LIFT & SCP-999 TRAILS
    // ---------------------------------------------------------
    let trailSpawnTimer = 0;

    function updateSector3Frame(dt) {
      if (typeof current_map !== "undefined" && current_map !== "Sector3") return;

      for (let i = 0; i < sector3Doors.length; i++) {
        const d = sector3Doors[i];
        const targetL = d.isOpen ? -2.55 : -0.85;
        const targetR = d.isOpen ? 2.55 : 0.85;
        d.leftGroup.position.x += (targetL - d.leftGroup.position.x) * Math.min(1, dt * 4);
        d.rightGroup.position.x += (targetR - d.rightGroup.position.x) * Math.min(1, dt * 4);
      }

      if (atriumElevator && atriumElevator.cage) {
        const dy = atriumElevator.targetY - atriumElevator.cage.position.y;
        if (Math.abs(dy) > 0.01) {
          const step = Math.sign(dy) * Math.min(Math.abs(dy), 2.4 * dt);
          atriumElevator.cage.position.y += step;
          if (atriumElevator.counterweight) {
            atriumElevator.counterweight.position.y -= step;
          }
          // Lift player smoothly if standing inside the cage
          if (
            typeof Player_X !== "undefined" &&
            Math.abs(Player_X - atriumElevator.cage.position.x) <= 1.55 &&
            Math.abs(Player_Z - atriumElevator.cage.position.z) <= 1.55
          ) {
            Player_Y = atriumElevator.cage.position.y + 0.05;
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
      window.registerEngineFrameHook(updateSector3Frame);
    }

    // Default Entry Spawn Point (West Sector 2 Bulkhead)
    if (typeof window.setPlayerPosition === "function") {
      window.setPlayerPosition(-28.5, 0.05, 0, -Math.PI / 2);
    }
  };
})();
