let Player_X = 0, Player_Y = 0, Player_Z = 0, X_Dir = 0, Y_Dir = 0, Z_dir = 0;
let item_held = 0, controlls = "PC";
const AllExsistingItems = ["fists", "mop", "OmniCard", "level6card", "level5card", "level4card", "level3card", "level2card", "level1card", "glock16", "deagle", "50cal_ammo", "302cal_ammo", "medkit", "bandage", "scp-207", "scp-500", "scp-500-1", "vial", "008stained_vial", "P90", "pizza", "water", "MRE", "eye_drops", "SCRAMBLE_goggles", "coffee-beans", "axe", "tatical-vest", "tatical-helmet", "hardhat", "glass-shiv"];
const ITEM_POINTS = { "fists": 0, "50cal_ammo": 1, "302cal_ammo": 1, "vial": 1, "008stained_vial": 1, "coffee-beans": 1, "scp-500-1": 1, "OmniCard": 2, "level6card": 2, "level5card": 2, "level4card": 2, "level3card": 2, "level2card": 2, "level1card": 2, "bandage": 2, "scp-500": 2, "eye_drops": 2, "glass-shiv": 2, "glock16": 3, "deagle": 3, "medkit": 3, "scp-207": 3, "pizza": 3, "water": 3, "MRE": 3, "SCRAMBLE_goggles": 3, "hardhat": 3, "mop": 4, "P90": 4, "axe": 4, "tatical-vest": 4, "tatical-helmet": 4 };
const MAX_HOTBAR_POINTS = 21;
const EFFECT_TYPES = { "Wet_Eyes": { "time": 20, "type": "good", "stages": 1 }, "Scp008": { "time": 120, "type": "bad", "stages": 5 }, "bleeding_out": { "time": 80, "type": "bad", "stages": 2 }, "drunk": { "time": 50, "type": "mid", "stages": 3 }, "mewing": { "time": 5, "type": "rizz", "stages": 1 }, "blind": { "time": 240, "type": "bad", "stages": 1 }, "furryifying": { "time": 300, "type": "bad", "stages": 4 }, "forgetting_amnethic": { "time": 30, "type": "bad", "stages": 2 }, "remember_Mnethic": { "time": 25, "type": "good", "stages": 1 } };

let Player = "classD";
let hotbar_items = ["fists", "mop", "glass-shiv", null, null, null, null];
let invetory = new Array(15).fill(null);
let blink_timer = 6000;
const BLINK_MAX = 6000;
let isBlinking = false, health = 100, stamnia = 100, isDead = false, active_effects = [], current_map = "CDCZ";
let expanded_pack = false, hunger_thirst_decay_rate_PF = 0, showing_expanded = false, hunger = 100, thirst = 100;
let fps = 60, startTime = Date.now(), lastFrameTime = performance.now(), processPriority = "medium";

const STORAGE_KEY = "SCP_CF_SAVE_DATA_V1";
let playerSave = { level: 0, xp: 0, selectedRole: "classD", hairStyle: "short" };

function loadPlayerSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      playerSave.level = Number.isFinite(parsed.level) ? parsed.level : 0;
      playerSave.xp = Number.isFinite(parsed.xp) ? parsed.xp : 0;
      playerSave.selectedRole = parsed.selectedRole || "classD";
      playerSave.hairStyle = parsed.hairStyle || "short";
    }
  } catch (e) {}
}
function writePlayerSave() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(playerSave)); } catch (e) {}
}
function addPlayerXP(amount) {
  playerSave.xp += amount;
  let xpNeeded = (playerSave.level + 1) * 100;
  while (playerSave.xp >= xpNeeded) {
    playerSave.xp -= xpNeeded;
    playerSave.level += 1;
    xpNeeded = (playerSave.level + 1) * 100;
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

const canvas = document.getElementById("ThreeCanvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1015);
scene.fog = new THREE.FogExp2(0x0d1015, 0.028);

const camera = new THREE.PerspectiveCamera(78, window.innerWidth / window.innerHeight, 0.05, 500);
const cameraHolder = new THREE.Group();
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

function registerCollider(object3D, dynamic = true) {
  if (!object3D) return;
  const box = new THREE.Box3().setFromObject(object3D);
  window.mapColliders.push({ object: object3D, box: box, dynamic: dynamic });
}
window.registerCollider = registerCollider;

function registerWaypoint(name, x, y, z, tag = "patrol") {
  window.mapWaypoints.push({ name: name, pos: new THREE.Vector3(x, y, z), tag: tag });
}
window.registerWaypoint = registerWaypoint;

const PLAYER_COLLIDER = { radius: 0.35, standingHeight: 1.80, crouchingHeight: 1.35, currentHeight: 1.80, stepHeight: 0.35, box: new THREE.Box3(), isGrounded: true };

function updatePlayerColliderBox() {
  const r = PLAYER_COLLIDER.radius, h = PLAYER_COLLIDER.currentHeight;
  PLAYER_COLLIDER.box.min.set(Player_X - r, Player_Y, Player_Z - r);
  PLAYER_COLLIDER.box.max.set(Player_X + r, Player_Y + h, Player_Z + r);
}
function syncDynamicMapColliders() {
  for (let i = 0; i < window.mapColliders.length; i++) {
    const entry = window.mapColliders[i];
    if (entry.dynamic && entry.object && entry.object.parent) entry.box.setFromObject(entry.object);
  }
}
function resolveHorizontalCollisions() {
  updatePlayerColliderBox();
  for (let i = 0; i < window.mapColliders.length; i++) {
    const entry = window.mapColliders[i];
    if (!entry.object || !entry.object.visible) continue;
    const obs = entry.box;
    if (!PLAYER_COLLIDER.box.intersectsBox(obs)) continue;
    if (obs.max.y <= Player_Y + PLAYER_COLLIDER.stepHeight) continue;
    if (obs.min.y >= Player_Y + PLAYER_COLLIDER.currentHeight - 0.05) continue;
    const overlapLeft = PLAYER_COLLIDER.box.max.x - obs.min.x, overlapRight = obs.max.x - PLAYER_COLLIDER.box.min.x;
    const overlapFront = PLAYER_COLLIDER.box.max.z - obs.min.z, overlapBack = obs.max.z - PLAYER_COLLIDER.box.min.z;
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapFront, overlapBack);
    if (minOverlap === overlapLeft) Player_X -= overlapLeft;
    else if (minOverlap === overlapRight) Player_X += overlapRight;
    else if (minOverlap === overlapFront) Player_Z -= overlapFront;
    else if (minOverlap === overlapBack) Player_Z += overlapBack;
    updatePlayerColliderBox();
  }
}
function resolveVerticalCollisions() {
  updatePlayerColliderBox();
  let groundY = 0;
  for (let i = 0; i < window.mapColliders.length; i++) {
    const entry = window.mapColliders[i];
    if (!entry.object || !entry.object.visible) continue;
    const obs = entry.box;
    const xzOverlap = PLAYER_COLLIDER.box.max.x > obs.min.x + 0.02 && PLAYER_COLLIDER.box.min.x < obs.max.x - 0.02 && PLAYER_COLLIDER.box.max.z > obs.min.z + 0.02 && PLAYER_COLLIDER.box.min.z < obs.max.z - 0.02;
    if (!xzOverlap) continue;
    if (obs.max.y <= Player_Y + PLAYER_COLLIDER.stepHeight && obs.max.y > groundY) groundY = obs.max.y;
    if (velocityY > 0 && PLAYER_COLLIDER.box.max.y > obs.min.y && PLAYER_COLLIDER.box.min.y < obs.min.y) {
      Player_Y = obs.min.y - PLAYER_COLLIDER.currentHeight;
      velocityY = 0;
    }
  }
  if (Player_Y <= groundY) {
    Player_Y = groundY;
    velocityY = 0;
    PLAYER_COLLIDER.isGrounded = true;
  } else {
    PLAYER_COLLIDER.isGrounded = false;
  }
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
  if (playerRig) {
    playerRig.root.position.set(Player_X, Player_Y, Player_Z);
    playerRig.root.rotation.y = playerYaw;
  }
}
window.setPlayerPosition = setPlayerPosition;

const rig = [];
function buildFaceMesh(headGroup, skinMat, hairMat) {
  const faceGroup = new THREE.Group();
  faceGroup.name = "FaceMesh";
  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.032, 0.045), skinMat);
  browRidge.position.set(0, 0.035, 0.095);
  faceGroup.add(browRidge);
  const cheekGeo = new THREE.SphereGeometry(0.038, 10, 10);
  const leftCheek = new THREE.Mesh(cheekGeo, skinMat); leftCheek.position.set(-0.056, -0.015, 0.088);
  const rightCheek = new THREE.Mesh(cheekGeo, skinMat); rightCheek.position.set(0.056, -0.015, 0.088);
  faceGroup.add(leftCheek, rightCheek);
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.058, 0.085, 12), skinMat); jaw.position.set(0, -0.075, 0.02);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), skinMat); chin.position.set(0, -0.102, 0.068);
  faceGroup.add(jaw, chin);
  const earGeo = new THREE.BoxGeometry(0.022, 0.055, 0.035);
  const leftEar = new THREE.Mesh(earGeo, skinMat); leftEar.position.set(-0.105, 0.0, -0.005);
  const rightEar = new THREE.Mesh(earGeo, skinMat); rightEar.position.set(0.105, 0.0, -0.005);
  faceGroup.add(leftEar, rightEar);
  const browGeo = new THREE.BoxGeometry(0.046, 0.012, 0.018);
  const leftBrow = new THREE.Mesh(browGeo, hairMat); leftBrow.position.set(-0.044, 0.046, 0.112); leftBrow.rotation.z = -0.08;
  const rightBrow = new THREE.Mesh(browGeo, hairMat); rightBrow.position.set(0.044, 0.046, 0.112); rightBrow.rotation.z = 0.08;
  faceGroup.add(leftBrow, rightBrow);
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xf8f9fa }), irisMat = new THREE.MeshBasicMaterial({ color: 0x2b4c6f }), pupilMat = new THREE.MeshBasicMaterial({ color: 0x090a0d });
  [-0.044, 0.044].forEach((eyeX) => {
    const eyeSocket = new THREE.Group(); eyeSocket.position.set(eyeX, 0.018, 0.102);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 12), scleraMat); sclera.scale.set(1.15, 0.85, 0.7);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), irisMat); iris.position.set(0, 0, 0.011);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), pupilMat); pupil.position.set(0, 0, 0.017);
    eyeSocket.add(sclera, iris, pupil);
    faceGroup.add(eyeSocket);
  });
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.055, 0.032), skinMat); noseBridge.position.set(0, -0.005, 0.11); noseBridge.rotation.x = -0.18;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), skinMat); noseTip.position.set(0, -0.032, 0.122);
  faceGroup.add(noseBridge, noseTip);
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xb56565, roughness: 0.7 });
  const upperLip = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.012, 0.022), lipMat); upperLip.position.set(0, -0.064, 0.106);
  const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.013, 0.022), lipMat); lowerLip.position.set(0, -0.076, 0.103);
  faceGroup.add(upperLip, lowerLip);
  headGroup.add(faceGroup);
  return faceGroup;
}

