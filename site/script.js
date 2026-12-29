/* ============================================================================
   SCP CONTAINMENT FAILURE - ENGINE PART 1 OF 2
   Core State, Save System, Scene Setup, Colliders, Character Rigs & 3D Items
   ============================================================================ */

let Player_X = 0, Player_Y = 0, Player_Z = 0, X_Dir = 0, Y_Dir = 0, Z_dir = 0, item_held = 0, controlls = "PC";

const AllExsistingItems = [
  "fists", "mop", "OmniCard", "level6card", "level5card", "level4card", "level3card", "level2card", "level1card",
  "glock16", "deagle", "50cal_ammo", "302cal_ammo", "medkit", "bandage", "scp-207", "scp-500", "scp-500-1",
  "vial", "008stained_vial", "P90", "pizza", "water", "MRE", "eye_drops", "SCRAMBLE_goggles", "coffee-beans",
  "axe", "tatical-vest", "tatical-helmet", "hardhat", "glass-shiv"
];

const ITEM_POINTS = {
  "fists": 0, "50cal_ammo": 1, "302cal_ammo": 1, "vial": 1, "008stained_vial": 1, "coffee-beans": 1, "scp-500-1": 1,
  "OmniCard": 2, "level6card": 2, "level5card": 2, "level4card": 2, "level3card": 2, "level2card": 2, "level1card": 2,
  "bandage": 2, "scp-500": 2, "eye_drops": 2, "glass-shiv": 2,
  "glock16": 3, "deagle": 3, "medkit": 3, "scp-207": 3, "pizza": 3, "water": 3, "MRE": 3, "SCRAMBLE_goggles": 3, "hardhat": 3,
  "mop": 4, "P90": 4, "axe": 4, "tatical-vest": 4, "tatical-helmet": 4
};

const WEAPON_DAMAGE_MULT = { "fists": 1.0, "mop": 1.35, "glass-shiv": 2.1, "axe": 2.75 };
const BASE_MELEE_DAMAGE = 18, MAX_HOTBAR_POINTS = 21, BLINK_MAX = 6000;

const EFFECT_TYPES = {
  "Wet_Eyes": { "time": 20, "type": "good", "stages": 1 },
  "Scp008": { "time": 120, "type": "bad", "stages": 5 },
  "bleeding_out": { "time": 80, "type": "bad", "stages": 2 },
  "drunk": { "time": 50, "type": "mid", "stages": 3 },
  "mewing": { "time": 5, "type": "rizz", "stages": 1 },
  "blind": { "time": 240, "type": "bad", "stages": 1 },
  "furryifying": { "time": 300, "type": "bad", "stages": 4 },
  "forgetting_amnethic": { "time": 30, "type": "bad", "stages": 2 },
  "remember_Mnethic": { "time": 25, "type": "good", "stages": 1 }
};

let Player = "classD", hotbar_items = ["fists", "mop", "glass-shiv", null, null, null, null], invetory = new Array(15).fill(null);
let blink_timer = 6000, isBlinking = false, health = 100, stamnia = 100, isDead = false, active_effects = [], current_map = "CDCZ";
let expanded_pack = false, hunger_thirst_decay_rate_PF = 0, showing_expanded = false, hunger = 100, thirst = 100;
let fps = 60, startTime = Date.now(), lastFrameTime = performance.now(), processPriority = "medium";

const STORAGE_KEY = "SCP_CF_SAVE_DATA_V1";
let playerSave = { level: 0, xp: 0, selectedRole: "classD", hairStyle: "short" };

function loadPlayerSave() {
  try {
    const r = localStorage.getItem(STORAGE_KEY);
    if (r) {
      const p = JSON.parse(r);
      playerSave.level = Number.isFinite(p.level) ? p.level : 0;
      playerSave.xp = Number.isFinite(p.xp) ? p.xp : 0;
      playerSave.selectedRole = p.selectedRole || "classD";
      playerSave.hairStyle = p.hairStyle || "short";
    }
  } catch (e) {}
}

function writePlayerSave() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(playerSave)); } catch (e) {}
}

function addPlayerXP(a) {
  playerSave.xp += a;
  let n = (playerSave.level + 1) * 100;
  while (playerSave.xp >= n) {
    playerSave.xp -= n;
    playerSave.level += 1;
    n = (playerSave.level + 1) * 100;
  }
  writePlayerSave();
  if (typeof renderRoleCards === "function") renderRoleCards();
}
loadPlayerSave();

const ROLE_CONFIG = {
  "classD": { label: "Class-D Personnel", reqLevel: 0, spawnMap: "CDCZ", desc: "Test subject housed in CDCZ. Survive and escape.", shirt: 0xd95f18, pants: 0xc24d10, skin: 0xe0ac69, hairColor: 0x2b1d12, loadout: ["fists", "mop", "glass-shiv", null, null, null, null], gear: { collar: true } },
  "civilian": { label: "Facility Civilian", reqLevel: 1, spawnMap: "outside", desc: "Non-combatant visitor or contractor caught in the breach.", shirt: 0x3b6e8c, pants: 0x2c353d, skin: 0xf1c27d, hairColor: 0x4a3121, loadout: ["fists", "water", "pizza", null, null, null, null], gear: { backpack: true } },
  "scientest": { label: "Research Scientist", reqLevel: 2, spawnMap: "Sector1", desc: "Site-19 researcher equipped with Level 2 clearance.", shirt: 0xeef2f5, pants: 0x2f353b, skin: 0xffdbac, hairColor: 0x3b281c, loadout: ["fists", "level2card", "medkit", "eye_drops", null, null, null], gear: { labCoat: true, glasses: true, idBadge: 0x2b7de9 } },
  "guard": { label: "Facility Guard", reqLevel: 3, spawnMap: "Sector1", desc: "Armed site security patrolling Light & Heavy Containment.", shirt: 0x3a4754, pants: 0x232b33, skin: 0xd9a066, hairColor: 0x1c1815, loadout: ["fists", "glock16", "level2card", "bandage", null, null, null], gear: { helmet: true, visor: true, vest: true, belt: true, holster: true, shoulderPads: true } },
  "MTF": { label: "MTF Operative", reqLevel: 5, spawnMap: "outside", desc: "Mobile Task Force rapid containment unit.", shirt: 0x243342, pants: 0x18222c, skin: 0xc68642, hairColor: 0x141414, loadout: ["fists", "P90", "level3card", "medkit", null, null, null], gear: { helmet: true, visor: true, nvg: true, vest: true, belt: true, holster: true, shoulderPads: true, kneePads: true } },
  "epsillion11": { label: "Epsilon-11 (Nine-Tailed Fox)", reqLevel: 7, spawnMap: "outside", desc: "Elite internal security task force deployed for recontainment.", shirt: 0x1e3a5f, pants: 0x152842, skin: 0xe0ac69, hairColor: 0x222222, loadout: ["fists", "P90", "level4card", "medkit", "SCRAMBLE_goggles", null, null], gear: { helmet: true, visor: true, nvg: true, vest: true, heavyArmor: true, belt: true, holster: true, shoulderPads: true, kneePads: true } },
  "NU-7": { label: "Nu-7 (Hammer Down)", reqLevel: 9, spawnMap: "outside", desc: "Battalion-strength heavy assault force.", shirt: 0x3b4232, pants: 0x292e22, skin: 0x8d5524, hairColor: 0x111111, loadout: ["fists", "P90", "deagle", "level4card", "medkit", null, null], gear: { helmet: true, visor: true, vest: true, heavyArmor: true, belt: true, holster: true, shoulderPads: true, kneePads: true } },
  "beta7": { label: "Beta-7 (Maz Hatters)", reqLevel: 11, spawnMap: "Sector2", desc: "Biological and chemical hazard containment specialist.", shirt: 0xc9a216, pants: 0x9e7e0e, skin: 0xf1c27d, hairColor: 0x2b1d12, loadout: ["fists", "glock16", "level3card", "scp-500-1", "medkit", null, null], gear: { hazmatHood: true, gasMask: true, airTank: true, vest: true, belt: true, holster: true } },
  "CI": { label: "Chaos Insurgency", reqLevel: 13, spawnMap: "outside", desc: "Splinter faction raiding Site-19 to extract Class-D and anomalies.", shirt: 0x283d29, pants: 0x1b291c, skin: 0xc68642, hairColor: 0x1a1a1a, loadout: ["fists", "P90", "level3card", "bandage", "scp-207", null, null], gear: { helmet: true, gasMask: true, vest: true, belt: true, holster: true, shoulderPads: true } },
  "deltacommand": { label: "CI Delta Command", reqLevel: 16, spawnMap: "outside", desc: "High-ranking Chaos Insurgency field commander.", shirt: 0x1a291b, pants: 0x121c13, skin: 0xe0ac69, hairColor: 0x3d3d3d, loadout: ["fists", "deagle", "P90", "level5card", "medkit", null, null], gear: { beret: 0x1f4722, vest: true, belt: true, holster: true, shoulderPads: true } },
  "GOC": { label: "GOC Strike Team", reqLevel: 18, spawnMap: "outside", desc: "Global Occult Coalition liquidation squad.", shirt: 0x233863, pants: 0x172542, skin: 0xffdbac, hairColor: 0x5c3c24, loadout: ["fists", "P90", "deagle", "level4card", "medkit", null, null], gear: { helmet: true, visor: true, nvg: true, vest: true, heavyArmor: true, belt: true, holster: true, shoulderPads: true } },
  "SiD": { label: "Site Director", reqLevel: 20, spawnMap: "Sector3", desc: "Commanding administrator of Site-19.", shirt: 0x262930, pants: 0x1a1c21, skin: 0xf1c27d, hairColor: 0x6e6e6e, loadout: ["fists", "level5card", "deagle", "medkit", null, null, null], gear: { suitCoat: 0x262930, tieColor: 0x8b1e1e, glasses: true, idBadge: 0xd4af37, holster: true } },
  "EC_mem": { label: "Ethics Committee Member", reqLevel: 22, spawnMap: "Sector3", desc: "Oversees moral compliance across Foundation operations.", shirt: 0x383c45, pants: 0x23262b, skin: 0xe0ac69, hairColor: 0x2b1d12, loadout: ["fists", "level5card", "glock16", "scp-500-1", null, null, null], gear: { suitCoat: 0x383c45, tieColor: 0x2b547e, idBadge: 0x9aa5b1, holster: true } },
  "EC_Chairman": { label: "Ethics Committee Chairman", reqLevel: 25, spawnMap: "Sector3", desc: "Head of the Ethics Committee with near-absolute authority.", shirt: 0x1f2229, pants: 0x14161a, skin: 0xffdbac, hairColor: 0x888888, loadout: ["fists", "level6card", "deagle", "scp-500", null, null, null], gear: { suitCoat: 0x1f2229, tieColor: 0xd4af37, glasses: true, idBadge: 0xd4af37, holster: true } },
  "aplha1": { label: "Alpha-1 (Red Right Hand)", reqLevel: 28, spawnMap: "Sector4", desc: "Personal task force reporting directly to the O5 Council.", shirt: 0x4a1212, pants: 0x1c1c1c, skin: 0xc68642, hairColor: 0x111111, loadout: ["fists", "P90", "deagle", "level6card", "scp-500", null, null], gear: { helmet: true, visor: true, nvg: true, vest: true, heavyArmor: true, belt: true, holster: true, shoulderPads: true, kneePads: true } },
  "council108": { label: "Council of 108 Representative", reqLevel: 30, spawnMap: "Sector4", desc: "High-level diplomat from the GOC's ruling body.", shirt: 0x1d2d44, pants: 0x131d2c, skin: 0xf1c27d, hairColor: 0x4a3121, loadout: ["fists", "level5card", "deagle", "medkit", null, null, null], gear: { suitCoat: 0x1d2d44, tieColor: 0x3b82f6, idBadge: 0x3b82f6, holster: true } },
  "O5": { label: "O5 Council Member", reqLevel: 35, spawnMap: "Sector4", desc: "Supreme overseer of the SCP Foundation with Omni-level access.", shirt: 0x111114, pants: 0x0a0a0c, skin: 0xe0ac69, hairColor: 0x111111, loadout: ["fists", "OmniCard", "deagle", "scp-500", "SCRAMBLE_goggles", null, null], gear: { suitCoat: 0x111114, tieColor: 0x991b1b, glasses: true, idBadge: 0xffffff, holster: true } }
};

let roles = Object.keys(ROLE_CONFIG);
let NPCs = { "classD": 150, "guard": 300, "MTF": 40, "scientest": 50, "SiD": 1, "epsillion11": 9, "NU-7": 90, "aplha1": 18, "beta7": 16, "civilian": 700, "O5": 13, "EC_mem": 25, "EC_Chairman": 1, "GOC": 300, "council108": 108, "CI": 30, "deltacommand": 7, "scp-173": 1, "scp096": 1, "scp682": 1, "scp106": 1, "scp049": 1, "scp079": 1, "scp457": 1, "scp-939": 9 };

const canvas = document.getElementById("ThreeCanvas"), scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1015);
scene.fog = new THREE.FogExp2(0x0d1015, 0.028);

const camera = new THREE.PerspectiveCamera(78, window.innerWidth / window.innerHeight, 0.05, 500), cameraHolder = new THREE.Group();
scene.add(cameraHolder);
cameraHolder.add(camera);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);

const hemiLight = new THREE.HemisphereLight(0xddeeff, 0x22262e, 0.75);
hemiLight.position.set(0, 20, 0);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
dirLight.position.set(12, 24, 10);
dirLight.castShadow = true;
scene.add(dirLight);

const mapContainer = new THREE.Group();
mapContainer.name = "ActiveMapContainer";
scene.add(mapContainer);

window.mapColliders = [];
window.mapInteractables = [];
window.mapWaypoints = [];
window.droppedLoot = [];

function registerCollider(o, d = true) { if (o) window.mapColliders.push({ object: o, box: new THREE.Box3().setFromObject(o), dynamic: d }); }
window.registerCollider = registerCollider;

function registerWaypoint(n, x, y, z, t = "patrol") { window.mapWaypoints.push({ name: n, pos: new THREE.Vector3(x, y, z), tag: t }); }
window.registerWaypoint = registerWaypoint;

const PLAYER_COLLIDER = { radius: 0.35, standingHeight: 1.80, crouchingHeight: 1.35, currentHeight: 1.80, stepHeight: 0.35, box: new THREE.Box3(), isGrounded: true };

function updatePlayerColliderBox() {
  const r = PLAYER_COLLIDER.radius, h = PLAYER_COLLIDER.currentHeight;
  PLAYER_COLLIDER.box.min.set(Player_X - r, Player_Y, Player_Z - r);
  PLAYER_COLLIDER.box.max.set(Player_X + r, Player_Y + h, Player_Z + r);
}

function syncDynamicMapColliders() {
  for (let i = 0; i < window.mapColliders.length; i++) {
    const e = window.mapColliders[i];
    if (e.dynamic && e.object && e.object.parent) e.box.setFromObject(e.object);
  }
}

function resolveHorizontalCollisions() {
  updatePlayerColliderBox();
  for (let i = 0; i < window.mapColliders.length; i++) {
    const e = window.mapColliders[i];
    if (!e.object || !e.object.visible) continue;
    const o = e.box;
    if (!PLAYER_COLLIDER.box.intersectsBox(o) || o.max.y <= Player_Y + PLAYER_COLLIDER.stepHeight || o.min.y >= Player_Y + PLAYER_COLLIDER.currentHeight - 0.05) continue;
    const oL = PLAYER_COLLIDER.box.max.x - o.min.x, oR = o.max.x - PLAYER_COLLIDER.box.min.x, oF = PLAYER_COLLIDER.box.max.z - o.min.z, oB = o.max.z - PLAYER_COLLIDER.box.min.z, m = Math.min(oL, oR, oF, oB);
    if (m === oL) Player_X -= oL;
    else if (m === oR) Player_X += oR;
    else if (m === oF) Player_Z -= oF;
    else if (m === oB) Player_Z += oB;
    updatePlayerColliderBox();
  }
}

function resolveVerticalCollisions() {
  updatePlayerColliderBox();
  let gY = 0;
  for (let i = 0; i < window.mapColliders.length; i++) {
    const e = window.mapColliders[i];
    if (!e.object || !e.object.visible) continue;
    const o = e.box;
    if (!(PLAYER_COLLIDER.box.max.x > o.min.x + 0.02 && PLAYER_COLLIDER.box.min.x < o.max.x - 0.02 && PLAYER_COLLIDER.box.max.z > o.min.z + 0.02 && PLAYER_COLLIDER.box.min.z < o.max.z - 0.02)) continue;
    if (o.max.y <= Player_Y + PLAYER_COLLIDER.stepHeight && o.max.y > gY) gY = o.max.y;
    if (velocityY > 0 && PLAYER_COLLIDER.box.max.y > o.min.y && PLAYER_COLLIDER.box.min.y < o.min.y) { Player_Y = o.min.y - PLAYER_COLLIDER.currentHeight; velocityY = 0; }
  }
  if (Player_Y <= gY) { Player_Y = gY; velocityY = 0; PLAYER_COLLIDER.isGrounded = true; } else PLAYER_COLLIDER.isGrounded = false;
  updatePlayerColliderBox();
}

function setPlayerPosition(x, y, z, yaw = null) {
  if (typeof x === "object" && x !== null) {
    Player_X = Number(x.x) || 0; Player_Y = Number(x.y) || 0; Player_Z = Number(x.z) || 0;
    if (x.yaw !== undefined && x.yaw !== null) playerYaw = Number(x.yaw);
  } else {
    Player_X = Number(x) || 0; Player_Y = Number(y) || 0; Player_Z = Number(z) || 0;
    if (yaw !== null && yaw !== undefined) playerYaw = Number(yaw);
  }
  velocityY = 0;
  PLAYER_COLLIDER.isGrounded = true;
  updatePlayerColliderBox();
  if (playerRig) { playerRig.root.position.set(Player_X, Player_Y, Player_Z); playerRig.root.rotation.y = playerYaw; }
}
window.setPlayerPosition = setPlayerPosition;

/* ============================================================================
   3D ITEM MODEL FACTORY & GLOBAL SUMMON FUNCTION
   ============================================================================ */

const ITEM_MATS = {
  wood: new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.75 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.35, metalness: 0.85 }),
  silverMetal: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.9 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.85 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xcffafe, transparent: true, opacity: 0.45, roughness: 0.1 }),
  plasticWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }),
  plasticRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }),
  plasticBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 }),
  plasticGreen: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 }),
  plasticOrange: new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 }),
  plasticYellow: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 }),
  kevlar: new THREE.MeshStandardMaterial({ color: 0x272d36, roughness: 0.8 }),
  mopYarn: new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.95 }),
  cheese: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }),
  crust: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 }),
  pepperoni: new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }),
  mrePouch: new THREE.MeshStandardMaterial({ color: 0x6b5b45, roughness: 0.75 }),
  coffeeBean: new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.6 }),
  nvgGlow: new THREE.MeshBasicMaterial({ color: 0x39ff14 }),
  bloodRed: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, roughness: 0.3 }),
  scp207Cola: new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x7f1d1d, emissiveIntensity: 0.35, roughness: 0.3 })
};

