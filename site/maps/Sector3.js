/*=========================================================/
/========[ MAPS / SECTOR3.JS - COMPACT & HIGH-POLY ]=======/
/====[ Heavy Containment & Biohazard Wing - Site-19 ]======/
/=========================================================*/

(function () {
  "use strict";

  const HALL_W = 6.4, HALL_H = 4.8, CATWALK_Y = 3.2;
  const CARDS_L2 = ["level2card", "level3card", "level4card", "level5card", "level6card", "OmniCard"];
  const CARDS_L3 = ["level3card", "level4card", "level5card", "level6card", "OmniCard"];
  const CARDS_L4 = ["level4card", "level5card", "level6card", "OmniCard"];
  const CARDS_L5 = ["level5card", "level6card", "OmniCard"];

  let doors = [], grates = [], catwalks = [], trails = [], elevator = null;

  // =========================================================
  // 1. PROCEDURAL TEXTURES & PNG ASSET LOADERS
  // =========================================================
  function makeTileTex(bg, grout, accent, rx, rz) {
    const c = Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    ctx.strokeStyle = grout; ctx.lineWidth = 4;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    ctx.strokeStyle = accent; ctx.lineWidth = 1.5;
    for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 64) ctx.strokeRect(x + 4, y + 4, 56, 56);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz);
    return t;
  }

  function makeFallbackWall() {
    const c = Object.assign(document.createElement("canvas"), { width: 128, height: 128 });
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#475569"; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 4; ctx.strokeRect(4, 4, 120, 120);
    return c;
  }

  function makeBump(src, str = 2.4) {
    const w = src.width, h = src.height, d = src.getContext("2d").getImageData(0, 0, w, h).data;
    const nc = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const nctx = nc.getContext("2d"), img = nctx.createImageData(w, h);
    const lum = (x, y) => { const i = (((y + h) % h) * w + ((x + w) % w)) * 4; return (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (lum(x + 1, y) - lum(x - 1, y)) * str, dy = (lum(x, y + 1) - lum(x, y - 1)) * str;
      const inv = 1 / Math.hypot(dx, dy, 1), o = (y * w + x) * 4;
      img.data[o] = ((-dx * inv) * 0.5 + 0.5) * 255; img.data[o + 1] = ((-dy * inv) * 0.5 + 0.5) * 255;
      img.data[o + 2] = (inv * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
    }
    nctx.putImageData(img, 0, 0);
    const nt = new THREE.CanvasTexture(nc); nt.wrapS = nt.wrapT = THREE.RepeatWrapping;
    return nt;
  }

  const fbWall = makeFallbackWall();
  const fbTex = new THREE.CanvasTexture(fbWall); fbTex.wrapS = fbTex.wrapT = THREE.RepeatWrapping;
  const fbNorm = makeBump(fbWall);

  const MAT = {
    floor: new THREE.MeshStandardMaterial({ map: makeTileTex("#1e2530", "#090d16", "rgba(148,163,184,0.16)", 2, 2), roughness: 0.45, metalness: 0.28 }),
    labFloor: new THREE.MeshStandardMaterial({ map: makeTileTex("#e2e8f0", "#64748b", "rgba(56,189,248,0.22)", 4, 4), roughness: 0.25, metalness: 0.15 }),
    wall: new THREE.MeshStandardMaterial({ map: fbTex, normalMap: fbNorm, roughness: 0.65, metalness: 0.22 }),
    wallLow: new THREE.MeshStandardMaterial({ map: fbTex, normalMap: fbNorm, color: 0x94a3b8, roughness: 0.68, metalness: 0.28 }),
    ceil: new THREE.MeshStandardMaterial({ map: fbTex, normalMap: fbNorm, color: 0x64748b, roughness: 0.78, metalness: 0.22 }),
    vent: new THREE.MeshStandardMaterial({ map: fbTex, normalMap: fbNorm, color: 0x64748b, roughness: 0.28, metalness: 0.88 }),
    grate: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.32, metalness: 0.85 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.36, roughness: 0.08, transmission: 0.45, depthWrite: false }),
    blackSteel: new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.94, metalness: 0.12 }),
    beam: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.82 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.95 }),
    yellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.3, roughness: 0.35 }),
    red: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.3 }),
    bio: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.38, metalness: 0.3 }),
    amber: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.3 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.48 }),
    velvet: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.82 }),
    tube: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    cyan: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    green: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
    alarm: new THREE.MeshBasicMaterial({ color: 0xef4444 })
  };

  function loadAsset(paths, cb) {
    const img = new Image(); img.crossOrigin = "anonymous"; let i = 0;
    img.onload = () => {
      const c = Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
      c.getContext("2d").drawImage(img, 0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
      cb(t, makeBump(c));
    };
    img.onerror = () => { if (++i < paths.length) img.src = paths[i]; };
    img.src = paths[0];
  }

  loadAsset(["../assets/wall.png", "../../assets/wall.png", "assets/wall.png"], (t, n) => [MAT.wall, MAT.wallLow, MAT.vent].forEach((m) => Object.assign(m, { map: t, normalMap: n, needsUpdate: true })));
  loadAsset(["../assets/ceiling.png", "../../assets/ceiling.png", "assets/ceiling.png"], (t, n) => Object.assign(MAT.ceil, { color: new THREE.Color(0xffffff), map: t, normalMap: n, needsUpdate: true }));
  loadAsset(["../assets/catwalk_grate.png", "../../assets/catwalk_grate.png", "assets/catwalk_grate.png"], (t) => Object.assign(MAT.grate, { color: new THREE.Color(0xffffff), map: t, needsUpdate: true }));
  loadAsset(["../assets/glass.png", "../../assets/glass.png", "assets/glass.png"], (t) => Object.assign(MAT.glass, { color: new THREE.Color(0xffffff), map: t, opacity: 0.52, needsUpdate: true }));

  // =========================================================
  // 2. COMPACT GEOMETRY & PROP HELPERS
  // =========================================================
  function box(p, w, h, d, x, y, z, m, solid = true, cast = true) {
    const g = new THREE.BoxGeometry(w, h, d);
    if ([MAT.wall, MAT.wallLow, MAT.ceil, MAT.grate, MAT.vent].includes(m)) {
      const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal, ts = m === MAT.grate ? 1.2 : 1.5;
      for (let i = 0; i < pos.count; i++) {
        const ax = Math.abs(nrm.getX(i)), ay = Math.abs(nrm.getY(i));
        uv.setXY(i, (ax > 0.5 ? pos.getZ(i) + d * 0.5 : pos.getX(i) + w * 0.5) / ts, (ay > 0.5 ? pos.getZ(i) + d * 0.5 : pos.getY(i) + h * 0.5) / ts);
      }
    }
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true;
    p.add(mesh);
    if (solid && typeof window.registerCollider === "function") window.registerCollider(mesh);
    return mesh;
  }

  function cyl(p, rt, rb, h, seg, x, y, z, m, solid = false) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true;
    p.add(mesh);
    if (solid && typeof window.registerCollider === "function") window.registerCollider(mesh);
    return mesh;
  }

  function floorSlab(p, w, d, cx, cz, m, y = 0, ts = 2.8) {
    const cm = m.clone();
    if (cm.map) { cm.map = cm.map.clone(); cm.map.needsUpdate = true; cm.map.repeat.set(Math.max(1, w / ts), Math.max(1, d / ts)); }
    return box(p, w, 0.4, d, cx, y - 0.2, cz, cm, true, false);
  }

  function wall(p, len, h, x, z, ns, stripe = MAT.red, dir = 1, yb = 0) {
    const w = ns ? 0.44 : len, d = ns ? len : 0.44, ox = ns ? dir * 0.02 : 0, oz = ns ? 0 : dir * 0.02;
    box(p, w, 1.45, d, x, yb + 0.725, z, MAT.wallLow);
    box(p, ns ? 0.48 : len, 0.22, ns ? len : 0.48, x + ox, yb + 1.56, z + oz, stripe, false);
    box(p, w, h - 1.67, d, x, yb + 1.67 + (h - 1.67) / 2, z, MAT.wall);
    box(p, ns ? 0.14 : len, 0.14, ns ? len : 0.14, x + ox * 12, yb + 2.65, z + oz * 12, MAT.beam, false);
  }

  function glassPane(p, span, gh, x, yc, z, ns) {
    const panels = Math.max(1, Math.round(span / 2.2)), step = span / panels;
    box(p, ns ? 0.24 : span, 0.1, ns ? span : 0.24, x, yc - gh / 2, z, MAT.chrome, false);
    box(p, ns ? 0.24 : span, 0.1, ns ? span : 0.24, x, yc + gh / 2, z, MAT.chrome, false);
    box(p, ns ? 0.08 : span, gh, ns ? span : 0.08, x, yc, z, MAT.glass, true, false);
    for (let i = 0; i <= panels; i++) box(p, ns ? 0.22 : 0.12, gh, ns ? 0.12 : 0.22, ns ? x : x - span / 2 + i * step, yc, ns ? z - span / 2 + i * step : z, MAT.beam, false);
  }

  function sign(p, title, sub, hex, w, h, x, y, z, ry) {
    const c = Object.assign(document.createElement("canvas"), { width: 512, height: 192 });
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#090d16"; ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = hex; ctx.lineWidth = 10; ctx.strokeRect(6, 6, 500, 180);
    ctx.fillStyle = hex; ctx.font = "bold 34px monospace"; ctx.textAlign = "center"; ctx.fillText(title, 256, 82);
    if (sub) { ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 20px monospace"; ctx.fillText(sub, 256, 138); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    m.position.set(x, y, z); m.rotation.y = ry; p.add(m);
  }

  // =========================================================
  // 3. ADJUSTABLE CROUCH VENTILATION & CATWALKS
  // =========================================================
  function addVentGrate(p, x, z, ry, label) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.32, z);
    pivot.rotation.y = ry;

    const colMesh = box(pivot, 1.50, 1.28, 0.08, 0, -0.66, 0, MAT.beam, true);
    for (let s = -1.16; s <= -0.14; s += 0.14) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.03, 0.11), MAT.chrome);
      slat.position.set(0, s, 0.01); slat.rotation.x = 0.38; pivot.add(slat);
    }
    box(pivot, 0.28, 0.07, 0.12, 0, -1.18, 0.04, MAT.alarm, false, false);

    const state = { pivot, colMesh, isOpen: false };
    const toggle = () => {
      state.isOpen = !state.isOpen;
      // Move collider out of the doorway when open so player can crouch right through!
      colMesh.position.y = state.isOpen ? -10.0 : -0.66;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(state.isOpen ? `Vent OPEN (${label}) — Press [C] to crouch inside!` : `Vent CLOSED (${label}).`, "#38bdf8");
      }
    };
    pivot.traverse((c) => { if (c.isMesh) c.userData.onInteract = toggle; });
    grates.push(state);
    p.add(pivot);
  }

  function ventDuct(p, x1, z1, x2, z2) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, ns = Math.abs(dz) >= Math.abs(dx);
    const w = ns ? 1.58 : len, d = ns ? len : 1.58;
    box(p, w, 0.14, d, cx, -0.07, cz, MAT.vent, true, false);
    box(p, ns ? 1.86 : len, 0.2, ns ? len : 1.86, cx, 1.42, cz, MAT.vent, true, false);
    box(p, ns ? 0.16 : len, 1.52, ns ? len : 0.16, ns ? cx - 0.87 : cx, 0.76, ns ? cz : cz - 0.87, MAT.vent);
    box(p, ns ? 0.16 : len, 1.52, ns ? len : 0.16, ns ? cx + 0.87 : cx, 0.76, ns ? cz : cz + 0.87, MAT.vent);
  }

  function ventElbow(p, cx, cz, open) {
    box(p, 1.58, 0.14, 1.58, cx, -0.07, cz, MAT.vent, true, false);
    box(p, 1.9, 0.2, 1.9, cx, 1.42, cz, MAT.vent, true, false);
    if (!open.N) box(p, 1.9, 1.52, 0.16, cx, 0.76, cz - 0.87, MAT.vent);
    if (!open.S) box(p, 1.9, 1.52, 0.16, cx, 0.76, cz + 0.87, MAT.vent);
    if (!open.W) box(p, 0.16, 1.52, 1.9, cx - 0.87, 0.76, cz, MAT.vent);
    if (!open.E) box(p, 0.16, 1.52, 1.9, cx + 0.87, 0.76, cz, MAT.vent);
  }

  function catwalk(p, x1, z1, x2, z2, y = CATWALK_Y, w = 2.2) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, ns = Math.abs(dz) >= Math.abs(dx), hw = w / 2;
    catwalks.push({ minX: Math.min(x1, x2) - (ns ? hw - 0.1 : 0), maxX: Math.max(x1, x2) + (ns ? hw - 0.1 : 0), minZ: Math.min(z1, z2) - (ns ? 0 : hw - 0.1), maxZ: Math.max(z1, z2) + (ns ? 0 : hw - 0.1), y });
    box(p, ns ? w : len, 0.14, ns ? len : w, cx, y - 0.07, cz, MAT.grate);
    [-hw + 0.06, hw - 0.06].forEach((o) => {
      box(p, ns ? 0.05 : len, 0.14, ns ? len : 0.05, ns ? cx + o : cx, y + 0.07, ns ? cz : cz + o, MAT.yellow, false, false);
      box(p, ns ? 0.05 : len, 0.05, ns ? len : 0.05, ns ? cx + o : cx, y + 1.05, ns ? cz : cz + o, MAT.chrome, true, false);
    });
  }

  function ladder(p, x, z, ry, yb = 0, yt = CATWALK_Y) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    const h = yt - yb;
    [-0.28, 0.28].forEach((ox) => box(g, 0.06, h + 1.1, 0.08, ox, yb + (h + 1.1) / 2, 0, MAT.yellow, false));
    for (let y = yb + 0.3; y <= yt + 0.2; y += 0.32) cyl(g, 0.02, 0.02, 0.56, 8, 0, y, 0, MAT.chrome).rotation.z = Math.PI / 2;
    const zone = box(g, 0.9, h + 0.6, 0.9, 0, yb + h / 2, -0.2, MAT.glass, false, false);
    zone.visible = false;
    zone.userData.onInteract = () => {
      const up = (typeof Player_Y !== "undefined" ? Player_Y : 0) < (yb + yt) * 0.5;
      if (typeof window.setPlayerPosition === "function") window.setPlayerPosition(x + Math.sin(ry) * (up ? 1.05 : -1.05), up ? yt + 0.04 : yb + 0.05, z + Math.cos(ry) * (up ? 1.05 : -1.05), Player_Yaw || 0);
    };
    p.add(g);
  }

  // =========================================================
  // 4. CORRIDORS, JUNCTIONS, KEYCARD DOORS & RANDOM CHOKE DOORS
  // =========================================================
  function hall(p, x1, z1, x2, z2, stripe = MAT.red, skip = {}) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, ns = Math.abs(dz) >= Math.abs(dx), hw = HALL_W / 2;
    floorSlab(p, ns ? HALL_W : len, ns ? len : HALL_W, cx, cz, MAT.floor, 0, 2.6);
    box(p, ns ? HALL_W : len, 0.35, ns ? len : HALL_W, cx, HALL_H + 0.175, cz, MAT.ceil, true, false);
    box(p, ns ? 0.24 : len, 0.015, ns ? len : 0.24, cx, 0.008, cz, stripe, false, false);
    if (ns) {
      if (!skip.W) wall(p, len, HALL_H, cx - hw - 0.22, cz, true, stripe, 1);
      if (!skip.E) wall(p, len, HALL_H, cx + hw + 0.22, cz, true, stripe, -1);
      for (let z = Math.min(z1, z2) + 3; z < Math.max(z1, z2) - 1.5; z += 5.5) box(p, 2.4, 0.06, 0.3, cx, HALL_H - 0.03, z, MAT.tube, false, false);
    } else {
      if (!skip.N) wall(p, len, HALL_H, cx, cz - hw - 0.22, false, stripe, 1);
      if (!skip.S) wall(p, len, HALL_H, cx, cz + hw + 0.22, false, stripe, -1);
      for (let x = Math.min(x1, x2) + 3; x < Math.max(x1, x2) - 1.5; x += 5.5) box(p, 0.3, 0.06, 2.4, x, HALL_H - 0.03, cz, MAT.tube, false, false);
    }
  }

  function junction(p, cx, cz, open, stripe = MAT.red, size = HALL_W) {
    const hw = size / 2;
    floorSlab(p, size, size, cx, cz, MAT.floor, 0, 2.6);
    box(p, size, 0.35, size, cx, HALL_H + 0.175, cz, MAT.ceil, true, false);
    box(p, size * 0.45, 0.08, size * 0.45, cx, HALL_H - 0.04, cz, MAT.tube, false, false);
    if (!open.N) wall(p, size, HALL_H, cx, cz - hw - 0.22, false, stripe, 1);
    if (!open.S) wall(p, size, HALL_H, cx, cz + hw + 0.22, false, stripe, -1);
    if (!open.W) wall(p, size, HALL_H, cx - hw - 0.22, cz, true, stripe, 1);
    if (!open.E) wall(p, size, HALL_H, cx + hw + 0.22, cz, true, stripe, -1);
  }

  function tProps(p, cx, cz, side) {
    const hw = HALL_W / 2 - 0.08;
    const g = new THREE.Group();
    g.position.set(side === "W" ? cx - hw : side === "E" ? cx + hw : cx, 0, side === "N" ? cz - hw : side === "S" ? cz + hw : cz);
    g.rotation.y = side === "S" ? Math.PI : side === "W" ? Math.PI / 2 : side === "E" ? -Math.PI / 2 : 0;
    box(g, 0.7, 0.9, 0.22, -1.1, 1.45, 0.1, MAT.beam);
    cyl(g, 0.09, 0.09, 0.54, 14, 1.1, 1.22, 0.14, MAT.red);
    const mir = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 10, 20), MAT.yellow);
    mir.position.set(0, 3.35, 0.25); g.add(mir);
    p.add(g);
  }

  function blastDoor(p, x, z, ry, label, cards, onOpen, toggle = false) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    box(g, 1.55, HALL_H, 0.85, -2.42, HALL_H / 2, 0, MAT.wall);
    box(g, 1.55, HALL_H, 0.85, 2.42, HALL_H / 2, 0, MAT.wall);
    box(g, HALL_W, 1.35, 0.88, 0, HALL_H - 0.675, 0, MAT.beam);

    const makeLeaf = (s) => {
      const l = new THREE.Group(); l.position.set(s * 0.85, 0, 0);
      box(l, 1.7, 3.42, 0.36, 0, 1.71, 0, MAT.wallLow);
      box(l, 1.6, 0.08, 0.46, 0, 1.71, 0, MAT.yellow, false, false);
      cyl(l, 0.05, 0.05, 0.85, 10, -s * 0.45, 2.5, 0, MAT.chrome).rotation.z = Math.PI / 2;
      return l;
    };
    const left = makeLeaf(-1), right = makeLeaf(1);
    g.add(left, right);

    box(g, 0.36, 1.32, 0.36, 2.35, 0.66, 0.72, MAT.beam);
    const scr1 = box(g, 0.24, 0.32, 0.05, 2.35, 1.14, 0.91, MAT.yellow, false, false);
    box(g, 0.36, 1.32, 0.36, -2.35, 0.66, -0.72, MAT.beam);
    const scr2 = box(g, 0.24, 0.32, 0.05, -2.35, 1.14, -0.91, MAT.yellow, false, false);

    sign(g, label, `REQ: ${cards[0].toUpperCase()}`, "#facc15", 3.5, 0.85, 0, 4.1, 0.46, 0);
    sign(g, label, `REQ: ${cards[0].toUpperCase()}`, "#facc15", 3.5, 0.85, 0, 4.1, -0.46, Math.PI);

    const d = { left, right, isOpen: false };
    const interact = () => {
      const held = typeof hotbar_items !== "undefined" && typeof item_held !== "undefined" ? hotbar_items[item_held] : null;
      const owned = [...(typeof hotbar_items !== "undefined" ? hotbar_items : []), ...(typeof invetory !== "undefined" ? invetory : [])];
      if (!cards.includes(held) && !owned.some((it) => cards.includes(it))) {
        if (typeof window.showStatusToast === "function") window.showStatusToast(`ACCESS DENIED: Requires ${cards[0]}!`, "#ef4444");
        return;
      }
      if (!toggle && d.isOpen) return;
      d.isOpen = toggle ? !d.isOpen : true;
      scr1.material = scr2.material = d.isOpen ? MAT.green : MAT.yellow;
      if (typeof onOpen === "function") onOpen(d.isOpen);
    };
    g.traverse((c) => { if (c.isMesh) c.userData.onInteract = interact; });
    doors.push(d); p.add(g);
    return d;
  }

  // Random Level 2 Hallway Choke Door (compact tactical doorway blocking a hallway with bonus loot behind it)
  function randomHallChokeDoor(p, x, z, ry, bonusItem, ox, oz) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    box(g, 2.2, HALL_H, 0.5, -2.1, HALL_H / 2, 0, MAT.wall);
    box(g, 2.2, HALL_H, 0.5, 2.1, HALL_H / 2, 0, MAT.wall);
    box(g, 2.0, 1.8, 0.5, 0, HALL_H - 0.9, 0, MAT.beam);

    const leaf = box(g, 2.0, 3.0, 0.22, 0, 1.5, 0, MAT.wallLow);
    box(g, 0.3, 1.1, 0.3, 1.4, 0.55, 0.45, MAT.beam);
    const reader = box(g, 0.2, 0.26, 0.05, 1.4, 0.95, 0.62, MAT.cyan, false, false);
    sign(g, "SECURITY CHOKE", "LEVEL 2 KEYCARD", "#38bdf8", 2.2, 0.6, 0, 3.5, 0.28, 0);

    let open = false;
    const unlock = () => {
      const held = typeof hotbar_items !== "undefined" && typeof item_held !== "undefined" ? hotbar_items[item_held] : null;
      const owned = [...(typeof hotbar_items !== "undefined" ? hotbar_items : []), ...(typeof invetory !== "undefined" ? invetory : [])];
      if (!CARDS_L2.includes(held) && !owned.some((it) => CARDS_L2.includes(it))) {
        if (typeof window.showStatusToast === "function") window.showStatusToast("LEVEL 2 KEYCARD REQUIRED!", "#ef4444");
        return;
      }
      open = !open;
      reader.material = open ? MAT.green : MAT.cyan;
      leaf.position.x = open ? 1.85 : 0;
      if (typeof window.showStatusToast === "function") window.showStatusToast(open ? "Choke door unlocked (Level 2)." : "Choke door locked.", "#22c55e");
    };
    leaf.userData.onInteract = reader.userData.onInteract = unlock;
    p.add(g);

    // Advantage supply crate & bonus item tucked right past the Level 2 choke door
    box(p, 1.1, 0.75, 0.9, ox, 0.375, oz, MAT.beam);
    if (typeof window.summonItem === "function") window.summonItem(bonusItem, ox, 0.82, oz);
  }

  // =========================================================
  // 5. MAIN SECTOR 3 INITIALIZER
  // =========================================================
  window.init_Sector3 = function (mapContainer, sceneRef) {
    if (!mapContainer) return;
    doors = []; grates = []; catwalks = []; trails = []; elevator = null;

    if (sceneRef) {
      sceneRef.fog = new THREE.FogExp2(0x070b12, 0.014);
      const dl = new THREE.DirectionalLight(0xe2e8f0, 1.08);
      dl.position.set(25, 48, 22); dl.castShadow = true;
      dl.shadow.mapSize.set(2048, 2048);
      Object.assign(dl.shadow.camera, { near: 1, far: 210, left: -100, right: 100, top: 100, bottom: -100 });
      dl.shadow.camera.updateProjectionMatrix();
      mapContainer.add(dl);
    }

    const hw = HALL_W / 2;

    // 1. THREE-STORY CENTRAL ATRIUM & FREIGHT ELEVATOR (0, 0)
    const aSz = 18, aH = 12.6, ahw = aSz / 2;
    floorSlab(mapContainer, aSz, aSz, 0, 0, MAT.floor, 0, 3);
    box(mapContainer, aSz, 0.45, aSz, 0, aH + 0.225, 0, MAT.ceil, true, false);
    box(mapContainer, aSz - 1, 0.4, 0.6, 0, aH - 0.6, 0, MAT.yellow, false);
    [[-ahw + 0.6, -ahw + 0.6], [ahw - 0.6, -ahw + 0.6], [-ahw + 0.6, ahw - 0.6], [ahw - 0.6, ahw - 0.6]].forEach(([px, pz]) => box(mapContainer, 1.2, aH, 1.2, px, aH / 2, pz, MAT.wall));

    const seg = (aSz - HALL_W) / 2, off = hw + seg / 2;
    [-off, off].forEach((o) => {
      wall(mapContainer, seg, aH, o, -ahw - 0.22, false, MAT.red, 1);
      wall(mapContainer, seg, aH, o, ahw + 0.22, false, MAT.red, -1);
      wall(mapContainer, seg, aH, -ahw - 0.22, o, true, MAT.red, 1);
      wall(mapContainer, seg, aH, ahw + 0.22, o, true, MAT.red, -1);
    });
    box(mapContainer, HALL_W, aH - HALL_H, 0.44, 0, HALL_H + (aH - HALL_H) / 2, -ahw - 0.22, MAT.wall);
    box(mapContainer, HALL_W, aH - HALL_H, 0.44, 0, HALL_H + (aH - HALL_H) / 2, ahw + 0.22, MAT.wall);
    box(mapContainer, 0.44, aH - HALL_H, HALL_W, -ahw - 0.22, HALL_H + (aH - HALL_H) / 2, 0, MAT.wall);
    box(mapContainer, 0.44, aH - HALL_H, HALL_W, ahw + 0.22, HALL_H + (aH - HALL_H) / 2, 0, MAT.wall);

    // Upper Catwalk Ring + East Bridge + Ladders
    catwalk(mapContainer, -6.5, -6.5, 6.5, -6.5); catwalk(mapContainer, -6.5, 6.5, 6.5, 6.5);
    catwalk(mapContainer, -6.5, -5.4, -6.5, 5.4); catwalk(mapContainer, 6.5, -5.4, 6.5, 5.4);
    catwalk(mapContainer, 6.5, 0, 24.0, 0);
    ladder(mapContainer, -6.5, 5.2, Math.PI); ladder(mapContainer, 23.5, 2.2, 0);

    // Freight Cage Elevator
    const cage = new THREE.Group(); cage.position.set(4.2, 0.05, 4.2);
    box(cage, 3.2, 0.16, 3.2, 0, 0, 0, MAT.grate); box(cage, 3.2, 0.16, 3.2, 0, 2.85, 0, MAT.beam, false);
    [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([px, pz]) => box(cage, 0.12, 2.85, 0.12, px, 1.425, pz, MAT.yellow, false));
    box(cage, 3, 2.6, 0.05, 0, 1.4, -1.52, MAT.grate, true, false);
    box(cage, 0.05, 2.6, 3, 1.52, 1.4, 0, MAT.grate, true, false);
    box(cage, 3, 2.6, 0.05, 0, 1.4, 1.52, MAT.grate, true, false);
    const callBtn = box(cage, 0.22, 0.26, 0.14, -1.25, 1.35, -1.1, MAT.green, false, false);
    const cw = box(mapContainer, 0.9, 1.8, 0.28, 6.1, 4.5, 4.2, MAT.beam, false);
    elevator = { cage, cw, up: false, ty: 0.05 };
    callBtn.userData.onInteract = () => { elevator.up = !elevator.up; elevator.ty = elevator.up ? CATWALK_Y + 0.05 : 0.05; };
    mapContainer.add(cage);

    // 2. GUARD BOOTH AT WEST SECURITY CHECKPOINT (-12.5, -4.5)
    floorSlab(mapContainer, 4.4, 4.4, -12.5, -4.8, MAT.floor, 0, 2);
    box(mapContainer, 4.4, 0.35, 4.4, -12.5, HALL_H + 0.175, -4.8, MAT.ceil, true, false);
    wall(mapContainer, 4.4, HALL_H, -12.5, -7.0, false, MAT.amber, 1);
    wall(mapContainer, 4.4, HALL_H, -14.7, -4.8, true, MAT.amber, 1);
    wall(mapContainer, 4.4, HALL_H, -10.3, -4.8, true, MAT.amber, -1);
    // Observation window overlooking West corridor (-12.5, -2.6) + open side doorway
    box(mapContainer, 2.8, 1.15, 0.36, -13.3, 0.575, -2.6, MAT.beam);
    glassPane(mapContainer, 2.8, 1.85, -13.3, 2.08, -2.6, false);
    box(mapContainer, 2.8, 1.6, 0.36, -13.3, 3.8, -2.6, MAT.wall);
    box(mapContainer, 1.6, 1.6, 0.36, -11.1, 3.8, -2.6, MAT.wall);
    // Security Desk, Monitors & Keycard inside Booth
    box(mapContainer, 2.4, 0.88, 0.8, -13.2, 0.44, -3.3, MAT.beam);
    box(mapContainer, 0.7, 0.45, 0.05, -13.2, 1.18, -3.1, MAT.cyan, false, false);
    if (typeof window.summonItem === "function") {
      window.summonItem("level3card", -13.6, 0.94, -3.3);
      window.summonItem("medkit", -12.6, 0.94, -3.3);
    }

    // 3. WEST TRANSIT -> SECTOR 2 BLAST DOOR (LEVEL 2 KEYCARD!)
    hall(mapContainer, -9.0, 0, -18 + hw, 0, MAT.amber, { N: true });
    junction(mapContainer, -18, 0, { N: true, S: false, E: true, W: true }, MAT.amber);
    tProps(mapContainer, -18, 0, "S");
    hall(mapContainer, -18 - hw, 0, -31.6, 0, MAT.amber);
    blastDoor(mapContainer, -32, 0, Math.PI / 2, "SECTOR 2 TRANSIT", CARDS_L2, () => {
      if (typeof window.showStatusToast === "function") window.showStatusToast("LEVEL 2 ACCEPTED — Returning to Sector 2...", "#22c55e");
      setTimeout(() => { if (typeof window.SwitchSector === "function") window.SwitchSector("Sector2", -22.5, 0.05, 0, -Math.PI / 2); }, 850);
    });

    // 4. NORTH-WEST L-JUNCTION -> SCP-096 CUBE (LEVEL 3 KEYCARD)
    hall(mapContainer, -18, -hw, -18, -24 + hw, MAT.red);
    junction(mapContainer, -18, -24, { N: false, S: true, E: false, W: true }, MAT.red);
    hall(mapContainer, -18 - hw, -24, -28, -24, MAT.red);
    floorSlab(mapContainer, 14, 14, -35, -24, MAT.floor, 0, 2);
    box(mapContainer, 14, 0.4, 14, -35, HALL_H + 0.2, -24, MAT.blackSteel, true, false);
    box(mapContainer, 14, HALL_H, 0.55, -35, HALL_H / 2, -31, MAT.blackSteel);
    box(mapContainer, 14, HALL_H, 0.55, -35, HALL_H / 2, -17, MAT.blackSteel);
    box(mapContainer, 0.55, HALL_H, 14, -42, HALL_H / 2, -24, MAT.blackSteel);
    box(mapContainer, 0.55, HALL_H, 3.8, -28, HALL_H / 2, -29.1, MAT.blackSteel);
    box(mapContainer, 0.55, HALL_H, 3.8, -28, HALL_H / 2, -18.9, MAT.blackSteel);
    [-37.5, -32.5].forEach((ox) => [-26.5, -21.5].forEach((oz) => box(mapContainer, 1.8, 0.03, 1.8, ox, 0.015, oz, MAT.beam, false, false)));
    scp096OuterDoor = blastDoor(mapContainer, -23.5, -24, Math.PI / 2, "SCP-096 AIRLOCK", CARDS_L3, null, true);
    scp096InnerDoor = blastDoor(mapContainer, -28, -24, Math.PI / 2, "SCP-096 CUBE (NO GLASS)", CARDS_L3, (o) => {
      if (o && typeof window.showStatusToast === "function") window.showStatusToast("⚠️ SCP-096 BREACHED — DO NOT LOOK AT ITS FACE!", "#ef4444");
    }, true);

    // 5. NORTH U-LOOP & SCP-049 VICTORIAN CHAMBER (LEVEL 3 KEYCARD)
    hall(mapContainer, 0, -9, 0, -22 + hw, MAT.red);
    junction(mapContainer, 0, -22, { N: true, S: true, E: true, W: false }, MAT.red);
    tProps(mapContainer, 0, -22, "W");
    hall(mapContainer, 0, -22 - hw, 0, -36 + hw, MAT.red);
    junction(mapContainer, 0, -36, { N: false, S: true, E: true, W: false }, MAT.red);
    hall(mapContainer, hw, -36, 22 - hw, -36, MAT.red);
    junction(mapContainer, 22, -36, { N: false, S: true, E: false, W: true }, MAT.red);
    hall(mapContainer, 22, -36 + hw, 22, -22 - hw, MAT.red);
    junction(mapContainer, 22, -22, { N: true, S: false, E: false, W: true }, MAT.red);
    hall(mapContainer, hw, -22, 22 - hw, -22, MAT.red);

    // SCP-049 Chamber (cx = 11, cz = -29, w = 15.6, d = 7.6, h = 7.4)
    floorSlab(mapContainer, 15.6, 7.6, 11, -29, MAT.floor, 0, 2);
    box(mapContainer, 15.6, 0.4, 7.6, 11, 7.6, -29, MAT.ceil, true, false);
    wall(mapContainer, 15.6, 7.4, 11, -32.8, false, MAT.red, 1);
    wall(mapContainer, 15.6, 7.4, 11, -25.2, false, MAT.red, -1);
    wall(mapContainer, 7.6, 7.4, 18.8, -29, true, MAT.red, -1);
    wall(mapContainer, 0.6, 7.4, 3.2, -32.5, true, MAT.red, 1);
    wall(mapContainer, 0.6, 7.4, 3.2, -25.5, true, MAT.red, 1);
    box(mapContainer, 0.44, 2.6, HALL_W, 3.2, 6.1, -29, MAT.wall);

    // Victorian Cell + Upper Observation Deck
    floorSlab(mapContainer, 10.8, 7.0, 13.2, -29, MAT.wood, 0.02, 1.8);
    box(mapContainer, 2.4, 0.88, 1.1, 14.2, 0.44, -29, MAT.wood);
    box(mapContainer, 2.2, 0.08, 0.95, 14.2, 0.9, -29, MAT.velvet, false);
    [-31, -27].forEach((bz) => box(mapContainer, 0.75, 2.6, 1.8, 18.1, 1.3, bz, MAT.wood));
    catwalks.push({ minX: 3.5, maxX: 7.9, minZ: -32.5, maxZ: -25.5, y: CATWALK_Y });
    box(mapContainer, 4.6, 0.22, 7.1, 5.7, CATWALK_Y - 0.11, -29, MAT.grate);
    ladder(mapContainer, 4.6, -26.6, Math.PI);
    box(mapContainer, 0.45, 4.25, 7.2, 8.0, 2.125, -29, MAT.wall);
    glassPane(mapContainer, 6.8, 1.95, 8.0, CATWALK_Y + 2.02, -29, true);
    box(mapContainer, 0.45, 1.2, 7.2, 8.0, 6.8, -29, MAT.wall);
    box(mapContainer, 0.95, 0.88, 4.8, 7.25, CATWALK_Y + 0.44, -29, MAT.beam);
    blastDoor(mapContainer, 3.2, -29, Math.PI / 2, "SCP-049 CHAMBER", CARDS_L3, null, true);

    // 6. SOUTH BIOHAZARD WING: DOUBLE AIRLOCK (L3) -> 008 VAULT -> SCP-500-1 LAB (LEVEL 4!)
    hall(mapContainer, 0, 9, 0, 20 - hw, MAT.bio);
    junction(mapContainer, 0, 20, { N: true, S: true, E: false, W: false }, MAT.bio);
    box(mapContainer, 5.8, 0.02, 0.45, 0, 0.015, 22.2, MAT.yellow, false, false);
    hall(mapContainer, 0, 23.2, 0, 33.8, MAT.bio);

    [-11, -6.5].forEach((zo) => {
      const az = 36.8 + zo;
      const cw = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.75, HALL_H, 24, 1, true), MAT.glass);
      cw.position.set(0, HALL_H / 2, az); mapContainer.add(cw);
      box(mapContainer, 5.4, 0.08, 3.8, 0, 0.04, az, MAT.grate, true, false);
      [-2.5, 2.5].forEach((lx) => box(mapContainer, 0.65, 2.3, 1.3, lx, 1.15, az, MAT.amber));
    });
    bioAirlockDoor1 = blastDoor(mapContainer, 0, 23.2, 0, "BIOHAZARD AIRLOCK 01", CARDS_L3, null, true);
    bioAirlockDoor2 = blastDoor(mapContainer, 0, 33.8, 0, "SCP-008 AIRLOCK 02", CARDS_L3, null, true);

    // SCP-008 Vault (0, 40.8) + Openable West Vent Grate
    floorSlab(mapContainer, 16, 14, 0, 40.8, MAT.labFloor, 0, 2);
    box(mapContainer, 16, 0.4, 14, 0, HALL_H + 0.2, 40.8, MAT.ceil, true, false);
    wall(mapContainer, 16, HALL_H, 0, 47.8, false, MAT.bio, -1);
    wall(mapContainer, 6.23, HALL_H, -8, 36.9, true, MAT.bio, 1);
    wall(mapContainer, 6.23, HALL_H, -8, 44.7, true, MAT.bio, 1);
    box(mapContainer, 0.44, HALL_H - 1.32, 1.54, -8, 1.32 + (HALL_H - 1.32) / 2, 40.8, MAT.wall);
    addVentGrate(mapContainer, -7.78, 40.8, Math.PI / 2, "SCP-008 Vault Exit");
    wall(mapContainer, 4.8, HALL_H, -5.6, 33.8, false, MAT.bio, 1);
    wall(mapContainer, 4.8, HALL_H, 5.6, 33.8, false, MAT.bio, 1);

    [-4.2, 0, 4.2].forEach((px, idx) => {
      box(mapContainer, 1.5, 1.05, 1.5, px, 0.525, 42.3, MAT.beam);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.55, 20), MAT.glass);
      tube.position.set(px, 1.88, 42.3); mapContainer.add(tube);
      if (typeof window.summonItem === "function") window.summonItem(idx === 1 ? "008stained_vial" : "vial", px, 1.18, 42.3);
    });

    // SCP-500-1 Synthesis Lab (14, 40.8) — ONLY door requiring LEVEL 4 KEYCARD!
    floorSlab(mapContainer, 12, 14, 14, 40.8, MAT.labFloor, 0, 2);
    box(mapContainer, 12, 0.4, 14, 14, HALL_H + 0.2, 40.8, MAT.ceil, true, false);
    wall(mapContainer, 12, HALL_H, 14, 33.8, false, MAT.bio, 1);
    wall(mapContainer, 12, HALL_H, 14, 47.8, false, MAT.bio, -1);
    wall(mapContainer, 14, HALL_H, 20, 40.8, true, MAT.bio, -1);
    box(mapContainer, 0.44, 1.1, 7.6, 8, 0.55, 37.6, MAT.wallLow);
    glassPane(mapContainer, 7.6, 2.1, 8, 2.15, 37.6, true);
    box(mapContainer, 0.44, 1.6, 7.6, 8, 4.0, 37.6, MAT.wall);

    blastDoor(mapContainer, 8, 44.6, Math.PI / 2, "SCP-500-1 SYNTHESIS LAB", CARDS_L4, (o) => {
      if (typeof window.showStatusToast === "function") window.showStatusToast(o ? "LEVEL 4 ACCEPTED — SCP-500-1 Lab unlocked." : "SCP-500-1 Lab locked.", "#22c55e");
    }, true);

    box(mapContainer, 4.4, 0.92, 1.4, 14, 0.46, 37, MAT.beam);
    box(mapContainer, 1.5, 2.1, 1.2, 17.8, 1.05, 44.3, MAT.beam);
    if (typeof window.summonItem === "function") {
      window.summonItem("scp-500-1", 16.7, 0.35, 44.0);
      window.summonItem("scp-500-1", 16.7, 0.35, 44.6);
      window.summonItem("SCRAMBLE_goggles", 16.5, 0.35, 35.6);
    }

    // Crouch Vent Tunnel bypassing Biohazard Airlock into SCP-008 Vault
    ventDuct(mapContainer, -3.42, 20, -11.21, 20);
    ventElbow(mapContainer, -12, 20, { S: true, E: true });
    ventDuct(mapContainer, -12, 20.79, -12, 40.01);
    ventElbow(mapContainer, -12, 40.8, { N: true, E: true });
    ventDuct(mapContainer, -11.21, 40.8, -8, 40.8);
    addVentGrate(mapContainer, -3.2, 20, Math.PI / 2, "Biohazard Hub Bypass");

    // 7. EAST WING -> SECTOR 4 BULKHEAD (LEVEL 3 KEYCARD) & ELEVATOR ACCESS (LEVEL 2 KEYCARD)
    hall(mapContainer, 9, 0, 22 - hw, 0, MAT.red);
    junction(mapContainer, 22, 0, { N: true, S: true, E: true, W: true }, MAT.red);
    hall(mapContainer, 22 + hw, 0, 35.6, 0, MAT.red);
    blastDoor(mapContainer, 36, 0, Math.PI / 2, "SECTOR 4 HCZ BULKHEAD", CARDS_L3, () => {
      if (typeof window.SwitchSector === "function") setTimeout(() => window.SwitchSector("Sector4", -16, 0.05, 10, 0), 850);
    });

    // South branch off East (+) Junction -> Transit Elevator Access (LEVEL 2 KEYCARD!)
    hall(mapContainer, 22, hw, 22, 13.6, MAT.amber);
    blastDoor(mapContainer, 22, 14, 0, "TRANSIT ELEVATOR ACCESS", CARDS_L2, () => {
      if (typeof window.showStatusToast === "function") window.showStatusToast("LEVEL 2 ACCEPTED — Boarding Elevator...", "#22c55e");
      if (typeof window.SwitchSector === "function") setTimeout(() => window.SwitchSector("elevator", 0, 0.05, 0, 0), 850);
    });

    // 8. RANDOM LEVEL 2 HALLWAY CHOKE DOORS (FOR ADVANTAGES / LOOT)
    const randomChokes = [
      { x: 11, z: -36, ry: Math.PI / 2, item: "medkit", ox: 13.5, oz: -36 },
      { x: 0, z: 14, ry: 0, item: "SCRAMBLE_goggles", ox: 1.8, oz: 16.2 },
      { x: 28, z: 0, ry: Math.PI / 2, item: "scp-207", ox: 30.2, oz: -1.8 }
    ];
    const pickedChoke = randomChokes[Math.floor(Math.random() * randomChokes.length)];
    randomHallChokeDoor(mapContainer, pickedChoke.x, pickedChoke.z, pickedChoke.ry, pickedChoke.item, pickedChoke.ox, pickedChoke.oz);

    // 9. SPAWN APPROPRIATE SECTOR 3 ENTITIES & NPCs
    if (typeof window.spawnNPC === "function") {
      window.spawnNPC("scp999", -3.5, 0, 2.5, { name: "SCP-999" });
      window.spawnNPC("scp131a", -6, 0, -4, { name: "SCP-131-A" });
      window.spawnNPC("scp131b", 6, 0, -4, { name: "SCP-131-B" });
      window.spawnNPC("scp096", -37.5, 0, -24, { name: "SCP-096" });
      window.spawnNPC("scp049", 13.5, 0, -28, { name: "SCP-049" });

      // Guard Booth Officers & Checkpoint Security
      window.spawnNPC("guard", -12.5, 0, -4.8, { name: "MCZ-Booth-Officer" });
      window.spawnNPC("guard", -18, 0, 0, { name: "MCZ-West-Guard" });
      window.spawnNPC("NU-7", 14, 0, -12, { name: "Nu7-Sergeant-Alpha" });
      window.spawnNPC("NU-7", 26, 0, 0, { name: "Nu7-East-Point" });
      window.spawnNPC("beta7", 0, 0, 17, { name: "Beta7-Bio-Lead" });
      window.spawnNPC("scientest", 5.2, CATWALK_Y + 0.05, -29, { name: "Dr. Hamm (049 Deck)" });
    }

    // 10. PER-FRAME HOOK (CATWALK WALKING, GRATE SWING, DOORS, ELEVATOR & 999 TRAILS)
    let trailCd = 0;
    if (typeof window.registerEngineFrameHook === "function") {
      window.registerEngineFrameHook(function (dt) {
        if (typeof current_map !== "undefined" && current_map !== "Sector3") return;

        // Catwalk & Freight Cage Floor Support
        let deckY = null;
        if (elevator && Math.abs(Player_X - elevator.cage.position.x) <= 1.55 && Math.abs(Player_Z - elevator.cage.position.z) <= 1.55) {
          if (Player_Y >= elevator.cage.position.y - 0.5 && Player_Y <= elevator.cage.position.y + 1.2) deckY = elevator.cage.position.y + 0.04;
        }
        if (deckY === null) {
          for (let i = 0; i < catwalks.length; i++) {
            const c = catwalks[i];
            if (Player_X >= c.minX && Player_X <= c.maxX && Player_Z >= c.minZ && Player_Z <= c.maxZ && Player_Y >= c.y - 0.55 && Player_Y <= c.y + 0.65) {
              deckY = c.y + 0.04; break;
            }
          }
        }
        if (deckY !== null && Player_Y <= deckY + 0.08) {
          Player_Y = deckY;
          if (typeof velocityY !== "undefined" && velocityY < 0) velocityY = 0;
          if (typeof isGrounded !== "undefined") isGrounded = true;
          if (typeof camera !== "undefined") camera.position.y = Player_Y + (typeof isCrouching !== "undefined" && isCrouching ? 0.8 : 1.68);
        }

        // Smoothly rotate vent grates open/closed
        for (let i = 0; i < grates.length; i++) {
          const g = grates[i];
          g.pivot.rotation.x += ((g.isOpen ? Math.PI * 0.58 : 0) - g.pivot.rotation.x) * Math.min(1, dt * 8);
        }

        // Slide blast doors
        for (let i = 0; i < doors.length; i++) {
          const d = doors[i];
          d.left.position.x += ((d.isOpen ? -2.55 : -0.85) - d.left.position.x) * Math.min(1, dt * 4);
          d.right.position.x += ((d.isOpen ? 2.55 : 0.85) - d.right.position.x) * Math.min(1, dt * 4);
        }

        // Freight Elevator
        if (elevator) {
          const dy = elevator.ty - elevator.cage.position.y;
          if (Math.abs(dy) > 0.01) {
            const s = Math.sign(dy) * Math.min(Math.abs(dy), 2.4 * dt);
            elevator.cage.position.y += s; elevator.cw.position.y -= s;
            if (Math.abs(Player_X - elevator.cage.position.x) <= 1.55 && Math.abs(Player_Z - elevator.cage.position.z) <= 1.55) Player_Y = elevator.cage.position.y + 0.04;
          }
        }

        // SCP-999 Orange Slime Trails
        trailCd += dt;
        if (trailCd >= 0.45 && Array.isArray(activeNPCs)) {
          trailCd = 0;
          const s999 = activeNPCs.find((n) => n && !n.isDead && n.scpType === "scp999");
          if (s999) {
            const m = new THREE.Mesh(new THREE.CircleGeometry(0.34, 12), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.45, depthWrite: false }));
            m.rotation.x = -Math.PI / 2; m.position.set(s999.group.position.x, 0.014, s999.group.position.z);
            mapContainer.add(m); trails.push({ m, life: 6 });
          }
        }
        for (let i = trails.length - 1; i >= 0; i--) {
          trails[i].life -= dt; trails[i].m.material.opacity = Math.max(0, (trails[i].life / 6) * 0.45);
          if (trails[i].life <= 0) { mapContainer.remove(trails[i].m); trails[i].m.geometry.dispose(); trails[i].m.material.dispose(); trails.splice(i, 1); }
        }
      });
    }

    if (typeof window.setPlayerPosition === "function") window.setPlayerPosition(-28.5, 0.05, 0, -Math.PI / 2);
  };
})();