function buildHairMesh(headGroup, style, hairMat) {
  const hairGroup = new THREE.Group();
  hairGroup.name = "HairMesh";
  if (style === "bald") { headGroup.add(hairGroup); return hairGroup; }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.114, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  cap.position.set(0, 0.012, -0.008);
  hairGroup.add(cap);
  const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.14, 0.08), hairMat);
  backHair.position.set(0, -0.01, -0.085);
  hairGroup.add(backHair);
  const sideburnGeo = new THREE.BoxGeometry(0.024, 0.08, 0.05);
  const leftBurn = new THREE.Mesh(sideburnGeo, hairMat); leftBurn.position.set(-0.104, 0.01, 0.02);
  const rightBurn = new THREE.Mesh(sideburnGeo, hairMat); rightBurn.position.set(0.104, 0.01, 0.02);
  hairGroup.add(leftBurn, rightBurn);
  if (style === "short") {
    const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.032, 0.05), hairMat);
    fringe.position.set(0, 0.088, 0.078); fringe.rotation.x = 0.22;
    hairGroup.add(fringe);
  } else if (style === "spiky") {
    const spikeGeo = new THREE.ConeGeometry(0.032, 0.095, 6);
    [[0, 0.14, 0.03, 0.25, 0], [-0.055, 0.13, 0.02, 0.2, 0.25], [0.055, 0.13, 0.02, 0.2, -0.25], [0, 0.145, -0.035, -0.2, 0], [-0.06, 0.125, -0.04, -0.15, 0.3], [0.06, 0.125, -0.04, -0.15, -0.3]].forEach(([sx, sy, sz, rx, rz]) => {
      const spike = new THREE.Mesh(spikeGeo, hairMat);
      spike.position.set(sx, sy, sz); spike.rotation.set(rx, 0, rz);
      hairGroup.add(spike);
    });
  } else if (style === "long") {
    const longBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.27, 0.075), hairMat); longBack.position.set(0, -0.09, -0.09);
    const leftLock = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.065), hairMat); leftLock.position.set(-0.105, -0.06, 0.015);
    const rightLock = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.065), hairMat); rightLock.position.set(0.105, -0.06, 0.015);
    hairGroup.add(longBack, leftLock, rightLock);
  }
  headGroup.add(hairGroup);
  return hairGroup;
}

function buildRoleEquipment(parts, cfg) {
  const gear = cfg.gear || {};
  const gearGroup = new THREE.Group();
  gearGroup.name = "RoleEquipment";
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.45, metalness: 0.4 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0x232830, roughness: 0.35, metalness: 0.55 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0d1b2a, roughness: 0.1, metalness: 0.9, transparent: true, opacity: 0.85 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x7a828e, roughness: 0.3, metalness: 0.85 });
  const nvgGlowMat = new THREE.MeshBasicMaterial({ color: 0x39ff14 });

  if (gear.vest) {
    const vestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.34, 0.25), armorMat); vestMesh.position.set(0, 0.16, 0); parts.torso3.add(vestMesh);
    const pouchGeo = new THREE.BoxGeometry(0.075, 0.11, 0.045);
    [-0.11, 0, 0.11].forEach((px) => { const pouch = new THREE.Mesh(pouchGeo, armorMat); pouch.position.set(px, 0.09, 0.135); parts.torso3.add(pouch); });
    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.12, 0.04), metalMat); radio.position.set(-0.15, 0.24, 0.125);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), armorMat); antenna.position.set(-0.15, 0.36, 0.125);
    parts.torso3.add(radio, antenna);
  }
  if (gear.heavyArmor) {
    const collarArmor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.07, 12), armorMat); collarArmor.position.set(0, 0.34, 0); parts.torso3.add(collarArmor);
    const groinGuard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), armorMat); groinGuard.position.set(0, -0.04, 0.02); parts.torso1.add(groinGuard);
  }
  if (gear.shoulderPads) {
    const padGeo = new THREE.SphereGeometry(0.088, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6);
    const leftPad = new THREE.Mesh(padGeo, armorMat); leftPad.position.set(-0.015, 0.02, 0); leftPad.rotation.z = 0.25; parts.leftArm.seg1.add(leftPad);
    const rightPad = new THREE.Mesh(padGeo, armorMat); rightPad.position.set(0.015, 0.02, 0); rightPad.rotation.z = -0.25; parts.rightArm.seg1.add(rightPad);
  }
  if (gear.belt) {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.065, 0.225), armorMat); belt.position.set(0, 0.06, 0);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.02), metalMat); buckle.position.set(0, 0.06, 0.118);
    parts.torso1.add(belt, buckle);
  }
  if (gear.holster) {
    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.072, 0.04, 12), armorMat); strap.position.set(0, -0.14, 0);
    const holsterBox = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.17, 0.11), armorMat); holsterBox.position.set(0.085, -0.15, 0.01);
    const gunGrip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.08, 0.045), metalMat); gunGrip.position.set(0.085, -0.06, -0.02); gunGrip.rotation.x = -0.3;
    parts.rightLeg.seg1.add(strap, holsterBox, gunGrip);
  }
  if (gear.kneePads) {
    const kneeGeo = new THREE.BoxGeometry(0.095, 0.09, 0.045);
    const leftKnee = new THREE.Mesh(kneeGeo, armorMat); leftKnee.position.set(0, -0.02, 0.065); parts.leftLeg.seg2.add(leftKnee);
    const rightKnee = new THREE.Mesh(kneeGeo, armorMat); rightKnee.position.set(0, -0.02, 0.065); parts.rightLeg.seg2.add(rightKnee);
  }
  if (gear.helmet) {
    if (parts.hairMesh) parts.hairMesh.visible = false;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), helmetMat); dome.position.set(0, 0.018, -0.005); parts.head.add(dome);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.25), helmetMat); rim.position.set(0, 0.032, -0.01); parts.head.add(rim);
    if (gear.visor) { const visor = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.075, 0.06), visorMat); visor.position.set(0, 0.018, 0.105); parts.head.add(visor); }
    if (gear.nvg) {
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), metalMat); mount.position.set(0, 0.095, 0.115);
      const tubeL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 10), armorMat); tubeL.rotation.x = Math.PI / 2; tubeL.position.set(-0.028, 0.075, 0.135);
      const lensL = new THREE.Mesh(new THREE.CircleGeometry(0.013, 10), nvgGlowMat); lensL.position.set(-0.028, 0.075, 0.171);
      const tubeR = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 10), armorMat); tubeR.rotation.x = Math.PI / 2; tubeR.position.set(0.028, 0.075, 0.135);
      const lensR = new THREE.Mesh(new THREE.CircleGeometry(0.013, 10), nvgGlowMat); lensR.position.set(0.028, 0.075, 0.171);
      parts.head.add(mount, tubeL, lensL, tubeR, lensR);
    }
  }
  if (gear.beret) {
    const beretMat = new THREE.MeshStandardMaterial({ color: gear.beret, roughness: 0.8 });
    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.045, 16), beretMat); beret.position.set(0.015, 0.105, 0); beret.rotation.z = -0.22;
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.01), new THREE.MeshBasicMaterial({ color: 0xd4af37 })); badge.position.set(-0.04, 0.095, 0.105);
    parts.head.add(beret, badge);
  }
  if (gear.hazmatHood) {
    if (parts.hairMesh) parts.hairMesh.visible = false;
    const hazMat = new THREE.MeshStandardMaterial({ color: 0xd4a817, roughness: 0.4 });
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 16), hazMat); hood.position.set(0, 0.005, 0);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.05), visorMat); shield.position.set(0, 0.015, 0.115);
    parts.head.add(hood, shield);
  }
  if (gear.gasMask) {
    const maskBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.07), armorMat); maskBody.position.set(0, -0.045, 0.115);
    const filterGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.045, 12);
    const filterL = new THREE.Mesh(filterGeo, metalMat); filterL.rotation.x = Math.PI / 2; filterL.position.set(-0.045, -0.055, 0.145);
    const filterR = new THREE.Mesh(filterGeo, metalMat); filterR.rotation.x = Math.PI / 2; filterR.position.set(0.045, -0.055, 0.145);
    parts.head.add(maskBody, filterL, filterR);
  }
  if (gear.airTank) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.38, 12), metalMat); tank.position.set(0, 0.16, -0.17); parts.torso3.add(tank);
  }
  if (gear.labCoat) {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.75 });
    const coatSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.28, 0.22), coatMat); coatSkirt.position.set(0, -0.02, 0);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.015), new THREE.MeshStandardMaterial({ color: 0x1f3a52 })); tie.position.set(0, 0.18, 0.112);
    parts.torso1.add(coatSkirt); parts.torso3.add(tie);
  }
  if (gear.suitCoat) {
    const suitMat = new THREE.MeshStandardMaterial({ color: gear.suitCoat, roughness: 0.6 });
    const jacketSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.365, 0.22, 0.215), suitMat); jacketSkirt.position.set(0, 0.0, 0);
    const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.012), new THREE.MeshBasicMaterial({ color: 0xffffff })); shirtFront.position.set(0, 0.19, 0.108);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.21, 0.016), new THREE.MeshStandardMaterial({ color: gear.tieColor || 0x8b1e1e })); tie.position.set(0, 0.18, 0.113);
    parts.torso1.add(jacketSkirt); parts.torso3.add(shirtFront, tie);
  }
  if (gear.glasses) {
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 0.008), frameMat); leftLens.position.set(-0.044, 0.018, 0.122);
    const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 0.008), frameMat); rightLens.position.set(0.044, 0.018, 0.122);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.006, 0.008), frameMat); bridge.position.set(0, 0.022, 0.122);
    parts.head.add(leftLens, rightLens, bridge);
  }
  if (gear.idBadge) {
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.01), new THREE.MeshStandardMaterial({ color: gear.idBadge, emissive: gear.idBadge, emissiveIntensity: 0.3 }));
    badge.position.set(0.11, 0.21, 0.115); parts.torso3.add(badge);
  }
  if (gear.collar) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.045, 12), armorMat); collar.position.set(0, 0.02, 0);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2200 })); led.position.set(0, 0.02, 0.076);
    parts.neck1.add(collar, led);
    const cuffGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.03, 10);
    parts.leftArm.seg3.add(new THREE.Mesh(cuffGeo, metalMat));
    parts.rightArm.seg3.add(new THREE.Mesh(cuffGeo, metalMat));
  }
  if (gear.backpack) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.14), new THREE.MeshStandardMaterial({ color: 0x3d4856, roughness: 0.85 }));
    pack.position.set(0, 0.16, -0.16); parts.torso3.add(pack);
  }
  return gearGroup;
}