function createItemModel(itemName) {
  const group = new THREE.Group();
  group.name = `ItemModel_${itemName}`;

  const keycardColors = {
    "level1card": { base: 0xe2e8f0, stripe: 0xfacc15 },
    "level2card": { base: 0x2563eb, stripe: 0x93c5fd },
    "level3card": { base: 0xea580c, stripe: 0xfed7aa },
    "level4card": { base: 0xb91c1c, stripe: 0xfca5a5 },
    "level5card": { base: 0x18181b, stripe: 0xef4444 },
    "level6card": { base: 0x4c1d95, stripe: 0xc4b5fd },
    "OmniCard":   { base: 0x090d16, stripe: 0x38bdf8 }
  };

  if (keycardColors[itemName]) {
    const kc = keycardColors[itemName];
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.01, 0.115), new THREE.MeshStandardMaterial({ color: kc.base, emissive: kc.base, emissiveIntensity: 0.25, roughness: 0.3 }));
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.182, 0.012, 0.024), new THREE.MeshBasicMaterial({ color: kc.stripe }));
    stripe.position.z = -0.025;
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.024), ITEM_MATS.brass);
    chip.position.set(-0.055, 0, 0.015);
    group.add(body, stripe, chip);
    return group;
  }

  switch (itemName) {
    case "fists": {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), new THREE.MeshStandardMaterial({ color: 0xe0ac69, roughness: 0.65 }));
      group.add(m);
      break;
    }
    case "mop": {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.35, 10), ITEM_MATS.wood);
      pole.position.y = 0.68;
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.06), ITEM_MATS.plasticYellow);
      clamp.position.y = 0.06;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.16, 12), ITEM_MATS.mopYarn);
      head.position.y = 0.04;
      group.add(pole, clamp, head);
      break;
    }
    case "glass-shiv": {
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.12, 8), ITEM_MATS.kevlar);
      wrap.rotation.x = Math.PI / 2;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.16, 4), ITEM_MATS.glass);
      blade.rotation.x = -Math.PI / 2;
      blade.scale.set(0.35, 1, 1);
      blade.position.z = -0.13;
      group.add(wrap, blade);
      break;
    }
    case "axe": {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.78, 0.045), ITEM_MATS.wood);
      handle.position.y = 0.36;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.22), ITEM_MATS.darkMetal);
      head.position.set(0, 0.68, -0.05);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.05), ITEM_MATS.silverMetal);
      edge.position.set(0, 0.68, -0.15);
      group.add(handle, head, edge);
      break;
    }
    case "glock16": {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.044, 0.19), ITEM_MATS.darkMetal);
      slide.position.set(0, 0.08, -0.04);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 8), ITEM_MATS.silverMetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.082, -0.14);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.11, 0.048), ITEM_MATS.kevlar);
      grip.position.set(0, 0.02, 0.02);
      grip.rotation.x = 0.22;
      group.add(slide, barrel, grip);
      break;
    }
    case "deagle": {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.056, 0.26), ITEM_MATS.silverMetal);
      slide.position.set(0, 0.09, -0.06);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.125, 0.055), ITEM_MATS.darkMetal);
      grip.position.set(0, 0.025, 0.025);
      grip.rotation.x = 0.22;
      group.add(slide, grip);
      break;
    }
    case "P90": {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.14, 0.48), ITEM_MATS.darkMetal);
      body.position.set(0, 0.06, -0.05);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.032, 0.34), ITEM_MATS.glass);
      mag.position.set(0, 0.135, -0.04);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 10), ITEM_MATS.silverMetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.075, -0.32);
      const sight = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.045, 0.07), ITEM_MATS.darkMetal);
      sight.position.set(0, 0.165, -0.12);
      group.add(body, mag, barrel, sight);
      break;
    }
    case "50cal_ammo":
    case "302cal_ammo": {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.09), itemName === "50cal_ammo" ? ITEM_MATS.plasticRed : ITEM_MATS.plasticGreen);
      box.position.y = 0.04;
      for (let i = -2; i <= 2; i++) {
        const bullet = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.055, 8), ITEM_MATS.brass);
        bullet.position.set(i * 0.022, 0.085, 0);
        group.add(bullet);
      }
      group.add(box);
      break;
    }
    case "medkit": {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.14), ITEM_MATS.plasticWhite);
      bag.position.y = 0.1;
      const cH = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.145), ITEM_MATS.plasticRed);
      cH.position.y = 0.1;
      const cV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.145), ITEM_MATS.plasticRed);
      cV.position.y = 0.1;
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), ITEM_MATS.darkMetal);
      handle.position.y = 0.215;
      group.add(bag, cH, cV, handle);
      break;
    }
    case "bandage": {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.085, 14), ITEM_MATS.plasticWhite);
      roll.position.y = 0.045;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.006, 0.06), ITEM_MATS.plasticWhite);
      strip.position.set(0.045, 0.005, 0.02);
      group.add(roll, strip);
      break;
    }
    case "scp-207": {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.16, 12), ITEM_MATS.scp207Cola);
      bottle.position.y = 0.08;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.036, 0.06, 12), ITEM_MATS.scp207Cola);
      neck.position.y = 0.19;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.018, 10), ITEM_MATS.plasticRed);
      cap.position.y = 0.225;
      group.add(bottle, neck, cap);
      break;
    }
    case "scp-500":
    case "scp-500-1": {
      const isSingle = itemName === "scp-500-1";
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(isSingle ? 0.025 : 0.042, isSingle ? 0.025 : 0.042, isSingle ? 0.07 : 0.11, 12), ITEM_MATS.plasticOrange);
      jar.position.y = isSingle ? 0.035 : 0.055;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(isSingle ? 0.028 : 0.046, isSingle ? 0.028 : 0.046, 0.02, 12), ITEM_MATS.plasticWhite);
      lid.position.y = isSingle ? 0.078 : 0.118;
      const pill = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), ITEM_MATS.plasticRed);
      pill.scale.set(1.4, 0.7, 0.7);
      pill.position.y = isSingle ? 0.035 : 0.055;
      group.add(jar, lid, pill);
      break;
    }
    case "vial":
    case "008stained_vial": {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.13, 12), ITEM_MATS.glass);
      tube.position.y = 0.065;
      const stopper = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.019, 0.022, 10), ITEM_MATS.plasticRed);
      stopper.position.y = 0.138;
      group.add(tube, stopper);
      if (itemName === "008stained_vial") {
        const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.08, 10), ITEM_MATS.bloodRed);
        liquid.position.y = 0.045;
        group.add(liquid);
      }
      break;
    }
    case "pizza": {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.32), ITEM_MATS.plasticWhite);
      box.position.y = 0.02;
      const slice = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 3), ITEM_MATS.cheese);
      slice.rotation.x = Math.PI / 2;
      slice.scale.set(1, 1, 0.12);
      slice.position.set(0, 0.048, 0);
      const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 8), ITEM_MATS.pepperoni);
      pep.position.set(0, 0.056, 0.01);
      group.add(box, slice, pep);
      break;
    }
    case "water": {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.19, 12), ITEM_MATS.glass);
      bottle.position.y = 0.095;
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.055, 12), ITEM_MATS.plasticBlue);
      label.position.y = 0.1;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 10), ITEM_MATS.plasticBlue);
      cap.position.y = 0.198;
      group.add(bottle, label, cap);
      break;
    }
    case "MRE": {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.28), ITEM_MATS.mrePouch);
      pouch.position.y = 0.028;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.222, 0.012, 0.04), ITEM_MATS.darkMetal);
      stripe.position.set(0, 0.055, -0.07);
      group.add(pouch, stripe);
      break;
    }
    case "eye_drops": {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.075, 10), ITEM_MATS.plasticWhite);
      body.position.y = 0.038;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.035, 10), ITEM_MATS.plasticBlue);
      tip.position.y = 0.092;
      group.add(body, tip);
      break;
    }
    case "SCRAMBLE_goggles": {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.075, 0.07), ITEM_MATS.darkMetal);
      frame.position.y = 0.04;
      const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 12), ITEM_MATS.nvgGlow);
      lensL.rotation.x = Math.PI / 2;
      lensL.position.set(-0.05, 0.04, -0.035);
      const lensR = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 12), ITEM_MATS.nvgGlow);
      lensR.rotation.x = Math.PI / 2;
      lensR.position.set(0.05, 0.04, -0.035);
      group.add(frame, lensL, lensR);
      break;
    }
    case "coffee-beans": {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.11, 12), ITEM_MATS.plasticWhite);
      cup.position.y = 0.055;
      for (let i = 0; i < 6; i++) {
        const bean = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), ITEM_MATS.coffeeBean);
        bean.scale.set(1.3, 0.8, 0.9);
        bean.position.set(Math.cos(i) * 0.02, 0.11, Math.sin(i) * 0.02);
        group.add(bean);
      }
      group.add(cup);
      break;
    }
    case "tatical-vest": {
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.24), ITEM_MATS.kevlar);
      vest.position.y = 0.18;
      [-0.1, 0, 0.1].forEach(px => {
        const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.04), ITEM_MATS.darkMetal);
        pouch.position.set(px, 0.12, -0.13);
        group.add(pouch);
      });
      group.add(vest);
      break;
    }
    case "tatical-helmet": {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), ITEM_MATS.darkMetal);
      dome.position.y = 0.04;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.05), ITEM_MATS.glass);
      visor.position.set(0, 0.04, -0.12);
      group.add(dome, visor);
      break;
    }
    case "hardhat": {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), ITEM_MATS.plasticYellow);
      dome.position.y = 0.03;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.018, 16), ITEM_MATS.plasticYellow);
      brim.position.set(0, 0.03, -0.02);
      group.add(dome, brim);
      break;
    }
    default: {
      const fallback = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), ITEM_MATS.plasticOrange);
      fallback.position.y = 0.08;
      group.add(fallback);
      break;
    }
  }
  return group;
}

/**
 * Global function to summon any 3D item into the world or attach it to a parent container.
 * @param {string} itemName - Any valid item key from AllExsistingItems
 * @param {number} x - World X coordinate
 * @param {number} y - World Y coordinate
 * @param {number} z - World Z coordinate
 * @param {object} options - { pickupable: true, spin: true, parent: mapContainer, scale: 1, onPickup: fn }
 */
function summonItem(itemName, x = 0, y = 0, z = 0, options = {}) {
  const validName = AllExsistingItems.includes(itemName) ? itemName : "level1card";
  const model = createItemModel(validName);
  const targetParent = options.parent || mapContainer;
  const scale = options.scale || 1.0;

  model.scale.set(scale, scale, scale);
  model.position.set(Number(x) || 0, (Number(y) || 0) + 0.05, Number(z) || 0);
  if (options.yaw !== undefined) model.rotation.y = options.yaw;

  const isPickupable = options.pickupable !== false;
  const shouldSpin = options.spin !== undefined ? options.spin : isPickupable;

  model.userData = {
    itemName: validName,
    shouldSpin: shouldSpin,
    onInteract: () => {
      if (!isPickupable) return;
      if (typeof addItemToHotbar === "function" && addItemToHotbar(validName)) {
        if (model.parent) model.parent.remove(model);
        const idxI = window.mapInteractables.indexOf(model);
        if (idxI !== -1) window.mapInteractables.splice(idxI, 1);
        const idxL = window.droppedLoot.indexOf(model);
        if (idxL !== -1) window.droppedLoot.splice(idxL, 1);
        if (typeof addPlayerXP === "function") addPlayerXP(20);
        if (typeof options.onPickup === "function") options.onPickup(validName);
      }
    }
  };

  targetParent.add(model);
  if (isPickupable) {
    window.mapInteractables.push(model);
    if (shouldSpin) window.droppedLoot.push(model);
  }
  return model;
}
window.summonItem = summonItem;
window.createItemModel = createItemModel;

/* ============================================================================
   ARTICULATED CHARACTER RIGS, FACE MESH, HAIR & ROLE EQUIPMENT
   ============================================================================ */

const rig = [];

function buildFaceMesh(hG, sM, hM) {
  const fG = new THREE.Group(); fG.name = "FaceMesh";
  const bR = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.032, 0.045), sM); bR.position.set(0, 0.035, 0.095); fG.add(bR);
  const cG = new THREE.SphereGeometry(0.038, 10, 10), lC = new THREE.Mesh(cG, sM), rC = new THREE.Mesh(cG, sM);
  lC.position.set(-0.056, -0.015, 0.088); rC.position.set(0.056, -0.015, 0.088); fG.add(lC, rC);
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.058, 0.085, 12), sM); jaw.position.set(0, -0.075, 0.02);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), sM); chin.position.set(0, -0.102, 0.068); fG.add(jaw, chin);
  const eG = new THREE.BoxGeometry(0.022, 0.055, 0.035), lE = new THREE.Mesh(eG, sM), rE = new THREE.Mesh(eG, sM);
  lE.position.set(-0.105, 0, -0.005); rE.position.set(0.105, 0, -0.005); fG.add(lE, rE);
  const brG = new THREE.BoxGeometry(0.046, 0.012, 0.018), lB = new THREE.Mesh(brG, hM), rB = new THREE.Mesh(brG, hM);
  lB.position.set(-0.044, 0.046, 0.112); lB.rotation.z = -0.08; rB.position.set(0.044, 0.046, 0.112); rB.rotation.z = 0.08; fG.add(lB, rB);
  const scM = new THREE.MeshBasicMaterial({ color: 0xf8f9fa }), irM = new THREE.MeshBasicMaterial({ color: 0x2b4c6f }), puM = new THREE.MeshBasicMaterial({ color: 0x090a0d });
  [-0.044, 0.044].forEach(x => {
    const eS = new THREE.Group(); eS.position.set(x, 0.018, 0.102);
    const sc = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 12), scM); sc.scale.set(1.15, 0.85, 0.7);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), irM); ir.position.set(0, 0, 0.011);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), puM); pu.position.set(0, 0, 0.017);
    eS.add(sc, ir, pu); fG.add(eS);
  });
  const nB = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.055, 0.032), sM); nB.position.set(0, -0.005, 0.11); nB.rotation.x = -0.18;
  const nT = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), sM); nT.position.set(0, -0.032, 0.122); fG.add(nB, nT);
  const lpM = new THREE.MeshStandardMaterial({ color: 0xb56565, roughness: 0.7 }), uL = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.012, 0.022), lpM), loL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.013, 0.022), lpM);
  uL.position.set(0, -0.064, 0.106); loL.position.set(0, -0.076, 0.103); fG.add(uL, loL);
  hG.add(fG); return fG;
}

function buildHairMesh(hG, st, hM) {
  const hr = new THREE.Group(); hr.name = "HairMesh"; if (st === "bald") { hG.add(hr); return hr; }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.114, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hM); cap.position.set(0, 0.012, -0.008); hr.add(cap);
  const bH = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.14, 0.08), hM); bH.position.set(0, -0.01, -0.085); hr.add(bH);
  const sG = new THREE.BoxGeometry(0.024, 0.08, 0.05), lB = new THREE.Mesh(sG, hM), rB = new THREE.Mesh(sG, hM);
  lB.position.set(-0.104, 0.01, 0.02); rB.position.set(0.104, 0.01, 0.02); hr.add(lB, rB);
  if (st === "short") { const f = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.032, 0.05), hM); f.position.set(0, 0.088, 0.078); f.rotation.x = 0.22; hr.add(f); }
  else if (st === "spiky") { const spG = new THREE.ConeGeometry(0.032, 0.095, 6); [[0, 0.14, 0.03, 0.25, 0], [-0.055, 0.13, 0.02, 0.2, 0.25], [0.055, 0.13, 0.02, 0.2, -0.25], [0, 0.145, -0.035, -0.2, 0], [-0.06, 0.125, -0.04, -0.15, 0.3], [0.06, 0.125, -0.04, -0.15, -0.3]].forEach(([x, y, z, rx, rz]) => { const s = new THREE.Mesh(spG, hM); s.position.set(x, y, z); s.rotation.set(rx, 0, rz); hr.add(s); }); }
  else if (st === "long") { const lBk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.27, 0.075), hM); lBk.position.set(0, -0.09, -0.09); const lL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.065), hM); lL.position.set(-0.105, -0.06, 0.015); const rL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.065), hM); rL.position.set(0.105, -0.06, 0.015); hr.add(lBk, lL, rL); }
  hG.add(hr); return hr;
}

function buildRoleEquipment(p, cfg) {
  const g = cfg.gear || {}, gG = new THREE.Group(); gG.name = "RoleEquipment";
  const aM = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.45, metalness: 0.4 }), hM = new THREE.MeshStandardMaterial({ color: 0x232830, roughness: 0.35, metalness: 0.55 });
  const vM = new THREE.MeshStandardMaterial({ color: 0x0d1b2a, roughness: 0.1, metalness: 0.9, transparent: true, opacity: 0.85 }), mM = new THREE.MeshStandardMaterial({ color: 0x7a828e, roughness: 0.3, metalness: 0.85 }), nM = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
  if (g.vest) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.34, 0.25), aM); v.position.set(0, 0.16, 0); p.torso3.add(v);
    const pG = new THREE.BoxGeometry(0.075, 0.11, 0.045); [-0.11, 0, 0.11].forEach(x => { const po = new THREE.Mesh(pG, aM); po.position.set(x, 0.09, 0.135); p.torso3.add(po); });
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.12, 0.04), mM); r.position.set(-0.15, 0.24, 0.125);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), aM); a.position.set(-0.15, 0.36, 0.125); p.torso3.add(r, a);
  }
  if (g.heavyArmor) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.07, 12), aM); c.position.set(0, 0.34, 0); p.torso3.add(c); const gr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), aM); gr.position.set(0, -0.04, 0.02); p.torso1.add(gr); }
  if (g.shoulderPads) { const pG = new THREE.SphereGeometry(0.088, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6); const l = new THREE.Mesh(pG, aM); l.position.set(-0.015, 0.02, 0); l.rotation.z = 0.25; p.leftArm.seg1.add(l); const r = new THREE.Mesh(pG, aM); r.position.set(0.015, 0.02, 0); r.rotation.z = -0.25; p.rightArm.seg1.add(r); }
  if (g.belt) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.065, 0.225), aM); b.position.set(0, 0.06, 0); const bu = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.02), mM); bu.position.set(0, 0.06, 0.118); p.torso1.add(b, bu); }
  if (g.holster) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.072, 0.04, 12), aM); s.position.set(0, -0.14, 0); const h = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.17, 0.11), aM); h.position.set(0.085, -0.15, 0.01); const gg = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.08, 0.045), mM); gg.position.set(0.085, -0.06, -0.02); gg.rotation.x = -0.3; p.rightLeg.seg1.add(s, h, gg); }
  if (g.kneePads) { const kG = new THREE.BoxGeometry(0.095, 0.09, 0.045); const l = new THREE.Mesh(kG, aM); l.position.set(0, -0.02, 0.065); p.leftLeg.seg2.add(l); const r = new THREE.Mesh(kG, aM); r.position.set(0, -0.02, 0.065); p.rightLeg.seg2.add(r); }
  if (g.helmet) {
    if (p.hairMesh) p.hairMesh.visible = false;
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hM); d.position.set(0, 0.018, -0.005); p.head.add(d);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.25), hM); r.position.set(0, 0.032, -0.01); p.head.add(r);
    if (g.visor) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.075, 0.06), vM); v.position.set(0, 0.018, 0.105); p.head.add(v); }
    if (g.nvg) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), mM); m.position.set(0, 0.095, 0.115);
      const tL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 10), aM); tL.rotation.x = Math.PI / 2; tL.position.set(-0.028, 0.075, 0.135); const lL = new THREE.Mesh(new THREE.CircleGeometry(0.013, 10), nM); lL.position.set(-0.028, 0.075, 0.171);
      const tR = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 10), aM); tR.rotation.x = Math.PI / 2; tR.position.set(0.028, 0.075, 0.135); const lR = new THREE.Mesh(new THREE.CircleGeometry(0.013, 10), nM); lR.position.set(0.028, 0.075, 0.171);
      p.head.add(m, tL, lL, tR, lR);
    }
  }
  if (g.beret) { const bM = new THREE.MeshStandardMaterial({ color: g.beret, roughness: 0.8 }), b = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.045, 16), bM); b.position.set(0.015, 0.105, 0); b.rotation.z = -0.22; const bd = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.01), new THREE.MeshBasicMaterial({ color: 0xd4af37 })); bd.position.set(-0.04, 0.095, 0.105); p.head.add(b, bd); }
  if (g.hazmatHood) { if (p.hairMesh) p.hairMesh.visible = false; const hzM = new THREE.MeshStandardMaterial({ color: 0xd4a817, roughness: 0.4 }), hd = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 16), hzM); hd.position.set(0, 0.005, 0); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.05), vM); sh.position.set(0, 0.015, 0.115); p.head.add(hd, sh); }
  if (g.gasMask) { const mB = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.07), aM); mB.position.set(0, -0.045, 0.115); const fG = new THREE.CylinderGeometry(0.028, 0.028, 0.045, 12), fL = new THREE.Mesh(fG, mM), fR = new THREE.Mesh(fG, mM); fL.rotation.x = Math.PI / 2; fL.position.set(-0.045, -0.055, 0.145); fR.rotation.x = Math.PI / 2; fR.position.set(0.045, -0.055, 0.145); p.head.add(mB, fL, fR); }
  if (g.airTank) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.38, 12), mM); t.position.set(0, 0.16, -0.17); p.torso3.add(t); }
  if (g.labCoat) { const cM = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.75 }), cS = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.28, 0.22), cM); cS.position.set(0, -0.02, 0); const t = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.015), new THREE.MeshStandardMaterial({ color: 0x1f3a52 })); t.position.set(0, 0.18, 0.112); p.torso1.add(cS); p.torso3.add(t); }
  if (g.suitCoat) { const sM = new THREE.MeshStandardMaterial({ color: g.suitCoat, roughness: 0.6 }), jS = new THREE.Mesh(new THREE.BoxGeometry(0.365, 0.22, 0.215), sM); jS.position.set(0, 0, 0); const sF = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.012), new THREE.MeshBasicMaterial({ color: 0xffffff })); sF.position.set(0, 0.19, 0.108); const t = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.21, 0.016), new THREE.MeshStandardMaterial({ color: g.tieColor || 0x8b1e1e })); t.position.set(0, 0.18, 0.113); p.torso1.add(jS); p.torso3.add(sF, t); }
  if (g.glasses) { const fM = new THREE.MeshBasicMaterial({ color: 0x111111 }), lL = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 0.008), fM), rL = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 0.008), fM), br = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.006, 0.008), fM); lL.position.set(-0.044, 0.018, 0.122); rL.position.set(0.044, 0.018, 0.122); br.position.set(0, 0.022, 0.122); p.head.add(lL, rL, br); }
  if (g.idBadge) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.01), new THREE.MeshStandardMaterial({ color: g.idBadge, emissive: g.idBadge, emissiveIntensity: 0.3 })); b.position.set(0.11, 0.21, 0.115); p.torso3.add(b); }
  if (g.collar) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.045, 12), aM); c.position.set(0, 0.02, 0); const ld = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2200 })); ld.position.set(0, 0.02, 0.076); p.neck1.add(c, ld); const cG = new THREE.CylinderGeometry(0.046, 0.046, 0.03, 10); p.leftArm.seg3.add(new THREE.Mesh(cG, mM)); p.rightArm.seg3.add(new THREE.Mesh(cG, mM)); }
  if (g.backpack) { const pk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.14), new THREE.MeshStandardMaterial({ color: 0x3d4856, roughness: 0.85 })); pk.position.set(0, 0.16, -0.16); p.torso3.add(pk); }
  return gG;
}

