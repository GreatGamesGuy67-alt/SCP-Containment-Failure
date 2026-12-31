/*=========================================================/
/=============[ MAPS / CDCZ.JS - HIGH POLY ]==============/
/======[ Class-D Containment Zone - Site-19 ]=============/
/=========================================================*/

(function () {
  "use strict";

  const YELLOW_LINE_Z = -18.5;
  let yellowLineBreached = false;
  let cdczGuards = [];
  let cdczDoors = [];
  let sittingState = null;

  // Basketball state
  let basketballMesh = null;
  let basketballVel = new THREE.Vector3();
  let basketballHeld = false;
  let courtScore = { home: 0, away: 0 };
  let scoreboardSprite = null;
  let basketScoreCooldown = 0;

  // High-poly reusable PBR Materials (starts visible gray so walls are never black while loading)
  const MAT = {
    concreteFloor: new THREE.MeshStandardMaterial({ color: 0x333840, roughness: 0.85, metalness: 0.1 }),
    atriumTile: new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.55, metalness: 0.2 }),
 ceiling: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82, metalness: 0.15 }),
    commonsCarpet: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92, metalness: 0.05 }),
    concreteWall: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78, metalness: 0.12 }),
    darkTrim: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.95 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.8 }),
    cellMattress: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, metalness: 0.05 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85, metalness: 0.02 }),
    orangeBlanket: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85, metalness: 0.05 }),
    orangeSeat: new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48, metalness: 0.12 }),
    loungeFabric: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88, metalness: 0.05 }),
    loungeCushion: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82, metalness: 0.08 }),
    hazardYellow: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xfacc15,
      emissiveIntensity: 0.3,
      roughness: 0.4,
      metalness: 0.2
    }),
    blastDoor: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.88 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1
    }),
    courtWood: new THREE.MeshStandardMaterial({ color: 0xc28540, roughness: 0.36, metalness: 0.08 }),
    courtLine: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }),
    courtPaint: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 }),
    rimOrange: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.6 }),
    emissiveTube: new THREE.MeshBasicMaterial({ color: 0xf1f5f9 })
  };
  // Load glass.png onto MAT.glass (updates all coffee tables automatically)
  const glassLoader = new THREE.TextureLoader();
  const applyGlassPng = (tex) => {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    MAT.glass.color.setHex(0xffffff);
    MAT.glass.map = tex;
    MAT.glass.transparent = true;
    MAT.glass.opacity = 0.6;      // Adjust between 0.2 (very clear) and 0.85 (frosted)
    MAT.glass.depthWrite = false; // Keeps the lower shelf & floor visible through the glass
    MAT.glass.needsUpdate = true;
  };

  glassLoader.load(
    "../assets/glass.png",
    applyGlassPng,
    undefined,
    () =>
      glassLoader.load(
        "../../assets/glass.png",
        applyGlassPng,
        undefined,
        () => glassLoader.load("assets/glass.png", applyGlassPng)
      )
  );
  // 1. Auto-resize wall.png to 128x128 power-of-two CanvasTexture (0 clones, full mipmaps)
    // 1. Auto-resize wall.png to 128x128 & synthesize a matching normalMap (0 extra files, 0 clones)
  function createNormalMapFromCanvas(sourceCanvas, strength = 2.4) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const srcData = sourceCanvas.getContext("2d").getImageData(0, 0, w, h).data;

    const normCanvas = document.createElement("canvas");
    normCanvas.width = w;
    normCanvas.height = h;
    const normCtx = normCanvas.getContext("2d");
    const outImg = normCtx.createImageData(w, h);
    const dst = outImg.data;

    // Sample grayscale height with wrap-around so seams stay seamless
    const heightAt = (x, y) => {
      const wx = (x + w) % w;
      const wy = (y + h) % h;
      const idx = (wy * w + wx) * 4;
      return (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Sobel gradient X and Y
        const tl = heightAt(x - 1, y - 1);
        const t  = heightAt(x,     y - 1);
        const tr = heightAt(x + 1, y - 1);
        const l  = heightAt(x - 1, y);
        const r  = heightAt(x + 1, y);
        const bl = heightAt(x - 1, y + 1);
        const b  = heightAt(x,     y + 1);
        const br = heightAt(x + 1, y + 1);

        const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
        const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

        let nx = -dX * strength;
        let ny = -dY * strength;
        let nz = 1.0;
        const invLen = 1.0 / Math.hypot(nx, ny, nz);
        nx *= invLen;
        ny *= invLen;
        nz *= invLen;

        const outIdx = (y * w + x) * 4;
        dst[outIdx]     = Math.round((nx * 0.5 + 0.5) * 255); // R (X)
        dst[outIdx + 1] = Math.round((ny * 0.5 + 0.5) * 255); // G (Y)
        dst[outIdx + 2] = Math.round((nz * 0.5 + 0.5) * 255); // B (Z)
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

  function loadResizedWallTexture(paths, onReady) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    let idx = 0;

    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, 128, 128);

      const colorTex = new THREE.CanvasTexture(c);
      colorTex.wrapS = THREE.RepeatWrapping;
      colorTex.wrapT = THREE.RepeatWrapping;
      colorTex.minFilter = THREE.LinearMipmapLinearFilter;
      colorTex.magFilter = THREE.LinearFilter;
      colorTex.generateMipmaps = true;
      colorTex.colorSpace = THREE.SRGBColorSpace;
      colorTex.needsUpdate = true;

      // Synthesize matching 128x128 normal map from the exact same wall pixels
      const normalTex = createNormalMapFromCanvas(c, 2.4);

      if (typeof onReady === "function") onReady(colorTex, normalTex);
    };

    img.onerror = () => {
      idx++;
      if (idx < paths.length) {
        img.src = paths[idx];
      } else {
        console.warn("wall.png not found in any fallback path:", paths);
      }
    };

    img.src = paths[0];
  }

  loadResizedWallTexture(
    ["../assets/wall.png", "../../assets/wall.png", "assets/wall.png"],
    (colorTex, normalTex) => {
      MAT.concreteWall.color.setHex(0xffffff);
      MAT.concreteWall.map = colorTex;
      MAT.concreteWall.normalMap = normalTex;
      MAT.concreteWall.normalScale = new THREE.Vector2(1.15, 1.15);
      MAT.concreteWall.needsUpdate = true;
      if (typeof renderer !== "undefined" && renderer.shadowMap) {
        renderer.shadowMap.needsUpdate = true;
      }
    }
  );
  loadResizedWallTexture(
    ["../assets/ceiling.png", "../../assets/ceiling.png", "assets/ceiling.png"],
    (colorTex, normalTex) => {
      MAT.ceiling.color.setHex(0xffffff);
      MAT.ceiling.map = colorTex;
      MAT.ceiling.normalMap = normalTex;
      MAT.ceiling.normalScale = new THREE.Vector2(1.0, 1.0);
      MAT.ceiling.needsUpdate = true;
      if (typeof renderer !== "undefined" && renderer.shadowMap) {
        renderer.shadowMap.needsUpdate = true;
      }
    }
  );
  // 2. Scale UV coordinates per-box so 1 shared material tiles seamlessly with ZERO clones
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
    if (mat === MAT.concreteWall || mat === MAT.ceiling) {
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
  // ULTRA HIGH-POLY FURNITURE & PROPS
  // =========================================================

  function buildHighPolyDiningChair(parent, x, z, rotY) {
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);
    chair.rotation.y = rotY;

    // 4 splayed tubular chrome legs + rubber floor glides
    const legOffsets = [
      [-0.21, -0.21, 0.06, 0.06],
      [0.21, -0.21, -0.06, 0.06],
      [-0.21, 0.21, 0.06, -0.06],
      [0.21, 0.21, -0.06, -0.06]
    ];
    for (let i = 0; i < legOffsets.length; i++) {
      const [lx, lz, rx, rz] = legOffsets[i];
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.46, 16), MAT.chrome);
      leg.position.set(lx, 0.23, lz);
      leg.rotation.set(rz, 0, rx);
      leg.castShadow = true;
      leg.receiveShadow = true;
      chair.add(leg);

      const glide = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.018, 16), MAT.darkTrim);
      glide.position.set(lx * 1.06, 0.009, lz * 1.06);
      glide.castShadow = true;
      chair.add(glide);
    }

    // Under-seat H-frame crossbars
    const bar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.40, 12), MAT.darkSteel);
    bar1.rotation.z = Math.PI / 2;
    bar1.position.set(0, 0.42, -0.15);
    chair.add(bar1);

    const bar2 = bar1.clone();
    bar2.position.set(0, 0.42, 0.15);
    chair.add(bar2);

    // Contoured seat pan + front waterfall cushion edge
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.44), MAT.darkSteel);
    seatBase.position.set(0, 0.445, 0);
    seatBase.castShadow = true;
    seatBase.receiveShadow = true;
    chair.add(seatBase);

    const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.045, 0.40), MAT.orangeSeat);
    seatPad.position.set(0, 0.475, -0.01);
    seatPad.castShadow = true;
    seatPad.receiveShadow = true;
    chair.add(seatPad);

    const frontBolster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.44, 20), MAT.orangeSeat);
    frontBolster.rotation.z = Math.PI / 2;
    frontBolster.position.set(0, 0.472, 0.19);
    frontBolster.castShadow = true;
    chair.add(frontBolster);

    // Dual curved backrest uprights
    [-0.17, 0.17].forEach((bx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 16), MAT.chrome);
      post.position.set(bx, 0.67, -0.21);
      post.rotation.x = -0.14;
      post.castShadow = true;
      chair.add(post);
    });

    // Ergonomic curved backrest shell + padded cushion
    const backShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.24, 24, 1, true, Math.PI * 0.72, Math.PI * 0.56),
      MAT.darkSteel
    );
    backShell.position.set(0, 0.78, 0.04);
    backShell.castShadow = true;
    chair.add(backShell);

    const backPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.268, 0.268, 0.21, 24, 1, false, Math.PI * 0.74, Math.PI * 0.52),
      MAT.orangeSeat
    );
    backPad.position.set(0, 0.78, 0.045);
    backPad.castShadow = true;
    backPad.receiveShadow = true;
    chair.add(backPad);

    // Tubular armrests with padded tops
    [-0.24, 0.24].forEach((ax) => {
      const armSupport = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.20, 12), MAT.chrome);
      armSupport.position.set(ax, 0.55, 0.04);
      armSupport.castShadow = true;
      chair.add(armSupport);

      const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, 0.28), MAT.darkTrim);
      armPad.position.set(ax, 0.655, -0.02);
      armPad.castShadow = true;
      chair.add(armPad);
    });

    // Invisible interaction collider for [E] sitting
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.9, 0.55),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0, 0.45, 0);
    hitBox.userData.onInteract = () => {
      toggleSitOnChair(x, z, rotY);
    };
    chair.add(hitBox);

    parent.add(chair);
  }

  function buildHighPolyLoungeSofa(parent, x, z, rotY) {
    const sofa = new THREE.Group();
    sofa.position.set(x, 0, z);
    sofa.rotation.y = rotY;

    // Brushed steel base plinth & 4 cylindrical legs
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 0.86), MAT.darkSteel);
    plinth.position.set(0, 0.15, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    sofa.add(plinth);

    [
      [-1.08, -0.35],
      [1.08, -0.35],
      [-1.08, 0.35],
      [1.08, 0.35]
    ].forEach(([lx, lz]) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.09, 18), MAT.chrome);
      foot.position.set(lx, 0.045, lz);
      foot.castShadow = true;
      sofa.add(foot);
    });

    // 3 individual sculpted seat cushions with rounded front bolsters
    [-0.74, 0, 0.74].forEach((cx) => {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.18, 0.74), MAT.loungeCushion);
      cushion.position.set(cx, 0.31, 0.04);
      cushion.castShadow = true;
      cushion.receiveShadow = true;
      sofa.add(cushion);

      const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.70, 20), MAT.loungeCushion);
      bolster.rotation.z = Math.PI / 2;
      bolster.position.set(cx, 0.31, 0.40);
      bolster.castShadow = true;
      sofa.add(bolster);

      // Angled backrest pillow
      const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.44, 0.18), MAT.loungeFabric);
      backCushion.position.set(cx, 0.58, -0.29);
      backCushion.rotation.x = -0.14;
      backCushion.castShadow = true;
      backCushion.receiveShadow = true;
      sofa.add(backCushion);
    });

    // Rear frame & rolled armrests
    const rearFrame = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.68, 0.14), MAT.darkTrim);
    rearFrame.position.set(0, 0.48, -0.39);
    rearFrame.castShadow = true;
    rearFrame.receiveShadow = true;
    sofa.add(rearFrame);

    [-1.16, 1.16].forEach((ax) => {
      const armBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.86), MAT.loungeFabric);
      armBox.position.set(ax, 0.40, 0);
      armBox.castShadow = true;
      armBox.receiveShadow = true;
      sofa.add(armBox);

      const armRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.86, 20), MAT.loungeCushion);
      armRoll.rotation.x = Math.PI / 2;
      armRoll.position.set(ax, 0.61, 0);
      armRoll.castShadow = true;
      sofa.add(armRoll);
    });

    // Solid collider & sit trigger
    const colBox = addBox(sofa, 2.46, 0.82, 0.90, 0, 0.41, 0, MAT.darkTrim, true, false);
    colBox.visible = false;
    colBox.userData.onInteract = () => {
      toggleSitOnChair(x, z, rotY);
    };

    parent.add(sofa);
  }

  function buildHighPolyCoffeeTable(parent, x, z) {
    const tbl = new THREE.Group();
    tbl.position.set(x, 0, z);

    // Chrome cross frame
    [-0.55, 0.55].forEach((lx) => {
      [-0.28, 0.28].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 16), MAT.chrome);
        leg.position.set(lx, 0.21, lz);
        leg.castShadow = true;
        tbl.add(leg);
      });
    });

    // Lower magazine shelf
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.025, 0.60), MAT.darkSteel);
    shelf.position.set(0, 0.16, 0);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    tbl.add(shelf);

    // Tempered glass tabletop with steel trim
    const glassTop = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.03, 0.68), MAT.glass);
    glassTop.position.set(0, 0.43, 0);
    glassTop.receiveShadow = true;
    tbl.add(glassTop);

    const col = addBox(tbl, 1.26, 0.45, 0.68, 0, 0.225, 0, MAT.darkTrim, true, false);
    col.visible = false;
    parent.add(tbl);
  }

  function buildHighPolyDiningTable(parent, x, z) {
    const tbl = new THREE.Group();
    tbl.position.set(x, 0, z);

    // Dual heavy cast-iron pedestals with circular floor flanges
    [-0.85, 0.85].forEach((px) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.03, 24), MAT.darkTrim);
      base.position.set(px, 0.015, 0);
      base.castShadow = true;
      base.receiveShadow = true;
      tbl.add(base);

      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.72, 20), MAT.darkSteel);
      col.position.set(px, 0.37, 0);
      col.castShadow = true;
      tbl.add(col);
    });

    // Beveled tabletop & stainless steel edge band
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.055, 1.08), MAT.steel);
    top.position.set(0, 0.75, 0);
    top.castShadow = true;
    top.receiveShadow = true;
    tbl.add(top);

    const edgeTrim = new THREE.Mesh(new THREE.BoxGeometry(2.53, 0.04, 1.11), MAT.darkTrim);
    edgeTrim.position.set(0, 0.745, 0);
    edgeTrim.castShadow = true;
    tbl.add(edgeTrim);

    // Center napkin & condiment caddy
    const caddy = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.14), MAT.chrome);
    caddy.position.set(0, 0.84, 0);
    caddy.castShadow = true;
    tbl.add(caddy);

    // Detailed food trays, bowls, and cups on the table
    const traySpots = [
      [-0.72, -0.28],
      [0.72, -0.28],
      [-0.72, 0.28],
      [0.72, 0.28]
    ];
    traySpots.forEach(([tx, tz], idx) => {
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.016, 0.30), MAT.orangeSeat);
      tray.position.set(tx, 0.786, tz);
      tray.castShadow = true;
      tray.receiveShadow = true;
      tbl.add(tray);

      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.018, 20), MAT.pillow);
      plate.position.set(tx - 0.06, 0.80, tz);
      plate.castShadow = true;
      tbl.add(plate);

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.10, 16), MAT.chrome);
      cup.position.set(tx + 0.12, 0.84, tz + (idx % 2 === 0 ? -0.05 : 0.05));
      cup.castShadow = true;
      tbl.add(cup);
    });

    const tblCol = addBox(tbl, 2.52, 0.78, 1.10, 0, 0.39, 0, MAT.darkTrim, true, false);
    tblCol.visible = false;

    // 4 high-poly ergonomic dining chairs around the table
    buildHighPolyDiningChair(parent, x - 0.68, z - 0.78, 0);
    buildHighPolyDiningChair(parent, x + 0.68, z - 0.78, 0);
    buildHighPolyDiningChair(parent, x - 0.68, z + 0.78, Math.PI);
    buildHighPolyDiningChair(parent, x + 0.68, z + 0.78, Math.PI);

    parent.add(tbl);
  }

  function buildHighPolyCell(parent, index, xCenter, zCenter, side, startOpen) {
    const cellW = 4.2;
    const cellD = 3.6;
    const cellH = 3.8;
    const dir = side === "west" ? 1 : -1;
    const frontX = xCenter + dir * (cellW / 2);

    // Side & back walls
    addBox(parent, cellW, cellH, 0.24, xCenter, cellH / 2, zCenter - cellD / 2, MAT.concreteWall, true);
    addBox(parent, cellW, cellH, 0.24, xCenter, cellH / 2, zCenter + cellD / 2, MAT.concreteWall, true);
    addBox(parent, 0.26, cellH, cellD, xCenter - dir * (cellW / 2), cellH / 2, zCenter, MAT.concreteWall, true);

    // Front doorway framing & header
    addBox(parent, 0.26, cellH, 0.95, frontX, cellH / 2, zCenter - 1.32, MAT.darkTrim, true);
    addBox(parent, 0.26, cellH, 0.95, frontX, cellH / 2, zCenter + 1.32, MAT.darkTrim, true);
    addBox(parent, 0.30, 1.25, cellD, frontX, 3.18, zCenter, MAT.darkTrim, true);

    // Overhead slide rail housing
    addBox(parent, 0.36, 0.14, 3.4, frontX, 2.52, zCenter, MAT.steel, false);

    // Cell ID Plaque
    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 256;
    labelCanvas.height = 96;
    const lctx = labelCanvas.getContext("2d");
    lctx.fillStyle = "#0f172a";
    lctx.fillRect(0, 0, 256, 96);
    lctx.strokeStyle = "#f97316";
    lctx.lineWidth = 6;
    lctx.strokeRect(4, 4, 248, 88);
    lctx.fillStyle = "#f8fafc";
    lctx.font = "bold 40px monospace";
    lctx.textAlign = "center";
    lctx.fillText(`CELL ${String(index).padStart(2, "0")}`, 128, 62);
    const signTex = new THREE.CanvasTexture(labelCanvas);
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 0.32),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    signMesh.position.set(frontX + dir * 0.17, 2.95, zCenter);
    signMesh.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    parent.add(signMesh);

    // High-Poly Double Bunk Bed tucked cleanly against North wall
    const bedGroup = new THREE.Group();
    const bedX = xCenter - dir * 0.55;
    const bedZ = zCenter - 1.26;
    bedGroup.position.set(bedX, 0, bedZ);

    [
      [-0.96, -0.44],
      [0.96, -0.44],
      [-0.96, 0.44],
      [0.96, 0.44]
    ].forEach(([px, pz]) => {
      addCyl(bedGroup, 0.032, 0.032, 2.18, 16, px, 1.09, pz, MAT.darkSteel, false);
    });

    // Lower & Upper bunks + mattresses + pillows + blankets + guardrail + ladder
    addBox(bedGroup, 1.98, 0.07, 0.92, 0, 0.45, 0, MAT.darkSteel, false);
    addBox(bedGroup, 1.90, 0.13, 0.84, 0, 0.55, 0, MAT.cellMattress, false);
    addBox(bedGroup, 1.15, 0.145, 0.85, 0.25, 0.555, 0, MAT.orangeBlanket, false);
    addBox(bedGroup, 0.36, 0.09, 0.54, -0.68, 0.64, 0, MAT.pillow, false);

    addBox(bedGroup, 1.98, 0.07, 0.92, 0, 1.56, 0, MAT.darkSteel, false);
    addBox(bedGroup, 1.90, 0.13, 0.84, 0, 1.66, 0, MAT.cellMattress, false);
    addBox(bedGroup, 1.15, 0.145, 0.85, 0.25, 1.665, 0, MAT.orangeBlanket, false);
    addBox(bedGroup, 0.36, 0.09, 0.54, -0.68, 1.75, 0, MAT.pillow, false);
    addBox(bedGroup, 1.35, 0.035, 0.035, 0.15, 1.88, 0.44, MAT.steel, false);

    [-0.78, -0.46].forEach((lx) => {
      addCyl(bedGroup, 0.02, 0.02, 1.75, 12, lx, 0.88, 0.47, MAT.steel, false);
    });
    for (let r = 0; r < 5; r++) {
      addBox(bedGroup, 0.32, 0.024, 0.024, -0.62, 0.34 + r * 0.32, 0.47, MAT.steel, false);
    }

    const bedCollider = addBox(parent, 2.02, 2.15, 0.96, bedX, 1.075, bedZ, MAT.darkSteel, true, false);
    bedCollider.visible = false;
    parent.add(bedGroup);

    // High-Poly Stainless Steel Toilet & Sink Combo Unit in South-Back corner
    const unitGroup = new THREE.Group();
    const unitX = xCenter - dir * 1.48;
    const unitZ = zCenter + 1.18;
    unitGroup.position.set(unitX, 0, unitZ);

    addCyl(unitGroup, 0.19, 0.23, 0.38, 24, 0, 0.19, 0, MAT.chrome, false);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.22, 24), MAT.chrome);
    bowl.position.set(0, 0.44, 0.08);
    bowl.scale.set(0.92, 1, 1.18);
    bowl.castShadow = true;
    bowl.receiveShadow = true;
    unitGroup.add(bowl);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.032, 16, 28), MAT.steel);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 0.55, 0.08);
    rim.scale.set(0.92, 1.18, 1);
    unitGroup.add(rim);

    addBox(unitGroup, 0.48, 0.94, 0.42, 0, 0.47, -0.24, MAT.chrome, false);
    addCyl(unitGroup, 0.14, 0.11, 0.10, 20, 0, 0.95, -0.22, MAT.steel, false);
    addCyl(unitGroup, 0.015, 0.015, 0.12, 12, 0, 1.02, -0.34, MAT.chrome, false);

    const unitCollider = addBox(parent, 0.54, 1.05, 0.78, unitX, 0.525, unitZ - 0.04, MAT.chrome, true, false);
    unitCollider.visible = false;
    parent.add(unitGroup);

    // Overhead Recessed Cell Light
    addBox(parent, 1.1, 0.06, 0.28, xCenter, cellH - 0.04, zCenter, MAT.emissiveTube, false, false);

    // Interactive Sliding Cell Door
    const doorGroup = new THREE.Group();
    const closedZ = zCenter;
    const openZ = zCenter + 1.55;
    doorGroup.position.set(frontX, 0, startOpen ? openZ : closedZ);

    addBox(doorGroup, 0.09, 2.42, 0.07, 0, 1.21, -0.78, MAT.steel, false);
    addBox(doorGroup, 0.09, 2.42, 0.07, 0, 1.21, 0.78, MAT.steel, false);
    addBox(doorGroup, 0.09, 0.08, 1.62, 0, 2.40, 0, MAT.steel, false);
    addBox(doorGroup, 0.09, 0.08, 1.62, 0, 0.06, 0, MAT.steel, false);
    addBox(doorGroup, 0.10, 0.14, 1.60, 0, 1.18, 0, MAT.darkTrim, false);

    for (let b = -3; b <= 3; b++) {
      addCyl(doorGroup, 0.018, 0.018, 2.34, 14, 0, 1.21, b * 0.21, MAT.chrome, false);
    }

    const doorCol = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.42, 1.62),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    doorCol.position.set(0, 1.21, 0);
    doorGroup.add(doorCol);
    if (typeof window.registerCollider === "function") {
      window.registerCollider(doorCol);
    }

    const doorEntry = {
      group: doorGroup,
      collider: doorCol,
      isOpen: !!startOpen,
      closedZ,
      openZ
    };

    const toggleCellDoor = () => {
      doorEntry.isOpen = !doorEntry.isOpen;
    };
    doorGroup.traverse((child) => {
      if (child.isMesh) {
        child.userData.onInteract = toggleCellDoor;
      }
    });

    parent.add(doorGroup);
    cdczDoors.push(doorEntry);
  }

  function buildSecurityCamera(parent, x, y, z, rotY) {
    const camGroup = new THREE.Group();
    camGroup.position.set(x, y, z);
    camGroup.rotation.y = rotY;

    addBox(camGroup, 0.12, 0.12, 0.05, 0, 0, 0, MAT.darkTrim, false);
    addCyl(camGroup, 0.025, 0.025, 0.22, 12, 0, -0.05, 0.10, MAT.steel, false);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.32), MAT.chrome);
    body.position.set(0, -0.14, 0.24);
    body.rotation.x = 0.38;
    body.castShadow = true;
    camGroup.add(body);

    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff1111 })
    );
    led.position.set(0.05, -0.12, 0.39);
    camGroup.add(led);

    parent.add(camGroup);
  }

  function buildHighPolyHoop(parent, x, z, facingSign) {
    const hoop = new THREE.Group();
    hoop.position.set(x, 0, z);

    addBox(hoop, 0.85, 0.65, 0.85, 0, 0.325, 0, MAT.darkTrim, true);
    addBox(hoop, 0.26, 3.35, 0.26, 0, 1.675, 0, MAT.darkSteel, true);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.16), MAT.darkSteel);
    arm.position.set(facingSign * 0.52, 3.18, 0);
    arm.castShadow = true;
    hoop.add(arm);

    const boardX = facingSign * 1.05;
    addBox(hoop, 0.06, 1.08, 1.82, boardX, 3.35, 0, MAT.glass, true);
    addBox(hoop, 0.08, 0.06, 1.86, boardX, 3.90, 0, MAT.chrome, false);
    addBox(hoop, 0.08, 0.06, 1.86, boardX, 2.80, 0, MAT.chrome, false);

    const rimX = boardX + facingSign * 0.31;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 16, 28), MAT.rimOrange);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(rimX, 3.05, 0);
    rim.castShadow = true;
    hoop.add(rim);

    const net = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.14, 0.44, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, wireframe: true })
    );
    net.position.set(rimX, 2.82, 0);
    hoop.add(net);

    parent.add(hoop);
  }

  function updateScoreboard() {
    if (!scoreboardSprite) return;
    const canvas = scoreboardSprite.material.map.image;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 180);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 26px monospace";
    ctx.textAlign = "center";
    ctx.fillText("CDCZ REC COURT", 256, 44);
    ctx.fillStyle = "#f97316";
    ctx.font = "bold 68px monospace";
    ctx.fillText(`${courtScore.home}  -  ${courtScore.away}`, 256, 128);
    ctx.fillStyle = "#64748b";
    ctx.font = "18px monospace";
    ctx.fillText("[E] PICK UP BALL  |  [CLICK / E] SHOOT", 256, 168);
    scoreboardSprite.material.map.needsUpdate = true;
  }

  function toggleSitOnChair(chairX, chairZ, rotY) {
    if (sittingState) {
      if (typeof window.setPlayerPosition === "function") {
        window.setPlayerPosition(sittingState.exitX, 0, sittingState.exitZ);
      }
      sittingState = null;
      return;
    }
    sittingState = {
      seatX: chairX,
      seatZ: chairZ,
      exitX: chairX - Math.sin(rotY) * 0.72,
      exitZ: chairZ - Math.cos(rotY) * 0.72
    };
    if (typeof window.setPlayerPosition === "function") {
      window.setPlayerPosition(chairX, -0.46, chairZ);
    }
  }

  // =========================================================
  // MAIN CDCZ BUILDER
  // =========================================================
  window.init_CDCZ = function (mapContainer, sceneRef) {
    if (!mapContainer) return;

    yellowLineBreached = false;
    cdczGuards = [];
    cdczDoors = [];
    sittingState = null;
    basketballHeld = false;
    courtScore = { home: 0, away: 0 };

    // ---------------------------------------------------------
    // 0. ENABLE LIVE SOFT SHADOWS ON RENDERER & SCENE
    // ---------------------------------------------------------
    if (typeof renderer !== "undefined" && renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = true;
      renderer.shadowMap.needsUpdate = true;
    }

    if (sceneRef) {
      // Lower flat ambient fill so soft shadows have clear, deep contrast
      sceneRef.traverse((obj) => {
        if (obj.isAmbientLight || obj.isHemisphereLight) {
          obj.intensity = Math.min(obj.intensity, 0.28);
        }
      });

      // Configure main overhead directional light to cast soft shadows across CDCZ
      const sunShadowLight = new THREE.DirectionalLight(0xf1f5f9, 1.15);
      sunShadowLight.position.set(14, 28, 12);
      sunShadowLight.castShadow = true;
      sunShadowLight.shadow.mapSize.set(2048, 2048);
      sunShadowLight.shadow.radius = 2.5;
      sunShadowLight.shadow.bias = -0.0005;
      sunShadowLight.shadow.normalBias = 0.035;
      sunShadowLight.shadow.camera.near = 1;
      sunShadowLight.shadow.camera.far = 95;
      sunShadowLight.shadow.camera.left = -42;
      sunShadowLight.shadow.camera.right = 42;
      sunShadowLight.shadow.camera.top = 42;
      sunShadowLight.shadow.camera.bottom = -42;
      sunShadowLight.shadow.camera.updateProjectionMatrix();
      mapContainer.add(sunShadowLight);
    }

    // ---------------------------------------------------------
    // 1. CELL BLOCK & CENTRAL COMMONS FLOOR / CEILING / WALLS
    // ---------------------------------------------------------
    addBox(mapContainer, 24.4, 0.4, 42.0, 0, -0.2, -3.0, MAT.concreteFloor, true, false);
    addBox(mapContainer, 14.0, 0.04, 36.0, 0, 0.02, -3.0, MAT.atriumTile, false, false);

    // Central Commons inlaid lounge carpet
    addBox(mapContainer, 7.6, 0.05, 16.5, 0, 0.035, -5.0, MAT.commonsCarpet, false, false);

    // Ceiling (castShadow = false so overhead directional light casts crisp shadows inside!)
    addBox(mapContainer, 24.4, 0.4, 42.0, 0, 4.4, -3.0, MAT.ceiling, true, false);

    // Outer perimeter walls
    addBox(mapContainer, 0.5, 4.4, 42.0, -12.2, 2.2, -3.0, MAT.concreteWall, true);
    addBox(mapContainer, 0.5, 4.4, 24.0, 12.2, 2.2, -12.0, MAT.concreteWall, true);
    addBox(mapContainer, 0.5, 4.4, 6.0, 12.2, 2.2, 15.0, MAT.concreteWall, true);
    addBox(mapContainer, 24.4, 4.4, 0.5, 0, 2.2, 18.0, MAT.concreteWall, true);

    // Industrial ceiling beams, coolant pipes & CCTV cameras
    for (let z = -20; z <= 14; z += 4) {
      addBox(mapContainer, 23.6, 0.28, 0.34, 0, 4.06, z, MAT.darkTrim, false, true);
      addBox(mapContainer, 3.2, 0.08, 0.36, 0, 4.18, z, MAT.emissiveTube, false, false);
    }
    [-5.8, 5.8].forEach((px) => {
      addCyl(mapContainer, 0.11, 0.11, 40.0, 16, px, 3.85, -3.0, MAT.steel, false, true).rotation.x = Math.PI / 2;
    });

    buildSecurityCamera(mapContainer, -6.8, 3.65, -17.5, Math.PI * 0.25);
    buildSecurityCamera(mapContainer, 6.8, 3.65, -17.5, -Math.PI * 0.25);
    buildSecurityCamera(mapContainer, -6.8, 3.65, 5.5, Math.PI * 0.75);
    buildSecurityCamera(mapContainer, 6.8, 3.65, 5.5, -Math.PI * 0.75);

    // ---------------------------------------------------------
    // 2. 12 CONTAINMENT CELLS (6 West, 6 East - Cell 2 & Cell 8 Empty)
    // ---------------------------------------------------------
    const cellZCoords = [2.0, -1.7, -5.4, -9.1, -12.8, -16.5];
    for (let i = 0; i < 6; i++) {
      buildHighPolyCell(mapContainer, i + 1, -9.8, cellZCoords[i], "west", i === 1);
      buildHighPolyCell(mapContainer, i + 7, 9.8, cellZCoords[i], "east", i === 1);
    }

    // ---------------------------------------------------------
    // 3. CENTRAL COMMONS LOUNGE (Sofas, Glass Tables, Pillars)
    // ---------------------------------------------------------
    const commonsPillars = [
      [-3.9, -12.5],
      [3.9, -12.5],
      [-3.9, 2.5],
      [3.9, 2.5]
    ];
    commonsPillars.forEach(([px, pz]) => {
      addBox(mapContainer, 0.62, 4.2, 0.62, px, 2.1, pz, MAT.darkSteel, true, true);
      addBox(mapContainer, 0.68, 0.24, 0.68, px, 0.14, pz, MAT.hazardYellow, false, false);
    });

    buildHighPolyLoungeSofa(mapContainer, -2.1, -9.2, Math.PI / 2);
    buildHighPolyLoungeSofa(mapContainer, 2.1, -9.2, -Math.PI / 2);
    buildHighPolyCoffeeTable(mapContainer, 0, -9.2);

    buildHighPolyLoungeSofa(mapContainer, -2.1, -1.5, Math.PI / 2);
    buildHighPolyLoungeSofa(mapContainer, 2.1, -1.5, -Math.PI / 2);
    buildHighPolyCoffeeTable(mapContainer, 0, -1.5);

    // ---------------------------------------------------------
    // 4. CAFETERIA & DINING TABLES (South Wing Z = +6 to +17.5)
    // ---------------------------------------------------------
    addBox(mapContainer, 10.5, 1.05, 1.15, -5.2, 0.525, 16.4, MAT.steel, true, true);
    addBox(mapContainer, 10.6, 0.08, 1.25, -5.2, 1.08, 16.4, MAT.chrome, false, true);
    const sneezeGuard = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.55, 0.05), MAT.glass);
    sneezeGuard.position.set(-5.2, 1.48, 15.95);
    sneezeGuard.rotation.x = 0.22;
    mapContainer.add(sneezeGuard);

    [-7.8, -5.2, -2.6].forEach((dx) => {
      addBox(mapContainer, 0.55, 0.68, 0.48, dx, 1.42, 16.55, MAT.darkSteel, false, true);
    });

    const tableCoords = [
      [-6.5, 8.2],
      [0.0, 8.2],
      [6.5, 8.2],
      [-6.5, 12.2],
      [0.0, 12.2],
      [6.5, 12.2]
    ];
    tableCoords.forEach(([tx, tz]) => {
      buildHighPolyDiningTable(mapContainer, tx, tz);
    });

    // ---------------------------------------------------------
    // 5. PLAYABLE INDOOR BASKETBALL COURT (East Wing)
    // ---------------------------------------------------------
    const courtCenterX = 24.4;
    const courtCenterZ = 6.0;

    addBox(mapContainer, 24.0, 0.4, 15.0, courtCenterX, -0.2, courtCenterZ, MAT.courtWood, true, false);
    addBox(mapContainer, 24.0, 0.4, 15.0, courtCenterX, 5.2, courtCenterZ, MAT.ceiling, true, false);
    addBox(mapContainer, 24.0, 5.2, 0.5, courtCenterX, 2.6, courtCenterZ - 7.5, MAT.concreteWall, true);
    addBox(mapContainer, 24.0, 5.2, 0.5, courtCenterX, 2.6, courtCenterZ + 7.5, MAT.concreteWall, true);
    addBox(mapContainer, 0.5, 5.2, 15.0, courtCenterX + 12.0, 2.6, courtCenterZ, MAT.concreteWall, true);

    // Court markings
    addBox(mapContainer, 21.0, 0.02, 0.12, courtCenterX, 0.015, courtCenterZ - 6.0, MAT.courtLine, false, false);
    addBox(mapContainer, 21.0, 0.02, 0.12, courtCenterX, 0.015, courtCenterZ + 6.0, MAT.courtLine, false, false);
    addBox(mapContainer, 0.12, 0.02, 12.0, courtCenterX, 0.015, courtCenterZ, MAT.courtLine, false, false);
    addBox(mapContainer, 4.2, 0.02, 3.6, courtCenterX - 8.4, 0.015, courtCenterZ, MAT.courtPaint, false, false);
    addBox(mapContainer, 4.2, 0.02, 3.6, courtCenterX + 8.4, 0.015, courtCenterZ, MAT.courtPaint, false, false);

    // 3-tier spectator bleachers along South gym wall
    for (let tier = 0; tier < 3; tier++) {
      addBox(
        mapContainer,
        12.0,
        0.35 + tier * 0.35,
        0.55,
        courtCenterX,
        (0.35 + tier * 0.35) / 2,
        courtCenterZ + 6.85 - tier * 0.52,
        tier % 2 === 0 ? MAT.steel : MAT.orangeSeat,
        true
      );
    }

    buildHighPolyHoop(mapContainer, courtCenterX - 10.2, courtCenterZ, 1);
    buildHighPolyHoop(mapContainer, courtCenterX + 10.2, courtCenterZ, -1);

    const sbCanvas = document.createElement("canvas");
    sbCanvas.width = 512;
    sbCanvas.height = 192;
    const sbTex = new THREE.CanvasTexture(sbCanvas);
    scoreboardSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sbTex }));
    scoreboardSprite.scale.set(4.2, 1.58, 1);
    scoreboardSprite.position.set(courtCenterX, 3.85, courtCenterZ - 7.15);
    mapContainer.add(scoreboardSprite);
    updateScoreboard();

    // Interactive Basketball
    basketballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 })
    );
    basketballMesh.position.set(courtCenterX, 0.13, courtCenterZ);
    basketballMesh.castShadow = true;
    basketballMesh.receiveShadow = true;
    basketballMesh.userData.onInteract = () => {
      if (!basketballHeld) {
        basketballHeld = true;
        basketballVel.set(0, 0, 0);
      } else {
        shootBasketball();
      }
    };
    mapContainer.add(basketballMesh);

    // ---------------------------------------------------------
    // 6. YELLOW SECURITY LINE & LEVEL 2 BLAST DOOR TO SECTOR 1
    // ---------------------------------------------------------
    addBox(mapContainer, 24.4, 4.4, 0.6, 0, 2.2, -24.0, MAT.concreteWall, true);
    addBox(mapContainer, 7.8, 4.4, 0.7, -8.3, 2.2, -23.6, MAT.concreteWall, true);
    addBox(mapContainer, 7.8, 4.4, 0.7, 8.3, 2.2, -23.6, MAT.concreteWall, true);
    addBox(mapContainer, 8.8, 1.2, 0.7, 0, 3.8, -23.6, MAT.concreteWall, true);

    const yellowLineMesh = addBox(mapContainer, 15.6, 0.03, 0.34, 0, 0.025, YELLOW_LINE_Z, MAT.hazardYellow, false, false);

    const leftBlastLeaf = addBox(mapContainer, 2.2, 3.2, 0.36, -1.1, 1.6, -23.5, MAT.blastDoor, true);
    const rightBlastLeaf = addBox(mapContainer, 2.2, 3.2, 0.36, 1.1, 1.6, -23.5, MAT.blastDoor, true);
    addBox(mapContainer, 1.9, 0.22, 0.40, -1.1, 1.6, -23.5, MAT.hazardYellow, false, false);
    addBox(mapContainer, 1.9, 0.22, 0.40, 1.1, 1.6, -23.5, MAT.hazardYellow, false, false);

    let blastDoorOpen = false;
    const readerPedestal = addBox(mapContainer, 0.34, 1.25, 0.34, 3.1, 0.625, -22.6, MAT.darkTrim, true);
    const readerScreen = addBox(mapContainer, 0.24, 0.30, 0.06, 3.1, 1.15, -22.42, MAT.hazardYellow, false, false);

    const handleBlastDoorInteract = () => {
      const heldItem =
        typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
          ? hotbar_items[item_held]
          : null;
      const allOwned = [
        ...(typeof hotbar_items !== "undefined" ? hotbar_items : []),
        ...(typeof invetory !== "undefined" ? invetory : [])
      ];
      const allowedCards = new Set(["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"]);
      const hasClearance = allowedCards.has(heldItem) || allOwned.some((it) => allowedCards.has(it));

      if (!hasClearance) {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("ACCESS DENIED: Level 2+ Keycard required for Sector 1!", "#ef4444");
        }
        return;
      }

      blastDoorOpen = true;
      readerScreen.material = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("ACCESS GRANTED: Opening Sector 1 Blast Doors...", "#22c55e");
      }

      setTimeout(() => {
        if (typeof window.SwitchSector === "function") {
          window.SwitchSector("Sector1", 0, 0, 0, 0);
        } else if (typeof window.switchMap === "function") {
          window.switchMap("Sector1", 0, 0, 0);
        }
      }, 950);
    };

    readerPedestal.userData.onInteract = handleBlastDoorInteract;
    readerScreen.userData.onInteract = handleBlastDoorInteract;

    // ---------------------------------------------------------
    // 7. SPAWN CLASS-D INMATES (2 CELLS EMPTY + 3 OUTSIDE + 1 COURT) + 7 GUARDS
    // ---------------------------------------------------------
    if (typeof window.spawnNPC === "function") {
      for (let i = 0; i < 6; i++) {
        const z = cellZCoords[i];
        // Leave Cell 2 (West i === 1) and Cell 8 (East i === 1) completely empty
        if (i !== 1) {
          if (i > 0) {
            window.spawnNPC("classD", -9.5, 0, z + 0.55, { name: `D-${1001 + i * 2}` });
          }
          window.spawnNPC("classD", -8.8, 0, z + 0.55, { name: `D-${1002 + i * 2}` });

          window.spawnNPC("classD", 9.5, 0, z + 0.55, { name: `D-${2001 + i * 2}` });
          window.spawnNPC("classD", 8.8, 0, z + 0.55, { name: `D-${2002 + i * 2}` });
        }
      }

      // 3 Class-D inmates spawned just outside the empty cells in the cell block corridor
      window.spawnNPC("classD", -6.2, 0, -1.7, { name: "D-1003" });
      window.spawnNPC("classD", 6.2, 0, -1.7, { name: "D-2003" });
      window.spawnNPC("classD", -5.8, 0, -5.2, { name: "D-1004" });

      // 1 Class-D inmate spawned in the indoor basketball court
      window.spawnNPC("classD", courtCenterX - 2.4, 0, courtCenterZ + 1.2, { name: "D-2004" });

      const guardSpots = [
        [-2.8, -20.5, "CDCZ-Guard-1"],
        [2.8, -20.5, "CDCZ-Guard-2"],
        [-4.8, -11.0, "CDCZ-Guard-3"],
        [4.8, -4.0, "CDCZ-Guard-4"],
        [-4.8, 3.0, "CDCZ-Guard-5"],
        [-3.2, 10.5, "CDCZ-Guard-6"],
        [8.5, 10.5, "CDCZ-Guard-7"]
      ];
      guardSpots.forEach(([gx, gz, gName]) => {
        const gNpc = window.spawnNPC("guard", gx, 0, gz, { name: gName });
        if (gNpc) cdczGuards.push(gNpc);
      });
    }

    // ---------------------------------------------------------
    // 8. PER-FRAME CDCZ UPDATE HOOK
    // ---------------------------------------------------------
    function shootBasketball() {
      if (!basketballHeld || !basketballMesh) return;
      basketballHeld = false;
      const yaw = typeof X_Dir !== "undefined" ? X_Dir : 0;
      const pitch = typeof Y_Dir !== "undefined" ? Y_Dir : 0;
      const speed = 10.8;
      basketballVel.set(
        -Math.sin(yaw) * Math.cos(pitch) * speed,
        Math.max(4.6, Math.sin(pitch) * speed + 4.4),
        -Math.cos(yaw) * Math.cos(pitch) * speed
      );
    }

    function updateCDCZFrame(dt) {
      if (typeof current_map !== "undefined" && current_map !== "CDCZ") return;

      // Slide cell doors smoothly
      for (let i = 0; i < cdczDoors.length; i++) {
        const d = cdczDoors[i];
        const targetZ = d.isOpen ? d.openZ : d.closedZ;
        d.group.position.z += (targetZ - d.group.position.z) * Math.min(1, dt * 8);
      }

      // Slide blast doors open when unlocked
      if (blastDoorOpen) {
        leftBlastLeaf.position.x += (-3.3 - leftBlastLeaf.position.x) * Math.min(1, dt * 4);
        rightBlastLeaf.position.x += (3.3 - rightBlastLeaf.position.x) * Math.min(1, dt * 4);
      }

      // Keep seated player locked to chair
      if (sittingState && typeof window.setPlayerPosition === "function") {
        window.setPlayerPosition(sittingState.seatX, -0.46, sittingState.seatZ);
      }

      // Basketball dribble, throw & hoop scoring
      if (basketScoreCooldown > 0) basketScoreCooldown = Math.max(0, basketScoreCooldown - dt);

      if (basketballMesh) {
        if (basketballHeld && typeof Player_X !== "undefined" && typeof Player_Z !== "undefined") {
          const yaw = typeof X_Dir !== "undefined" ? X_Dir : 0;
          const dribbleBounce = Math.abs(Math.sin(performance.now() * 0.009)) * 0.55;
          basketballMesh.position.set(
            Player_X - Math.sin(yaw) * 0.65 + Math.cos(yaw) * 0.28,
            0.13 + dribbleBounce,
            Player_Z - Math.cos(yaw) * 0.65 - Math.sin(yaw) * 0.28
          );
        } else {
          basketballVel.y -= 14.5 * dt;
          basketballMesh.position.addScaledVector(basketballVel, dt);
          basketballMesh.rotation.x += basketballVel.z * dt * 2.5;
          basketballMesh.rotation.z -= basketballVel.x * dt * 2.5;

          if (basketballMesh.position.y < 0.13) {
            basketballMesh.position.y = 0.13;
            basketballVel.y = Math.abs(basketballVel.y) * 0.72;
            basketballVel.x *= 0.88;
            basketballVel.z *= 0.88;
            if (Math.abs(basketballVel.y) < 0.35) basketballVel.y = 0;
          }

          // Check hoop rim scoring
          if (
            basketScoreCooldown <= 0 &&
            basketballVel.y < 0 &&
            Math.abs(basketballMesh.position.y - 3.05) < 0.24 &&
            Math.abs(basketballMesh.position.z - courtCenterZ) < 0.30
          ) {
            if (Math.abs(basketballMesh.position.x - (courtCenterX - 9.89)) < 0.30) {
              courtScore.home += 2;
              basketScoreCooldown = 2.0;
              updateScoreboard();
              if (typeof grantXP === "function") grantXP(10);
            } else if (Math.abs(basketballMesh.position.x - (courtCenterX + 9.89)) < 0.30) {
              courtScore.away += 2;
              basketScoreCooldown = 2.0;
              updateScoreboard();
              if (typeof grantXP === "function") grantXP(10);
            }
          }
        }
      }

      // Yellow security line breach alert (triggers guard pursuit without instant auto-kill)
      if (typeof Player_Z !== "undefined" && typeof Player_X !== "undefined") {
        const handsRaised = typeof window.isHandsUp !== "undefined" && window.isHandsUp;
        const isClassD = typeof Player !== "undefined" && (Player === "classD" || Player === "Class-D");
        const crossed = !handsRaised && isClassD && Player_Z < YELLOW_LINE_Z && Math.abs(Player_X) < 12.0;

        if (crossed) {
          if (!yellowLineBreached) {
            yellowLineBreached = true;
            yellowLineMesh.material.emissive = new THREE.Color(0xff2200);
            yellowLineMesh.material.emissiveIntensity = 1.6;
          }
          for (let i = 0; i < cdczGuards.length; i++) {
            const g = cdczGuards[i];
            if (!g || g.isDead) continue;
            g.hostile = true;
            g.objective = "terminate_classD";
          }
        } else if (yellowLineBreached) {
          yellowLineBreached = false;
          yellowLineMesh.material.emissive = new THREE.Color(0xfacc15);
          yellowLineMesh.material.emissiveIntensity = 0.3;
        }
      }
    }

    if (typeof window.registerEngineFrameHook === "function") {
      window.registerEngineFrameHook(updateCDCZFrame);
    }

    // Place player cleanly in the open center of Cell #1
    if (typeof window.setPlayerPosition === "function") {
      window.setPlayerPosition(-9.8, 0, 2.0, -Math.PI / 2);
    }
  };
})();
    // Fill the entire CDCZ Cafeteria serving counter & all 6 dining tables with meals
    if (typeof window.summonItem === "function") {
      const spawnCafeteriaMeal = (item, x, y, z) => {
        const mesh = window.summonItem(item, x, y, z);
        // Hide from NPC auto-scavenging so NPCs don't empty the mess hall in 3 seconds,
        // while keeping [E] pickup working normally for the player!
        if (mesh && Array.isArray(window.worldItems)) {
          mesh.userData.isCafeteriaMeal = true;
        }
        return mesh;
      };

      // Serving counter line (X = -9.5 to -1.1 at Z = 16.35, Y = 1.18)
      const counterSlots = [
        [-9.5, "MRE"],
        [-8.3, "water"],
        [-7.1, "MRE"],
        [-5.9, "water"],
        [-4.7, "MRE"],
        [-3.5, "water"],
        [-2.3, "MRE"],
        [-1.1, "coffee-beans"]
      ];
      counterSlots.forEach(([cx, item]) => {
        spawnCafeteriaMeal(item, cx, 1.18, 16.35);
      });

      // Full meal setup on all 6 dining tables (Y = 0.86, sitting cleanly above the trays)
      tableCoords.forEach(([tx, tz], tIdx) => {
        spawnCafeteriaMeal("MRE", tx - 0.72, 0.86, tz - 0.28);
        spawnCafeteriaMeal("water", tx + 0.72, 0.86, tz - 0.28);
        spawnCafeteriaMeal("MRE", tx + 0.72, 0.86, tz + 0.28);
        spawnCafeteriaMeal(tIdx % 2 === 0 ? "water" : "coffee-beans", tx - 0.72, 0.86, tz + 0.28);
      });
    }