function createCharacterRig(roleKey = "classD", hairStyle = "short", isLocalPlayer = false) {
  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG["classD"];
  const root = new THREE.Group();
  root.name = `CharacterRig_${roleKey}`;
  const shirtMat = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: cfg.pants, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });

  const torso1 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.21), pantsMat); torso1.position.set(0, 0.92, 0); torso1.castShadow = true; root.add(torso1);
  const torso2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.19), shirtMat); torso2.position.set(0, 0.20, 0); torso2.castShadow = true; torso1.add(torso2);
  const torso3 = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.28, 0.22), shirtMat); torso3.position.set(0, 0.25, 0); torso3.castShadow = true; torso2.add(torso3);
  const neck1 = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.06, 10), skinMat); neck1.position.set(0, 0.17, 0); torso3.add(neck1);
  const neck2 = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.06, 10), skinMat); neck2.position.set(0, 0.06, 0); neck1.add(neck2);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 16, 16), skinMat); head.scale.set(0.94, 1.08, 0.98); head.position.set(0, 0.135, 0.005); head.castShadow = true; neck2.add(head);

  const faceMesh = buildFaceMesh(head, skinMat, hairMat);
  const hairMesh = buildHairMesh(head, hairStyle, hairMat);

  function createArm(side) {
    const shoulder = new THREE.Group(); shoulder.position.set(side * 0.235, 0.11, 0); torso3.add(shoulder);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.26, 10), shirtMat); upperArm.position.set(0, -0.13, 0); upperArm.castShadow = true; shoulder.add(upperArm);
    const elbow = new THREE.Group(); elbow.position.set(0, -0.13, 0); upperArm.add(elbow);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.24, 10), skinMat); forearm.position.set(0, -0.12, 0); forearm.castShadow = true; elbow.add(forearm);
    const wrist = new THREE.Group(); wrist.position.set(0, -0.12, 0); forearm.add(wrist);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.08, 0.075), skinMat); palm.position.set(0, -0.04, 0); wrist.add(palm);
    const fingers = [];
    [{ x: 0, y: -0.085, z: 0.026, len: 0.055 }, { x: 0, y: -0.085, z: 0.009, len: 0.062 }, { x: 0, y: -0.085, z: -0.009, len: 0.058 }, { x: 0, y: -0.085, z: -0.026, len: 0.046 }, { x: side * -0.015, y: -0.045, z: 0.044, len: 0.042 }].forEach((f) => {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.006, f.len, 6), skinMat);
      finger.position.set(f.x, f.y - f.len / 2, f.z); palm.add(finger); fingers.push(finger);
    });
    return { shoulder, seg1: upperArm, elbow, seg2: forearm, wrist, seg3: palm, fingers };
  }

  function createLeg(side) {
    const hip = new THREE.Group(); hip.position.set(side * 0.095, -0.09, 0); torso1.add(hip);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.062, 0.40, 10), pantsMat); thigh.position.set(0, -0.20, 0); thigh.castShadow = true; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.set(0, -0.20, 0); thigh.add(knee);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.38, 10), pantsMat); shin.position.set(0, -0.19, 0); shin.castShadow = true; knee.add(shin);
    const ankle = new THREE.Group(); ankle.position.set(0, -0.19, 0); shin.add(ankle);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.21), shoeMat); foot.position.set(0, -0.03, 0.045); foot.castShadow = true; ankle.add(foot);
    return { hip, seg1: thigh, knee, seg2: shin, ankle, seg3: foot };
  }

  const leftArm = createArm(-1), rightArm = createArm(1), leftLeg = createLeg(-1), rightLeg = createLeg(1);
  const parts = { root, torso1, torso2, torso3, neck1, neck2, head, faceMesh, hairMesh, leftArm, rightArm, leftLeg, rightLeg };
  parts.equipment = buildRoleEquipment(parts, cfg);

  if (isLocalPlayer) {
    neck2.visible = false;
    head.visible = false;
    torso3.material = new THREE.MeshBasicMaterial({ visible: false });
    leftArm.shoulder.rotation.x = -0.35; leftArm.elbow.rotation.x = -0.45;
    rightArm.shoulder.rotation.x = -0.35; rightArm.elbow.rotation.x = -0.45;
  }

  scene.add(root);
  rig.push(parts);
  return parts;
}

let playerRig = null;
function rebuildLocalPlayerRig() {
  if (playerRig && playerRig.root) {
    scene.remove(playerRig.root);
    const idx = rig.indexOf(playerRig);
    if (idx !== -1) rig.splice(idx, 1);
  }
  playerRig = createCharacterRig(Player, playerSave.hairStyle, true);
  playerRig.root.position.set(Player_X, Player_Y, Player_Z);
}

// First-Person Fists Viewmodel & Melee Combat
const fistsViewGroup = new THREE.Group();
fistsViewGroup.name = "FirstPersonFists";
const fistSkinMat = new THREE.MeshStandardMaterial({ color: 0xe0ac69, roughness: 0.65 });
const leftFistMesh = new THREE.Group();
const rightFistMesh = new THREE.Group();

function buildFistModel(targetGroup, side) {
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.11), fistSkinMat);
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 0.06), fistSkinMat);
  thumb.position.set(-side * 0.042, -0.015, -0.01);
  targetGroup.add(palm, thumb);
  for (let i = 0; i < 4; i++) {
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), fistSkinMat);
    knuckle.position.set((i - 1.5) * 0.02, 0.01, -0.055);
    targetGroup.add(knuckle);
  }
}
buildFistModel(leftFistMesh, -1);
buildFistModel(rightFistMesh, 1);
leftFistMesh.position.set(-0.24, -0.24, -0.42);
rightFistMesh.position.set(0.24, -0.24, -0.42);
fistsViewGroup.add(leftFistMesh, rightFistMesh);
camera.add(fistsViewGroup);

let punchAnimTimer = 0;
let punchHandSide = 1;
let punchCooldown = 0;

function hasLineOfSight(posA, posB) {
  const origin = new THREE.Vector3(posA.x, 1.45, posA.z);
  const target = new THREE.Vector3(posB.x, 1.45, posB.z);
  const dir = new THREE.Vector3().subVectors(target, origin);
  const dist = dir.length();
  if (dist <= 0.1) return true;
  dir.normalize();
  const ray = new THREE.Ray(origin, dir);
  const hitPt = new THREE.Vector3();
  for (let i = 0; i < window.mapColliders.length; i++) {
    const col = window.mapColliders[i];
    if (!col.object || !col.object.visible) continue;
    if (col.box.max.y <= 0.9) continue;
    if (ray.intersectBox(col.box, hitPt)) {
      if (origin.distanceTo(hitPt) < dist - 0.35) return false;
    }
  }
  return true;
}

function alertGuardsInLineOfSight(attackedGuard) {
  const playerPos = { x: Player_X, z: Player_Z };
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead || npc.role !== "guard") continue;
    const isTarget = npc === attackedGuard;
    const distToPlayer = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
    const distToGuard = attackedGuard ? Math.hypot(npc.group.position.x - attackedGuard.group.position.x, npc.group.position.z - attackedGuard.group.position.z) : 999;
    const seesPlayer = distToPlayer <= 22 && hasLineOfSight(npc.group.position, playerPos);
    const seesAlly = attackedGuard && distToGuard <= 22 && hasLineOfSight(npc.group.position, attackedGuard.group.position);

    if (isTarget || seesPlayer || seesAlly) {
      npc.hostile = true;
      npc.objective = "terminate_classD";
      npc.thought = "Hostile inmate! Engaging target!";
      npc.path = findAStarPath(npc.group.position, new THREE.Vector3(Player_X, 0, Player_Z));
      npc.pathIndex = 0;
    }
  }
}