function createCharacterRig(rK = "classD", hS = "short", isLoc = false) {
  const cfg = ROLE_CONFIG[rK] || ROLE_CONFIG["classD"], root = new THREE.Group(); root.name = `CharacterRig_${rK}`;
  const sM = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.75 }), pM = new THREE.MeshStandardMaterial({ color: cfg.pants, roughness: 0.8 }), skM = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.65 }), hrM = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.85 }), shM = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.21), pM); t1.position.set(0, 0.92, 0); t1.castShadow = true; root.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.19), sM); t2.position.set(0, 0.20, 0); t2.castShadow = true; t1.add(t2);
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.28, 0.22), sM); t3.position.set(0, 0.25, 0); t3.castShadow = true; t2.add(t3);
  const n1 = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.06, 10), skM); n1.position.set(0, 0.17, 0); t3.add(n1);
  const n2 = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.06, 10), skM); n2.position.set(0, 0.06, 0); n1.add(n2);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 16, 16), skM); head.scale.set(0.94, 1.08, 0.98); head.position.set(0, 0.135, 0.005); head.castShadow = true; n2.add(head);
  const faceMesh = buildFaceMesh(head, skM, hrM), hairMesh = buildHairMesh(head, hS, hrM);

  function mkArm(s) {
    const sh = new THREE.Group(); sh.position.set(s * 0.235, 0.11, 0); t3.add(sh);
    const uA = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.26, 10), sM); uA.position.set(0, -0.13, 0); uA.castShadow = true; sh.add(uA);
    const el = new THREE.Group(); el.position.set(0, -0.13, 0); uA.add(el);
    const fA = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.24, 10), skM); fA.position.set(0, -0.12, 0); fA.castShadow = true; el.add(fA);
    const wr = new THREE.Group(); wr.position.set(0, -0.12, 0); fA.add(wr);
    const pm = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.08, 0.075), skM); pm.position.set(0, -0.04, 0); wr.add(pm);
    const fg = [];
    [{ x: 0, y: -0.085, z: 0.026, l: 0.055 }, { x: 0, y: -0.085, z: 0.009, l: 0.062 }, { x: 0, y: -0.085, z: -0.009, l: 0.058 }, { x: 0, y: -0.085, z: -0.026, l: 0.046 }, { x: s * -0.015, y: -0.045, z: 0.044, l: 0.042 }].forEach(f => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.006, f.l, 6), skM); m.position.set(f.x, f.y - f.l / 2, f.z); pm.add(m); fg.push(m);
    });
    return { shoulder: sh, seg1: uA, elbow: el, seg2: fA, wrist: wr, seg3: pm, fingers: fg };
  }

  function mkLeg(s) {
    const hp = new THREE.Group(); hp.position.set(s * 0.095, -0.09, 0); t1.add(hp);
    const th = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.062, 0.40, 10), pM); th.position.set(0, -0.20, 0); th.castShadow = true; hp.add(th);
    const kn = new THREE.Group(); kn.position.set(0, -0.20, 0); th.add(kn);
    const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.38, 10), pM); sn.position.set(0, -0.19, 0); sn.castShadow = true; kn.add(sn);
    const ak = new THREE.Group(); ak.position.set(0, -0.19, 0); sn.add(ak);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.21), shM); ft.position.set(0, -0.03, 0.045); ft.castShadow = true; ak.add(ft);
    return { hip: hp, seg1: th, knee: kn, seg2: sn, ankle: ak, seg3: ft };
  }

  const leftArm = mkArm(-1), rightArm = mkArm(1), leftLeg = mkLeg(-1), rightLeg = mkLeg(1);
  const parts = { root, torso1: t1, torso2: t2, torso3: t3, neck1: n1, neck2: n2, head, faceMesh, hairMesh, leftArm, rightArm, leftLeg, rightLeg };
  parts.equipment = buildRoleEquipment(parts, cfg);

  if (isLoc) {
    n2.visible = false; head.visible = false; t3.material = new THREE.MeshBasicMaterial({ visible: false });
    leftArm.shoulder.rotation.x = -0.35; leftArm.elbow.rotation.x = -0.45;
    rightArm.shoulder.rotation.x = -0.35; rightArm.elbow.rotation.x = -0.45;
  }
  scene.add(root); rig.push(parts); return parts;
}

let playerRig = null;
function rebuildLocalPlayerRig() {
  if (playerRig && playerRig.root) { scene.remove(playerRig.root); const i = rig.indexOf(playerRig); if (i !== -1) rig.splice(i, 1); }
  playerRig = createCharacterRig(Player, playerSave.hairStyle, true);
  playerRig.root.position.set(Player_X, Player_Y, Player_Z);
}

/* ============================================================================
   FIRST-PERSON VIEWMODEL (FISTS + DYNAMIC HELD 3D ITEM)
   ============================================================================ */

const fistsViewGroup = new THREE.Group();
fistsViewGroup.name = "FirstPersonFists";
const fistSkinMat = new THREE.MeshStandardMaterial({ color: 0xe0ac69, roughness: 0.65 });
const leftFistMesh = new THREE.Group(), rightFistMesh = new THREE.Group();

function buildFistModel(tG, s) {
  const pm = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.11), fistSkinMat);
  const th = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 0.06), fistSkinMat);
  th.position.set(-s * 0.042, -0.015, -0.01);
  tG.add(pm, th);
  for (let i = 0; i < 4; i++) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), fistSkinMat);
    k.position.set((i - 1.5) * 0.02, 0.01, -0.055);
    tG.add(k);
  }
}
buildFistModel(leftFistMesh, -1);
buildFistModel(rightFistMesh, 1);
leftFistMesh.position.set(-0.24, -0.24, -0.42);
rightFistMesh.position.set(0.24, -0.24, -0.42);
fistsViewGroup.add(leftFistMesh, rightFistMesh);
camera.add(fistsViewGroup);

const heldItemViewGroup = new THREE.Group();
heldItemViewGroup.name = "FirstPersonHeldItem";
heldItemViewGroup.position.set(0.26, -0.22, -0.46);
camera.add(heldItemViewGroup);

let lastRenderedHeldItem = null;
function syncHeldItemViewmodel(itemName) {
  if (lastRenderedHeldItem === itemName) return;
  lastRenderedHeldItem = itemName;
  while (heldItemViewGroup.children.length > 0) {
    heldItemViewGroup.remove(heldItemViewGroup.children[0]);
  }
  if (!itemName || itemName === "fists") return;
  const model = createItemModel(itemName);
  if (itemName === "mop") {
    model.rotation.set(0.35, 0, -0.15);
    model.position.set(0, -0.45, -0.1);
  } else if (itemName === "axe") {
    model.rotation.set(0.2, 0, -0.1);
    model.position.set(0, -0.35, -0.05);
  } else if (itemName.includes("card") || itemName === "OmniCard") {
    model.rotation.set(0.55, 0.2, 0);
  }
  heldItemViewGroup.add(model);
}
window.syncHeldItemViewmodel = syncHeldItemViewmodel;
//part 2
/* ============================================================================
   SCP CONTAINMENT FAILURE - ENGINE PART 2 OF 2
   Combat, Contraband Aggro, Drop [G], Inventory [I], Post-Run Item Rift, AI
   ============================================================================ */

let punchAnimTimer = 0, punchHandSide = 1, punchCooldown = 0;

const RIFT_STORAGE_KEY = "SCP_CF_ITEM_RIFT_V1";
function getStoredRiftItem() {
  try {
    const raw = localStorage.getItem(RIFT_STORAGE_KEY);
    if (!raw) return null;
    const item = JSON.parse(raw);
    if (item && AllExsistingItems.includes(item) && item !== "fists" && (ITEM_POINTS[item] || 0) <= 4) {
      return item;
    }
  } catch (e) {}
  return null;
}
function setStoredRiftItem(itemName) {
  try {
    if (!itemName) {
      localStorage.removeItem(RIFT_STORAGE_KEY);
      return true;
    }
    if (!AllExsistingItems.includes(itemName) || itemName === "fists") return false;
    if ((ITEM_POINTS[itemName] || 0) > 4) return false;
    localStorage.setItem(RIFT_STORAGE_KEY, JSON.stringify(itemName));
    return true;
  } catch (e) {}
  return false;
}
window.getStoredRiftItem = getStoredRiftItem;
window.setStoredRiftItem = setStoredRiftItem;

const CONTRABAND_ITEMS = new Set([
  "glass-shiv", "glock16", "deagle", "P90", "50cal_ammo", "302cal_ammo",
  "OmniCard", "level6card", "level5card", "level4card", "level3card", "level2card", "level1card",
  "scp-207", "scp-500", "scp-500-1", "SCRAMBLE_goggles", "axe"
]);

function isContrabandItem(itemName) {
  if (!itemName || itemName === "fists") return false;
  return CONTRABAND_ITEMS.has(itemName);
}

function checkGuardContrabandDetection() {
  if (isMenuOpen || isDead) return;
  if (Player !== "classD" && Player !== "civilian" && Player !== "CI" && Player !== "deltacommand") return;
  const held = hotbar_items[item_held];
  if (!isContrabandItem(held)) return;

  const pPos = { x: Player_X, z: Player_Z };
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead || npc.role !== "guard" || npc.hostile) continue;
    const dist = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
    if (dist <= 16.0 && hasLineOfSight(npc.group.position, pPos)) {
      npc.hostile = true;
      npc.followPlayer = false;
      npc.timedFollowTimer = 0;
      npc.timedStayTimer = 0;
      npc.objective = "terminate_classD";
      npc.thought = `Contraband spotted (${held})! Engaging!`;
      npc.path = findAStarPath(npc.group.position, new THREE.Vector3(Player_X, 0, Player_Z));
      npc.pathIndex = 0;
    }
  }
}

function hasLineOfSight(pA, pB) {
  const o = new THREE.Vector3(pA.x, 1.45, pA.z), t = new THREE.Vector3(pB.x, 1.45, pB.z), d = new THREE.Vector3().subVectors(t, o), dist = d.length();
  if (dist <= 0.1) return true;
  d.normalize();
  const ray = new THREE.Ray(o, d), hit = new THREE.Vector3();
  for (let i = 0; i < window.mapColliders.length; i++) {
    const c = window.mapColliders[i];
    if (!c.object || !c.object.visible || c.box.max.y <= 0.9) continue;
    if (ray.intersectBox(c.box, hit) && o.distanceTo(hit) < dist - 0.35) return false;
  }
  return true;
}

function alertGuardsInLineOfSight(attackedGuard) {
  const pPos = { x: Player_X, z: Player_Z };
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead || npc.role !== "guard") continue;
    const isT = npc === attackedGuard;
    const dP = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
    const dG = attackedGuard ? Math.hypot(npc.group.position.x - attackedGuard.group.position.x, npc.group.position.z - attackedGuard.group.position.z) : 999;
    if (isT || (dP <= 22 && hasLineOfSight(npc.group.position, pPos)) || (attackedGuard && dG <= 22 && hasLineOfSight(npc.group.position, attackedGuard.group.position))) {
      npc.hostile = true;
      npc.followPlayer = false;
      npc.timedFollowTimer = 0;
      npc.timedStayTimer = 0;
      npc.objective = "terminate_classD";
      npc.thought = "Hostile inmate! Engaging target!";
      npc.path = findAStarPath(npc.group.position, new THREE.Vector3(Player_X, 0, Player_Z));
      npc.pathIndex = 0;
    }
  }
}

function createCorpseLootCollider(npc) {
  const proxy = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.45, 1.65),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  proxy.position.set(npc.group.position.x, 0.22, npc.group.position.z);
  proxy.rotation.y = npc.group.rotation.y;
  proxy.userData = {
    corpseNPC: npc,
    onInteract: () => openCorpseLootModal(npc)
  };
  mapContainer.add(proxy);
  window.mapInteractables.push(proxy);
  npc.corpseInteractProxy = proxy;
}

function defeatNPC(npc) {
  if (npc.isDead) return;
  npc.isDead = true;
  npc.hostile = false;
  npc.followPlayer = false;
  npc.timedFollowTimer = 0;
  npc.timedStayTimer = 0;
  npc.group.rotation.x = -Math.PI / 2;
  npc.group.position.y = 0.18;
  addPlayerXP(50);

  if (!npc.pockets) {
    const cfg = ROLE_CONFIG[npc.role] || ROLE_CONFIG["classD"];
    npc.pockets = (cfg.loadout || []).filter(it => it && it !== "fists");
    if (npc.role === "guard" && !npc.pockets.includes("level2card")) {
      npc.pockets.unshift("level2card");
    }
  }

  if (npc.role === "guard" && !npc.droppedLoot) {
    npc.droppedLoot = true;
    if (typeof summonItem === "function") {
      summonItem("level2card", npc.group.position.x + 0.35, 0, npc.group.position.z + 0.25);
    }
  }
  createCorpseLootCollider(npc);
}

function performMeleeAttack() {
  if (isMenuOpen || activeChatNPC || activeLootNPC || isInventoryOpen || isDead || punchCooldown > 0) return;
  const eq = hotbar_items[item_held] || "fists";
  const mult = WEAPON_DAMAGE_MULT[eq];
  if (mult === undefined) return;
  punchCooldown = 0.35;
  punchAnimTimer = 0.22;
  punchHandSide *= -1;
  const damage = Math.round(BASE_MELEE_DAMAGE * mult);
  const reach = eq === "mop" ? 2.75 : 2.25;
  const fX = -Math.sin(playerYaw), fZ = -Math.cos(playerYaw);
  let hitNPC = null, bestD = reach;
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;
    const dx = npc.group.position.x - Player_X, dz = npc.group.position.z - Player_Z, dist = Math.hypot(dx, dz);
    if (dist > reach || dist < 0.01) continue;
    if ((dx / dist) * fX + (dz / dist) * fZ > 0.55 && dist < bestD) { bestD = dist; hitNPC = npc; }
  }
  if (hitNPC) {
    hitNPC.health = Math.max(0, hitNPC.health - damage);
    hitNPC.group.position.x += fX * 0.25;
    hitNPC.group.position.z += fZ * 0.25;
    if (hitNPC.role === "guard") alertGuardsInLineOfSight(hitNPC);
    else { hitNPC.objective = "avoid_guards"; hitNPC.thought = "Ouch! Stop hitting me!"; }
    if (hitNPC.health <= 0) defeatNPC(hitNPC);
  }
}

function triggerManualBlink() {
  if (isMenuOpen || isDead) return;
  blink_timer = 0;
  isBlinking = true;
  updatePlayerHUD();
}

function dropHeldItem() {
  if (isMenuOpen || activeChatNPC || activeLootNPC || isInventoryOpen || isDead) return;
  const held = hotbar_items[item_held];
  if (!held || held === "fists") return;
  hotbar_items[item_held] = null;
  const fX = -Math.sin(playerYaw), fZ = -Math.cos(playerYaw);
  if (typeof summonItem === "function") {
    summonItem(held, Player_X + fX * 0.85, Player_Y, Player_Z + fZ * 0.85, { pickupable: true, spin: true });
  }
  updatePlayerHUD();
}
window.dropHeldItem = dropHeldItem;

function useConsumableItem(itemName) {
  if (!itemName) return false;
  switch (itemName) {
    case "medkit":
      health = Math.min(100, health + 65);
      active_effects = active_effects.filter(e => e.name !== "bleeding_out");
      return true;
    case "bandage":
      health = Math.min(100, health + 25);
      active_effects = active_effects.filter(e => e.name !== "bleeding_out");
      return true;
    case "scp-500":
    case "scp-500-1":
      health = 100;
      active_effects = [];
      return true;
    case "scp-207":
      stamnia = 100;
      health = Math.min(100, health + 15);
      return true;
    case "water":
      thirst = Math.min(100, thirst + 45);
      stamnia = Math.min(100, stamnia + 20);
      return true;
    case "pizza":
    case "MRE":
      hunger = Math.min(100, hunger + 50);
      health = Math.min(100, health + 15);
      return true;
    case "eye_drops":
      blink_timer = BLINK_MAX;
      applyEffect("Wet_Eyes");
      return true;
    case "coffee-beans":
      stamnia = 100;
      blink_timer = BLINK_MAX;
      return true;
    default:
      return false;
  }
}

/* ============================================================================
   15-SLOT BACKPACK INVENTORY UI ([I] KEY)
   ============================================================================ */

let inventoryModalOverlay = null, isInventoryOpen = false;

function createInventoryUI() {
  if (inventoryModalOverlay) return;
  inventoryModalOverlay = document.createElement("div");
  inventoryModalOverlay.id = "player-inventory-overlay";
  inventoryModalOverlay.style.cssText = "position:fixed;inset:0;background:rgba(8,10,14,0.82);display:none;align-items:center;justify-content:center;z-index:88;font-family:'Segoe UI',sans-serif;color:#f1f5f9;backdrop-filter:blur(4px);";
  inventoryModalOverlay.innerHTML = `
    <div style="width:620px;max-width:95vw;background:#131720;border:1px solid #334155;border-radius:10px;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,0.8);">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #263042;padding-bottom:10px;margin-bottom:14px;">
        <div>
          <strong style="color:#38bdf8;font-size:16px;letter-spacing:0.5px;">BACKPACK & HOTBAR INVENTORY [I]</strong>
          <div id="inv-points-header" style="font-size:12px;color:#94a3b8;margin-top:2px;">Hotbar Loadout Points: 0 / 21</div>
        </div>
        <button id="inv-close-btn" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:12px;font-weight:bold;color:#f97316;margin-bottom:6px;">ACTIVE HOTBAR (7 Slots • Max 21 Points)</div>
      <div id="inv-hotbar-grid" style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:16px;"></div>
      <div style="font-size:12px;font-weight:bold;color:#38bdf8;margin-bottom:6px;">BACKPACK STORAGE (15 Slots)</div>
      <div id="inv-backpack-grid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;max-height:260px;overflow-y:auto;"></div>
      <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:11px;color:#64748b;">Move items between Backpack & Hotbar, Use consumables, or Drop to floor.</span>
        <button id="inv-done-btn" style="background:#334155;color:#fff;border:none;border-radius:6px;padding:7px 16px;font-size:12px;font-weight:bold;cursor:pointer;">Close [I / ESC]</button>
      </div>
    </div>
  `;
  document.body.appendChild(inventoryModalOverlay);
  document.getElementById("inv-close-btn").addEventListener("click", closeInventoryModal);
  document.getElementById("inv-done-btn").addEventListener("click", closeInventoryModal);
}

function renderInventoryModal() {
  const ptsHeader = document.getElementById("inv-points-header");
  const hbGrid = document.getElementById("inv-hotbar-grid");
  const bpGrid = document.getElementById("inv-backpack-grid");
  if (ptsHeader) ptsHeader.textContent = `Hotbar Loadout Points: ${getCurrentHotbarPoints()} / ${MAX_HOTBAR_POINTS}`;
  if (!hbGrid || !bpGrid) return;

  hbGrid.innerHTML = "";
  hotbar_items.forEach((it, idx) => {
    const pts = it ? (ITEM_POINTS[it] || 0) : 0;
    const cell = document.createElement("div");
    cell.style.cssText = `background:${idx === item_held ? "rgba(249,115,22,0.2)" : "#0d1017"};border:1px solid ${idx === item_held ? "#f97316" : "#263042"};border-radius:6px;padding:6px;display:flex;flex-direction:column;justify-content:space-between;min-height:72px;`;
    cell.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;"><span>#${idx + 1}</span><span>${it && pts > 0 ? pts + "pt" : ""}</span></div>
      <div style="font-size:11px;font-weight:bold;color:${it ? "#f8fafc" : "#475569"};text-align:center;margin:4px 0;word-break:break-word;">${it || "Empty"}</div>
      <div style="display:flex;gap:3px;justify-content:center;"></div>
    `;
    const btnRow = cell.querySelector("div:last-child");
    if (it && it !== "fists") {
      const toBp = document.createElement("button");
      toBp.textContent = "↓Bag";
      toBp.title = "Move to Backpack";
      toBp.style.cssText = "background:#1e293b;color:#38bdf8;border:1px solid #334155;border-radius:4px;padding:2px 5px;font-size:9px;cursor:pointer;";
      toBp.addEventListener("click", () => {
        const freeBp = invetory.indexOf(null);
        if (freeBp !== -1) {
          invetory[freeBp] = it;
          hotbar_items[idx] = null;
          updatePlayerHUD();
          renderInventoryModal();
        }
      });
      btnRow.appendChild(toBp);

      const dropBtn = document.createElement("button");
      dropBtn.textContent = "Drop";
      dropBtn.style.cssText = "background:#451a1a;color:#fca5a5;border:1px solid #7f1d1d;border-radius:4px;padding:2px 5px;font-size:9px;cursor:pointer;";
      dropBtn.addEventListener("click", () => {
        hotbar_items[idx] = null;
        const fX = -Math.sin(playerYaw), fZ = -Math.cos(playerYaw);
        if (typeof summonItem === "function") summonItem(it, Player_X + fX * 0.85, Player_Y, Player_Z + fZ * 0.85);
        updatePlayerHUD();
        renderInventoryModal();
      });
      btnRow.appendChild(dropBtn);
    }
    hbGrid.appendChild(cell);
  });

  bpGrid.innerHTML = "";
  invetory.forEach((it, idx) => {
    const pts = it ? (ITEM_POINTS[it] || 0) : 0;
    const cell = document.createElement("div");
    cell.style.cssText = "background:#0d1017;border:1px solid #263042;border-radius:6px;padding:8px;display:flex;flex-direction:column;justify-content:space-between;min-height:76px;";
    cell.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:10px;color:#64748b;"><span>Slot ${idx + 1}</span><span>${it ? pts + "pt" : ""}</span></div>
      <div style="font-size:11px;font-weight:bold;color:${it ? "#f8fafc" : "#475569"};text-align:center;margin:4px 0;word-break:break-word;">${it || "Empty"}</div>
      <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;"></div>
    `;
    const btnRow = cell.querySelector("div:last-child");
    if (it) {
      const canEquip = (getCurrentHotbarPoints() + pts <= MAX_HOTBAR_POINTS) && (hotbar_items.indexOf(null) !== -1);
      const eqBtn = document.createElement("button");
      eqBtn.textContent = "Equip";
      eqBtn.style.cssText = `background:${canEquip ? "#0284c7" : "#1e293b"};color:${canEquip ? "#fff" : "#64748b"};border:none;border-radius:4px;padding:2px 6px;font-size:10px;cursor:${canEquip ? "pointer" : "not-allowed"};`;
      if (canEquip) {
        eqBtn.addEventListener("click", () => {
          if (addItemToHotbar(it)) {
            invetory[idx] = null;
            renderInventoryModal();
          }
        });
      }
      btnRow.appendChild(eqBtn);

      const useBtn = document.createElement("button");
      useBtn.textContent = "Use";
      useBtn.style.cssText = "background:#15803d;color:#fff;border:none;border-radius:4px;padding:2px 6px;font-size:10px;cursor:pointer;";
      useBtn.addEventListener("click", () => {
        if (useConsumableItem(it)) {
          invetory[idx] = null;
          updatePlayerHUD();
          renderInventoryModal();
        }
      });
      btnRow.appendChild(useBtn);

      const dropBtn = document.createElement("button");
      dropBtn.textContent = "Drop";
      dropBtn.style.cssText = "background:#451a1a;color:#fca5a5;border:none;border-radius:4px;padding:2px 6px;font-size:10px;cursor:pointer;";
      dropBtn.addEventListener("click", () => {
        invetory[idx] = null;
        const fX = -Math.sin(playerYaw), fZ = -Math.cos(playerYaw);
        if (typeof summonItem === "function") summonItem(it, Player_X + fX * 0.85, Player_Y, Player_Z + fZ * 0.85);
        renderInventoryModal();
      });
      btnRow.appendChild(dropBtn);
    }
    bpGrid.appendChild(cell);
  });
}