function spawnDroppedKeycard(itemName, x, y, z) {
  const cardGroup = new THREE.Group();
  const cardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.012, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x1e40af, emissiveIntensity: 0.4, roughness: 0.3 })
  );
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.182, 0.014, 0.025),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  stripe.position.z = -0.025;
  cardGroup.add(cardMesh, stripe);
  cardGroup.position.set(x, y + 0.06, z);
  cardGroup.userData = {
    itemName: itemName,
    onInteract: () => {
      if (addItemToHotbar(itemName)) {
        mapContainer.remove(cardGroup);
        const idx = window.mapInteractables.indexOf(cardGroup);
        if (idx !== -1) window.mapInteractables.splice(idx, 1);
        const lIdx = window.droppedLoot.indexOf(cardGroup);
        if (lIdx !== -1) window.droppedLoot.splice(lIdx, 1);
        addPlayerXP(35);
      }
    }
  };
  mapContainer.add(cardGroup);
  window.mapInteractables.push(cardGroup);
  window.droppedLoot.push(cardGroup);
}

function defeatNPC(npc) {
  if (npc.isDead) return;
  npc.isDead = true;
  npc.hostile = false;
  npc.group.rotation.x = -Math.PI / 2;
  npc.group.position.y = 0.18;
  addPlayerXP(50);
  if (npc.role === "guard" && !npc.droppedLoot) {
    npc.droppedLoot = true;
    spawnDroppedKeycard("level2card", npc.group.position.x, 0, npc.group.position.z);
  }
}

function performMeleeAttack() {
  if (isMenuOpen || activeChatNPC || isDead || punchCooldown > 0) return;
  const equipped = hotbar_items[item_held];
  const isMelee = !equipped || equipped === "fists" || equipped === "mop" || equipped === "glass-shiv" || equipped === "axe";
  if (!isMelee) return;

  punchCooldown = 0.38;
  punchAnimTimer = 0.24;
  punchHandSide *= -1;

  const damage = equipped === "axe" ? 45 : (equipped === "glass-shiv" ? 34 : (equipped === "mop" ? 24 : 20));
  const reach = equipped === "mop" ? 2.7 : 2.2;
  const forwardX = -Math.sin(playerYaw);
  const forwardZ = -Math.cos(playerYaw);

  let hitNPC = null;
  let bestDist = reach;
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;
    const dx = npc.group.position.x - Player_X;
    const dz = npc.group.position.z - Player_Z;
    const dist = Math.hypot(dx, dz);
    if (dist > reach || dist < 0.01) continue;
    const dot = (dx / dist) * forwardX + (dz / dist) * forwardZ;
    if (dot > 0.55 && dist < bestDist) {
      bestDist = dist;
      hitNPC = npc;
    }
  }

  if (hitNPC) {
    hitNPC.health = Math.max(0, hitNPC.health - damage);
    hitNPC.group.position.x += forwardX * 0.25;
    hitNPC.group.position.z += forwardZ * 0.25;
    if (hitNPC.role === "guard") {
      alertGuardsInLineOfSight(hitNPC);
    } else {
      hitNPC.objective = "avoid_guards";
      hitNPC.thought = "Ouch! Stop hitting me!";
    }
    if (hitNPC.health <= 0) {
      defeatNPC(hitNPC);
    }
  }
}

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

function generateNPCThought(npc) {
  if (npc.hostile || npc.objective === "terminate_classD") return "Hostile target in sight! Terminating!";
  if (npc.effects.includes("bleeding_out")) return "I'm losing blood... need a bandage fast.";
  if (npc.effects.includes("Scp008")) return "My head is burning... everything feels blurry...";
  if (npc.effects.includes("drunk")) return "Whoa, the walls are spinning...";
  switch (npc.objective) {
    case "explore_hallway": return "Gotta keep moving and map out this sector.";
    case "inspect_door": return "Is this door locked? Need a keycard.";
    case "scavenge_loot": return "Checking corners for a keycard or medkit.";
    case "avoid_guards": return "Keep low, don't let security spot me.";
    case "socialize": return "Wonder if anyone knows a way out of here.";
    case "patrol_sector": return "All quiet on patrol. Watching Class-D movement.";
    case "check_checkpoint": return "Verifying keycard clearance at the blast door.";
    case "escort_duty": return "Maintaining perimeter security.";
    case "watch_classD": return "Eyes on the inmates. No funny business.";
    case "follow_player": return "Right behind you, lead the way!";
    default: return "Staying alert in Site-19.";
  }
}

function isGridCellBlocked(wx, wz, pad = 0.42) {
  const testMinX = wx - pad, testMaxX = wx + pad, testMinZ = wz - pad, testMaxZ = wz + pad;
  for (let i = 0; i < window.mapColliders.length; i++) {
    const obs = window.mapColliders[i].box;
    if (obs.max.y <= 0.35 || obs.min.y >= 1.7) continue;
    if (testMaxX > obs.min.x && testMinX < obs.max.x && testMaxZ > obs.min.z && testMinZ < obs.max.z) return true;
  }
  return false;
}

function findAStarPath(startPos, goalPos) {
  const step = 1.0, sx = Math.round(startPos.x / step), sz = Math.round(startPos.z / step), gx = Math.round(goalPos.x / step), gz = Math.round(goalPos.z / step);
  if (sx === gx && sz === gz) return [goalPos.clone()];
  const open = [{ x: sx, z: sz, g: 0, f: Math.hypot(gx - sx, gz - sz), parent: null }];
  const closed = new Set();
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let iterations = 0;
  while (open.length > 0 && iterations < 350) {
    iterations++;
    open.sort((a, b) => a.f - b.f);
    const current = open.shift();
    const key = `${current.x},${current.z}`;
    if (closed.has(key)) continue;
    closed.add(key);
    if (Math.abs(current.x - gx) <= 1 && Math.abs(current.z - gz) <= 1) {
      const path = [goalPos.clone()];
      let curr = current;
      while (curr && curr.parent) {
        path.unshift(new THREE.Vector3(curr.x * step, 0, curr.z * step));
        curr = curr.parent;
      }
      return path;
    }
    for (const [dx, dz, cost] of dirs) {
      const nx = current.x + dx, nz = current.z + dz, nKey = `${nx},${nz}`;
      if (closed.has(nKey) || isGridCellBlocked(nx * step, nz * step, 0.38)) continue;
      const gScore = current.g + cost;
      open.push({ x: nx, z: nz, g: gScore, f: gScore + Math.hypot(gx - nx, gz - nz), parent: current });
    }
  }
  return [goalPos.clone()];
}

function chooseNextNPCObjective(npc) {
  if (npc.isDead) return;
  if (npc.hostile || npc.objective === "terminate_classD") {
    npc.objective = "terminate_classD";
    npc.targetPos = new THREE.Vector3(Player_X, 0, Player_Z);
    npc.path = findAStarPath(npc.group.position, npc.targetPos);
    npc.pathIndex = 0;
    npc.objectiveTimer = 0.8;
    npc.thought = generateNPCThought(npc);
    return;
  }
  if (npc.followPlayer) {
    npc.objective = "follow_player";
    npc.targetPos = new THREE.Vector3(Player_X + (Math.random() - 0.5) * 2.2, 0, Player_Z + (Math.random() - 0.5) * 2.2);
    npc.path = findAStarPath(npc.group.position, npc.targetPos);
    npc.pathIndex = 0;
    npc.thought = generateNPCThought(npc);
    return;
  }
  const pool = NPC_OBJECTIVES[npc.role] || NPC_OBJECTIVES["classD"];
  npc.objective = pool[Math.floor(Math.random() * pool.length)];
  if (window.mapWaypoints.length > 0 && Math.random() < 0.7) {
    const wp = window.mapWaypoints[Math.floor(Math.random() * window.mapWaypoints.length)];
    npc.targetPos = wp.pos.clone();
  } else {
    const angle = Math.random() * Math.PI * 2, dist = 2.5 + Math.random() * 5.0;
    npc.targetPos = new THREE.Vector3(npc.group.position.x + Math.cos(angle) * dist, 0, npc.group.position.z + Math.sin(angle) * dist);
  }
  npc.path = findAStarPath(npc.group.position, npc.targetPos);
  npc.pathIndex = 0;
  npc.objectiveTimer = 5 + Math.random() * 6;
  npc.thought = generateNPCThought(npc);
}

function spawnNPC(roleKey = "classD", x = 0, y = 0, z = 0, options = {}) {
  const hairChoices = ["short", "spiky", "long", "bald"];
  const hair = options.hair || hairChoices[Math.floor(Math.random() * hairChoices.length)];
  const npcRig = createCharacterRig(roleKey, hair, false);
  npcRig.root.position.set(x, y, z);
  if (options.yaw !== undefined) npcRig.root.rotation.y = options.yaw;
  const prefix = NPC_ID_PREFIX[roleKey] || "NPC-";
  const npcId = options.name || `${prefix}${1000 + Math.floor(Math.random() * 8999)}`;
  const npcData = {
    id: npcId, role: roleKey, rig: npcRig, group: npcRig.root,
    health: options.health || 100, isDead: false, hostile: false, droppedLoot: false, attackCooldown: 0,
    effects: Array.isArray(options.effects) ? [...options.effects] : [],
    objective: options.objective || "explore_hallway", thought: "Initializing...",
    targetPos: null, path: [], pathIndex: 0, objectiveTimer: 2 + Math.random() * 3,
    walkCycle: Math.random() * 6, followPlayer: false, memory: []
  };
  npcData.thought = generateNPCThought(npcData);
  activeNPCs.push(npcData);
  return npcData;
}
window.spawnNPC = spawnNPC;

function clearAllNPCs() {
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.group) scene.remove(npc.group);
    const rIdx = rig.indexOf(npc.rig);
    if (rIdx !== -1) rig.splice(rIdx, 1);
  }
  activeNPCs.length = 0;
}
window.clearAllNPCs = clearAllNPCs;

function updateNPCs(dt) {
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;
    npc.objectiveTimer -= dt;
    if (npc.attackCooldown > 0) npc.attackCooldown -= dt;
    if (npc.effects.includes("bleeding_out")) {
      npc.health = Math.max(0, npc.health - dt * 1.5);
      if (npc.health <= 0) { defeatNPC(npc); continue; }
    }

    if (npc.hostile || npc.objective === "terminate_classD") {
      const distToPlayer = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
      if (distToPlayer <= 14 && hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z }) && !isDead) {
        npc.rig.rightArm.shoulder.rotation.x = -Math.PI / 2.2;
        if (npc.attackCooldown <= 0) {
          npc.attackCooldown = 0.75;
          health = Math.max(0, health - 14);
          if (health <= 0 && !isDead) triggerPlayerDeath(`Terminated by ${npc.id}.`);
        }
      }
    }

    if (npc.objectiveTimer <= 0 || npc.pathIndex >= npc.path.length) {
      chooseNextNPCObjective(npc);
    }

    if (npc.path.length > 0 && npc.pathIndex < npc.path.length) {
      const wp = npc.path[npc.pathIndex];
      const dx = wp.x - npc.group.position.x, dz = wp.z - npc.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.35) {
        npc.pathIndex++;
      } else {
        const speed = (npc.hostile || npc.objective === "avoid_guards" || npc.objective === "terminate_classD") ? 3.3 : 1.85;
        const stepX = (dx / dist) * speed * dt, stepZ = (dz / dist) * speed * dt;
        if (!isGridCellBlocked(npc.group.position.x + stepX, npc.group.position.z + stepZ, 0.32)) {
          npc.group.position.x += stepX;
          npc.group.position.z += stepZ;
        } else {
          npc.pathIndex = npc.path.length;
        }
        npc.group.rotation.y = Math.atan2(dx, dz);
        npc.walkCycle += dt * 7;
        const swing = Math.sin(npc.walkCycle) * 0.45;
        npc.rig.leftLeg.hip.rotation.x = swing;
        npc.rig.rightLeg.hip.rotation.x = -swing;
        npc.rig.leftArm.shoulder.rotation.x = -swing * 0.6;
        if (!npc.hostile) npc.rig.rightArm.shoulder.rotation.x = swing * 0.6;
      }
    } else {
      npc.rig.leftLeg.hip.rotation.x *= 0.85;
      npc.rig.rightLeg.hip.rotation.x *= 0.85;
    }
  }
}

const NPC_SLM_ENGINE = {
  classifyIntent(text) {
    const clean = text.toLowerCase().trim();
    if (/\b(hi|hello|hey|sup|yo|greetings)\b/.test(clean)) return "greeting";
    if (/\b(follow|come with|team|help me|escort)\b/.test(clean)) return "follow";
    if (/\b(stop|stay|wait|hold)\b/.test(clean)) return "stay";
    if (/\b(keycard|card|door|exit|escape|way out|sector)\b/.test(clean)) return "escape_info";
    if (/\b(scp|monster|173|096|682|049|breach|danger)\b/.test(clean)) return "scp_threat";
    if (/\b(hurt|health|medkit|bleed|effect|status|how are you)\b/.test(clean)) return "status";
    return "general";
  },
  generateReply(npc, playerText) {
    if (npc.hostile) return "Step back! Lethal force is authorized!";
    const intent = this.classifyIntent(playerText);
    const roleLabel = (ROLE_CONFIG[npc.role] && ROLE_CONFIG[npc.role].label) || npc.role;
    npc.memory.push({ user: playerText, intent });
    if (intent === "follow") {
      if (npc.role === "classD" || npc.role === "civilian" || npc.role === "scientest") {
        npc.followPlayer = true;
        chooseNextNPCObjective(npc);
        return "Alright, I'm sticking with you. Let's watch each other's backs.";
      }
      return `Negative. I have orders to hold my post in ${current_map}.`;
    }
    if (intent === "stay") { npc.followPlayer = false; chooseNextNPCObjective(npc); return "Got it, holding position right here."; }
    if (intent === "greeting") {
      if (npc.role === "classD") return `Keep your voice down... I'm ${npc.id}. Just trying to get out of ${current_map}.`;
      if (npc.role === "guard") return `State your business, ${Player}. Stay behind the perimeter lines.`;
      return `Hello. I'm ${npc.id} (${roleLabel}). Stay alert.`;
    }
    if (intent === "escape_info") {
      if (npc.role === "classD") return "Word is the main blast door needs at least a Level 2 keycard to reach Sector 1.";
      if (npc.role === "guard") return "Only authorized staff with Level 2+ clearance pass the Sector 1 checkpoint.";
      return "Check the blast door terminal—you'll need a Level 2 or higher keycard.";
    }
    if (intent === "scp_threat") return "Sensors are picking up containment failures across Site-19. Keep blinking steady and check corners.";
    if (intent === "status") {
      const effText = npc.effects.length > 0 ? `suffering from ${npc.effects.join(", ")}` : "clean of anomalies";
      return `I'm at ${Math.round(npc.health)}% health and ${effText}. Current focus: ${npc.objective.replace(/_/g, " ")}.`;
    }
    const templates = [
      `Right now I'm focused on ${npc.objective.replace(/_/g, " ")}. Stay sharp around here.`,
      `Things in ${current_map} are tense. Keep an eye on the guards and doors.`,
      "If you find any keycards or medkits, hold onto them—we're going to need them."
    ];
    return templates[npc.memory.length % templates.length];
  }
};

let hudOverlay = null;
function createPlayerHUD() {
  if (hudOverlay) return;
  hudOverlay = document.createElement("div");
  hudOverlay.id = "player-hud";
  hudOverlay.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:40;font-family:'Segoe UI',sans-serif;color:#f1f5f9;";
  hudOverlay.innerHTML = `
    <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,0.75);box-shadow:0 0 4px #000;"></div>
    <div id="blink-eyelids" style="position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity 0.06s linear;"></div>
    <div style="position:absolute;top:16px;left:16px;background:rgba(12,15,20,0.82);border:1px solid #334155;border-radius:8px;padding:10px 14px;min-width:220px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span id="hud-role-label" style="font-size:12px;font-weight:bold;color:#f97316;text-transform:uppercase;">Class-D</span>
        <span id="hud-sector-label" style="font-size:11px;color:#94a3b8;background:#1e293b;padding:2px 6px;border-radius:4px;">CDCZ</span>
      </div>
      <div id="hud-effects-row" style="display:flex;flex-wrap:wrap;gap:4px;font-size:10px;"></div>
    </div>
    <div style="position:absolute;bottom:20px;left:20px;background:rgba(12,15,20,0.85);border:1px solid #334155;border-radius:8px;padding:12px 14px;width:250px;">
      <div style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;margin-bottom:3px;"><span style="color:#f87171;">HEALTH</span><span id="hud-hp-val">100 / 100</span></div>
        <div style="width:100%;height:9px;background:#1e293b;border-radius:4px;overflow:hidden;"><div id="hud-hp-bar" style="width:100%;height:100%;background:linear-gradient(90deg,#dc2626,#ef4444);"></div></div>
      </div>
      <div style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;margin-bottom:3px;"><span style="color:#38bdf8;">STAMINA</span><span id="hud-stam-val">100%</span></div>
        <div style="width:100%;height:8px;background:#1e293b;border-radius:4px;overflow:hidden;"><div id="hud-stam-bar" style="width:100%;height:100%;background:linear-gradient(90deg,#0284c7,#38bdf8);"></div></div>
      </div>
      <div style="margin-bottom:6px;">
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;margin-bottom:3px;"><span style="color:#facc15;">BLINK</span><span id="hud-blink-val">6.0s</span></div>
        <div style="width:100%;height:6px;background:#1e293b;border-radius:4px;overflow:hidden;"><div id="hud-blink-bar" style="width:100%;height:100%;background:#eab308;"></div></div>
      </div>
      <div id="hud-survival-box" style="display:none;margin-top:8px;padding-top:8px;border-top:1px solid #334155;">
        <div style="display:flex;gap:8px;">
          <div style="flex:1;"><div style="font-size:10px;color:#fb923c;margin-bottom:2px;">HUNGER <span id="hud-hunger-val">100</span>%</div><div style="width:100%;height:5px;background:#1e293b;border-radius:3px;overflow:hidden;"><div id="hud-hunger-bar" style="width:100%;height:100%;background:#f97316;"></div></div></div>
          <div style="flex:1;"><div style="font-size:10px;color:#60a5fa;margin-bottom:2px;">THIRST <span id="hud-thirst-val">100</span>%</div><div style="width:100%;height:5px;background:#1e293b;border-radius:3px;overflow:hidden;"><div id="hud-thirst-bar" style="width:100%;height:100%;background:#3b82f6;"></div></div></div>
        </div>
      </div>
    </div>
    <div style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;">
      <div id="hud-points-label" style="font-size:11px;color:#94a3b8;background:rgba(12,15,20,0.8);padding:2px 8px;border-radius:4px;border:1px solid #334155;">Loadout Points: 0 / 21</div>
      <div id="hud-hotbar-slots" style="display:flex;gap:6px;"></div>
    </div>
  `;
  document.body.appendChild(hudOverlay);
  updatePlayerHUD();
}