function openInventoryModal() {
  if (isMenuOpen || isDead || activeChatNPC || activeLootNPC) return;
  isInventoryOpen = true;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  renderInventoryModal();
  if (inventoryModalOverlay) inventoryModalOverlay.style.display = "flex";
}

function closeInventoryModal() {
  isInventoryOpen = false;
  if (inventoryModalOverlay) inventoryModalOverlay.style.display = "none";
}

function toggleInventoryModal() {
  if (isInventoryOpen) closeInventoryModal();
  else openInventoryModal();
}
window.toggleInventoryModal = toggleInventoryModal;

/* ============================================================================
   DEAD-BODY POCKET LOOTING UI ([E] ON CORPSE)
   ============================================================================ */

let lootModalOverlay = null, activeLootNPC = null;

function createCorpseLootUI() {
  if (lootModalOverlay) return;
  lootModalOverlay = document.createElement("div");
  lootModalOverlay.id = "corpse-loot-overlay";
  lootModalOverlay.style.cssText = "position:fixed;inset:0;background:rgba(8,10,14,0.78);display:none;align-items:center;justify-content:center;z-index:85;font-family:'Segoe UI',sans-serif;color:#f1f5f9;";
  lootModalOverlay.innerHTML = `
    <div style="width:420px;max-width:92vw;background:#131720;border:1px solid #334155;border-radius:10px;padding:18px;box-shadow:0 12px 35px rgba(0,0,0,0.75);">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #263042;padding-bottom:10px;margin-bottom:12px;">
        <div>
          <strong id="loot-corpse-title" style="color:#f97316;font-size:15px;">SEARCHING POCKETS</strong>
          <div id="loot-points-status" style="font-size:11px;color:#94a3b8;margin-top:2px;">Your Hotbar Points: 0 / 21</div>
        </div>
        <button id="loot-close-btn" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
      </div>
      <div id="loot-items-list" style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;"></div>
      <div style="margin-top:14px;display:flex;justify-content:flex-end;">
        <button id="loot-done-btn" style="background:#334155;color:#fff;border:none;border-radius:6px;padding:7px 16px;font-size:12px;font-weight:bold;cursor:pointer;">Close [ESC]</button>
      </div>
    </div>
  `;
  document.body.appendChild(lootModalOverlay);
  document.getElementById("loot-close-btn").addEventListener("click", closeCorpseLootModal);
  document.getElementById("loot-done-btn").addEventListener("click", closeCorpseLootModal);
}

function renderCorpsePocketItems() {
  if (!activeLootNPC) return;
  const list = document.getElementById("loot-items-list");
  const ptsEl = document.getElementById("loot-points-status");
  if (ptsEl) ptsEl.textContent = `Hotbar Points: ${getCurrentHotbarPoints()} / ${MAX_HOTBAR_POINTS} • Backpack Free: ${invetory.filter(x => x === null).length} / 15`;
  if (!list) return;

  const pockets = activeLootNPC.pockets || [];
  if (pockets.length === 0) {
    list.innerHTML = `<div style="text-align:center;padding:18px;color:#64748b;font-size:13px;">Pockets are completely empty.</div>`;
    return;
  }

  list.innerHTML = "";
  pockets.forEach((itemName, idx) => {
    const pts = ITEM_POINTS[itemName] || 1;
    const canHotbar = (getCurrentHotbarPoints() + pts <= MAX_HOTBAR_POINTS) && (hotbar_items.indexOf(null) !== -1);
    const canBackpack = invetory.indexOf(null) !== -1;
    const canTake = canHotbar || canBackpack;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:#0d1017;border:1px solid #263042;border-radius:6px;padding:8px 12px;";
    row.innerHTML = `
      <div>
        <div style="font-size:13px;font-weight:bold;color:#f8fafc;">${itemName}</div>
        <div style="font-size:11px;color:#94a3b8;">Weight: ${pts} pt${pts === 1 ? "" : "s"}</div>
      </div>
      <button style="background:${canTake ? "#16a34a" : "#334155"};color:${canTake ? "#fff" : "#94a3b8"};border:none;border-radius:5px;padding:6px 12px;font-size:12px;font-weight:bold;cursor:${canTake ? "pointer" : "not-allowed"};">
        ${canHotbar ? "Take (Hotbar)" : (canBackpack ? "Take (Backpack)" : "Full")}
      </button>
    `;
    const btn = row.querySelector("button");
    if (canTake) {
      btn.addEventListener("click", () => {
        if (addItemToHotbar(itemName)) {
          activeLootNPC.pockets.splice(idx, 1);
          addPlayerXP(20);
          renderCorpsePocketItems();
        }
      });
    }
    list.appendChild(row);
  });
}

function openCorpseLootModal(npc) {
  if (!npc || !npc.isDead || isDead) return;
  activeLootNPC = npc;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  const titleEl = document.getElementById("loot-corpse-title");
  if (titleEl) titleEl.textContent = `${npc.id} (${npc.role.toUpperCase()}) - POCKETS`;
  renderCorpsePocketItems();
  if (lootModalOverlay) lootModalOverlay.style.display = "flex";
}

function closeCorpseLootModal() {
  activeLootNPC = null;
  if (lootModalOverlay) lootModalOverlay.style.display = "none";
}

/* ============================================================================
   POST-RUN ITEM RIFT (STORE 1 ITEM UP TO 4 PTS FOR FUTURE RUNS)
   ============================================================================ */

let riftModalOverlay = null;
function createItemRiftModal() {
  if (riftModalOverlay) return;
  riftModalOverlay = document.createElement("div");
  riftModalOverlay.id = "item-rift-modal";
  riftModalOverlay.style.cssText = "position:fixed;inset:0;background:rgba(10,6,24,0.88);display:none;align-items:center;justify-content:center;z-index:130;font-family:'Segoe UI',sans-serif;color:#f3e8ff;backdrop-filter:blur(6px);";
  riftModalOverlay.innerHTML = `
    <div style="width:460px;max-width:92vw;background:#151026;border:2px solid #9333ea;border-radius:12px;padding:22px;box-shadow:0 0 40px rgba(147,51,234,0.45);">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #3b2466;padding-bottom:10px;margin-bottom:12px;">
        <div>
          <strong style="color:#c084fc;font-size:16px;letter-spacing:1px;">✦ ANOMALOUS ITEM RIFT ✦</strong>
          <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">Stash <b>1 item (max 4 pts)</b> in-between runs. Automatically equips on your next run!</div>
        </div>
        <button id="rift-close-btn" style="background:none;border:none;color:#a855f7;font-size:16px;cursor:pointer;">✕</button>
      </div>
      <div id="rift-current-slot" style="background:#0d091a;border:1px solid #581c87;border-radius:8px;padding:12px;margin-bottom:14px;"></div>
      <div style="font-size:12px;font-weight:bold;color:#d8b4fe;margin-bottom:8px;">Current Run Items Eligible to Stash (≤ 4 pts):</div>
      <div id="rift-eligible-list" style="display:flex;flex-direction:column;gap:6px;max-height:210px;overflow-y:auto;"></div>
      <div style="margin-top:16px;display:flex;justify-content:flex-end;">
        <button id="rift-done-btn" style="background:#7e22ce;color:#fff;border:none;border-radius:6px;padding:8px 18px;font-size:12px;font-weight:bold;cursor:pointer;">Confirm Rift</button>
      </div>
    </div>
  `;
  document.body.appendChild(riftModalOverlay);
  document.getElementById("rift-close-btn").addEventListener("click", closeItemRiftModal);
  document.getElementById("rift-done-btn").addEventListener("click", closeItemRiftModal);
}

function renderItemRiftModal() {
  const curBox = document.getElementById("rift-current-slot");
  const listBox = document.getElementById("rift-eligible-list");
  if (!curBox || !listBox) return;

  const stored = getStoredRiftItem();
  if (stored) {
    const pts = ITEM_POINTS[stored] || 0;
    curBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:10px;color:#a855f7;text-transform:uppercase;font-weight:bold;">Stored in Rift Vault</div>
          <div style="font-size:15px;font-weight:bold;color:#fff;margin-top:2px;">${stored} <span style="font-size:12px;color:#c084fc;">(${pts} pts)</span></div>
        </div>
        <button id="rift-clear-btn" style="background:#451a1a;color:#fca5a5;border:1px solid #991b1b;border-radius:5px;padding:5px 10px;font-size:11px;font-weight:bold;cursor:pointer;">Discard</button>
      </div>
    `;
    document.getElementById("rift-clear-btn").addEventListener("click", () => {
      setStoredRiftItem(null);
      renderItemRiftModal();
      if (typeof renderRoleCards === "function") renderRoleCards();
    });
  } else {
    curBox.innerHTML = `<div style="font-size:12px;color:#94a3b8;text-align:center;">Rift Vault is currently empty (0 / 1 item stored).</div>`;
  }

  const runItems = [...hotbar_items, ...invetory].filter(it => it && it !== "fists" && (ITEM_POINTS[it] || 0) <= 4);
  const uniqueItems = [...new Set(runItems)];
  if (uniqueItems.length === 0) {
    listBox.innerHTML = `<div style="font-size:12px;color:#64748b;text-align:center;padding:12px;">No eligible items in your hotbar or backpack to store.</div>`;
    return;
  }

  listBox.innerHTML = "";
  uniqueItems.forEach(itemName => {
    const pts = ITEM_POINTS[itemName] || 0;
    const isAlreadyStored = stored === itemName;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:#1e1636;border:1px solid #3b2466;border-radius:6px;padding:7px 10px;";
    row.innerHTML = `
      <div>
        <strong style="font-size:13px;color:#f8fafc;">${itemName}</strong>
        <span style="font-size:11px;color:#c084fc;margin-left:6px;">${pts} pt${pts === 1 ? "" : "s"}</span>
      </div>
      <button style="background:${isAlreadyStored ? "#334155" : "#9333ea"};color:#fff;border:none;border-radius:5px;padding:5px 11px;font-size:11px;font-weight:bold;cursor:pointer;">
        ${isAlreadyStored ? "Stored" : (stored ? "Replace Rift Item" : "Store in Rift")}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (setStoredRiftItem(itemName)) {
        const hbIdx = hotbar_items.indexOf(itemName);
        if (hbIdx !== -1) hotbar_items[hbIdx] = null;
        else {
          const invIdx = invetory.indexOf(itemName);
          if (invIdx !== -1) invetory[invIdx] = null;
        }
        updatePlayerHUD();
        renderItemRiftModal();
        if (typeof renderRoleCards === "function") renderRoleCards();
      }
    });
    listBox.appendChild(row);
  });
}

function openItemRiftModal() {
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  renderItemRiftModal();
  if (riftModalOverlay) riftModalOverlay.style.display = "flex";
}
function closeItemRiftModal() {
  if (riftModalOverlay) riftModalOverlay.style.display = "none";
}
window.openItemRiftModal = openItemRiftModal;

/* ============================================================================
   NPC AI, A* PATHFINDING & SLM DIALOGUE
   ============================================================================ */

const activeNPCs = [];
const NPC_OBJECTIVES = {
  "classD": ["explore_hallway", "inspect_door", "scavenge_loot", "avoid_guards", "socialize"],
  "guard": ["patrol_sector", "check_checkpoint", "escort_duty", "watch_classD"],
  "scientest": ["analyze_data", "reach_checkpoint", "check_containment"],
  "MTF": ["sweep_sector", "secure_perimeters", "escort_personnel"],
  "CI": ["infiltrate_sector", "rescue_classD", "breach_door"],
  "civilian": ["seek_shelter", "find_exit"]
};
const NPC_ID_PREFIX = { "classD": "D-", "guard": "SEC-", "scientest": "DR-", "MTF": "MTF-", "CI": "CI-", "civilian": "CIV-" };

function announceNPCChat(npc, text) {
  if (!chatUI) return;
  if (chatUI.style.display === "none") {
    chatUI.style.display = "block";
    document.getElementById("chat-npc-title").textContent = `COMMS: ${npc.id} (${npc.role.toUpperCase()})`;
  }
  appendChatLine(npc.id, text, "#fbbf24");
}

function generateNPCThought(n) {
  if (n.hostile || n.objective === "terminate_classD") return "Hostile target in sight! Terminating!";
  if (n.effects.includes("bleeding_out")) return "I'm losing blood... need a bandage fast.";
  if (n.effects.includes("Scp008")) return "My head is burning... everything feels blurry...";
  if (n.effects.includes("drunk")) return "Whoa, the walls are spinning...";
  const m = {
    "explore_hallway": "Gotta keep moving and map out this sector.",
    "inspect_door": "Is this door locked? Need a keycard.",
    "scavenge_loot": "Checking corners for a keycard or medkit.",
    "avoid_guards": "Keep low, don't let security spot me.",
    "socialize": "Wonder if anyone knows a way out of here.",
    "patrol_sector": "All quiet on patrol. Watching Class-D movement.",
    "check_checkpoint": "Verifying keycard clearance at the blast door.",
    "escort_duty": "Maintaining perimeter security.",
    "watch_classD": "Eyes on the inmates. No funny business.",
    "follow_player": "Moving to assist.",
    "stay_hold": "What's wrong?"
  };
  return m[n.objective] || "Staying alert in Site-19.";
}

function isGridCellBlocked(wx, wz, pad = 0.42) {
  for (let i = 0; i < window.mapColliders.length; i++) {
    const o = window.mapColliders[i].box;
    if (o.max.y <= 0.35 || o.min.y >= 1.7) continue;
    if (wx + pad > o.min.x && wx - pad < o.max.x && wz + pad > o.min.z && wz - pad < o.max.z) return true;
  }
  return false;
}

function findAStarPath(sP, gP) {
  const st = 1.0, sx = Math.round(sP.x / st), sz = Math.round(sP.z / st), gx = Math.round(gP.x / st), gz = Math.round(gP.z / st);
  if (sx === gx && sz === gz) return [gP.clone()];
  const open = [{ x: sx, z: sz, g: 0, f: Math.hypot(gx - sx, gz - sz), parent: null }], closed = new Set();
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let it = 0;
  while (open.length > 0 && it < 350) {
    it++;
    open.sort((a, b) => a.f - b.f);
    const c = open.shift(), k = `${c.x},${c.z}`;
    if (closed.has(k)) continue;
    closed.add(k);
    if (Math.abs(c.x - gx) <= 1 && Math.abs(c.z - gz) <= 1) {
      const p = [gP.clone()];
      let cur = c;
      while (cur && cur.parent) { p.unshift(new THREE.Vector3(cur.x * st, 0, cur.z * st)); cur = cur.parent; }
      return p;
    }
    for (const [dx, dz, cost] of dirs) {
      const nx = c.x + dx, nz = c.z + dz, nk = `${nx},${nz}`;
      if (closed.has(nk) || isGridCellBlocked(nx * st, nz * st, 0.38)) continue;
      const gS = c.g + cost;
      open.push({ x: nx, z: nz, g: gS, f: gS + Math.hypot(gx - nx, gz - nz), parent: c });
    }
  }
  return [gP.clone()];
}

function chooseNextNPCObjective(n) {
  if (n.isDead) return;
  if (n.hostile || n.objective === "terminate_classD") {
    n.objective = "terminate_classD";
    n.targetPos = new THREE.Vector3(Player_X, 0, Player_Z);
    n.path = findAStarPath(n.group.position, n.targetPos);
    n.pathIndex = 0;
    n.objectiveTimer = 1.1;
    n.thought = generateNPCThought(n);
    return;
  }
  if (n.timedStayTimer > 0) {
    n.objective = "stay_hold";
    n.path = [];
    n.pathIndex = 0;
    n.objectiveTimer = n.timedStayTimer;
    n.thought = generateNPCThought(n);
    return;
  }
  if (n.followPlayer) {
    n.objective = "follow_player";
    n.targetPos = new THREE.Vector3(Player_X + (Math.random() - 0.5) * 2.2, 0, Player_Z + (Math.random() - 0.5) * 2.2);
    n.path = findAStarPath(n.group.position, n.targetPos);
    n.pathIndex = 0;
    n.objectiveTimer = n.timedFollowTimer > 0 ? Math.min(1.0, n.timedFollowTimer) : 2.5;
    n.thought = generateNPCThought(n);
    return;
  }
  const pool = NPC_OBJECTIVES[n.role] || NPC_OBJECTIVES["classD"];
  n.objective = pool[Math.floor(Math.random() * pool.length)];
  if (window.mapWaypoints.length > 0 && Math.random() < 0.7) {
    n.targetPos = window.mapWaypoints[Math.floor(Math.random() * window.mapWaypoints.length)].pos.clone();
  } else {
    const a = Math.random() * Math.PI * 2, d = 2.5 + Math.random() * 5;
    n.targetPos = new THREE.Vector3(n.group.position.x + Math.cos(a) * d, 0, n.group.position.z + Math.sin(a) * d);
  }
  n.path = findAStarPath(n.group.position, n.targetPos);
  n.pathIndex = 0;
  n.objectiveTimer = 5 + Math.random() * 6;
  n.thought = generateNPCThought(n);
}

function spawnNPC(rK = "classD", x = 0, y = 0, z = 0, opt = {}) {
  const hC = ["short", "spiky", "long", "bald"], h = opt.hair || hC[Math.floor(Math.random() * hC.length)];
  const nR = createCharacterRig(rK, h, false);
  nR.root.position.set(x, y, z);
  if (opt.yaw !== undefined) nR.root.rotation.y = opt.yaw;
  const id = opt.name || `${NPC_ID_PREFIX[rK] || "NPC-"}${1000 + Math.floor(Math.random() * 8999)}`;
  const cfg = ROLE_CONFIG[rK] || ROLE_CONFIG["classD"];
  const defaultPockets = Array.isArray(opt.pockets) ? [...opt.pockets] : (cfg.loadout || []).filter(it => it && it !== "fists");
  if (rK === "guard" && !defaultPockets.includes("level2card")) defaultPockets.unshift("level2card");

  const nD = {
    id, role: rK, rig: nR, group: nR.root, health: opt.health || 100, isDead: false, hostile: false, droppedLoot: false,
    pockets: defaultPockets, batonCooldown: 1.2, batonSwingTimer: 0,
    effects: Array.isArray(opt.effects) ? [...opt.effects] : [],
    objective: opt.objective || "explore_hallway", thought: "", targetPos: null, path: [], pathIndex: 0,
    objectiveTimer: 2 + Math.random() * 3, walkCycle: Math.random() * 6,
    followPlayer: false, timedFollowTimer: 0, timedStayTimer: 0, postFollowStayDuration: 0, followBecauseActive: false,
    memory: []
  };
  nD.thought = generateNPCThought(nD);
  activeNPCs.push(nD);
  return nD;
}
window.spawnNPC = spawnNPC;