function updatePlayerHUD() {
  if (!hudOverlay) return;
  const hpClamped = Math.max(0, Math.min(100, health)), stamClamped = Math.max(0, Math.min(100, stamnia));
  const blinkPct = Math.max(0, Math.min(100, (blink_timer / BLINK_MAX) * 100));
  const hpVal = document.getElementById("hud-hp-val"), hpBar = document.getElementById("hud-hp-bar");
  const stamVal = document.getElementById("hud-stam-val"), stamBar = document.getElementById("hud-stam-bar");
  const blinkVal = document.getElementById("hud-blink-val"), blinkBar = document.getElementById("hud-blink-bar");
  const eyelids = document.getElementById("blink-eyelids"), roleLabel = document.getElementById("hud-role-label");
  const sectorLabel = document.getElementById("hud-sector-label"), effectsRow = document.getElementById("hud-effects-row");
  const survivalBox = document.getElementById("hud-survival-box");

  if (hpVal) hpVal.textContent = `${Math.ceil(hpClamped)} / 100`;
  if (hpBar) hpBar.style.width = `${hpClamped}%`;
  if (stamVal) stamVal.textContent = `${Math.round(stamClamped)}%`;
  if (stamBar) stamBar.style.width = `${stamClamped}%`;
  if (blinkVal) blinkVal.textContent = `${(Math.max(0, blink_timer) / 1000).toFixed(1)}s`;
  if (blinkBar) blinkBar.style.width = `${blinkPct}%`;
  if (eyelids) eyelids.style.opacity = isBlinking ? "0.96" : "0";

  const cfg = ROLE_CONFIG[Player];
  if (roleLabel) roleLabel.textContent = cfg ? cfg.label : Player;
  if (sectorLabel) sectorLabel.textContent = current_map;

  if (effectsRow) {
    effectsRow.innerHTML = active_effects.length === 0 ? `<span style="color:#64748b;">No active status effects</span>` : active_effects.map((ef) => {
      const meta = EFFECT_TYPES[ef.name] || { type: "mid" };
      const bg = meta.type === "good" ? "#14532d" : meta.type === "bad" ? "#7f1d1d" : "#1e293b";
      return `<span style="background:${bg};padding:2px 6px;border-radius:4px;border:1px solid #475569;">${ef.name} (${Math.ceil(ef.remaining)}s)</span>`;
    }).join("");
  }

  if (survivalBox) {
    survivalBox.style.display = showing_expanded ? "block" : "none";
    if (showing_expanded) {
      const hVal = document.getElementById("hud-hunger-val"), hBar = document.getElementById("hud-hunger-bar");
      const tVal = document.getElementById("hud-thirst-val"), tBar = document.getElementById("hud-thirst-bar");
      if (hVal) hVal.textContent = Math.round(hunger);
      if (hBar) hBar.style.width = `${Math.max(0, hunger)}%`;
      if (tVal) tVal.textContent = Math.round(thirst);
      if (tBar) tBar.style.width = `${Math.max(0, thirst)}%`;
    }
  }

  const slotsContainer = document.getElementById("hud-hotbar-slots"), pointsLabel = document.getElementById("hud-points-label");
  if (pointsLabel) pointsLabel.textContent = `Loadout Points: ${getCurrentHotbarPoints()} / ${MAX_HOTBAR_POINTS}`;
  if (slotsContainer) {
    slotsContainer.innerHTML = hotbar_items.map((item, idx) => {
      const active = idx === item_held;
      const border = active ? "2px solid #f97316" : "1px solid #334155";
      const bg = active ? "rgba(249,115,22,0.22)" : "rgba(15,23,42,0.85)";
      const pts = item ? (ITEM_POINTS[item] || 0) : 0;
      return `<div style="width:62px;height:62px;background:${bg};border:${border};border-radius:6px;display:flex;flex-direction:column;justify-content:space-between;padding:4px;box-sizing:border-box;"><div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;"><span>${idx + 1}</span><span>${item && pts > 0 ? pts + "pt" : ""}</span></div><div style="font-size:10px;font-weight:bold;text-align:center;color:${item ? "#f8fafc" : "#475569"};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item || "Empty"}</div></div>`;
    }).join("");
  }

  const equipped = hotbar_items[item_held];
  fistsViewGroup.visible = (!equipped || equipped === "fists") && !isMenuOpen && !isDead;

  if (health <= 0 && !isDead) triggerPlayerDeath("Terminated during containment breach.");
}
window.updatePlayerHUD = updatePlayerHUD;

let deathScreenOverlay = null;
function createDeathScreen() {
  if (deathScreenOverlay) return;
  deathScreenOverlay = document.createElement("div");
  deathScreenOverlay.id = "death-respawn-screen";
  deathScreenOverlay.style.cssText = "position:fixed;inset:0;background:rgba(40,0,0,0.88);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:120;font-family:'Segoe UI',sans-serif;color:#fff;backdrop-filter:blur(6px);";
  deathScreenOverlay.innerHTML = `
    <div style="max-width:460px;width:90%;background:#121318;border:2px solid #dc2626;border-radius:10px;padding:28px;text-align:center;box-shadow:0 0 40px rgba(220,38,38,0.45);">
      <h1 style="margin:0 0 8px 0;font-size:28px;letter-spacing:2px;color:#ef4444;text-transform:uppercase;">SUBJECT TERMINATED</h1>
      <p id="death-reason-text" style="margin:0 0 22px 0;font-size:14px;color:#cbd5e1;">You were terminated in Site-19.</p>
      <div style="display:flex;gap:12px;justify-content:center;">
        <button id="btn-respawn-now" style="flex:1;padding:12px 16px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-size:14px;font-weight:bold;cursor:pointer;text-transform:uppercase;">Respawn</button>
        <button id="btn-respawn-menu" style="flex:1;padding:12px 16px;background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;font-size:14px;font-weight:bold;cursor:pointer;text-transform:uppercase;">Change Role [M]</button>
      </div>
    </div>
  `;
  document.body.appendChild(deathScreenOverlay);
  document.getElementById("btn-respawn-now").addEventListener("click", () => respawnPlayer());
  document.getElementById("btn-respawn-menu").addEventListener("click", () => {
    deathScreenOverlay.style.display = "none";
    openCharacterSelector();
  });
}

function triggerPlayerDeath(reason = "Terminated during containment breach.") {
  if (isDead) return;
  isDead = true;
  health = 0;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  const reasonEl = document.getElementById("death-reason-text");
  if (reasonEl) reasonEl.textContent = reason;
  if (deathScreenOverlay) deathScreenOverlay.style.display = "flex";
}
window.triggerPlayerDeath = triggerPlayerDeath;

function respawnPlayer(targetMapOverride = null) {
  isDead = false; health = 100; stamnia = 100; hunger = 100; thirst = 100;
  blink_timer = BLINK_MAX; isBlinking = false; active_effects = []; velocityY = 0; playerPitch = 0;
  if (deathScreenOverlay) deathScreenOverlay.style.display = "none";
  const cfg = ROLE_CONFIG[Player] || ROLE_CONFIG["classD"];
  hotbar_items = [...cfg.loadout];
  item_held = 0;
  const spawnMap = targetMapOverride || cfg.spawnMap || "CDCZ";
  const mapEntry = MAP_REGISTRY[spawnMap];
  const sp = (mapEntry && mapEntry.defaultSpawn) ? mapEntry.defaultSpawn : { x: 0, y: 0, z: 0, yaw: 0 };
  rebuildLocalPlayerRig();
  updatePlayerHUD();
  SwitchSector(spawnMap, sp.x, sp.y, sp.z, sp.yaw);
}
window.respawnPlayer = respawnPlayer;

let activeChatNPC = null, chatUI = null;
function createChatUI() {
  if (chatUI) return;
  chatUI = document.createElement("div");
  chatUI.id = "npc-chat-box";
  chatUI.style.cssText = "position:fixed;bottom:96px;left:50%;transform:translateX(-50%);width:460px;max-width:92vw;background:rgba(14,17,23,0.94);border:1px solid #3a4250;border-radius:8px;padding:12px;font-family:'Segoe UI',sans-serif;color:#f0f4f8;z-index:60;display:none;box-shadow:0 8px 24px rgba(0,0,0,0.65);";
  chatUI.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong id="chat-npc-title" style="color:#f59e0b;font-size:13px;">COMMS CHANNEL</strong>
      <button id="chat-close-btn" style="background:none;border:none;color:#8892a0;cursor:pointer;font-size:14px;">✕</button>
    </div>
    <div id="chat-history" style="height:110px;overflow-y:auto;background:#0b0d12;border:1px solid #222733;border-radius:4px;padding:8px;font-size:12px;margin-bottom:8px;"></div>
    <form id="chat-form" style="display:flex;gap:6px;">
      <input id="chat-input" type="text" placeholder="Ask about escape, keycards, or say 'follow me'..." style="flex:1;background:#161b24;border:1px solid #323a48;border-radius:4px;padding:6px 8px;color:#fff;font-size:12px;outline:none;" />
      <button type="submit" style="background:#d95f18;border:none;border-radius:4px;padding:6px 12px;color:#fff;font-weight:bold;font-size:12px;cursor:pointer;">Send</button>
    </form>
  `;
  document.body.appendChild(chatUI);
  document.getElementById("chat-close-btn").addEventListener("click", closeNPCChat);
  document.getElementById("chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chat-input"), msg = input.value.trim();
    if (!msg || !activeChatNPC) return;
    input.value = "";
    appendChatLine("You", msg, "#38bdf8");
    appendChatLine(activeChatNPC.id, NPC_SLM_ENGINE.generateReply(activeChatNPC, msg), "#fbbf24");
  });
}
function appendChatLine(sender, text, color) {
  const hist = document.getElementById("chat-history");
  if (!hist) return;
  const line = document.createElement("div");
  line.style.marginBottom = "5px";
  line.innerHTML = `<strong style="color:${color};">${sender}:</strong> <span>${text}</span>`;
  hist.appendChild(line);
  hist.scrollTop = hist.scrollHeight;
}
function openNPCChat(npc) {
  if (!npc || isDead || npc.isDead) return;
  activeChatNPC = npc;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  chatUI.style.display = "block";
  document.getElementById("chat-npc-title").textContent = `TALKING TO ${npc.id} (${npc.role.toUpperCase()})`;
  const hist = document.getElementById("chat-history");
  hist.innerHTML = "";
  appendChatLine(npc.id, NPC_SLM_ENGINE.generateReply(npc, "hello"), "#fbbf24");
  document.getElementById("chat-input").focus();
}
function closeNPCChat() {
  activeChatNPC = null;
  if (chatUI) chatUI.style.display = "none";
}
function findNearestNPC(maxDist = 4.0) {
  let best = null, bestD = maxDist;
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;
    const d = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
    if (d < bestD) { bestD = d; best = npc; }
  }
  return best;
}

let selectorOverlay = null, isMenuOpen = true;
function createCharacterSelectorUI() {
  selectorOverlay = document.createElement("div");
  selectorOverlay.id = "character-selector-overlay";
  selectorOverlay.style.cssText = "position:fixed;inset:0;background:rgba(10,12,16,0.94);color:#f0f4f8;font-family:'Segoe UI',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:100;padding:20px;box-sizing:border-box;";
  const xpNeeded = (playerSave.level + 1) * 100;
  selectorOverlay.innerHTML = `
    <div style="max-width:920px;width:100%;background:#161a22;border:1px solid #2e3646;border-radius:10px;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,0.7);">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2e3646;padding-bottom:12px;margin-bottom:14px;">
        <div>
          <h2 style="margin:0;font-size:22px;letter-spacing:1px;color:#ff6b2b;">SITE-19 PERSONNEL DEPLOYMENT</h2>
          <p style="margin:4px 0 0;font-size:13px;color:#9aa5b1;">Select an unlocked clearance role. Press <b>[M]</b> in-game to reopen.</p>
        </div>
        <div style="text-align:right;">
          <div id="save-level-badge" style="font-size:16px;font-weight:bold;color:#4ade80;">Clearance Level ${playerSave.level}</div>
          <div id="save-xp-badge" style="font-size:12px;color:#9aa5b1;">XP: ${playerSave.xp} / ${xpNeeded}</div>
        </div>
      </div>
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;flex-wrap:wrap;">
        <label style="font-size:13px;color:#cbd5e1;">Hair Style:</label>
        <select id="hair-style-select" style="background:#0f1218;color:#fff;border:1px solid #3a4458;padding:6px 10px;border-radius:6px;">
          <option value="short">Short Crop</option><option value="spiky">Spiky</option><option value="long">Long</option><option value="bald">Bald / Shaved</option>
        </select>
        <span style="font-size:12px;color:#64748b;margin-left:auto;">Punch [Click/F] • Interact [E] • Chat [T] • Sprint [Shift]</span>
      </div>
      <div id="role-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;max-height:52vh;overflow-y:auto;padding-right:4px;"></div>
      <div style="margin-top:16px;display:flex;justify-content:flex-end;gap:10px;">
        <button id="deploy-role-btn" style="background:#d95f18;color:#fff;border:none;padding:10px 24px;font-size:15px;font-weight:bold;border-radius:6px;cursor:pointer;">DEPLOY AS CLASS-D PERSONNEL</button>
      </div>
    </div>
  `;
  document.body.appendChild(selectorOverlay);
  const hairSelect = document.getElementById("hair-style-select");
  hairSelect.value = playerSave.hairStyle;
  hairSelect.addEventListener("change", (e) => {
    playerSave.hairStyle = e.target.value;
    writePlayerSave();
    rebuildLocalPlayerRig();
  });
  document.getElementById("deploy-role-btn").addEventListener("click", () => deploySelectedRole());
  renderRoleCards();
}

function renderRoleCards() {
  const grid = document.getElementById("role-grid");
  if (!grid) return;
  grid.innerHTML = "";
  const lvlBadge = document.getElementById("save-level-badge"), xpBadge = document.getElementById("save-xp-badge");
  if (lvlBadge) lvlBadge.textContent = `Clearance Level ${playerSave.level}`;
  if (xpBadge) xpBadge.textContent = `XP: ${playerSave.xp} / ${(playerSave.level + 1) * 100}`;
  roles.forEach((roleKey) => {
    const cfg = ROLE_CONFIG[roleKey], unlocked = playerSave.level >= cfg.reqLevel, isSelected = playerSave.selectedRole === roleKey;
    const card = document.createElement("div");
    card.style.cssText = `background:${isSelected ? "#263042" : "#10131a"};border:2px solid ${isSelected ? "#ff6b2b" : (unlocked ? "#2e3748" : "#1e222b")};border-radius:8px;padding:10px;cursor:${unlocked ? "pointer" : "not-allowed"};opacity:${unlocked ? "1" : "0.5"};transition:0.15s;`;
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <strong style="font-size:13px;color:${unlocked ? "#f8fafc" : "#94a3b8"};">${cfg.label}</strong>
        <span style="font-size:11px;padding:2px 6px;border-radius:4px;background:${unlocked ? "#14532d" : "#451a1a"};color:${unlocked ? "#4ade80" : "#f87171"};">${unlocked ? "UNLOCKED" : "LVL " + cfg.reqLevel}</span>
      </div>
      <div style="font-size:11px;color:#94a3b8;line-height:1.35;">${cfg.desc}</div>
    `;
    if (unlocked) {
      card.addEventListener("click", () => { playerSave.selectedRole = roleKey; writePlayerSave(); renderRoleCards(); });
    }
    grid.appendChild(card);
  });
  const activeCfg = ROLE_CONFIG[playerSave.selectedRole] || ROLE_CONFIG["classD"];
  const deployBtn = document.getElementById("deploy-role-btn");
  if (deployBtn) deployBtn.textContent = `DEPLOY AS ${activeCfg.label.toUpperCase()}`;
}

function deploySelectedRole() {
  const roleKey = playerSave.selectedRole, cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG["classD"];
  if (playerSave.level < cfg.reqLevel) return;
  isDead = false; Player = roleKey; hotbar_items = [...cfg.loadout]; item_held = 0;
  health = 100; stamnia = 100; hunger = 100; thirst = 100; blink_timer = BLINK_MAX; active_effects = [];
  rebuildLocalPlayerRig();
  isMenuOpen = false;
  if (selectorOverlay) selectorOverlay.style.display = "none";
  if (deathScreenOverlay) deathScreenOverlay.style.display = "none";
  const targetMap = cfg.spawnMap || "CDCZ", mapEntry = MAP_REGISTRY[targetMap];
  const sp = (mapEntry && mapEntry.defaultSpawn) ? mapEntry.defaultSpawn : { x: 0, y: 0, z: 0, yaw: 0 };
  updatePlayerHUD();
  SwitchSector(targetMap, sp.x, sp.y, sp.z, sp.yaw);
}

function openCharacterSelector() {
  isMenuOpen = true;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  renderRoleCards();
  if (selectorOverlay) selectorOverlay.style.display = "flex";
}

function getCurrentHotbarPoints() {
  return hotbar_items.reduce((total, item) => total + (item ? (ITEM_POINTS[item] || 0) : 0), 0);
}
function addItemToHotbar(itemName) {
  if (!AllExsistingItems.includes(itemName)) return false;
  const itemCost = ITEM_POINTS[itemName] || 1;
  if (getCurrentHotbarPoints() + itemCost > MAX_HOTBAR_POINTS) return false;
  const emptySlot = hotbar_items.indexOf(null);
  if (emptySlot === -1) return false;
  hotbar_items[emptySlot] = itemName;
  updatePlayerHUD();
  return true;
}
function applyEffect(effectName) {
  const template = EFFECT_TYPES[effectName];
  if (!template) return;
  const existing = active_effects.find((e) => e.name === effectName);
  if (existing) { existing.remaining = template.time; existing.stage = Math.min(template.stages, existing.stage + 1); }
  else active_effects.push({ name: effectName, remaining: template.time, type: template.type, stage: 1 });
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
    const eff = active_effects[i];
    eff.remaining -= dt;
    if (eff.name === "bleeding_out") health = Math.max(0, health - 1.5 * eff.stage * dt);
    else if (eff.name === "Scp008") health = Math.max(0, health - 0.8 * eff.stage * dt);
    if (eff.remaining <= 0) active_effects.splice(i, 1);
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

const keys = {};
let playerYaw = 0, playerPitch = 0, velocityY = 0, isCrouching = false, walkCycle = 0;

window.addEventListener("keydown", (e) => {
  if (activeChatNPC && e.code !== "Escape") return;
  keys[e.code] = true;
  if (e.code === "KeyM" && !isDead) {
    if (isMenuOpen) deploySelectedRole();
    else openCharacterSelector();
    return;
  }
  if (e.code === "Escape" && activeChatNPC) { closeNPCChat(); return; }
  if (isMenuOpen || isDead) return;
  if (e.code === "KeyT") {
    const nearNPC = findNearestNPC(4.5);
    if (nearNPC) { e.preventDefault(); openNPCChat(nearNPC); }
    return;
  }
  if (e.code === "Space" && PLAYER_COLLIDER.isGrounded && !isCrouching) { velocityY = 5.4; PLAYER_COLLIDER.isGrounded = false; }
  if (e.code === "KeyC") { isCrouching = !isCrouching; PLAYER_COLLIDER.currentHeight = isCrouching ? PLAYER_COLLIDER.crouchingHeight : PLAYER_COLLIDER.standingHeight; }
  if (e.code === "KeyE") interactWithTarget();
  if (e.code === "KeyF") performMeleeAttack();
  if (e.code.startsWith("Digit")) {
    const slot = parseInt(e.code.replace("Digit", ""), 10) - 1;
    if (slot >= 0 && slot < hotbar_items.length) { item_held = slot; updatePlayerHUD(); }
  }
});
window.addEventListener("keyup", (e) => { keys[e.code] = false; });

canvas.addEventListener("mousedown", (e) => {
  if (isMenuOpen || activeChatNPC || isDead) return;
  if (controlls === "PC" && document.pointerLockElement !== canvas) {
    canvas.requestPointerLock();
  } else if (e.button === 0) {
    performMeleeAttack();
  }
});
window.addEventListener("mousemove", (e) => {
  if (!isMenuOpen && !activeChatNPC && !isDead && document.pointerLockElement === canvas) {
    playerYaw -= e.movementX * 0.0022;
    playerPitch -= e.movementY * 0.0022;
    playerPitch = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, playerPitch));
  }
});