function clearAllNPCs() {
  for (let i = 0; i < activeNPCs.length; i++) {
    const n = activeNPCs[i];
    if (n.group) scene.remove(n.group);
    const idx = rig.indexOf(n.rig);
    if (idx !== -1) rig.splice(idx, 1);
  }
  activeNPCs.length = 0;
}
window.clearAllNPCs = clearAllNPCs;

function updateNPCs(dt) {
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;
    npc.objectiveTimer -= dt;
    if (npc.batonCooldown > 0) npc.batonCooldown -= dt;
    if (npc.batonSwingTimer > 0) npc.batonSwingTimer -= dt;
    if (npc.effects.includes("bleeding_out")) {
      npc.health = Math.max(0, npc.health - dt * 1.5);
      if (npc.health <= 0) { defeatNPC(npc); continue; }
    }

    if (npc.timedFollowTimer > 0) {
      npc.timedFollowTimer -= dt;
      if (npc.timedFollowTimer <= 0) {
        npc.timedFollowTimer = 0;
        npc.followPlayer = false;
        npc.timedStayTimer = npc.postFollowStayDuration || 5.0;
        npc.postFollowStayDuration = 0;
        npc.path = [];
        npc.pathIndex = 0;
        npc.objective = "stay_hold";
        npc.thought = "what's wrong";
        if (npc.followBecauseActive) {
          announceNPCChat(npc, "what's wrong");
        }
      }
    } else if (npc.timedStayTimer > 0) {
      npc.timedStayTimer -= dt;
      if (npc.timedStayTimer <= 0) {
        npc.timedStayTimer = 0;
        if (npc.followBecauseActive) {
          npc.followBecauseActive = false;
          announceNPCChat(npc, "I'm leaving you lied");
        }
        chooseNextNPCObjective(npc);
      }
    }

    if (npc.hostile || npc.objective === "terminate_classD") {
      const distToPlayer = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
      if (distToPlayer <= 2.15 && hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z }) && !isDead) {
        if (npc.batonCooldown <= 0) {
          npc.batonCooldown = 1.85;
          npc.batonSwingTimer = 0.35;
          health = Math.max(0, health - 15);
          if (health <= 0 && !isDead) triggerPlayerDeath(`Terminated by ${npc.id}'s stun baton.`);
        }
      }
      npc.rig.rightArm.shoulder.rotation.x = npc.batonSwingTimer > 0 ? -Math.PI * 0.75 : -0.35;
    }

    if (npc.timedStayTimer <= 0 && (npc.objectiveTimer <= 0 || npc.pathIndex >= npc.path.length)) chooseNextNPCObjective(npc);

    if (npc.timedStayTimer <= 0 && npc.path.length > 0 && npc.pathIndex < npc.path.length) {
      const wp = npc.path[npc.pathIndex], dx = wp.x - npc.group.position.x, dz = wp.z - npc.group.position.z, dist = Math.hypot(dx, dz);
      if (dist < 0.35) npc.pathIndex++;
      else {
        const spd = (npc.hostile || npc.objective === "avoid_guards" || npc.objective === "terminate_classD") ? 2.85 : 1.85;
        const sX = (dx / dist) * spd * dt, sZ = (dz / dist) * spd * dt;
        if (!isGridCellBlocked(npc.group.position.x + sX, npc.group.position.z + sZ, 0.32)) {
          npc.group.position.x += sX;
          npc.group.position.z += sZ;
        } else {
          npc.pathIndex = npc.path.length;
        }
        npc.group.rotation.y = Math.atan2(dx, dz);
        npc.walkCycle += dt * 7;
        const sw = Math.sin(npc.walkCycle) * 0.45;
        npc.rig.leftLeg.hip.rotation.x = sw;
        npc.rig.rightLeg.hip.rotation.x = -sw;
        npc.rig.leftArm.shoulder.rotation.x = -sw * 0.6;
        if (!npc.hostile) npc.rig.rightArm.shoulder.rotation.x = sw * 0.6;
      }
    } else {
      npc.rig.leftLeg.hip.rotation.x *= 0.85;
      npc.rig.rightLeg.hip.rotation.x *= 0.85;
    }
  }
}

const NPC_SLM_ENGINE = {
  classifyIntent(t) {
    const c = t.toLowerCase().trim();
    if (/\bfollow me because\b/.test(c)) return "follow_because";
    if (/\b(hi|hello|hey|sup|yo|greetings)\b/.test(c)) return "greeting";
    if (/\b(follow|come with|team|help me|escort)\b/.test(c)) return "follow";
    if (/\b(stop|stay|wait|hold)\b/.test(c)) return "stay";
    if (/\b(keycard|card|door|exit|escape|way out|sector)\b/.test(c)) return "escape_info";
    if (/\b(scp|monster|173|096|682|049|breach|danger)\b/.test(c)) return "scp_threat";
    if (/\b(hurt|health|medkit|bleed|effect|status|how are you)\b/.test(c)) return "status";
    return "general";
  },
  generateReply(npc, pT) {
    if (npc.hostile) return "Step back! Baton strike authorized!";
    const int = this.classifyIntent(pT);
    const rL = (ROLE_CONFIG[npc.role] && ROLE_CONFIG[npc.role].label) || npc.role;
    npc.memory.push({ user: pT, intent: int });

    if (int === "follow_because") {
      npc.followPlayer = true;
      npc.timedFollowTimer = 8.0;
      npc.postFollowStayDuration = 5.0;
      npc.timedStayTimer = 0;
      npc.followBecauseActive = true;
      chooseNextNPCObjective(npc);
      return "ok I'm coming to help you";
    }
    if (int === "follow") {
      if (npc.role === "classD" || npc.role === "civilian" || npc.role === "scientest") {
        npc.followPlayer = true;
        npc.timedFollowTimer = 0;
        npc.timedStayTimer = 0;
        npc.followBecauseActive = false;
        chooseNextNPCObjective(npc);
        return "Alright, I'm sticking with you. Let's watch each other's backs.";
      }
      return `Negative. I have orders to hold my post in ${current_map}.`;
    }
    if (int === "stay") {
      npc.followPlayer = false;
      npc.timedFollowTimer = 0;
      npc.timedStayTimer = 0;
      npc.followBecauseActive = false;
      chooseNextNPCObjective(npc);
      return "Got it, holding position right here.";
    }
    if (int === "greeting") return npc.role === "classD" ? `Keep your voice down... I'm ${npc.id}. Just trying to get out of ${current_map}.` : npc.role === "guard" ? `State your business, ${Player}. Stay behind the perimeter lines.` : `Hello. I'm ${npc.id} (${rL}). Stay alert.`;
    if (int === "escape_info") return npc.role === "classD" ? "Word is the main blast door needs at least a Level 2 keycard to reach Sector 1." : npc.role === "guard" ? "Only authorized staff with Level 2+ clearance pass the Sector 1 checkpoint." : "Check the blast door terminal—you'll need a Level 2 or higher keycard.";
    if (int === "scp_threat") return "Sensors are picking up containment failures across Site-19. Keep blinking steady and check corners.";
    if (int === "status") {
      const eT = npc.effects.length > 0 ? `suffering from ${npc.effects.join(", ")}` : "clean of anomalies";
      return `I'm at ${Math.round(npc.health)}% health and ${eT}. Current focus: ${npc.objective.replace(/_/g, " ")}.`;
    }
    const tmpl = [
      `Right now I'm focused on ${npc.objective.replace(/_/g, " ")}. Stay sharp around here.`,
      `Things in ${current_map} are tense. Keep an eye on the guards and doors.`,
      "If you find any keycards or medkits, hold onto them—we're going to need them."
    ];
    return tmpl[npc.memory.length % tmpl.length];
  }
};

/* ============================================================================
   PLAYER HUD, DEATH/RESPAWN, CHAT & CHARACTER SELECTOR UI
   ============================================================================ */

let hudOverlay = null;
function createPlayerHUD() {
  if (hudOverlay) return;
  hudOverlay = document.createElement("div");
  hudOverlay.id = "player-hud";
  hudOverlay.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:40;font-family:'Segoe UI',sans-serif;color:#f1f5f9;";
  hudOverlay.innerHTML = `<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,0.75);box-shadow:0 0 4px #000;"></div><div id="blink-eyelids" style="position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity 0.06s linear;"></div><div style="position:absolute;top:16px;left:16px;background:rgba(12,15,20,0.82);border:1px solid #334155;border-radius:8px;padding:10px 14px;min-width:220px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span id="hud-role-label" style="font-size:12px;font-weight:bold;color:#f97316;text-transform:uppercase;">Class-D</span><span id="hud-sector-label" style="font-size:11px;color:#94a3b8;background:#1e293b;padding:2px 6px;border-radius:4px;">CDCZ</span></div><div id="hud-effects-row" style="display:flex;flex-wrap:wrap;gap:4px;font-size:10px;"></div></div><div style="position:absolute;bottom:20px;left:20px;background:rgba(12,15,20,0.85);border:1px solid #334155;border-radius:8px;padding:12px 14px;width:250px;"><div style="margin-bottom:8px;"><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;margin-bottom:3px;"><span style="color:#f87171;">HEALTH</span><span id="hud-hp-val">100 / 100</span></div><div style="width:100%;height:9px;background:#1e293b;border-radius:4px;overflow:hidden;"><div id="hud-hp-bar" style="width:100%;height:100%;background:linear-gradient(90deg,#dc2626,#ef4444);"></div></div></div><div style="margin-bottom:8px;"><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;margin-bottom:3px;"><span style="color:#38bdf8;">STAMINA</span><span id="hud-stam-val">100%</span></div><div style="width:100%;height:8px;background:#1e293b;border-radius:4px;overflow:hidden;"><div id="hud-stam-bar" style="width:100%;height:100%;background:linear-gradient(90deg,#0284c7,#38bdf8);"></div></div></div><div style="margin-bottom:6px;"><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;margin-bottom:3px;"><span style="color:#facc15;">BLINK [B]</span><span id="hud-blink-val">6.0s</span></div><div style="width:100%;height:6px;background:#1e293b;border-radius:4px;overflow:hidden;"><div id="hud-blink-bar" style="width:100%;height:100%;background:#eab308;"></div></div></div><div id="hud-survival-box" style="display:none;margin-top:8px;padding-top:8px;border-top:1px solid #334155;"><div style="display:flex;gap:8px;"><div style="flex:1;"><div style="font-size:10px;color:#fb923c;margin-bottom:2px;">HUNGER <span id="hud-hunger-val">100</span>%</div><div style="width:100%;height:5px;background:#1e293b;border-radius:3px;overflow:hidden;"><div id="hud-hunger-bar" style="width:100%;height:100%;background:#f97316;"></div></div></div><div style="flex:1;"><div style="font-size:10px;color:#60a5fa;margin-bottom:2px;">THIRST <span id="hud-thirst-val">100</span>%</div><div style="width:100%;height:5px;background:#1e293b;border-radius:3px;overflow:hidden;"><div id="hud-thirst-bar" style="width:100%;height:100%;background:#3b82f6;"></div></div></div></div></div></div><div style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;"><div id="hud-points-label" style="font-size:11px;color:#94a3b8;background:rgba(12,15,20,0.8);padding:2px 8px;border-radius:4px;border:1px solid #334155;">Loadout: 0 / 21 • Bag [I] • Drop [G]</div><div id="hud-hotbar-slots" style="display:flex;gap:6px;"></div></div>`;
  document.body.appendChild(hudOverlay);
  updatePlayerHUD();
}

function updatePlayerHUD() {
  if (!hudOverlay) return;
  const hpC = Math.max(0, Math.min(100, health)), stC = Math.max(0, Math.min(100, stamnia)), blP = Math.max(0, Math.min(100, (blink_timer / BLINK_MAX) * 100));
  const hpV = document.getElementById("hud-hp-val"), hpB = document.getElementById("hud-hp-bar"), stV = document.getElementById("hud-stam-val"), stB = document.getElementById("hud-stam-bar");
  const blV = document.getElementById("hud-blink-val"), blB = document.getElementById("hud-blink-bar"), ey = document.getElementById("blink-eyelids"), rL = document.getElementById("hud-role-label"), sL = document.getElementById("hud-sector-label"), eR = document.getElementById("hud-effects-row"), sB = document.getElementById("hud-survival-box");
  if (hpV) hpV.textContent = `${Math.ceil(hpC)} / 100`;
  if (hpB) hpB.style.width = `${hpC}%`;
  if (stV) stV.textContent = `${Math.round(stC)}%`;
  if (stB) stB.style.width = `${stC}%`;
  if (blV) blV.textContent = `${(Math.max(0, blink_timer) / 1000).toFixed(1)}s`;
  if (blB) blB.style.width = `${blP}%`;
  if (ey) ey.style.opacity = isBlinking ? "0.96" : "0";
  const cfg = ROLE_CONFIG[Player];
  if (rL) rL.textContent = cfg ? cfg.label : Player;
  if (sL) sL.textContent = current_map;
  if (eR) eR.innerHTML = active_effects.length === 0 ? `<span style="color:#64748b;">No active status effects</span>` : active_effects.map(ef => { const m = EFFECT_TYPES[ef.name] || { type: "mid" }, bg = m.type === "good" ? "#14532d" : m.type === "bad" ? "#7f1d1d" : "#1e293b"; return `<span style="background:${bg};padding:2px 6px;border-radius:4px;border:1px solid #475569;">${ef.name} (${Math.ceil(ef.remaining)}s)</span>`; }).join("");
  if (sB) {
    sB.style.display = showing_expanded ? "block" : "none";
    if (showing_expanded) {
      const hV = document.getElementById("hud-hunger-val"), hB = document.getElementById("hud-hunger-bar"), tV = document.getElementById("hud-thirst-val"), tB = document.getElementById("hud-thirst-bar");
      if (hV) hV.textContent = Math.round(hunger);
      if (hB) hB.style.width = `${Math.max(0, hunger)}%`;
      if (tV) tV.textContent = Math.round(thirst);
      if (tB) tB.style.width = `${Math.max(0, thirst)}%`;
    }
  }
  const sC = document.getElementById("hud-hotbar-slots"), pL = document.getElementById("hud-points-label");
  if (pL) pL.textContent = `Loadout: ${getCurrentHotbarPoints()} / ${MAX_HOTBAR_POINTS} • Bag [I] • Drop [G]`;
  if (sC) sC.innerHTML = hotbar_items.map((it, ix) => {
    const act = ix === item_held, bdr = act ? "2px solid #f97316" : "1px solid #334155", bg = act ? "rgba(249,115,22,0.22)" : "rgba(15,23,42,0.85)", pts = it ? (ITEM_POINTS[it] || 0) : 0, mult = it && WEAPON_DAMAGE_MULT[it] ? ` (${WEAPON_DAMAGE_MULT[it]}x)` : "";
    const contraTag = it && isContrabandItem(it) ? ` <span style="color:#ef4444;">!</span>` : "";
    return `<div style="width:66px;height:62px;background:${bg};border:${bdr};border-radius:6px;display:flex;flex-direction:column;justify-content:space-between;padding:4px;box-sizing:border-box;"><div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;"><span>${ix + 1}</span><span>${it && pts > 0 ? pts + "pt" : ""}${contraTag}</span></div><div style="font-size:10px;font-weight:bold;text-align:center;color:${it ? "#f8fafc" : "#475569"};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${it ? it + mult : "Empty"}</div></div>`;
  }).join("");

  const eq = hotbar_items[item_held];
  const showFists = (!eq || eq === "fists") && !isMenuOpen && !isDead;
  fistsViewGroup.visible = showFists;
  heldItemViewGroup.visible = !showFists && !isMenuOpen && !isDead;
  if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel(eq);

  if (health <= 0 && !isDead) triggerPlayerDeath("Terminated during containment breach.");
}
window.updatePlayerHUD = updatePlayerHUD;

let deathScreenOverlay = null;
function createDeathScreen() {
  if (deathScreenOverlay) return;
  deathScreenOverlay = document.createElement("div");
  deathScreenOverlay.id = "death-respawn-screen";
  deathScreenOverlay.style.cssText = "position:fixed;inset:0;background:rgba(40,0,0,0.88);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:120;font-family:'Segoe UI',sans-serif;color:#fff;backdrop-filter:blur(6px);";
  deathScreenOverlay.innerHTML = `<div style="max-width:480px;width:90%;background:#121318;border:2px solid #dc2626;border-radius:10px;padding:28px;text-align:center;box-shadow:0 0 40px rgba(220,38,38,0.45);"><h1 style="margin:0 0 8px 0;font-size:28px;letter-spacing:2px;color:#ef4444;text-transform:uppercase;">SUBJECT TERMINATED</h1><p id="death-reason-text" style="margin:0 0 20px 0;font-size:14px;color:#cbd5e1;">You were terminated in Site-19.</p><div style="display:flex;flex-direction:column;gap:10px;"><button id="btn-open-postrun-rift" style="width:100%;padding:11px 16px;background:#7e22ce;color:#fff;border:1px solid #a855f7;border-radius:6px;font-size:13px;font-weight:bold;cursor:pointer;text-transform:uppercase;">✦ Post-Run Item Rift (Store 1 Item ≤ 4pts)</button><div style="display:flex;gap:12px;justify-content:center;"><button id="btn-respawn-now" style="flex:1;padding:12px 16px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-size:14px;font-weight:bold;cursor:pointer;text-transform:uppercase;">Respawn</button><button id="btn-respawn-menu" style="flex:1;padding:12px 16px;background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;font-size:14px;font-weight:bold;cursor:pointer;text-transform:uppercase;">Change Role [M]</button></div></div></div>`;
  document.body.appendChild(deathScreenOverlay);
  document.getElementById("btn-open-postrun-rift").addEventListener("click", () => openItemRiftModal());
  document.getElementById("btn-respawn-now").addEventListener("click", () => respawnPlayer());
  document.getElementById("btn-respawn-menu").addEventListener("click", () => { deathScreenOverlay.style.display = "none"; openCharacterSelector(); });
}

function triggerPlayerDeath(r = "Terminated during containment breach.") {
  if (isDead) return;
  isDead = true;
  health = 0;
  closeNPCChat();
  closeCorpseLootModal();
  closeInventoryModal();
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  const el = document.getElementById("death-reason-text");
  if (el) el.textContent = r;
  if (deathScreenOverlay) deathScreenOverlay.style.display = "flex";
}
window.triggerPlayerDeath = triggerPlayerDeath;

function applyRiftItemToLoadout() {
  const riftItem = getStoredRiftItem();
  if (!riftItem) return;
  const pts = ITEM_POINTS[riftItem] || 0;
  if (pts <= 4 && getCurrentHotbarPoints() + pts <= MAX_HOTBAR_POINTS) {
    const emptySlot = hotbar_items.indexOf(null);
    if (emptySlot !== -1) {
      hotbar_items[emptySlot] = riftItem;
      setStoredRiftItem(null);
    }
  }
}

function respawnPlayer(tM = null) {
  isDead = false;
  health = 100;
  stamnia = 100;
  hunger = 100;
  thirst = 100;
  blink_timer = BLINK_MAX;
  isBlinking = false;
  active_effects = [];
  velocityY = 0;
  playerPitch = 0;
  if (deathScreenOverlay) deathScreenOverlay.style.display = "none";
  closeItemRiftModal();
  const cfg = ROLE_CONFIG[Player] || ROLE_CONFIG["classD"];
  hotbar_items = [...cfg.loadout];
  invetory = new Array(15).fill(null);
  item_held = 0;
  applyRiftItemToLoadout();
  const sM = tM || cfg.spawnMap || "CDCZ", mE = MAP_REGISTRY[sM], sp = (mE && mE.defaultSpawn) ? mE.defaultSpawn : { x: 0, y: 0, z: 0, yaw: 0 };
  rebuildLocalPlayerRig();
  updatePlayerHUD();
  SwitchSector(sM, sp.x, sp.y, sp.z, sp.yaw);
}
window.respawnPlayer = respawnPlayer;