const interactRaycaster = new THREE.Raycaster();
function interactWithTarget() {
  if (isDead) return;
  interactRaycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hits = interactRaycaster.intersectObjects(window.mapInteractables, true);
  if (hits.length > 0 && hits[0].distance <= 3.5) {
    let target = hits[0].object;
    while (target && (!target.userData || !target.userData.onInteract)) target = target.parent;
    if (target && target.userData && typeof target.userData.onInteract === "function") {
      target.userData.onInteract(target);
      addPlayerXP(15);
      return;
    }
  }
  const nearNPC = findNearestNPC(3.2);
  if (nearNPC) { openNPCChat(nearNPC); addPlayerXP(10); }
}

function updatePlayerMovement(dt) {
  if (isMenuOpen || activeChatNPC || isDead || !playerRig) return;
  const lookSpeed = 2.0 * dt;
  if (keys["ArrowLeft"]) playerYaw += lookSpeed;
  if (keys["ArrowRight"]) playerYaw -= lookSpeed;
  if (keys["ArrowUp"]) playerPitch = Math.min(Math.PI / 2.1, playerPitch + lookSpeed);
  if (keys["ArrowDown"]) playerPitch = Math.max(-Math.PI / 2.1, playerPitch - lookSpeed);

  const forwardX = -Math.sin(playerYaw), forwardZ = -Math.cos(playerYaw);
  const rightX = Math.cos(playerYaw), rightZ = -Math.sin(playerYaw);
  let moveX = 0, moveZ = 0;
  if (keys["KeyW"]) { moveX += forwardX; moveZ += forwardZ; }
  if (keys["KeyS"]) { moveX -= forwardX; moveZ -= forwardZ; }
  if (keys["KeyD"]) { moveX += rightX; moveZ += rightZ; }
  if (keys["KeyA"]) { moveX -= rightX; moveZ -= rightZ; }

  const isMoving = moveX !== 0 || moveZ !== 0;
  const isSprinting = keys["ShiftLeft"] && isMoving && !isCrouching && stamnia > 5;
  if (isSprinting) stamnia = Math.max(0, stamnia - 22 * dt);
  else stamnia = Math.min(100, stamnia + 14 * dt);

  const baseSpeed = isCrouching ? 2.2 : (isSprinting ? 6.5 : 4.0);
  if (isMoving) {
    const len = Math.hypot(moveX, moveZ);
    Player_X += (moveX / len) * baseSpeed * dt;
    Player_Z += (moveZ / len) * baseSpeed * dt;
  }

  syncDynamicMapColliders();
  resolveHorizontalCollisions();
  velocityY -= 14.0 * dt;
  Player_Y += velocityY * dt;
  resolveVerticalCollisions();

  X_Dir = forwardX * Math.cos(playerPitch);
  Y_Dir = Math.sin(playerPitch);
  Z_dir = forwardZ * Math.cos(playerPitch);

  playerRig.root.position.set(Player_X, Player_Y, Player_Z);
  playerRig.root.rotation.y = playerYaw;

  if (isMoving && PLAYER_COLLIDER.isGrounded) {
    walkCycle += dt * (isSprinting ? 12 : 8);
    const swing = Math.sin(walkCycle) * 0.55;
    playerRig.leftLeg.hip.rotation.x = swing; playerRig.rightLeg.hip.rotation.x = -swing;
    playerRig.leftArm.shoulder.rotation.x = -0.35 - swing * 0.35; playerRig.rightArm.shoulder.rotation.x = -0.35 + swing * 0.35;
  } else {
    playerRig.leftLeg.hip.rotation.x *= 0.8; playerRig.rightLeg.hip.rotation.x *= 0.8;
    playerRig.leftArm.shoulder.rotation.x += (-0.35 - playerRig.leftArm.shoulder.rotation.x) * 0.2;
    playerRig.rightArm.shoulder.rotation.x += (-0.35 - playerRig.rightArm.shoulder.rotation.x) * 0.2;
  }

  if (punchCooldown > 0) punchCooldown = Math.max(0, punchCooldown - dt);
  if (punchAnimTimer > 0) {
    punchAnimTimer = Math.max(0, punchAnimTimer - dt);
    const jab = Math.sin((1 - punchAnimTimer / 0.24) * Math.PI) * 0.28;
    if (punchHandSide > 0) {
      rightFistMesh.position.z = -0.42 - jab; rightFistMesh.position.y = -0.24 + jab * 0.25;
      leftFistMesh.position.z = -0.42;
    } else {
      leftFistMesh.position.z = -0.42 - jab; leftFistMesh.position.y = -0.24 + jab * 0.25;
      rightFistMesh.position.z = -0.42;
    }
  } else {
    const bob = isMoving ? Math.sin(walkCycle) * 0.015 : 0;
    leftFistMesh.position.set(-0.24, -0.24 + bob, -0.42);
    rightFistMesh.position.set(0.24, -0.24 - bob, -0.42);
  }

  const eyeHeight = isCrouching ? 1.25 : 1.66, leanForward = isCrouching ? 0.14 : 0.08;
  cameraHolder.position.set(Player_X + forwardX * leanForward, Player_Y + eyeHeight, Player_Z + forwardZ * leanForward);
  cameraHolder.rotation.order = "YXZ";
  cameraHolder.rotation.y = playerYaw;
  cameraHolder.rotation.x = playerPitch;
}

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
    const child = mapContainer.children[0];
    mapContainer.remove(child);
    if (child.geometry) child.geometry.dispose();
  }
  window.mapColliders.length = 0;
  window.mapInteractables.length = 0;
  window.mapWaypoints.length = 0;
  window.droppedLoot.length = 0;
  clearAllNPCs();
}
function getMapInitFunction(mapName) {
  const entry = MAP_REGISTRY[mapName];
  if (!entry) return null;
  for (const fnName of entry.fnNames) if (typeof window[fnName] === "function") return window[fnName];
  return null;
}
function ensureMapScriptLoaded(mapName, callback) {
  const existingFn = getMapInitFunction(mapName);
  if (existingFn) { callback(existingFn); return; }
  const entry = MAP_REGISTRY[mapName];
  if (!entry) return;
  const script = document.createElement("script");
  script.src = entry.file;
  script.onload = () => callback(getMapInitFunction(mapName));
  document.body.appendChild(script);
}
function LoadCurrentMap(priority = 5) {
  if (priority <= 0) return;
  try {
    clearCurrentMap();
    ensureMapScriptLoaded(current_map, (mapFn) => {
      if (typeof mapFn === "function") mapFn(mapContainer, scene, registerCollider, spawnNPC, registerWaypoint);
      if (typeof window.initNPCs === "function") window.initNPCs(scene, current_map, spawnNPC);
      syncDynamicMapColliders();
      resolveVerticalCollisions();
    });
  } catch (error) {
    LoadCurrentMap(priority - 1);
  }
}
function SwitchSector(targetMapName, x = null, y = null, z = null, yaw = null) {
  if (!MAP_REGISTRY[targetMapName]) return false;
  current_map = targetMapName;
  expanded_pack = (targetMapName === "outside" || targetMapName === "outside_earth");
  const entry = MAP_REGISTRY[targetMapName], fallback = entry.defaultSpawn || { x: 0, y: 0, z: 0, yaw: 0 };
  if (typeof x === "object" && x !== null) {
    setPlayerPosition(x.x !== undefined ? x.x : fallback.x, x.y !== undefined ? x.y : fallback.y, x.z !== undefined ? x.z : fallback.z, x.yaw !== undefined ? x.yaw : fallback.yaw);
  } else {
    setPlayerPosition(x !== null ? x : fallback.x, y !== null ? y : fallback.y, z !== null ? z : fallback.z, yaw !== null ? yaw : fallback.yaw);
  }
  updatePlayerHUD();
  LoadCurrentMap(5);
  return true;
}
window.SwitchSector = SwitchSector;
window.switchMap = SwitchSector;
window.SwitchMap = SwitchSector;

function CheckResources(level) {
  if (level === 1) renderer.setPixelRatio(1);
  else if (level === 2) renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  else if (level === 3) renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
}
function CheckFpsNow() {
  const now = performance.now(), delta = now - lastFrameTime;
  lastFrameTime = now;
  if (delta > 0) fps = Math.round(1000 / delta);
  return Math.min(delta / 1000, 0.1);
}
function CheckFps(priority) {
  if (priority === "low") CheckResources(1);
  else if (priority === "medium") CheckResources(2);
  else if (priority === "high") CheckResources(3);
  else if (priority === "needed") return CheckFpsNow();
}
function GameLoop() {
  const dt = CheckFps("needed");
  CheckFps(processPriority);
  updateEffectsAndVitals(dt);
  updatePlayerMovement(dt);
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
  scene.traverse((o) => {
    if (o.isDirectionalLight && o.castShadow) {
      o.shadow.mapSize.set(512, 512); o.shadow.radius = 2; o.shadow.bias = -0.0007; o.shadow.normalBias = 0.04;
      if (o.shadow.camera) { Object.assign(o.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 120 }); o.shadow.camera.updateProjectionMatrix(); }
    } else if ((o.isSpotLight || o.isPointLight) && o.castShadow) {
      o.shadow.mapSize.set(256, 256); o.shadow.radius = 2; o.shadow.bias = -0.0007; o.shadow.normalBias = 0.03;
    }
  });
  createPlayerHUD();
  createDeathScreen();
  createChatUI();
  createCharacterSelectorUI();
  rebuildLocalPlayerRig();
  LoadCurrentMap(5);
  requestAnimationFrame(GameLoop);
}
init();