let activeChatNPC = null, chatUI = null;
function createChatUI() {
  if (chatUI) return;
  chatUI = document.createElement("div");
  chatUI.id = "npc-chat-box";
  chatUI.style.cssText = "position:fixed;bottom:96px;left:50%;transform:translateX(-50%);width:460px;max-width:92vw;background:rgba(14,17,23,0.94);border:1px solid #3a4250;border-radius:8px;padding:12px;font-family:'Segoe UI',sans-serif;color:#f0f4f8;z-index:60;display:none;box-shadow:0 8px 24px rgba(0,0,0,0.65);";
  chatUI.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong id="chat-npc-title" style="color:#f59e0b;font-size:13px;">COMMS CHANNEL</strong><button id="chat-close-btn" style="background:none;border:none;color:#8892a0;cursor:pointer;font-size:14px;">✕</button></div><div id="chat-history" style="height:110px;overflow-y:auto;background:#0b0d12;border:1px solid #222733;border-radius:4px;padding:8px;font-size:12px;margin-bottom:8px;"></div><form id="chat-form" style="display:flex;gap:6px;"><input id="chat-input" type="text" placeholder="Say 'follow me because X' or ask about escape..." style="flex:1;background:#161b24;border:1px solid #323a48;border-radius:4px;padding:6px 8px;color:#fff;font-size:12px;outline:none;"/><button type="submit" style="background:#d95f18;border:none;border-radius:4px;padding:6px 12px;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">Send</button></form>`;
  document.body.appendChild(chatUI);
  document.getElementById("chat-close-btn").addEventListener("click", closeNPCChat);
  document.getElementById("chat-form").addEventListener("submit", e => {
    e.preventDefault();
    const inp = document.getElementById("chat-input"), msg = inp.value.trim();
    if (!msg || !activeChatNPC) return;
    inp.value = "";
    appendChatLine("You", msg, "#38bdf8");
    appendChatLine(activeChatNPC.id, NPC_SLM_ENGINE.generateReply(activeChatNPC, msg), "#fbbf24");
  });
}

function appendChatLine(s, t, c) {
  const h = document.getElementById("chat-history");
  if (!h) return;
  const l = document.createElement("div");
  l.style.marginBottom = "5px";
  l.innerHTML = `<strong style="color:${c};">${s}:</strong> <span>${t}</span>`;
  h.appendChild(l);
  h.scrollTop = h.scrollHeight;
}

function openNPCChat(n) {
  if (!n || isDead || n.isDead) return;
  activeChatNPC = n;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  chatUI.style.display = "block";
  document.getElementById("chat-npc-title").textContent = `TALKING TO ${n.id} (${n.role.toUpperCase()})`;
  const h = document.getElementById("chat-history");
  h.innerHTML = "";
  appendChatLine(n.id, NPC_SLM_ENGINE.generateReply(n, "hello"), "#fbbf24");
  document.getElementById("chat-input").focus();
}

function closeNPCChat() {
  activeChatNPC = null;
  if (chatUI) chatUI.style.display = "none";
}

function findNearestNPC(mD = 4.0) {
  let b = null, bD = mD;
  for (let i = 0; i < activeNPCs.length; i++) {
    const n = activeNPCs[i];
    if (n.isDead) continue;
    const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
    if (d < bD) { bD = d; b = n; }
  }
  return b;
}

let selectorOverlay = null, isMenuOpen = true;
function createCharacterSelectorUI() {
  selectorOverlay = document.createElement("div");
  selectorOverlay.id = "character-selector-overlay";
  selectorOverlay.style.cssText = "position:fixed;inset:0;background:rgba(10,12,16,0.94);color:#f0f4f8;font-family:'Segoe UI',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:100;padding:20px;box-sizing:border-box;";
  const xpN = (playerSave.level + 1) * 100;
  selectorOverlay.innerHTML = `<div style="max-width:920px;width:100%;background:#161a22;border:1px solid #2e3646;border-radius:10px;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,0.7);"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2e3646;padding-bottom:12px;margin-bottom:14px;"><div><h2 style="margin:0;font-size:22px;letter-spacing:1px;color:#ff6b2b;">SITE-19 PERSONNEL DEPLOYMENT</h2><p style="margin:4px 0 0;font-size:13px;color:#9aa5b1;">Select an unlocked clearance role. Press <b>[M]</b> in-game to reopen.</p></div><div style="text-align:right;"><div id="save-level-badge" style="font-size:16px;font-weight:bold;color:#4ade80;">Clearance Level ${playerSave.level}</div><div id="save-xp-badge" style="font-size:12px;color:#9aa5b1;">XP: ${playerSave.xp} / ${xpN}</div></div></div><div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;flex-wrap:wrap;"><label style="font-size:13px;color:#cbd5e1;">Hair Style:</label><select id="hair-style-select" style="background:#0f1218;color:#fff;border:1px solid #3a4458;padding:6px 10px;border-radius:6px;"><option value="short">Short Crop</option><option value="spiky">Spiky</option><option value="long">Long</option><option value="bald">Bald / Shaved</option></select><button id="btn-menu-open-rift" style="background:#581c87;color:#f3e8ff;border:1px solid #a855f7;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;">✦ Open Item Rift (Vault: Empty)</button><span style="font-size:12px;color:#64748b;margin-left:auto;">Bag [I] • Drop [G] • Blink [B] • Interact [E] • Chat [T]</span></div><div id="role-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;max-height:52vh;overflow-y:auto;padding-right:4px;"></div><div style="margin-top:16px;display:flex;justify-content:flex-end;gap:10px;"><button id="deploy-role-btn" style="background:#d95f18;color:#fff;border:none;padding:10px 24px;font-size:15px;font-weight:bold;border-radius:6px;cursor:pointer;">DEPLOY AS CLASS-D PERSONNEL</button></div></div>`;
  document.body.appendChild(selectorOverlay);
  const hS = document.getElementById("hair-style-select");
  hS.value = playerSave.hairStyle;
  hS.addEventListener("change", e => { playerSave.hairStyle = e.target.value; writePlayerSave(); rebuildLocalPlayerRig(); });
  document.getElementById("btn-menu-open-rift").addEventListener("click", () => openItemRiftModal());
  document.getElementById("deploy-role-btn").addEventListener("click", () => deploySelectedRole());
  renderRoleCards();
}

function renderRoleCards() {
  const grid = document.getElementById("role-grid");
  if (!grid) return;
  grid.innerHTML = "";
  const lB = document.getElementById("save-level-badge"), xB = document.getElementById("save-xp-badge"), rB = document.getElementById("btn-menu-open-rift");
  if (lB) lB.textContent = `Clearance Level ${playerSave.level}`;
  if (xB) xB.textContent = `XP: ${playerSave.xp} / ${(playerSave.level + 1) * 100}`;
  if (rB) {
    const stored = getStoredRiftItem();
    rB.textContent = stored ? `✦ Open Item Rift (Stored: ${stored})` : "✦ Open Item Rift (Vault: Empty)";
  }
  roles.forEach(rK => {
    const cfg = ROLE_CONFIG[rK], unl = playerSave.level >= cfg.reqLevel, sel = playerSave.selectedRole === rK, card = document.createElement("div");
    card.style.cssText = `background:${sel ? "#263042" : "#10131a"};border:2px solid ${sel ? "#ff6b2b" : (unl ? "#2e3748" : "#1e222b")};border-radius:8px;padding:10px;cursor:${unl ? "pointer" : "not-allowed"};opacity:${unl ? "1" : "0.5"};transition:0.15s;`;
    card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><strong style="font-size:13px;color:${unl ? "#f8fafc" : "#94a3b8"};">${cfg.label}</strong><span style="font-size:11px;padding:2px 6px;border-radius:4px;background:${unl ? "#14532d" : "#451a1a"};color:${unl ? "#4ade80" : "#f87171"};">${unl ? "UNLOCKED" : "LVL " + cfg.reqLevel}</span></div><div style="font-size:11px;color:#94a3b8;line-height:1.35;">${cfg.desc}</div>`;
    if (unl) card.addEventListener("click", () => { playerSave.selectedRole = rK; writePlayerSave(); renderRoleCards(); });
    grid.appendChild(card);
  });
  const aCfg = ROLE_CONFIG[playerSave.selectedRole] || ROLE_CONFIG["classD"], dB = document.getElementById("deploy-role-btn");
  if (dB) dB.textContent = `DEPLOY AS ${aCfg.label.toUpperCase()}`;
}

function deploySelectedRole() {
  const rK = playerSave.selectedRole, cfg = ROLE_CONFIG[rK] || ROLE_CONFIG["classD"];
  if (playerSave.level < cfg.reqLevel) return;
  isDead = false;
  Player = rK;
  hotbar_items = [...cfg.loadout];
  invetory = new Array(15).fill(null);
  item_held = 0;
  applyRiftItemToLoadout();
  health = 100;
  stamnia = 100;
  hunger = 100;
  thirst = 100;
  blink_timer = BLINK_MAX;
  active_effects = [];
  rebuildLocalPlayerRig();
  isMenuOpen = false;
  if (selectorOverlay) selectorOverlay.style.display = "none";
  if (deathScreenOverlay) deathScreenOverlay.style.display = "none";
  closeItemRiftModal();
  const tM = cfg.spawnMap || "CDCZ", mE = MAP_REGISTRY[tM], sp = (mE && mE.defaultSpawn) ? mE.defaultSpawn : { x: 0, y: 0, z: 0, yaw: 0 };
  updatePlayerHUD();
  SwitchSector(tM, sp.x, sp.y, sp.z, sp.yaw);
}

function openCharacterSelector() {
  isMenuOpen = true;
  closeInventoryModal();
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  renderRoleCards();
  if (selectorOverlay) selectorOverlay.style.display = "flex";
}

function getCurrentHotbarPoints() {
  return hotbar_items.reduce((t, i) => t + (i ? (ITEM_POINTS[i] || 0) : 0), 0);
}

function addItemToHotbar(iN) {
  if (!AllExsistingItems.includes(iN)) return false;
  const pts = ITEM_POINTS[iN] || 1;
  if (getCurrentHotbarPoints() + pts <= MAX_HOTBAR_POINTS) {
    const eS = hotbar_items.indexOf(null);
    if (eS !== -1) {
      hotbar_items[eS] = iN;
      updatePlayerHUD();
      return true;
    }
  }
  const bpSlot = invetory.indexOf(null);
  if (bpSlot !== -1) {
    invetory[bpSlot] = iN;
    updatePlayerHUD();
    return true;
  }
  return false;
}

function applyEffect(eN) {
  const t = EFFECT_TYPES[eN];
  if (!t) return;
  const ex = active_effects.find(e => e.name === eN);
  if (ex) { ex.remaining = t.time; ex.stage = Math.min(t.stages, ex.stage + 1); }
  else active_effects.push({ name: eN, remaining: t.time, type: t.type, stage: 1 });
  updatePlayerHUD();
}

function updateEffectsAndVitals(dt) {
  if (isDead) return;
  blink_timer -= dt * 1000;
  if (blink_timer <= 0) {
    isBlinking = true;
    if (blink_timer <= -180) { blink_timer = BLINK_MAX; isBlinking = false; }
  }
  for (let i = active_effects.length - 1; i >= 0; i--) {
    const ef = active_effects[i];
    ef.remaining -= dt;
    if (ef.name === "bleeding_out") health = Math.max(0, health - 1.5 * ef.stage * dt);
    else if (ef.name === "Scp008") health = Math.max(0, health - 0.8 * ef.stage * dt);
    if (ef.remaining <= 0) active_effects.splice(i, 1);
  }
  if (expanded_pack === true) {
    showing_expanded = true;
    hunger_thirst_decay_rate_PF = 0.35;
    hunger = Math.max(0, hunger - hunger_thirst_decay_rate_PF * dt);
    thirst = Math.max(0, thirst - (hunger_thirst_decay_rate_PF * 1.3) * dt);
    if (hunger === 0 || thirst === 0) health = Math.max(0, health - 2.0 * dt);
  } else {
    showing_expanded = false;
    hunger_thirst_decay_rate_PF = 0;
  }
  updatePlayerHUD();
}

/* ============================================================================
   INPUT CONTROLS, INTERACTION & PLAYER MOVEMENT
   ============================================================================ */

const keys = {};
let playerYaw = 0, playerPitch = 0, velocityY = 0, isCrouching = false, walkCycle = 0;

window.addEventListener("keydown", e => {
  if (riftModalOverlay && riftModalOverlay.style.display === "flex") {
    if (e.code === "Escape") { e.preventDefault(); closeItemRiftModal(); }
    return;
  }
  if (isInventoryOpen) {
    if (e.code === "Escape" || e.code === "KeyI") { e.preventDefault(); closeInventoryModal(); }
    return;
  }
  if (activeLootNPC) {
    if (e.code === "Escape" || e.code === "KeyE") { e.preventDefault(); closeCorpseLootModal(); }
    return;
  }
  if (activeChatNPC && e.code !== "Escape") return;
  keys[e.code] = true;
  if (e.code === "KeyM" && !isDead) { if (isMenuOpen) deploySelectedRole(); else openCharacterSelector(); return; }
  if (e.code === "Escape" && activeChatNPC) { closeNPCChat(); return; }
  if (isMenuOpen || isDead) return;
  if (e.code === "KeyI") { e.preventDefault(); toggleInventoryModal(); return; }
  if (e.code === "KeyT") { const n = findNearestNPC(4.5); if (n) { e.preventDefault(); openNPCChat(n); } return; }
  if (e.code === "Space" && PLAYER_COLLIDER.isGrounded && !isCrouching) { velocityY = 5.4; PLAYER_COLLIDER.isGrounded = false; }
  if (e.code === "KeyC") { isCrouching = !isCrouching; PLAYER_COLLIDER.currentHeight = isCrouching ? PLAYER_COLLIDER.crouchingHeight : PLAYER_COLLIDER.standingHeight; }
  if (e.code === "KeyB") triggerManualBlink();
  if (e.code === "KeyE") interactWithTarget();
  if (e.code === "KeyF") performMeleeAttack();
  if (e.code === "KeyG") dropHeldItem();
  if (e.code.startsWith("Digit")) {
    const s = parseInt(e.code.replace("Digit", ""), 10) - 1;
    if (s >= 0 && s < hotbar_items.length) { item_held = s; updatePlayerHUD(); }
  }
});

window.addEventListener("keyup", e => { keys[e.code] = false; });

canvas.addEventListener("mousedown", e => {
  if (isMenuOpen || activeChatNPC || activeLootNPC || isInventoryOpen || isDead) return;
  if (controlls === "PC" && document.pointerLockElement !== canvas) canvas.requestPointerLock();
  else if (e.button === 0) performMeleeAttack();
});

window.addEventListener("mousemove", e => {
  if (!isMenuOpen && !activeChatNPC && !activeLootNPC && !isInventoryOpen && !isDead && document.pointerLockElement === canvas) {
    playerYaw -= e.movementX * 0.0022;
    playerPitch = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, playerPitch - e.movementY * 0.0022));
  }
});

const interactRaycaster = new THREE.Raycaster();
function interactWithTarget() {
  if (isDead) return;
  interactRaycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hits = interactRaycaster.intersectObjects(window.mapInteractables, true);
  if (hits.length > 0 && hits[0].distance <= 3.6) {
    let t = hits[0].object;
    while (t && (!t.userData || !t.userData.onInteract)) t = t.parent;
    if (t && t.userData && typeof t.userData.onInteract === "function") {
      t.userData.onInteract(t);
      return;
    }
  }
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead && Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z) <= 2.4) {
      openCorpseLootModal(npc);
      return;
    }
  }
  const n = findNearestNPC(3.2);
  if (n) { openNPCChat(n); addPlayerXP(10); }
}

function updatePlayerMovement(dt) {
  if (isMenuOpen || activeChatNPC || activeLootNPC || isInventoryOpen || isDead || !playerRig) return;
  const lS = 2.0 * dt;
  if (keys["ArrowLeft"]) playerYaw += lS;
  if (keys["ArrowRight"]) playerYaw -= lS;
  if (keys["ArrowUp"]) playerPitch = Math.min(Math.PI / 2.1, playerPitch + lS);
  if (keys["ArrowDown"]) playerPitch = Math.max(-Math.PI / 2.1, playerPitch - lS);

  const fX = -Math.sin(playerYaw), fZ = -Math.cos(playerYaw), rX = Math.cos(playerYaw), rZ = -Math.sin(playerYaw);
  let mX = 0, mZ = 0;
  if (keys["KeyW"]) { mX += fX; mZ += fZ; }
  if (keys["KeyS"]) { mX -= fX; mZ -= fZ; }
  if (keys["KeyD"]) { mX += rX; mZ += rZ; }
  if (keys["KeyA"]) { mX -= rX; mZ -= rZ; }

  const isM = mX !== 0 || mZ !== 0, isSp = keys["ShiftLeft"] && isM && !isCrouching && stamnia > 5;
  if (isSp) stamnia = Math.max(0, stamnia - 22 * dt);
  else stamnia = Math.min(100, stamnia + 14 * dt);

  const spd = isCrouching ? 2.2 : (isSp ? 6.5 : 4.0);
  if (isM) {
    const len = Math.hypot(mX, mZ);
    Player_X += (mX / len) * spd * dt;
    Player_Z += (mZ / len) * spd * dt;
  }

  syncDynamicMapColliders();
  resolveHorizontalCollisions();
  velocityY -= 14.0 * dt;
  Player_Y += velocityY * dt;
  resolveVerticalCollisions();

  X_Dir = fX * Math.cos(playerPitch);
  Y_Dir = Math.sin(playerPitch);
  Z_dir = fZ * Math.cos(playerPitch);

  playerRig.root.position.set(Player_X, Player_Y, Player_Z);
  playerRig.root.rotation.y = playerYaw;

  if (isM && PLAYER_COLLIDER.isGrounded) {
    walkCycle += dt * (isSp ? 12 : 8);
    const sw = Math.sin(walkCycle) * 0.55;
    playerRig.leftLeg.hip.rotation.x = sw;
    playerRig.rightLeg.hip.rotation.x = -sw;
    playerRig.leftArm.shoulder.rotation.x = -0.35 - sw * 0.35;
    playerRig.rightArm.shoulder.rotation.x = -0.35 + sw * 0.35;
  } else {
    playerRig.leftLeg.hip.rotation.x *= 0.8;
    playerRig.rightLeg.hip.rotation.x *= 0.8;
    playerRig.leftArm.shoulder.rotation.x += (-0.35 - playerRig.leftArm.shoulder.rotation.x) * 0.2;
    playerRig.rightArm.shoulder.rotation.x += (-0.35 - playerRig.rightArm.shoulder.rotation.x) * 0.2;
  }

  if (punchCooldown > 0) punchCooldown = Math.max(0, punchCooldown - dt);
  if (punchAnimTimer > 0) {
    punchAnimTimer = Math.max(0, punchAnimTimer - dt);
    const jb = Math.sin((1 - punchAnimTimer / 0.22) * Math.PI) * 0.28;
    if (punchHandSide > 0) {
      rightFistMesh.position.z = -0.42 - jb; rightFistMesh.position.y = -0.24 + jb * 0.25; leftFistMesh.position.z = -0.42;
      heldItemViewGroup.position.z = -0.46 - jb;
    } else {
      leftFistMesh.position.z = -0.42 - jb; leftFistMesh.position.y = -0.24 + jb * 0.25; rightFistMesh.position.z = -0.42;
      heldItemViewGroup.position.z = -0.46 - jb * 0.5;
    }
  } else {
    const bob = isM ? Math.sin(walkCycle) * 0.015 : 0;
    leftFistMesh.position.set(-0.24, -0.24 + bob, -0.42);
    rightFistMesh.position.set(0.24, -0.24 - bob, -0.42);
    heldItemViewGroup.position.set(0.26, -0.22 - bob, -0.46);
  }

  const eH = isCrouching ? 1.25 : 1.66, lF = isCrouching ? 0.14 : 0.08;
  cameraHolder.position.set(Player_X + fX * lF, Player_Y + eH, Player_Z + fZ * lF);
  cameraHolder.rotation.order = "YXZ";
  cameraHolder.rotation.y = playerYaw;
  cameraHolder.rotation.x = playerPitch;
}

/* ============================================================================
   MAP LOADER, SWITCHER & MAIN ENGINE LOOP
   ============================================================================ */

const MAP_REGISTRY = {
  "CDCZ": { file: "maps/CDCZ.js", fnNames: ["init_CDCZ", "load_CDCZ", "buildCDCZ", "initCDCZ"], defaultSpawn: { x: 0, y: 0, z: 0, yaw: 0 } },
  "Sector1": { file: "maps/Sector1.js", fnNames: ["init_Sector1", "load_Sector1", "buildSector1", "initSector1"], defaultSpawn: { x: 0, y: 0, z: 0, yaw: 0 } },
  "Sector2": { file: "maps/Sector2.js", fnNames: ["init_Sector2", "load_Sector2", "buildSector2", "initSector2"], defaultSpawn: { x: 0, y: 0, z: 0, yaw: 0 } },
  "Sector3": { file: "maps/Sector3.js", fnNames: ["init_Sector3", "load_Sector3", "buildSector3", "initSector3"], defaultSpawn: { x: 0, y: 0, z: 0, yaw: 0 } },
  "Sector4": { file: "maps/Sector4.js", fnNames: ["init_Sector4", "load_Sector4", "buildSector4", "initSector4"], defaultSpawn: { x: 0, y: 0, z: 0, yaw: 0 } },
  "elevator": { file: "maps/elevator.js", fnNames: ["init_elevator", "load_elevator", "buildElevator", "initElevator"], defaultSpawn: { x: 0, y: 0, z: 0, yaw: 0 } },
  "outside": { file: "maps/outside.js", fnNames: ["init_outside", "load_outside", "buildOutside", "initOutside"], defaultSpawn: { x: 0, y: 0, z: 0, yaw: 0 } },
  "outside_earth": { file: "maps/outside_earth.js", fnNames: ["init_outside_earth", "load_outside_earth", "buildOutsideEarth", "initOutsideEarth"], defaultSpawn: { x: 0, y: 0, z: 0, yaw: 0 } }
};

function clearCurrentMap() {
  while (mapContainer.children.length > 0) {
    const c = mapContainer.children[0];
    mapContainer.remove(c);
    if (c.geometry) c.geometry.dispose();
  }
  window.mapColliders.length = 0;
  window.mapInteractables.length = 0;
  window.mapWaypoints.length = 0;
  window.droppedLoot.length = 0;
  clearAllNPCs();
}

function getMapInitFunction(mN) {
  const e = MAP_REGISTRY[mN];
  if (!e) return null;
  for (const fN of e.fnNames) if (typeof window[fN] === "function") return window[fN];
  return null;
}

function ensureMapScriptLoaded(mN, cb) {
  const ex = getMapInitFunction(mN);
  if (ex) { cb(ex); return; }
  const e = MAP_REGISTRY[mN];
  if (!e) return;
  const s = document.createElement("script");
  s.src = e.file;
  s.onload = () => cb(getMapInitFunction(mN));
  document.body.appendChild(s);
}

function LoadCurrentMap(p = 5) {
  if (p <= 0) return;
  try {
    clearCurrentMap();
    ensureMapScriptLoaded(current_map, mF => {
      if (typeof mF === "function") mF(mapContainer, scene, registerCollider, spawnNPC, registerWaypoint);
      if (typeof window.initNPCs === "function") window.initNPCs(scene, current_map, spawnNPC);
      syncDynamicMapColliders();
      resolveVerticalCollisions();
    });
  } catch (e) { LoadCurrentMap(p - 1); }
}

function SwitchSector(tM, x = null, y = null, z = null, yaw = null) {
  if (!MAP_REGISTRY[tM]) return false;
  current_map = tM;
  expanded_pack = (tM === "outside" || tM === "outside_earth");
  const e = MAP_REGISTRY[tM], fb = e.defaultSpawn || { x: 0, y: 0, z: 0, yaw: 0 };
  if (typeof x === "object" && x !== null) {
    setPlayerPosition(x.x !== undefined ? x.x : fb.x, x.y !== undefined ? x.y : fb.y, x.z !== undefined ? x.z : fb.z, x.yaw !== undefined ? x.yaw : fb.yaw);
  } else {
    setPlayerPosition(x !== null ? x : fb.x, y !== null ? y : fb.y, z !== null ? z : fb.z, yaw !== null ? yaw : fb.yaw);
  }
  updatePlayerHUD();
  LoadCurrentMap(5);
  return true;
}
window.SwitchSector = SwitchSector;
window.switchMap = SwitchSector;
window.SwitchMap = SwitchSector;

function CheckResources(l) {
  if (l === 1) renderer.setPixelRatio(1);
  else if (l === 2) renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  else if (l === 3) renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
}

function CheckFpsNow() {
  const n = performance.now(), d = n - lastFrameTime;
  lastFrameTime = n;
  if (d > 0) fps = Math.round(1000 / d);
  return Math.min(d / 1000, 0.1);
}

function CheckFps(p) {
  if (p === "low") CheckResources(1);
  else if (p === "medium") CheckResources(2);
  else if (p === "high") CheckResources(3);
  else if (p === "needed") return CheckFpsNow();
}

function GameLoop() {
  const dt = CheckFps("needed");
  CheckFps(processPriority);
  updateEffectsAndVitals(dt);
  updatePlayerMovement(dt);
  checkGuardContrabandDetection();
  updateNPCs(dt);
  for (let i = 0; i < window.droppedLoot.length; i++) window.droppedLoot[i].rotation.y += dt * 2.2;
  renderer.render(scene, camera);
  requestAnimationFrame(GameLoop);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function init() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = true;
  scene.traverse(o => {
    if (o.isDirectionalLight && o.castShadow) {
      o.shadow.mapSize.set(512, 512);
      o.shadow.radius = 2;
      o.shadow.bias = -0.0007;
      o.shadow.normalBias = 0.04;
      if (o.shadow.camera) {
        Object.assign(o.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 120 });
        o.shadow.camera.updateProjectionMatrix();
      }
    } else if ((o.isSpotLight || o.isPointLight) && o.castShadow) {
      o.shadow.mapSize.set(256, 256);
      o.shadow.radius = 2;
      o.shadow.bias = -0.0007;
      o.shadow.normalBias = 0.03;
    }
  });
  createPlayerHUD();
  createDeathScreen();
  createChatUI();
  createInventoryUI();
  createCorpseLootUI();
  createItemRiftModal();
  createCharacterSelectorUI();
  rebuildLocalPlayerRig();
  requestAnimationFrame(GameLoop);
}
/* ============================================================================
   SCP CONTAINMENT FAILURE - ENGINE PART 3 (STANDALONE ADD-ON)
   - [0] Key Quick Menu (Hands Up, Surrender, Chat Closest NPC, Check Inventory)
   - Hands-Up Animation & Posture (Pacifies nearby Guards/MTF to save your life)
   - Physical Guard/MTF Approach, Master Cuffing & Escort to CDCZ Cell
   Paste this at the very bottom of script.js (after Part 1 & Part 2)
   ============================================================================ */

(function initSurrenderEscortAndQuickMenu() {
  const ARRESTING_ROLES = new Set([
    "guard",
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7"
  ]);

  // CDCZ cell interiors and hallway spots right outside each cell door
  const CDCZ_CELL_DESTINATIONS = [
    { cell: { x: -10.4, y: 0, z: 2.0, yaw: 0 }, outsideDoor: { x: -6.8, y: 0, z: 2.0 }, doorX: -8.3, doorZ: 2.0 },
    { cell: { x: -10.4, y: 0, z: -2.0, yaw: 0 }, outsideDoor: { x: -6.8, y: 0, z: -2.0 }, doorX: -8.3, doorZ: -2.0 },
    { cell: { x: -10.4, y: 0, z: -6.0, yaw: 0 }, outsideDoor: { x: -6.8, y: 0, z: -6.0 }, doorX: -8.3, doorZ: -6.0 },
    { cell: { x: 10.4, y: 0, z: 2.0, yaw: Math.PI }, outsideDoor: { x: 6.8, y: 0, z: 2.0 }, doorX: 8.3, doorZ: 2.0 },
    { cell: { x: 10.4, y: 0, z: -2.0, yaw: Math.PI }, outsideDoor: { x: 6.8, y: 0, z: -2.0 }, doorX: 8.3, doorZ: -2.0 },
    { cell: { x: 10.4, y: 0, z: -6.0, yaw: Math.PI }, outsideDoor: { x: 6.8, y: 0, z: -6.0 }, doorX: 8.3, doorZ: -6.0 }
  ];

  // State flags
  let isHandsUp = false;
  let isQuickMenuOpen = false;
  let arrestState = null; // null | { phase: "approaching"|"cuffing"|"escorting", officer, targetDest, timer, confiscated }
  let cuffVisualGroup = null;
  let quickMenuOverlay = null;

  /* --------------------------------------------------------------------------
     1. HANDS-UP ANIMATION & LIFE-SAVING PACIFICATION
     -------------------------------------------------------------------------- */
  function setHandsUpState(active) {
    if (isDead || isMenuOpen) return;
    if (arrestState && arrestState.phase !== "approaching" && !active) return; // Can't lower hands once cuffed
    isHandsUp = !!active;

    if (isHandsUp) {
      // Lower/stow active weapon back to fists posture visually & pacify nearby Guards/MTF
      if (typeof activeNPCs !== "undefined" && Array.isArray(activeNPCs)) {
        for (let i = 0; i < activeNPCs.length; i++) {
          const npc = activeNPCs[i];
          if (npc.isDead || !ARRESTING_ROLES.has(npc.role)) continue;
          const dist = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
          if (dist <= 18.0) {
            npc.hostile = false;
            npc.objective = "watch_classD";
            npc.thought = "Subject has hands raised. Holding fire.";
          }
        }
      }
      showStatusToast("🙌 HANDS RAISED — Security holding fire. Use [0] -> Surrender to comply.", "#38bdf8");
    } else {
      showStatusToast("Hands lowered.", "#94a3b8");
    }
    if (typeof updatePlayerHUD === "function") updatePlayerHUD();
  }
  window.setHandsUpState = setHandsUpState;

  function applyHandsUpAndCuffPose() {
    if (!playerRig) return;

    if (isHandsUp || arrestState) {
      // Raise first-person hands up into camera view
      if (typeof fistsViewGroup !== "undefined") {
        fistsViewGroup.visible = !isMenuOpen && !isDead;
        if (typeof heldItemViewGroup !== "undefined") heldItemViewGroup.visible = false;
      }
      if (typeof leftFistMesh !== "undefined" && typeof rightFistMesh !== "undefined") {
        if (arrestState && (arrestState.phase === "cuffing" || arrestState.phase === "escorting")) {
          // Master-cuffed wrist posture in front of player
          leftFistMesh.position.set(-0.09, -0.14, -0.38);
          rightFistMesh.position.set(0.09, -0.14, -0.38);
          leftFistMesh.rotation.set(0.2, 0, -0.35);
          rightFistMesh.rotation.set(0.2, 0, 0.35);
          ensureCuffVisual(true);
        } else {
          // Open palms / hands raised high on sides of view
          const sway = Math.sin(performance.now() * 0.004) * 0.012;
          leftFistMesh.position.set(-0.28, 0.06 + sway, -0.36);
          rightFistMesh.position.set(0.28, 0.06 - sway, -0.36);
          leftFistMesh.rotation.set(-0.4, 0, 0.25);
          rightFistMesh.rotation.set(-0.4, 0, -0.25);
          ensureCuffVisual(false);
        }
      }

      // Also pose the 3rd-person rig arms up
      if (playerRig.leftArm && playerRig.rightArm) {
        playerRig.leftArm.shoulder.rotation.x = -Math.PI * 0.85;
        playerRig.rightArm.shoulder.rotation.x = -Math.PI * 0.85;
      }
    } else {
      ensureCuffVisual(false);
      if (typeof leftFistMesh !== "undefined" && typeof rightFistMesh !== "undefined") {
        leftFistMesh.rotation.set(0, 0, 0);
        rightFistMesh.rotation.set(0, 0, 0);
      }
    }
  }

  function ensureCuffVisual(visible) {
    if (!cuffVisualGroup && typeof cameraHolder !== "undefined") {
      cuffVisualGroup = new THREE.Group();
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
      const leftCuff = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 16), steelMat);
      leftCuff.position.set(-0.09, -0.14, -0.38);
      leftCuff.rotation.x = Math.PI / 2;
      const rightCuff = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 16), steelMat);
      rightCuff.position.set(0.09, -0.14, -0.38);
      rightCuff.rotation.x = Math.PI / 2;
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8), steelMat);
      chain.position.set(0, -0.14, -0.38);
      chain.rotation.z = Math.PI / 2;
      cuffVisualGroup.add(leftCuff, rightCuff, chain);
      cameraHolder.add(cuffVisualGroup);
    }
    if (cuffVisualGroup) cuffVisualGroup.visible = !!visible;
  }

  /* --------------------------------------------------------------------------
     2. CONTRABAND CONFISCATION & TOAST BANNER
     -------------------------------------------------------------------------- */
  function confiscatePlayerContraband() {
    const confiscated = [];
    if (Array.isArray(hotbar_items)) {
      for (let i = 0; i < hotbar_items.length; i++) {
        const item = hotbar_items[i];
        if (item && typeof isContrabandItem === "function" && isContrabandItem(item)) {
          confiscated.push(item);
          hotbar_items[i] = null;
        }
      }
    }
    if (Array.isArray(invetory)) {
      for (let i = 0; i < invetory.length; i++) {
        const item = invetory[i];
        if (item && typeof isContrabandItem === "function" && isContrabandItem(item)) {
          confiscated.push(item);
          invetory[i] = null;
        }
      }
    }
    return confiscated;
  }

  function showStatusToast(htmlMsg, borderColor = "#f59e0b") {
    let banner = document.getElementById("arrest-status-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "arrest-status-banner";
      banner.style.cssText =
        "position:fixed;top:18%;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.94);" +
        "border:2px solid #f59e0b;border-radius:8px;padding:12px 20px;color:#f8fafc;font-family:'Segoe UI',sans-serif;" +
        "font-size:13px;font-weight:bold;text-align:center;z-index:115;box-shadow:0 8px 30px rgba(0,0,0,0.75);" +
        "pointer-events:none;transition:opacity 0.25s ease;";
      document.body.appendChild(banner);
    }
    banner.style.borderColor = borderColor;
    banner.innerHTML = htmlMsg;
    banner.style.opacity = "1";
    banner.style.display = "block";

    clearTimeout(banner._hideTimer);
    banner._hideTimer = setTimeout(() => {
      banner.style.opacity = "0";
      setTimeout(() => { banner.style.display = "none"; }, 260);
    }, 3400);
  }

  /* --------------------------------------------------------------------------
     3. PHYSICAL GUARD/MTF WALK-UP, MASTER CUFFING & ESCORT TO CDCZ CELL
     -------------------------------------------------------------------------- */
  function findNearestArrestingOfficer(maxDist = 28.0) {
    if (!Array.isArray(activeNPCs)) return null;
    let best = null;
    let bestD = maxDist;
    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (npc.isDead || !ARRESTING_ROLES.has(npc.role)) continue;
      const d = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
      if (d < bestD) {
        bestD = d;
        best = npc;
      }
    }
    return best;
  }

  function startSurrenderSequence(specificNPC = null) {
    if (isDead || isMenuOpen || arrestState) return;
    const officer = specificNPC && ARRESTING_ROLES.has(specificNPC.role)
      ? specificNPC
      : findNearestArrestingOfficer(30.0);

    if (!officer) {
      showStatusToast("No Guard or MTF unit nearby to surrender to!", "#ef4444");
      return;
    }

    // Automatically raise hands & stand down all Guards/MTF
    setHandsUpState(true);
    if (typeof closeNPCChat === "function") closeNPCChat();
    if (typeof closeInventoryModal === "function") closeInventoryModal();
    if (typeof closeCorpseLootModal === "function") closeCorpseLootModal();

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (ARRESTING_ROLES.has(npc.role)) {
        npc.hostile = false;
        npc.followPlayer = false;
        npc.timedFollowTimer = 0;
        npc.timedStayTimer = 0;
      }
    }

    officer.objective = "escort_duty";
    officer.thought = "Approaching surrendering subject with master cuffs.";
    if (typeof findAStarPath === "function") {
      officer.path = findAStarPath(officer.group.position, new THREE.Vector3(Player_X, 0, Player_Z));
      officer.pathIndex = 0;
    }

    arrestState = {
      phase: "approaching",
      officer,
      targetDest: CDCZ_CELL_DESTINATIONS[Math.floor(Math.random() * CDCZ_CELL_DESTINATIONS.length)],
      timer: 0,
      confiscated: []
    };

    showStatusToast(
      `✋ SURRENDERING TO ${officer.id} (${officer.role.toUpperCase()})<br><span style="font-size:11px;color:#cbd5e1;">Stay still while the officer walks up to cuff you...</span>`,
      "#f59e0b"
    );
  }
  window.startSurrenderSequence = startSurrenderSequence;

  function toggleNearestCellDoor(doorX, doorZ, shouldOpen) {
    if (!Array.isArray(window.mapInteractables)) return;
    let bestDoor = null;
    let bestD = 3.5;
    for (let i = 0; i < window.mapInteractables.length; i++) {
      const obj = window.mapInteractables[i];
      if (!obj || !obj.userData || typeof obj.userData.onInteract !== "function") continue;
      const d = Math.hypot(obj.position.x - doorX, obj.position.z - doorZ);
      if (d < bestD) {
        bestD = d;
        bestDoor = obj;
      }
    }
    if (bestDoor) {
      const currentlyOpen = !!bestDoor.userData.isOpen;
      if (currentlyOpen !== shouldOpen) {
        bestDoor.userData.onInteract(bestDoor);
      }
    }
  }

  function updateArrestAndEscort(dt) {
    applyHandsUpAndCuffPose();
    if (!arrestState || isDead) return;

    const { officer, targetDest } = arrestState;
    if (!officer || officer.isDead) {
      // Officer died mid-arrest; release player
      arrestState = null;
      ensureCuffVisual(false);
      showStatusToast("Escorting officer incapacitated! You are free.", "#4ade80");
      return;
    }

    // Keep all other guards peaceful during escort
    officer.hostile = false;

    if (arrestState.phase === "approaching") {
      const dx = Player_X - officer.group.position.x;
      const dz = Player_Z - officer.group.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 1.35) {
        // Walk officer straight toward player
        const step = Math.min(dist - 1.1, 3.1 * dt);
        officer.group.position.x += (dx / dist) * step;
        officer.group.position.z += (dz / dist) * step;
        officer.group.rotation.y = Math.atan2(dx, dz);
        officer.walkCycle += dt * 8;
        const sw = Math.sin(officer.walkCycle) * 0.45;
        officer.rig.leftLeg.hip.rotation.x = sw;
        officer.rig.rightLeg.hip.rotation.x = -sw;
      } else {
        // Reached player -> begin Master Cuffing phase
        arrestState.phase = "cuffing";
        arrestState.timer = 1.6;
        officer.group.rotation.y = Math.atan2(dx, dz);
        officer.rig.rightArm.shoulder.rotation.x = -1.1;
        officer.rig.leftArm.shoulder.rotation.x = -1.1;

        arrestState.confiscated = confiscatePlayerContraband();
        item_held = 0;
        if (typeof updatePlayerHUD === "function") updatePlayerHUD();

        const seizedMsg = arrestState.confiscated.length > 0
          ? `Seized contraband: <span style="color:#f87171;">${arrestState.confiscated.join(", ")}</span>`
          : "No contraband found.";
        showStatusToast(
          `⛓️ MASTER CUFFS APPLIED BY ${officer.id}<br><span style="font-size:11px;color:#cbd5e1;">${seizedMsg} — Escorting to CDCZ Cell...</span>`,
          "#f97316"
        );
      }
    } else if (arrestState.phase === "cuffing") {
      arrestState.timer -= dt;
      if (arrestState.timer <= 0) {
        // Transition to CDCZ if player was in another sector (e.g. Sector 1), then start physical walk to cell
        if (current_map !== "CDCZ" && typeof SwitchSector === "function") {
          SwitchSector("CDCZ", 0, 0, -14.5, 0);
          // Re-acquire a CDCZ guard to complete the cell walk
          const cdczGuard = findNearestArrestingOfficer(35.0);
          if (cdczGuard) {
            arrestState.officer = cdczGuard;
            cdczGuard.group.position.set(1.2, 0, -14.5);
          }
        }

        const activeOff = arrestState.officer;
        if (activeOff && typeof findAStarPath === "function") {
          activeOff.path = findAStarPath(
            activeOff.group.position,
            new THREE.Vector3(targetDest.outsideDoor.x, 0, targetDest.outsideDoor.z)
          );
          activeOff.pathIndex = 0;
        }
        arrestState.phase = "escorting";
      }
    } else if (arrestState.phase === "escorting") {
      const activeOff = arrestState.officer;
      const goalX = targetDest.outsideDoor.x;
      const goalZ = targetDest.outsideDoor.z;
      const dGoal = Math.hypot(goalX - activeOff.group.position.x, goalZ - activeOff.group.position.z);

      if (dGoal > 0.65) {
        // Officer walks along path and pulls cuffed player behind them
        let wpX = goalX;
        let wpZ = goalZ;
        if (activeOff.path && activeOff.pathIndex < activeOff.path.length) {
          const wp = activeOff.path[activeOff.pathIndex];
          wpX = wp.x;
          wpZ = wp.z;
          if (Math.hypot(wpX - activeOff.group.position.x, wpZ - activeOff.group.position.z) < 0.45) {
            activeOff.pathIndex++;
          }
        }

        const vx = wpX - activeOff.group.position.x;
        const vz = wpZ - activeOff.group.position.z;
        const vLen = Math.hypot(vx, vz) || 1;
        const moveStep = 2.65 * dt;
        activeOff.group.position.x += (vx / vLen) * moveStep;
        activeOff.group.position.z += (vz / vLen) * moveStep;
        activeOff.group.rotation.y = Math.atan2(vx, vz);

        // Escort player smoothly 1.15m behind the officer
        const followX = activeOff.group.position.x - (vx / vLen) * 1.15;
        const followZ = activeOff.group.position.z - (vz / vLen) * 1.15;
        Player_X += (followX - Player_X) * Math.min(1, dt * 8);
        Player_Z += (followZ - Player_Z) * Math.min(1, dt * 8);
        playerYaw = Math.atan2(-(vx / vLen), -(vz / vLen));

        if (typeof cameraHolder !== "undefined") {
          cameraHolder.position.set(Player_X, Player_Y + 1.66, Player_Z);
          cameraHolder.rotation.order = "YXZ";
          cameraHolder.rotation.y = playerYaw;
          cameraHolder.rotation.x = 0;
        }
        if (playerRig) {
          playerRig.root.position.set(Player_X, Player_Y, Player_Z);
          playerRig.root.rotation.y = playerYaw;
        }
      } else {
        // Arrived outside the CDCZ cell: open cell door, place Class-D inside, uncuff & close door!
        toggleNearestCellDoor(targetDest.doorX, targetDest.doorZ, true);

        if (Player !== "classD") {
          Player = "classD";
          if (typeof rebuildLocalPlayerRig === "function") rebuildLocalPlayerRig();
        }

        if (typeof setPlayerPosition === "function") {
          setPlayerPosition(targetDest.cell.x, targetDest.cell.y, targetDest.cell.z, targetDest.cell.yaw);
        }

        setTimeout(() => toggleNearestCellDoor(targetDest.doorX, targetDest.doorZ, false), 650);

        activeOff.objective = "patrol_sector";
        if (typeof chooseNextNPCObjective === "function") chooseNextNPCObjective(activeOff);

        arrestState = null;
        isHandsUp = false;
        ensureCuffVisual(false);
        if (typeof updatePlayerHUD === "function") updatePlayerHUD();

        showStatusToast(
          `🔒 CELL LOCKED — Master cuffs removed.<br><span style="font-size:11px;color:#cbd5e1;">Stay behind the yellow line, Class-D.</span>`,
          "#4ade80"
        );
      }
    }
  }

  /* --------------------------------------------------------------------------
     4. [0] KEY QUICK ACTION RADIAL / MODAL MENU
     -------------------------------------------------------------------------- */
  function createQuickActionMenu() {
    if (quickMenuOverlay) return;
    quickMenuOverlay = document.createElement("div");
    quickMenuOverlay.id = "quick-action-menu";
    quickMenuOverlay.style.cssText =
      "position:fixed;inset:0;background:rgba(8,10,15,0.65);display:none;align-items:center;justify-content:center;" +
      "z-index:95;font-family:'Segoe UI',sans-serif;color:#f8fafc;backdrop-filter:blur(3px);";

    quickMenuOverlay.innerHTML = `
      <div style="width:360px;max-width:90vw;background:#131720;border:2px solid #f97316;border-radius:12px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,0.85);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #263042;padding-bottom:8px;margin-bottom:12px;">
          <strong style="color:#f97316;font-size:14px;letter-spacing:1px;">QUICK ACTIONS [0]</strong>
          <button id="qm-close-btn" style="background:none;border:none;color:#94a3b8;font-size:15px;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button id="qm-btn-handsup" style="background:#0284c7;color:#fff;border:none;border-radius:7px;padding:10px 14px;font-size:13px;font-weight:bold;text-align:left;cursor:pointer;">
            🙌 Raise / Lower Hands (Pacify Guards)
          </button>
          <button id="qm-btn-surrender" style="background:#d97706;color:#fff;border:none;border-radius:7px;padding:10px 14px;font-size:13px;font-weight:bold;text-align:left;cursor:pointer;">
            ⛓️ Surrender to Guard / MTF (Escort to Cell)
          </button>
          <button id="qm-btn-chat" style="background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:7px;padding:10px 14px;font-size:13px;font-weight:bold;text-align:left;cursor:pointer;">
            💬 Chat to Closest Person
          </button>
          <button id="qm-btn-inventory" style="background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:7px;padding:10px 14px;font-size:13px;font-weight:bold;text-align:left;cursor:pointer;">
            🎒 Check Inventory [I]
          </button>
        </div>
        <div style="margin-top:10px;font-size:11px;color:#64748b;text-align:center;">Press <b>[0]</b> or <b>[ESC]</b> to close</div>
      </div>
    `;
    document.body.appendChild(quickMenuOverlay);

    document.getElementById("qm-close-btn").addEventListener("click", closeQuickMenu);
    document.getElementById("qm-btn-handsup").addEventListener("click", () => {
      closeQuickMenu();
      setHandsUpState(!isHandsUp);
    });
    document.getElementById("qm-btn-surrender").addEventListener("click", () => {
      closeQuickMenu();
      startSurrenderSequence();
    });
    document.getElementById("qm-btn-chat").addEventListener("click", () => {
      closeQuickMenu();
      if (typeof findNearestNPC === "function" && typeof openNPCChat === "function") {
        const nearest = findNearestNPC(5.5);
        if (nearest) openNPCChat(nearest);
        else showStatusToast("Nobody close enough to talk to.", "#94a3b8");
      }
    });
    document.getElementById("qm-btn-inventory").addEventListener("click", () => {
      closeQuickMenu();
      if (typeof openInventoryModal === "function") openInventoryModal();
    });
  }

  function openQuickMenu() {
    if (isDead || isMenuOpen) return;
    createQuickActionMenu();
    isQuickMenuOpen = true;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    const handsBtn = document.getElementById("qm-btn-handsup");
    if (handsBtn) {
      handsBtn.textContent = isHandsUp
        ? "👇 Lower Hands (Resume Normal Stance)"
        : "🙌 Raise Hands (Pacify Guards & Save Life)";
    }
    quickMenuOverlay.style.display = "flex";
  }

  function closeQuickMenu() {
    isQuickMenuOpen = false;
    if (quickMenuOverlay) quickMenuOverlay.style.display = "none";
  }

  // Listen for "0" key (Digit0 or Numpad0) to toggle Quick Menu
  window.addEventListener("keydown", (e) => {
    if (e.code === "Digit0" || e.code === "Numpad0") {
      if (typeof activeChatNPC !== "undefined" && activeChatNPC) return;
      e.preventDefault();
      if (isQuickMenuOpen) closeQuickMenu();
      else openQuickMenu();
    } else if (e.code === "Escape" && isQuickMenuOpen) {
      e.preventDefault();
      closeQuickMenu();
    }
  });

  // Hook into Chat SLM so typing "I surrender" also triggers the physical cuff & escort sequence
  if (typeof NPC_SLM_ENGINE !== "undefined") {
    const origClassifyIntent = NPC_SLM_ENGINE.classifyIntent.bind(NPC_SLM_ENGINE);
    const origGenerateReply = NPC_SLM_ENGINE.generateReply.bind(NPC_SLM_ENGINE);

    NPC_SLM_ENGINE.classifyIntent = function (text) {
      const clean = (text || "").toLowerCase().trim();
      if (/\b(i surrender|surrender|i give up|hands up|dont shoot|don't shoot|take me in)\b/.test(clean)) {
        return "surrender";
      }
      return origClassifyIntent(text);
    };

    NPC_SLM_ENGINE.generateReply = function (npc, playerText) {
      const intent = this.classifyIntent(playerText);
      if (intent === "surrender") {
        if (ARRESTING_ROLES.has(npc.role)) {
          setTimeout(() => startSurrenderSequence(npc), 600);
          return "Keep those hands up! Walking over with master cuffs—don't move.";
        }
        return "I'm not security—save that for a Guard or MTF!";
      }
      return origGenerateReply(npc, playerText);
    };
  }

  // Hook into updateNPCs so escort & hands-up animation run smoothly every frame
  if (typeof updateNPCs === "function") {
    const origUpdateNPCs = updateNPCs;
    window.updateNPCs = function (dt) {
      origUpdateNPCs(dt);
      updateArrestAndEscort(dt);
    };
  }
})();
/* ============================================================================
   SCP CONTAINMENT FAILURE - ENGINE PART 4 (STANDALONE ADD-ON)
   Firearms & Shooting System (glock16, deagle, P90, Ammo, Reload [R], Tracers)
   Paste this at the very bottom of script.js (after Part 1, Part 2, and Part 3)
   ============================================================================ */

(function initFirearmsAndShootingModule() {
  const WEAPON_SPECS = {
    "glock16": {
      label: "Glock-16",
      damage: 26,
      fireRate: 0.24,      // seconds between shots (semi-auto)
      auto: false,
      magSize: 17,
      reloadTime: 1.4,
      ammoType: "302cal_ammo",
      ammoPerBox: 34,
      spread: 0.012,
      range: 85,
      recoil: 0.032,
      tracerColor: 0xfacc15
    },
    "deagle": {
      label: "Desert Eagle",
      damage: 62,
      fireRate: 0.45,
      auto: false,
      magSize: 7,
      reloadTime: 1.7,
      ammoType: "50cal_ammo",
      ammoPerBox: 21,
      spread: 0.018,
      range: 95,
      recoil: 0.075,
      tracerColor: 0xf97316
    },
    "P90": {
      label: "FN P90",
      damage: 21,
      fireRate: 0.085,     // rapid full-auto
      auto: true,
      magSize: 50,
      reloadTime: 2.1,
      ammoType: "302cal_ammo",
      ammoPerBox: 50,
      spread: 0.026,
      range: 75,
      recoil: 0.02,
      tracerColor: 0x38bdf8
    }
  };

  // Track magazine ammo per hotbar slot index
  const slotMagAmmo = {};
  let fireCooldownTimer = 0;
  let reloadTimer = 0;
  let reloadingSlot = -1;
  let isMouseTriggerHeld = false;
  const activeTracers = [];
  let muzzleLight = null;
  let muzzleFlashTimer = 0;
  let ammoHudBox = null;

  function isFirearm(itemName) {
    return !!WEAPON_SPECS[itemName];
  }

  function getMagForSlot(slotIdx, itemName) {
    const spec = WEAPON_SPECS[itemName];
    if (!spec) return 0;
    if (slotMagAmmo[slotIdx] === undefined) {
      slotMagAmmo[slotIdx] = spec.magSize;
    }
    return slotMagAmmo[slotIdx];
  }

  function countReserveAmmo(ammoType) {
    let boxes = 0;
    if (Array.isArray(hotbar_items)) {
      for (let i = 0; i < hotbar_items.length; i++) {
        if (hotbar_items[i] === ammoType) boxes++;
      }
    }
    if (Array.isArray(invetory)) {
      for (let i = 0; i < invetory.length; i++) {
        if (invetory[i] === ammoType) boxes++;
      }
    }
    return boxes;
  }

  function consumeOneAmmoBox(ammoType) {
    if (Array.isArray(hotbar_items)) {
      const hbIdx = hotbar_items.indexOf(ammoType);
      if (hbIdx !== -1) {
        hotbar_items[hbIdx] = null;
        return true;
      }
    }
    if (Array.isArray(invetory)) {
      const invIdx = invetory.indexOf(ammoType);
      if (invIdx !== -1) {
        invetory[invIdx] = null;
        return true;
      }
    }
    return false;
  }

  /* --------------------------------------------------------------------------
     1. AMMO & RELOAD HUD WIDGET
     -------------------------------------------------------------------------- */
  function ensureAmmoHUD() {
    if (ammoHudBox) return;
    ammoHudBox = document.createElement("div");
    ammoHudBox.id = "hud-ammo-widget";
    ammoHudBox.style.cssText =
      "position:fixed;bottom:20px;right:20px;background:rgba(12,15,20,0.88);border:1px solid #334155;" +
      "border-radius:8px;padding:10px 14px;font-family:'Segoe UI',sans-serif;color:#f8fafc;z-index:45;" +
      "min-width:165px;display:none;pointer-events:none;box-shadow:0 4px 16px rgba(0,0,0,0.5);";
    document.body.appendChild(ammoHudBox);
  }

  function updateAmmoHUD() {
    ensureAmmoHUD();
    const held = Array.isArray(hotbar_items) ? hotbar_items[item_held] : null;
    if (!isFirearm(held) || isMenuOpen || isDead) {
      ammoHudBox.style.display = "none";
      return;
    }

    const spec = WEAPON_SPECS[held];
    const curMag = getMagForSlot(item_held, held);
    const boxes = countReserveAmmo(spec.ammoType);
    const reserveRounds = boxes * spec.ammoPerBox;

    ammoHudBox.style.display = "block";
    if (reloadTimer > 0 && reloadingSlot === item_held) {
      ammoHudBox.innerHTML = `
        <div style="font-size:11px;color:#f97316;font-weight:bold;">${spec.label.toUpperCase()}</div>
        <div style="font-size:16px;font-weight:bold;color:#facc15;margin-top:2px;">RELOADING... ${reloadTimer.toFixed(1)}s</div>
      `;
    } else {
      const magColor = curMag === 0 ? "#ef4444" : (curMag <= Math.ceil(spec.magSize * 0.25) ? "#facc15" : "#4ade80");
      ammoHudBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;color:#94a3b8;font-weight:bold;">${spec.label.toUpperCase()}</span>
          <span style="font-size:10px;color:#64748b;">[R] Reload</span>
        </div>
        <div style="font-size:20px;font-weight:bold;margin-top:2px;">
          <span style="color:${magColor};">${curMag}</span>
          <span style="font-size:13px;color:#64748b;"> / ${spec.magSize}</span>
          <span style="font-size:12px;color:#38bdf8;margin-left:8px;">(+${reserveRounds})</span>
        </div>
      `;
    }
  }

  /* --------------------------------------------------------------------------
     2. MUZZLE FLASH, TRACERS & GUNSHOT ALERT
     -------------------------------------------------------------------------- */
  function spawnBulletTracer(startPos, endPos, colorHex) {
    if (typeof scene === "undefined") return;
    const points = [startPos.clone(), endPos.clone()];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    activeTracers.push({ line, life: 0.09, maxLife: 0.09 });
  }

  function spawnImpactSpark(pos, colorHex) {
    if (typeof scene === "undefined") return;
    const spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 6, 6),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    spark.position.copy(pos);
    scene.add(spark);
    setTimeout(() => {
      scene.remove(spark);
      if (spark.geometry) spark.geometry.dispose();
    }, 90);
  }

  function triggerMuzzleFlash(colorHex) {
    if (typeof cameraHolder === "undefined") return;
    if (!muzzleLight) {
      muzzleLight = new THREE.PointLight(colorHex, 0, 9);
      muzzleLight.position.set(0.26, -0.18, -0.85);
      cameraHolder.add(muzzleLight);
    }
    muzzleLight.color.setHex(colorHex);
    muzzleLight.intensity = 3.2;
    muzzleFlashTimer = 0.05;
  }

  function alertNearbyGuardsToGunfire() {
    if (!Array.isArray(activeNPCs)) return;
    if (Player !== "classD" && Player !== "civilian" && Player !== "CI" && Player !== "deltacommand") return;
    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (npc.isDead || npc.role !== "guard") continue;
      const dist = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
      if (dist <= 26.0) {
        npc.hostile = true;
        npc.followPlayer = false;
        npc.timedFollowTimer = 0;
        npc.timedStayTimer = 0;
        npc.objective = "terminate_classD";
        npc.thought = "Gunshots heard! Engaging shooter!";
      }
    }
  }

  /* --------------------------------------------------------------------------
     3. SHOOTING & RELOADING LOGIC
     -------------------------------------------------------------------------- */
  function startReloadWeapon() {
    if (isDead || isMenuOpen || reloadTimer > 0) return;
    const held = hotbar_items[item_held];
    const spec = WEAPON_SPECS[held];
    if (!spec) return;

    const curMag = getMagForSlot(item_held, held);
    if (curMag >= spec.magSize) return;
    if (countReserveAmmo(spec.ammoType) <= 0) return;

    reloadTimer = spec.reloadTime;
    reloadingSlot = item_held;
    updateAmmoHUD();
  }
  window.startReloadWeapon = startReloadWeapon;

  function fireEquippedWeapon() {
    if (isDead || isMenuOpen || activeChatNPC || activeLootNPC || isInventoryOpen) return;
    if (typeof isHandsUp !== "undefined" && isHandsUp) return;

    const held = hotbar_items[item_held];
    const spec = WEAPON_SPECS[held];
    if (!spec) return;
    if (fireCooldownTimer > 0 || reloadTimer > 0) return;

    const curMag = getMagForSlot(item_held, held);
    if (curMag <= 0) {
      startReloadWeapon();
      return;
    }

    // Consume 1 round & apply cooldown/recoil
    slotMagAmmo[item_held] = curMag - 1;
    fireCooldownTimer = spec.fireRate;
    playerPitch = Math.min(Math.PI / 2.1, playerPitch + spec.recoil);

    if (typeof heldItemViewGroup !== "undefined") {
      heldItemViewGroup.position.z = -0.36;
      heldItemViewGroup.rotation.x = 0.22;
    }

    triggerMuzzleFlash(spec.tracerColor);
    alertNearbyGuardsToGunfire();

    // Calculate ray from camera with weapon spread
    const raycaster = new THREE.Raycaster();
    const spreadX = (Math.random() - 0.5) * spec.spread;
    const spreadY = (Math.random() - 0.5) * spec.spread;
    raycaster.setFromCamera(new THREE.Vector2(spreadX, spreadY), camera);
    raycaster.far = spec.range;

    // World muzzle origin for visual tracer
    const muzzleWorld = new THREE.Vector3(0.24, -0.18, -0.78);
    if (typeof cameraHolder !== "undefined") {
      cameraHolder.localToWorld(muzzleWorld);
    } else {
      muzzleWorld.copy(raycaster.ray.origin);
    }

    let closestDist = spec.range;
    let hitPoint = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, spec.range);
    let hitNPC = null;

    // 1. Check wall/map collider intersections
    const rayHit = new THREE.Vector3();
    if (Array.isArray(window.mapColliders)) {
      for (let i = 0; i < window.mapColliders.length; i++) {
        const c = window.mapColliders[i];
        if (!c.object || !c.object.visible) continue;
        if (raycaster.ray.intersectBox(c.box, rayHit)) {
          const d = raycaster.ray.origin.distanceTo(rayHit);
          if (d < closestDist) {
            closestDist = d;
            hitPoint.copy(rayHit);
          }
        }
      }
    }

    // 2. Check NPC bounding-box intersections
    const npcBox = new THREE.Box3();
    const npcMin = new THREE.Vector3();
    const npcMax = new THREE.Vector3();
    if (Array.isArray(activeNPCs)) {
      for (let i = 0; i < activeNPCs.length; i++) {
        const npc = activeNPCs[i];
        if (npc.isDead || !npc.group) continue;
        const p = npc.group.position;
        npcMin.set(p.x - 0.38, p.y, p.z - 0.38);
        npcMax.set(p.x + 0.38, p.y + 1.82, p.z + 0.38);
        npcBox.set(npcMin, npcMax);

        if (raycaster.ray.intersectBox(npcBox, rayHit)) {
          const d = raycaster.ray.origin.distanceTo(rayHit);
          if (d < closestDist) {
            closestDist = d;
            hitPoint.copy(rayHit);
            hitNPC = npc;
          }
        }
      }
    }

    spawnBulletTracer(muzzleWorld, hitPoint, spec.tracerColor);

    if (hitNPC) {
      spawnImpactSpark(hitPoint, 0xef4444);
      const isHeadshot = hitPoint.y >= hitNPC.group.position.y + 1.42;
      const finalDamage = isHeadshot ? Math.round(spec.damage * 1.75) : spec.damage;

      hitNPC.health = Math.max(0, hitNPC.health - finalDamage);
      if (hitNPC.role === "guard" && typeof alertGuardsInLineOfSight === "function") {
        alertGuardsInLineOfSight(hitNPC);
      } else {
        hitNPC.objective = "avoid_guards";
        hitNPC.thought = "I've been shot!";
      }

      if (hitNPC.health <= 0 && typeof defeatNPC === "function") {
        defeatNPC(hitNPC);
      }
    } else if (closestDist < spec.range) {
      spawnImpactSpark(hitPoint, 0xfbbf24);
    }

    updateAmmoHUD();
  }
  window.fireEquippedWeapon = fireEquippedWeapon;

  function updateFirearms(dt) {
    if (fireCooldownTimer > 0) fireCooldownTimer = Math.max(0, fireCooldownTimer - dt);

    if (muzzleFlashTimer > 0) {
      muzzleFlashTimer -= dt;
      if (muzzleFlashTimer <= 0 && muzzleLight) muzzleLight.intensity = 0;
    }

    // Recover viewmodel recoil rotation smoothly
    if (typeof heldItemViewGroup !== "undefined" && heldItemViewGroup.visible) {
      heldItemViewGroup.rotation.x += (0 - heldItemViewGroup.rotation.x) * Math.min(1, dt * 14);
    }

    // Handle active reload countdown
    if (reloadTimer > 0) {
      if (item_held !== reloadingSlot) {
        reloadTimer = 0;
        reloadingSlot = -1;
      } else {
        reloadTimer -= dt;
        if (reloadTimer <= 0) {
          reloadTimer = 0;
          const held = hotbar_items[item_held];
          const spec = WEAPON_SPECS[held];
          if (spec && consumeOneAmmoBox(spec.ammoType)) {
            slotMagAmmo[item_held] = spec.magSize;
            if (typeof updatePlayerHUD === "function") updatePlayerHUD();
          }
          reloadingSlot = -1;
        }
      }
    }

    // Full-auto fire while holding left mouse button
    const held = Array.isArray(hotbar_items) ? hotbar_items[item_held] : null;
    if (isMouseTriggerHeld && held && WEAPON_SPECS[held] && WEAPON_SPECS[held].auto) {
      fireEquippedWeapon();
    }

    // Fade & clean up bullet tracers
    for (let i = activeTracers.length - 1; i >= 0; i--) {
      const tr = activeTracers[i];
      tr.life -= dt;
      if (tr.life <= 0) {
        scene.remove(tr.line);
        if (tr.line.geometry) tr.line.geometry.dispose();
        if (tr.line.material) tr.line.material.dispose();
        activeTracers.splice(i, 1);
      } else {
        tr.line.material.opacity = tr.life / tr.maxLife;
      }
    }

    updateAmmoHUD();
  }

  /* --------------------------------------------------------------------------
     4. INPUT HOOKS (LEFT CLICK FIRE, [R] RELOAD) & FRAME LOOP HOOK
     -------------------------------------------------------------------------- */
  window.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    isMouseTriggerHeld = true;
    if (typeof canvas !== "undefined" && document.pointerLockElement === canvas) {
      const held = Array.isArray(hotbar_items) ? hotbar_items[item_held] : null;
      if (isFirearm(held)) {
        fireEquippedWeapon();
      }
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button === 0) isMouseTriggerHeld = false;
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyR") {
      if (typeof activeChatNPC !== "undefined" && activeChatNPC) return;
      if (!isDead && !isMenuOpen) startReloadWeapon();
    }
  });

  if (typeof updateNPCs === "function") {
    const prevUpdateNPCs = window.updateNPCs;
    window.updateNPCs = function (dt) {
      prevUpdateNPCs(dt);
      updateFirearms(dt);
    };
  }
})();

init();
