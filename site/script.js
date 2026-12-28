/*=========================================/
/==========[ JAVASCRIPT ENGINE ]===========/
/==========( DO NOT STEAL CODE )===========/
/================={v1.0}===================/
/=============<©SCP_GGG67A™>===============/
/=========================================*/

// --- Player Position, Orientation & Collider ---
let Player_X = 0;
let Player_Y = 0; // height
let Player_Z = 0;
let X_Dir = 0; // Pitch (look up/down)
let Y_Dir = 0; // Yaw (look left/right)
let Z_dir = 0; // Roll
let velocity_Y = 0;
let isGrounded = true;
let isCrouching = false;
let item_held = 0;
let controls = "PC"; // "PC", "MOBILE", "VR", or "Controller"
let gameStarted = false; // Pauses gameplay until role is selected

// Player Physical Collider (Cylinder/Capsule + Bounding Box)
const PLAYER_COLLIDER = {
  radius: 0.35,
  standingHeight: 1.80,
  crouchingHeight: 1.35,
  stepHeight: 0.35, // Max step-up height for stairs/ledges
  box: null // Initialized as THREE.Box3
};

function getPlayerColliderHeight() {
  return isCrouching ? PLAYER_COLLIDER.crouchingHeight : PLAYER_COLLIDER.standingHeight;
}

function updatePlayerColliderBox() {
  if (!PLAYER_COLLIDER.box) {
    PLAYER_COLLIDER.box = new THREE.Box3();
  }
  const r = PLAYER_COLLIDER.radius;
  const h = getPlayerColliderHeight();
  PLAYER_COLLIDER.box.min.set(Player_X - r, Player_Y, Player_Z - r);
  PLAYER_COLLIDER.box.max.set(Player_X + r, Player_Y + h, Player_Z + r);
  return PLAYER_COLLIDER.box;
}

// --- Progression & LocalStorage Save Data ---
const STORAGE_KEY = "SCP_CF_SAVE_DATA_V1";
let playerLevel = 0;
let playerXP = 0;

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      playerLevel = typeof data.level === "number" ? data.level : 0;
      playerXP = typeof data.xp === "number" ? data.xp : 0;
    }
  } catch (err) {
    console.warn("Could not read localStorage save data:", err);
  }
}

function saveProgress() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ level: playerLevel, xp: playerXP })
    );
  } catch (err) {
    console.warn("Could not save to localStorage:", err);
  }
}

function addXP(amount) {
  playerXP += amount;
  while (playerXP >= (playerLevel + 1) * 100) {
    playerXP -= (playerLevel + 1) * 100;
    playerLevel++;
  }
  saveProgress();
  if (typeof renderRoleSelector === "function") {
    renderRoleSelector();
  }
}

loadProgress();

// --- Item & Effect Definitions ---
const AllExistingItems = [
  "mop", "OmniCard", "level6card", "level5card", "level4card",
  "level3card", "level2card", "level1card", "glock16", "deagle",
  "50cal_ammo", "302cal_ammo", "medkit", "bandage", "scp-207",
  "scp-500", "scp-500-1", "vial", "008stained_vial", "P90",
  "pizza", "water", "MRE", "eye_drops", "SCRAMBLE_goggles",
  "coffee-beans", "axe", "tactical-vest", "tactical-helmet",
  "hardhat", "glass-shiv"
];

// Item point weights: tiny = 1, small = 2, medium = 3, large = 4 (Max hotbar = 21 points)
const ITEM_DATA = {
  OmniCard: { size: "tiny", points: 1 },
  level6card: { size: "tiny", points: 1 },
  level5card: { size: "tiny", points: 1 },
  level4card: { size: "tiny", points: 1 },
  level3card: { size: "tiny", points: 1 },
  level2card: { size: "tiny", points: 1 },
  level1card: { size: "tiny", points: 1 },
  "scp-500": { size: "tiny", points: 1 },
  "scp-500-1": { size: "tiny", points: 1 },
  vial: { size: "tiny", points: 1 },
  "008stained_vial": { size: "tiny", points: 1 },
  "glass-shiv": { size: "small", points: 2 },
  "50cal_ammo": { size: "small", points: 2 },
  "302cal_ammo": { size: "small", points: 2 },
  bandage: { size: "small", points: 2 },
  "scp-207": { size: "small", points: 2 },
  eye_drops: { size: "small", points: 2 },
  "coffee-beans": { size: "small", points: 2 },
  glock16: { size: "medium", points: 3 },
  deagle: { size: "medium", points: 3 },
  medkit: { size: "medium", points: 3 },
  pizza: { size: "medium", points: 3 },
  water: { size: "medium", points: 3 },
  MRE: { size: "medium", points: 3 },
  SCRAMBLE_goggles: { size: "medium", points: 3 },
  "tactical-helmet": { size: "medium", points: 3 },
  hardhat: { size: "medium", points: 3 },
  mop: { size: "large", points: 4 },
  P90: { size: "large", points: 4 },
  axe: { size: "large", points: 4 },
  "tactical-vest": { size: "large", points: 4 }
};

const EFFECT_DEFINITIONS = {
  Wet_Eyes: { time: 20, type: "good", stages: 1 },
  Scp008: { time: 120, type: "bad", stages: 5 },
  bleeding_out: { time: 80, type: "bad", stages: 2 },
  drunk: { time: 50, type: "mid", stages: 3 },
  mewing: { time: 5, type: "rizz", stages: 1 },
  blind: { time: 240, type: "bad", stages: 1 },
  furryifying: { time: 300, type: "bad", stages: 4 },
  forgetting_amnestic: { time: 30, type: "bad", stages: 2 },
  remember_mnestic: { time: 25, type: "good", stages: 1 }
};

// --- Player State & Inventory ---
let Player = "classD";
let selectedHairStyle = "short"; // "short", "spiky", "long", "bald"
let hotbar_items = ["mop", "glass-shiv", null, null, null, null, null];
const MAX_HOTBAR_POINTS = 21;
let inventory = new Array(15).fill(null);
let blink_timer = 6000; // 6000ms (6 seconds)
let max_blink_timer = 6000;
let is_blinking = false;
let health = 100;
let stamina = 100;
let active_effects = [];
let current_map = "CDCZ";
let expanded_pack = false; // Turns on when exiting the facility
let hunger_thirst_decay_rate_PF = 0;
let showing_expanded = false;
let hunger = 100;
let thirst = 100;

// --- Performance & Timing ---
let fps = 60;
let lastFrameTime = performance.now();
let startTime = Date.now();

// --- Roles, Progression Requirements, Gear & Starting Loadouts ---
let roles = [
  "classD", "civilian", "scientist", "guard", "MTF",
  "epsilon11", "NU-7", "beta7", "CI", "GOC",
  "SiD", "alpha1", "deltacommand", "EC_mem", "EC_Chairman",
  "council108", "O5"
];

const ROLE_CONFIG = {
  classD: {
    label: "Class-D Personnel",
    levelRequired: 0,
    spawnMap: "CDCZ",
    torsoColor: 0xe66c1c,
    pantsColor: 0xc85a17,
    hairColor: 0x2b1b10,
    gear: { collar: true, cuffs: true },
    loadout: ["mop", "glass-shiv", null, null, null, null, null],
    desc: "Test subject starting in CDCZ cell. Survive and escape."
  },
  civilian: {
    label: "Civilian",
    levelRequired: 1,
    spawnMap: "outside",
    torsoColor: 0x4a7c59,
    pantsColor: 0x2d3a4b,
    hairColor: 0x4a3020,
    gear: { backpack: true, backpackColor: 0x3a3228 },
    loadout: ["water", "pizza", null, null, null, null, null],
    desc: "Starts outside the facility perimeter."
  },
  scientist: {
    label: "Research Scientist",
    levelRequired: 2,
    spawnMap: "Sector1",
    torsoColor: 0xf2f2f2,
    pantsColor: 0x2b2d30,
    hairColor: 0x3b2f2f,
    gear: { labCoat: true, tieColor: 0x1e3a5f, badge: true, glasses: true },
    loadout: ["level2card", "medkit", "eye_drops", null, null, null, null],
    desc: "Foundation researcher with Level 2 clearance and medical supplies."
  },
  guard: {
    label: "Facility Guard",
    levelRequired: 3,
    spawnMap: "Sector2",
    torsoColor: 0x3b444b,
    pantsColor: 0x1e2226,
    hairColor: 0x1c1c1c,
    gear: {
      helmet: true,
      helmetColor: 0x252a30,
      visor: true,
      vest: true,
      vestColor: 0x1f2429,
      belt: true,
      holster: true,
      shoulderPads: true
    },
    loadout: ["level3card", "glock16", "302cal_ammo", "tactical-vest", null, null, null],
    desc: "Site-19 security officer patrolling Light/Heavy Containment."
  },
  MTF: {
    label: "Mobile Task Force",
    levelRequired: 5,
    spawnMap: "Sector3",
    torsoColor: 0x1c2841,
    pantsColor: 0x121824,
    hairColor: 0x1a1a1a,
    gear: {
      helmet: true,
      helmetColor: 0x141c2e,
      visor: true,
      nvgs: true,
      vest: true,
      vestColor: 0x101624,
      belt: true,
      holster: true,
      shoulderPads: true,
      kneePads: true
    },
    loadout: ["level4card", "P90", "302cal_ammo", "tactical-helmet", null, null, null],
    desc: "Rapid response operative deployed to recontain anomalies."
  },
  epsilon11: {
    label: "MTF Epsilon-11 (Nine-Tailed Fox)",
    levelRequired: 7,
    spawnMap: "Sector3",
    torsoColor: 0x1b365d,
    pantsColor: 0x101c2e,
    hairColor: 0x222222,
    gear: {
      helmet: true,
      helmetColor: 0x132744,
      visor: true,
      nvgs: true,
      vest: true,
      vestColor: 0x0f1d33,
      belt: true,
      holster: true,
      shoulderPads: true,
      kneePads: true,
      backpack: true,
      backpackColor: 0x132744
    },
    loadout: ["level4card", "P90", "SCRAMBLE_goggles", "medkit", null, null, null],
    desc: "Elite internal security task force."
  },
  "NU-7": {
    label: "MTF Nu-7 (Hammer Down)",
    levelRequired: 9,
    spawnMap: "outside",
    torsoColor: 0x3d4b35,
    pantsColor: 0x252e20,
    hairColor: 0x1a1a1a,
    gear: {
      helmet: true,
      helmetColor: 0x2d3827,
      visor: true,
      vest: true,
      vestColor: 0x252e20,
      heavyArmor: true,
      belt: true,
      holster: true,
      shoulderPads: true,
      kneePads: true,
      backpack: true,
      backpackColor: 0x2d3827
    },
    loadout: ["level4card", "P90", "50cal_ammo", "tactical-vest", null, null, null],
    desc: "Heavy battalion-strength combat force."
  },
  beta7: {
    label: "MTF Beta-7 (Maz Hatters)",
    levelRequired: 11,
    spawnMap: "Sector3",
    torsoColor: 0xd4af37,
    pantsColor: 0xb89628,
    hairColor: 0x222222,
    gear: {
      hazmatHood: true,
      hazmatColor: 0xd4af37,
      gasMask: true,
      oxygenTank: true,
      vest: true,
      vestColor: 0x2b2b2b,
      belt: true,
      holster: true
    },
    loadout: ["level4card", "glock16", "scp-500", "medkit", null, null, null],
    desc: "Biohazard and anomalous contagion containment specialists."
  },
  CI: {
    label: "Chaos Insurgency",
    levelRequired: 13,
    spawnMap: "outside",
    torsoColor: 0x2e4033,
    pantsColor: 0x1b261e,
    hairColor: 0x151515,
    gear: {
      helmet: true,
      helmetColor: 0x1e2b22,
      gasMask: true,
      vest: true,
      vestColor: 0x162119,
      belt: true,
      holster: true,
      shoulderPads: true,
      kneePads: true
    },
    loadout: ["level4card", "P90", "axe", "medkit", null, null, null],
    desc: "Splinter faction raiding Site-19 to extract Class-D and SCPs."
  },
  GOC: {
    label: "Global Occult Coalition",
    levelRequired: 15,
    spawnMap: "outside",
    torsoColor: 0x1f3a60,
    pantsColor: 0x14253d,
    hairColor: 0x2b2b2b,
    gear: {
      helmet: true,
      helmetColor: 0x162b4a,
      visor: true,
      nvgs: true,
      vest: true,
      vestColor: 0x102038,
      heavyArmor: true,
      belt: true,
      holster: true,
      shoulderPads: true,
      kneePads: true
    },
    loadout: ["level5card", "deagle", "50cal_ammo", "tactical-vest", null, null, null],
    desc: "UN paranormal strike team tasked with destroying threats."
  },
  SiD: {
    label: "Site Director",
    levelRequired: 18,
    spawnMap: "Sector4",
    torsoColor: 0x2c2c34,
    pantsColor: 0x18181c,
    hairColor: 0x6e6e75,
    gear: { suit: true, tieColor: 0x8b1e24, badge: true, glasses: true, holster: true },
    loadout: ["level5card", "deagle", "scp-500", null, null, null, null],
    desc: "Commanding administrator of Site-19."
  },
  alpha1: {
    label: "MTF Alpha-1 (Red Right Hand)",
    levelRequired: 20,
    spawnMap: "Sector4",
    torsoColor: 0x6b141a,
    pantsColor: 0x1a1a1d,
    hairColor: 0x111111,
    gear: {
      helmet: true,
      helmetColor: 0x141417,
      visor: true,
      nvgs: true,
      vest: true,
      vestColor: 0x4a0d12,
      heavyArmor: true,
      belt: true,
      holster: true,
      shoulderPads: true,
      kneePads: true
    },
    loadout: ["level5card", "P90", "deagle", "SCRAMBLE_goggles", null, null, null],
    desc: "Black-ops task force reporting directly to the O5 Council."
  },
  deltacommand: {
    label: "Delta Command",
    levelRequired: 22,
    spawnMap: "outside",
    torsoColor: 0x1c2b22,
    pantsColor: 0x0f1712,
    hairColor: 0x3a3a3a,
    gear: {
      beret: true,
      beretColor: 0x1e4d2b,
      vest: true,
      vestColor: 0x121c16,
      belt: true,
      holster: true,
      shoulderPads: true
    },
    loadout: ["level5card", "deagle", "50cal_ammo", "scp-500", null, null, null],
    desc: "High command leadership of the Chaos Insurgency."
  },
  EC_mem: {
    label: "Ethics Committee Member",
    levelRequired: 25,
    spawnMap: "Sector4",
    torsoColor: 0x3b4d61,
    pantsColor: 0x1f2833,
    hairColor: 0x555555,
    gear: { suit: true, tieColor: 0x2c5e8a, badge: true, glasses: true },
    loadout: ["level5card", "glock16", "scp-500", null, null, null, null],
    desc: "Oversees moral and ethical protocols across the Foundation."
  },
  EC_Chairman: {
    label: "Ethics Committee Chairman",
    levelRequired: 28,
    spawnMap: "Sector4",
    torsoColor: 0x4b637d,
    pantsColor: 0x1b242e,
    hairColor: 0x888888,
    gear: { suit: true, tieColor: 0xd4af37, badge: true, glasses: true, holster: true },
    loadout: ["OmniCard", "deagle", "scp-500", null, null, null, null],
    desc: "Head of the Ethics Committee with executive override authority."
  },
  council108: {
    label: "Council of 108 Delegate",
    levelRequired: 30,
    spawnMap: "outside",
    torsoColor: 0x264b78,
    pantsColor: 0x162b45,
    hairColor: 0x444444,
    gear: { suit: true, tieColor: 0x1c6ba0, badge: true, holster: true },
    loadout: ["OmniCard", "deagle", "SCRAMBLE_goggles", "scp-500", null, null, null],
    desc: "High-ranking representative of the GOC Council of 108."
  },
  O5: {
    label: "O5 Council Member",
    levelRequired: 35,
    spawnMap: "Sector4",
    torsoColor: 0x0d0d10,
    pantsColor: 0x08080a,
    hairColor: 0x777777,
    gear: { suit: true, tieColor: 0x990000, badge: true, glasses: true, holster: true },
    loadout: ["OmniCard", "deagle", "50cal_ammo", "scp-500", "SCRAMBLE_goggles", null, null],
    desc: "Supreme overseer of the SCP Foundation with Omni-level access."
  }
};

let NPCs = {
  classD: 150,
  guard: 300,
  MTF: 40,
  scientist: 50,
  SiD: 1,
  epsilon11: 9,
  "NU-7": 90,
  alpha1: 18,
  beta7: 16,
  civilian: 700,
  O5: 13,
  EC_mem: 25,
  EC_Chairman: 1,
  GOC: 300,
  council108: 108,
  CI: 30,
  deltacommand: 7,
  "scp-173": 1,
  scp096: 1,
  scp682: 1,
  scp106: 1,
  scp049: 1,
  scp079: 1,
  scp457: 1,
  "scp-939": 9
};

// --- Three.js Core Setup ---
const canvas = document.getElementById("ThreeCanvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111116);
scene.fog = new THREE.FogExp2(0x111116, 0.03);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.05, // Near clip plane tight enough for first-person hands/arms
  1000
);

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);

// --- Sector / Map Registry & Container ---
const MAP_REGISTRY = {
  CDCZ: {
    file: "maps/CDCZ.js",
    initNames: ["init_CDCZ", "load_CDCZ", "buildCDCZ", "initCDCZ"],
    defaultSpawn: { x: 0, y: 0, z: 0 }
  },
  Sector1: {
    file: "maps/Sector1.js",
    initNames: ["init_Sector1", "load_Sector1", "buildSector1", "initSector1"],
    defaultSpawn: { x: 0, y: 0, z: 0 }
  },
  Sector2: {
    file: "maps/Sector2.js",
    initNames: ["init_Sector2", "load_Sector2", "buildSector2", "initSector2"],
    defaultSpawn: { x: 0, y: 0, z: 0 }
  },
  Sector3: {
    file: "maps/Sector3.js",
    initNames: ["init_Sector3", "load_Sector3", "buildSector3", "initSector3"],
    defaultSpawn: { x: 0, y: 0, z: 0 }
  },
  Sector4: {
    file: "maps/Sector4.js",
    initNames: ["init_Sector4", "load_Sector4", "buildSector4", "initSector4"],
    defaultSpawn: { x: 0, y: 0, z: 0 }
  },
  elevator: {
    file: "maps/elevator.js",
    initNames: ["init_elevator", "load_elevator", "buildElevator", "initElevator"],
    defaultSpawn: { x: 0, y: 0, z: 0 }
  },
  outside: {
    file: "maps/outside.js",
    initNames: ["init_outside", "load_outside", "buildOutside", "initOutside"],
    defaultSpawn: { x: 0, y: 0, z: 0 }
  },
  outside_earth: {
    file: "maps/outside_earth.js",
    initNames: ["init_outside_earth", "load_outside_earth", "buildOutsideEarth", "initOutsideEarth"],
    defaultSpawn: { x: 0, y: 0, z: 0 }
  }
};

// Dedicated group that holds only the currently loaded map script's objects
const mapContainer = new THREE.Group();
mapContainer.name = "ActiveMapContainer";
scene.add(mapContainer);

// Colliders and interactables registered by the loaded map scripts
window.mapColliders = [];
window.mapInteractables = [];

function clearCurrentMap() {
  while (mapContainer.children.length > 0) {
    mapContainer.remove(mapContainer.children[0]);
  }
  window.mapColliders = [];
  window.mapInteractables = [];
}

// Helper for map scripts to register solid walls/floors/props for collision
function registerCollider(meshOrBox, isSolid = true) {
  if (!meshOrBox) return;
  if (meshOrBox.isBox3) {
    window.mapColliders.push({ box: meshOrBox, solid: isSolid });
  } else if (meshOrBox.isObject3D) {
    meshOrBox.updateWorldMatrix(true, false);
    const box = new THREE.Box3().setFromObject(meshOrBox);
    window.mapColliders.push({ mesh: meshOrBox, box: box, solid: isSolid });
  }
}

// --- 3D Collision Detection & Resolution (Horizontal + Vertical) ---
function resolveHorizontalCollisions() {
  const playerBox = updatePlayerColliderBox();
  const r = PLAYER_COLLIDER.radius;

  for (let i = 0; i < window.mapColliders.length; i++) {
    const entry = window.mapColliders[i];
    if (entry.solid === false) continue;

    // Refresh bounding box if tied to a moving mesh (e.g., sliding door)
    if (entry.mesh) {
      if (!entry.mesh.visible) continue;
      entry.mesh.updateWorldMatrix(true, false);
      entry.box.setFromObject(entry.mesh);
    }

    const wallBox = entry.box;
    if (!wallBox || wallBox.isEmpty()) continue;

    // Ignore floors/ledges below stepHeight so player can walk up small steps smoothly
    if (wallBox.max.y <= Player_Y + PLAYER_COLLIDER.stepHeight) continue;
    // Ignore ceilings above player's head
    if (wallBox.min.y >= Player_Y + getPlayerColliderHeight()) continue;

    if (playerBox.intersectsBox(wallBox)) {
      const overlapLeft = playerBox.max.x - wallBox.min.x;
      const overlapRight = wallBox.max.x - playerBox.min.x;
      const overlapFront = playerBox.max.z - wallBox.min.z;
      const overlapBack = wallBox.max.z - playerBox.min.z;

      const minOverlapX = Math.min(overlapLeft, overlapRight);
      const minOverlapZ = Math.min(overlapFront, overlapBack);

      if (minOverlapX < minOverlapZ) {
        if (overlapLeft < overlapRight) {
          Player_X = wallBox.min.x - r;
        } else {
          Player_X = wallBox.max.x + r;
        }
      } else {
        if (overlapFront < overlapBack) {
          Player_Z = wallBox.min.z - r;
        } else {
          Player_Z = wallBox.max.z + r;
        }
      }
      updatePlayerColliderBox();
    }
  }
}

function resolveVerticalCollisions() {
  const playerBox = updatePlayerColliderBox();
  const h = getPlayerColliderHeight();
  let landed = false;

  // Base ground plane at Y = 0
  if (Player_Y <= 0) {
    Player_Y = 0;
    velocity_Y = 0;
    landed = true;
  }

  for (let i = 0; i < window.mapColliders.length; i++) {
    const entry = window.mapColliders[i];
    if (entry.solid === false) continue;

    if (entry.mesh) {
      if (!entry.mesh.visible) continue;
      entry.mesh.updateWorldMatrix(true, false);
      entry.box.setFromObject(entry.mesh);
    }

    const box = entry.box;
    if (!box || box.isEmpty()) continue;

    if (playerBox.intersectsBox(box)) {
      // Landing on top of a floor/platform/object
      if (velocity_Y <= 0 && Player_Y >= box.max.y - PLAYER_COLLIDER.stepHeight) {
        Player_Y = box.max.y;
        velocity_Y = 0;
        landed = true;
      } else if (velocity_Y > 0 && Player_Y + h <= box.min.y + 0.25) {
        // Hitting head on ceiling
        Player_Y = box.min.y - h;
        velocity_Y = 0;
      }
      updatePlayerColliderBox();
    }
  }

  isGrounded = landed;
}

// --- Articulated Character Rig Builder (With Sculpted Face, Hair & Role Gear) ---
const rig = [];
let playerRig = null;

function buildHairMesh(style, hairMat) {
  const hairGroup = new THREE.Group();
  hairGroup.name = "HairMesh";

  if (style === "bald") {
    return hairGroup;
  }

  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.232, 0.055, 0.232), hairMat);
  topCap.position.set(0, 0.115, -0.004);
  topCap.castShadow = true;
  hairGroup.add(topCap);

  const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.16, 0.045), hairMat);
  backHair.position.set(0, 0.02, -0.102);
  hairGroup.add(backHair);

  const leftSide = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.11, 0.16), hairMat);
  leftSide.position.set(-0.108, 0.045, -0.02);
  const rightSide = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.11, 0.16), hairMat);
  rightSide.position.set(0.108, 0.045, -0.02);
  hairGroup.add(leftSide, rightSide);

  if (style === "short") {
    const frontFringe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.04), hairMat);
    frontFringe.position.set(0, 0.095, 0.102);
    hairGroup.add(frontFringe);
  } else if (style === "spiky") {
    for (let s = -2; s <= 2; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 5), hairMat);
      spike.position.set(s * 0.042, 0.165, 0.02 - Math.abs(s) * 0.015);
      spike.rotation.x = 0.25;
      spike.rotation.z = -s * 0.15;
      hairGroup.add(spike);
    }
  } else if (style === "long") {
    const longBack = new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.28, 0.05), hairMat);
    longBack.position.set(0, -0.06, -0.105);
    hairGroup.add(longBack);

    const leftLock = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.06), hairMat);
    leftLock.position.set(-0.108, -0.03, 0.04);
    const rightLock = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.06), hairMat);
    rightLock.position.set(0.108, -0.03, 0.04);
    hairGroup.add(leftLock, rightLock);
  }

  return hairGroup;
}

function buildFaceMesh(skinMat, hairMat) {
  const faceGroup = new THREE.Group();
  faceGroup.name = "FaceMesh";

  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8f8f8, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1a2639, roughness: 0.1 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xc97b6b, roughness: 0.5 });
  const browMat = hairMat;

  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.025), skinMat);
  browRidge.position.set(0, 0.052, 0.112);
  faceGroup.add(browRidge);

  const leftCheek = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.02), skinMat);
  leftCheek.position.set(-0.058, -0.012, 0.11);
  const rightCheek = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.02), skinMat);
  rightCheek.position.set(0.058, -0.012, 0.11);
  faceGroup.add(leftCheek, rightCheek);

  const chin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.025), skinMat);
  chin.position.set(0, -0.095, 0.108);
  faceGroup.add(chin);

  const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, 0.015), browMat);
  leftBrow.position.set(-0.048, 0.055, 0.122);
  leftBrow.rotation.z = -0.06;
  const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, 0.015), browMat);
  rightBrow.position.set(0.048, 0.055, 0.122);
  rightBrow.rotation.z = 0.06;
  faceGroup.add(leftBrow, rightBrow);

  function createEye(xOffset) {
    const eye = new THREE.Group();
    eye.position.set(xOffset, 0.028, 0.112);
    const white = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.022, 0.012), scleraMat);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.015), pupilMat);
    pupil.position.z = 0.002;
    eye.add(white, pupil);
    return eye;
  }
  faceGroup.add(createEye(-0.048), createEye(0.048));

  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.045, 0.025), skinMat);
  noseBridge.position.set(0, 0.008, 0.12);
  noseBridge.rotation.x = -0.15;
  const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.032), skinMat);
  noseTip.position.set(0, -0.014, 0.125);
  faceGroup.add(noseBridge, noseTip);

  const upperLip = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.01, 0.016), lipMat);
  upperLip.position.set(0, -0.052, 0.116);
  const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.016), lipMat);
  lowerLip.position.set(0, -0.062, 0.115);
  faceGroup.add(upperLip, lowerLip);

  const leftEar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.055, 0.03), skinMat);
  leftEar.position.set(-0.115, 0.015, 0);
  const rightEar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.055, 0.03), skinMat);
  rightEar.position.set(0.115, 0.015, 0);
  faceGroup.add(leftEar, rightEar);

  return faceGroup;
}

// --- Role-Specific 3D Equipment & Uniform Meshes ---
function buildRoleEquipment(parts, cfg, isLocalPlayer) {
  const gear = cfg.gear || {};
  const equipmentGroup = new THREE.Group();
  equipmentGroup.name = "RoleEquipment";
  parts.equipment = equipmentGroup;

  const [pelvis, abdomen, chest] = parts.torso;
  const head = parts.head;
  const [leftThigh, leftShin] = parts.leftLeg;
  const [rightThigh, rightShin] = parts.rightLeg;
  const [leftUpperArm, leftForearm] = parts.leftArm;
  const [rightUpperArm, rightForearm] = parts.rightArm;

  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, metalness: 0.6, roughness: 0.4 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.85 });

  // 1. Tactical Helmet + Visor + Night Vision Goggles
  if (gear.helmet && head) {
    const helmetMat = new THREE.MeshStandardMaterial({
      color: gear.helmetColor || 0x22262c,
      roughness: 0.45,
      metalness: 0.2
    });
    const helmetGroup = new THREE.Group();

    const dome = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.11, 0.265), helmetMat);
    dome.position.set(0, 0.10, -0.005);
    dome.castShadow = true;

    const backGuard = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.13, 0.05), helmetMat);
    backGuard.position.set(0, 0.02, -0.115);

    const leftEarGuard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.10, 0.16), helmetMat);
    leftEarGuard.position.set(-0.122, 0.03, -0.02);
    const rightEarGuard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.10, 0.16), helmetMat);
    rightEarGuard.position.set(0.122, 0.03, -0.02);

    const chinStrap = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.015, 0.02), strapMat);
    chinStrap.position.set(0, -0.09, 0.04);

    helmetGroup.add(dome, backGuard, leftEarGuard, rightEarGuard, chinStrap);

    if (gear.visor) {
      const visorMat = new THREE.MeshStandardMaterial({
        color: 0x111822,
        metalness: 0.85,
        roughness: 0.15,
        transparent: true,
        opacity: 0.82
      });
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.075, 0.025), visorMat);
      visor.position.set(0, 0.032, 0.122);
      helmetGroup.add(visor);
    }

    if (gear.nvgs) {
      const nvgMount = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), darkMetalMat);
      nvgMount.position.set(0, 0.115, 0.13);
      const lensMat = new THREE.MeshStandardMaterial({
        color: 0x18ff6d,
        emissive: 0x0a7a32,
        roughness: 0.2
      });
      const tubeL = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.055, 8), darkMetalMat);
      tubeL.rotation.x = Math.PI / 2;
      tubeL.position.set(-0.032, 0.09, 0.145);
      const glassL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.058, 8), lensMat);
      glassL.rotation.x = Math.PI / 2;
      glassL.position.set(-0.032, 0.09, 0.145);

      const tubeR = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.055, 8), darkMetalMat);
      tubeR.rotation.x = Math.PI / 2;
      tubeR.position.set(0.032, 0.09, 0.145);
      const glassR = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.058, 8), lensMat);
      glassR.rotation.x = Math.PI / 2;
      glassR.position.set(0.032, 0.09, 0.145);

      helmetGroup.add(nvgMount, tubeL, glassL, tubeR, glassR);
    }

    if (parts.hair) parts.hair.visible = false;
    head.add(helmetGroup);
  }

  // 2. Officer Beret
  if (gear.beret && head) {
    const beretMat = new THREE.MeshStandardMaterial({ color: gear.beretColor || 0x1e4d2b, roughness: 0.8 });
    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.05, 12), beretMat);
    beret.position.set(0.015, 0.13, 0);
    beret.rotation.z = -0.18;
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.01), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8 }));
    badge.position.set(-0.04, 0.125, 0.12);
    head.add(beret, badge);
  }

  // 3. Hazmat Hood & Oxygen Tank
  if (gear.hazmatHood && head) {
    const hazMat = new THREE.MeshStandardMaterial({ color: gear.hazmatColor || 0xd4af37, roughness: 0.5 });
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.27, 0.25), hazMat);
    hood.position.set(0, 0.005, -0.005);
    const faceShield = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.13, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x88ccff, transparent: true, opacity: 0.55, roughness: 0.1 })
    );
    faceShield.position.set(0, 0.02, 0.118);
    if (parts.hair) parts.hair.visible = false;
    head.add(hood, faceShield);
  }

  if (gear.oxygenTank) {
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x4a525a, metalness: 0.6, roughness: 0.35 });
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.36, 12), tankMat);
    tank.position.set(0, 0.02, -0.17);
    const valve = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), darkMetalMat);
    valve.position.set(0, 0.21, -0.17);
    chest.add(tank, valve);
  }

  // 4. Gas Mask
  if (gear.gasMask && head) {
    const maskMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 });
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.06), maskMat);
    muzzle.position.set(0, -0.045, 0.125);
    const filterL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 10), darkMetalMat);
    filterL.rotation.x = Math.PI / 2;
    filterL.position.set(-0.045, -0.055, 0.155);
    const filterR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 10), darkMetalMat);
    filterR.rotation.x = Math.PI / 2;
    filterR.position.set(0.045, -0.055, 0.155);
    head.add(muzzle, filterL, filterR);
  }

  // 5. Glasses
  if (gear.glasses && head) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xaad4ff, transparent: true, opacity: 0.45 });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.01), frameMat);
    bridge.position.set(0, 0.032, 0.125);
    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.026, 0.008), glassMat);
    lensL.position.set(-0.048, 0.028, 0.124);
    const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.026, 0.008), glassMat);
    lensR.position.set(0.048, 0.028, 0.124);
    head.add(bridge, lensL, lensR);
  }

  // 6. Tactical Kevlar Vest & Mag Pouches
  if (gear.vest) {
    const vestMat = new THREE.MeshStandardMaterial({
      color: gear.vestColor || 0x1c2026,
      roughness: 0.85
    });
    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.27, 0.275), vestMat);
    vestBody.position.set(0, 0, 0);
    vestBody.castShadow = true;
    chest.add(vestBody);

    for (let p = -1; p <= 1; p++) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.045), strapMat);
      pouch.position.set(p * 0.11, -0.04, 0.145);
      chest.add(pouch);
    }

    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.035), darkMetalMat);
    radio.position.set(-0.14, 0.06, 0.145);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 6), darkMetalMat);
    antenna.position.set(-0.14, 0.13, 0.145);
    chest.add(radio, antenna);

    if (gear.heavyArmor) {
      const neckGuard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.24), vestMat);
      neckGuard.position.set(0, 0.15, 0);
      const groinPad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.04), vestMat);
      groinPad.position.set(0, -0.06, 0.12);
      chest.add(neckGuard);
      pelvis.add(groinPad);
    }

    if (isLocalPlayer) {
      vestBody.visible = false;
    }
  }

  // 7. Shoulder Pads & Knee Pads
  if (gear.shoulderPads) {
    const padMat = new THREE.MeshStandardMaterial({ color: gear.vestColor || 0x1c2026, roughness: 0.7 });
    const padL = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.12, 0.145), padMat);
    padL.position.set(-0.015, 0.08, 0);
    const padR = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.12, 0.145), padMat);
    padR.position.set(0.015, 0.08, 0);
    leftUpperArm.add(padL);
    rightUpperArm.add(padR);
  }

  if (gear.kneePads) {
    const kneeL = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.09, 0.145), strapMat);
    kneeL.position.set(0, 0.14, 0.015);
    const kneeR = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.09, 0.145), strapMat);
    kneeR.position.set(0, 0.14, 0.015);
    leftShin.add(kneeL);
    rightShin.add(kneeR);
  }

  // 8. Tactical Duty Belt & Drop-Leg Holster
  if (gear.belt) {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.385, 0.055, 0.245), strapMat);
    belt.position.set(0, 0.04, 0);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), darkMetalMat);
    buckle.position.set(0, 0.04, 0.125);
    pelvis.add(belt, buckle);
  }

  if (gear.holster) {
    const holsterStrap = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.035, 0.155), strapMat);
    holsterStrap.position.set(0, 0.02, 0);
    const holsterBody = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.15, 0.09), strapMat);
    holsterBody.position.set(0.085, -0.02, 0.01);
    const pistolGrip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.06, 0.045), darkMetalMat);
    pistolGrip.position.set(0.088, 0.065, -0.01);
    pistolGrip.rotation.x = -0.35;
    rightThigh.add(holsterStrap, holsterBody, pistolGrip);
  }

  // 9. Lab Coat / Executive Suit Lapels, Tie & ID Badge
  if (gear.labCoat || gear.suit) {
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const tieMat = new THREE.MeshStandardMaterial({ color: gear.tieColor || 0x1e3a5f, roughness: 0.5 });

    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.015), shirtMat);
    shirtV.position.set(0, 0.02, 0.121);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.02), tieMat);
    tie.position.set(0, 0.01, 0.124);
    chest.add(shirtV, tie);

    if (gear.labCoat) {
      const coatMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f7, roughness: 0.75 });
      const coatSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.235), coatMat);
      coatSkirt.position.set(0, -0.02, 0);
      pelvis.add(coatSkirt);
    }
  }

  if (gear.badge) {
    const badgeCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.065, 0.01),
      new THREE.MeshStandardMaterial({ color: 0x2b7de9, emissive: 0x0a254d })
    );
    badgeCard.position.set(-0.11, 0.05, 0.125);
    chest.add(badgeCard);
  }

  // 10. Class-D Security Collar & Wrist Cuffs
  if (gear.collar) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.03, 12), darkMetalMat);
    collar.position.set(0, 0.01, 0);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.015, 0.015),
      new THREE.MeshStandardMaterial({ color: 0xff2200, emissive: 0xaa0000 })
    );
    led.position.set(0, 0.01, 0.082);
    parts.neck[0].add(collar, led);
  }

  if (gear.cuffs) {
    const cuffL = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.025, 0.105), darkMetalMat);
    cuffL.position.set(0, -0.11, 0);
    const cuffR = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.025, 0.105), darkMetalMat);
    cuffR.position.set(0, -0.11, 0);
    leftForearm.add(cuffL);
    rightForearm.add(cuffR);
  }

  // 11. Tactical / Civilian Backpack
  if (gear.backpack) {
    const packMat = new THREE.MeshStandardMaterial({ color: gear.backpackColor || 0x2c3036, roughness: 0.85 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.14), packMat);
    pack.position.set(0, -0.02, -0.18);
    pack.castShadow = true;
    chest.add(pack);
  }
}

function createCharacterRig(roleKey = "classD", isLocalPlayer = false, hairStyle = "short") {
  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG.classD;
  const root = new THREE.Group();
  root.name = `Rig_${roleKey}`;

  const torsoMat = new THREE.MeshStandardMaterial({ color: cfg.torsoColor, roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: cfg.pantsColor, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.85 });

  const parts = {
    root: root,
    torso: [],
    neck: [],
    head: null,
    face: null,
    hair: null,
    leftArm: [],
    rightArm: [],
    leftLeg: [],
    rightLeg: [],
    leftFingers: [],
    rightFingers: []
  };

  // 1. Torso (3 hierarchical segments: Pelvis -> Abdomen -> Chest)
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.22), pantsMat);
  pelvis.position.set(0, 0.92, 0);
  pelvis.castShadow = true;
  root.add(pelvis);

  const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.20), torsoMat);
  abdomen.position.set(0, 0.20, 0);
  abdomen.castShadow = true;
  pelvis.add(abdomen);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.26, 0.24), torsoMat);
  chest.position.set(0, 0.24, 0);
  chest.castShadow = true;
  abdomen.add(chest);

  parts.torso.push(pelvis, abdomen, chest);

  // 2. Neck (2 segments: Lower Neck -> Upper Neck)
  const lowerNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.07, 10), skinMat);
  lowerNeck.position.set(0, 0.165, 0);
  chest.add(lowerNeck);

  const upperNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.07, 10), skinMat);
  upperNeck.position.set(0, 0.07, 0);
  lowerNeck.add(upperNeck);

  parts.neck.push(lowerNeck, upperNeck);

  // 3. Head (1 segment) + Face Mesh + Hair Mesh
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), skinMat);
  head.position.set(0, 0.155, 0);
  head.castShadow = true;
  upperNeck.add(head);
  parts.head = head;

  const faceMesh = buildFaceMesh(skinMat, hairMat);
  head.add(faceMesh);
  parts.face = faceMesh;

  const hairMesh = buildHairMesh(hairStyle, hairMat);
  head.add(hairMesh);
  parts.hair = hairMesh;

  // Helper to build a 3-segment arm + 5 articulated fingers
  function buildArm(sideSign) {
    const armSegments = [];
    const fingers = [];

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.11), torsoMat);
    upperArm.position.set(sideSign * 0.26, 0.0, 0);
    upperArm.castShadow = true;
    chest.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.26, 0.095), skinMat);
    forearm.position.set(0, -0.27, 0);
    forearm.castShadow = true;
    upperArm.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.09, 0.04), skinMat);
    hand.position.set(0, -0.175, 0);
    hand.castShadow = true;
    forearm.add(hand);

    armSegments.push(upperArm, forearm, hand);

    // 5 Fingers per hand
    for (let f = 0; f < 5; f++) {
      const isThumb = f === 0;
      const fingerGeo = new THREE.BoxGeometry(
        isThumb ? 0.018 : 0.015,
        isThumb ? 0.045 : 0.06,
        0.015
      );
      const finger = new THREE.Mesh(fingerGeo, skinMat);
      if (isThumb) {
        finger.position.set(sideSign * -0.045, -0.02, 0.015);
        finger.rotation.z = sideSign * -0.4;
      } else {
        const offsetX = -0.03 + (f - 1) * 0.02;
        finger.position.set(offsetX, -0.07, 0);
      }
      hand.add(finger);
      fingers.push(finger);
    }

    return { armSegments, fingers, hand };
  }

  const leftArmData = buildArm(-1);
  const rightArmData = buildArm(1);
  parts.leftArm = leftArmData.armSegments;
  parts.rightArm = rightArmData.armSegments;
  parts.leftFingers = leftArmData.fingers;
  parts.rightFingers = rightArmData.fingers;

  // Held Item Anchor on Right Hand
  const heldItemAnchor = new THREE.Group();
  heldItemAnchor.name = "HeldItemAnchor";
  heldItemAnchor.position.set(0, -0.04, 0.05);
  rightArmData.hand.add(heldItemAnchor);
  parts.heldItemAnchor = heldItemAnchor;

  // Helper to build a 3-segment leg (Thigh -> Shin -> Foot)
  function buildLeg(sideSign) {
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), pantsMat);
    thigh.position.set(sideSign * 0.10, -0.28, 0);
    thigh.castShadow = true;
    pelvis.add(thigh);

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.40, 0.12), pantsMat);
    shin.position.set(0, -0.41, 0);
    shin.castShadow = true;
    thigh.add(shin);

    const footMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.22), footMat);
    foot.position.set(0, -0.24, 0.04);
    foot.castShadow = true;
    shin.add(foot);

    return [thigh, shin, foot];
  }

  parts.leftLeg = buildLeg(-1);
  parts.rightLeg = buildLeg(1);

  // Attach role-specific helmets, vests, holsters, gas masks, lab coats, etc.
  buildRoleEquipment(parts, cfg, isLocalPlayer);

  // True First-Person View: Hide head/neck/chest mesh geometry so nothing clips in front of your face,
  // while keeping your arms/hands and lower body visible when looking down.
  if (isLocalPlayer) {
    head.visible = false;
    lowerNeck.visible = false;
    upperNeck.visible = false;
    chest.material = new THREE.MeshBasicMaterial({ visible: false });
  }

  scene.add(root);
  rig.push(parts);
  return parts;
}

// --- Character Selector UI (Saved in localStorage) ---
function createCharacterSelectorUI() {
  const overlay = document.createElement("div");
  overlay.id = "char-selector-overlay";
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    backgroundColor: "rgba(10, 10, 14, 0.92)",
    color: "#f0f0f0",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    zIndex: "9999",
    padding: "20px",
    fontFamily: "monospace, sans-serif",
    overflowY: "auto"
  });

  const panel = document.createElement("div");
  Object.assign(panel.style, {
    maxWidth: "900px",
    width: "100%",
    backgroundColor: "#181820",
    border: "2px solid #3a3a48",
    borderRadius: "8px",
    padding: "24px",
    boxShadow: "0 12px 40px rgba(0,0,0,0.8)"
  });

  const header = document.createElement("div");
  header.style.display = "flex";
  header.style.justifyContent = "space-between";
  header.style.alignItems = "center";
  header.style.marginBottom = "16px";
  header.style.flexWrap = "wrap";
  header.style.gap = "10px";

  const title = document.createElement("h2");
  title.textContent = "SITE-19 PERSONNEL DEPLOYMENT";
  title.style.letterSpacing = "2px";
  title.style.color = "#ff7b29";

  const levelBadge = document.createElement("div");
  levelBadge.id = "player-level-badge";
  Object.assign(levelBadge.style, {
    backgroundColor: "#252530",
    padding: "8px 14px",
    borderRadius: "4px",
    border: "1px solid #4a4a5a",
    fontSize: "14px"
  });

  header.appendChild(title);
  header.appendChild(levelBadge);
  panel.appendChild(header);

  // Hair Selector Bar
  const hairBar = document.createElement("div");
  hairBar.style.marginBottom = "18px";
  hairBar.style.display = "flex";
  hairBar.style.alignItems = "center";
  hairBar.style.gap = "10px";
  hairBar.style.flexWrap = "wrap";

  const hairLabel = document.createElement("span");
  hairLabel.textContent = "Hair Style:";
  hairLabel.style.fontWeight = "bold";
  hairBar.appendChild(hairLabel);

  ["short", "spiky", "long", "bald"].forEach((style) => {
    const btn = document.createElement("button");
    btn.textContent = style.toUpperCase();
    Object.assign(btn.style, {
      padding: "6px 12px",
      cursor: "pointer",
      borderRadius: "4px",
      border: selectedHairStyle === style ? "2px solid #ff7b29" : "1px solid #444",
      backgroundColor: selectedHairStyle === style ? "#332218" : "#22222b",
      color: "#fff",
      fontFamily: "inherit"
    });
    btn.onclick = () => {
      selectedHairStyle = style;
      renderRoleSelector();
    };
    hairBar.appendChild(btn);
  });

  panel.appendChild(hairBar);

  // Role Grid
  const grid = document.createElement("div");
  grid.id = "role-cards-grid";
  Object.assign(grid.style, {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "12px",
    maxHeight: "55vh",
    overflowY: "auto",
    paddingRight: "6px"
  });
  panel.appendChild(grid);

  overlay.appendChild(panel);
  document.body.appendChild(overlay);
  renderRoleSelector();
}

function renderRoleSelector() {
  const badge = document.getElementById("player-level-badge");
  const grid = document.getElementById("role-cards-grid");
  if (!badge || !grid) return;

  const xpNeeded = (playerLevel + 1) * 100;
  badge.innerHTML = `Clearance Level: <strong>${playerLevel}</strong> (${playerXP}/${xpNeeded} XP)`;

  grid.innerHTML = "";
  roles.forEach((roleKey) => {
    const cfg = ROLE_CONFIG[roleKey];
    if (!cfg) return;

    const unlocked = playerLevel >= cfg.levelRequired;
    const card = document.createElement("div");
    Object.assign(card.style, {
      backgroundColor: unlocked ? "#22222c" : "#141419",
      border: unlocked ? "1px solid #4d4d5e" : "1px solid #2a2a33",
      borderRadius: "6px",
      padding: "14px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      opacity: unlocked ? "1" : "0.55"
    });

    const top = document.createElement("div");
    const roleTitle = document.createElement("div");
    roleTitle.style.fontWeight = "bold";
    roleTitle.style.fontSize = "15px";
    roleTitle.style.marginBottom = "4px";
    roleTitle.style.color = unlocked ? "#ffffff" : "#888899";
    roleTitle.textContent = cfg.label;

    const reqTag = document.createElement("div");
    reqTag.style.fontSize = "12px";
    reqTag.style.marginBottom = "8px";
    reqTag.style.color = unlocked ? "#5cb85c" : "#d9534f";
    reqTag.textContent = unlocked
      ? `UNLOCKED (Req: Lvl ${cfg.levelRequired}) • Spawn: ${cfg.spawnMap}`
      : `LOCKED — Requires Level ${cfg.levelRequired}`;

    const desc = document.createElement("p");
    desc.style.fontSize = "12px";
    desc.style.color = "#bbbbcc";
    desc.style.marginBottom = "12px";
    desc.textContent = cfg.desc;

    top.appendChild(roleTitle);
    top.appendChild(reqTag);
    top.appendChild(desc);

    const deployBtn = document.createElement("button");
    deployBtn.textContent = unlocked ? "DEPLOY" : `LOCKED (LVL ${cfg.levelRequired})`;
    deployBtn.disabled = !unlocked;
    Object.assign(deployBtn.style, {
      width: "100%",
      padding: "8px",
      borderRadius: "4px",
      border: "none",
      backgroundColor: unlocked ? "#e66c1c" : "#2b2b36",
      color: unlocked ? "#ffffff" : "#666677",
      fontWeight: "bold",
      cursor: unlocked ? "pointer" : "not-allowed",
      fontFamily: "inherit"
    });

    if (unlocked) {
      deployBtn.onclick = () => selectRoleAndStart(roleKey);
    }

    card.appendChild(top);
    card.appendChild(deployBtn);
    grid.appendChild(card);
  });
}

function selectRoleAndStart(roleKey) {
  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG.classD;
  Player = roleKey;
  current_map = cfg.spawnMap;
  hotbar_items = [...cfg.loadout];
  expanded_pack = current_map === "outside" || current_map === "outside_earth";

  if (playerRig && playerRig.root) {
    scene.remove(playerRig.root);
  }

  playerRig = createCharacterRig(Player, true, selectedHairStyle);
  equipHotbarSlot(0);

  const overlay = document.getElementById("char-selector-overlay");
  if (overlay) {
    overlay.style.display = "none";
  }

  gameStarted = true;
  LoadCurrentMap(5);

  if (controls === "PC" && canvas.requestPointerLock) {
    canvas.requestPointerLock();
  }
}

// --- Hotbar & Inventory Point Calculation ---
function getHotbarPoints() {
  let total = 0;
  for (let i = 0; i < hotbar_items.length; i++) {
    const item = hotbar_items[i];
    if (item && ITEM_DATA[item]) {
      total += ITEM_DATA[item].points;
    }
  }
  return total;
}

function equipHotbarSlot(slotIndex) {
  if (slotIndex < 0 || slotIndex >= hotbar_items.length) return;
  item_held = slotIndex;
  const activeItem = hotbar_items[item_held];
  console.log(
    `Equipped slot ${slotIndex + 1}: ${activeItem || "Empty"} (Points: ${getHotbarPoints()}/${MAX_HOTBAR_POINTS})`
  );
}

// --- Global Facility Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
dirLight.position.set(10, 20, 10);
dirLight.castShadow = true;
scene.add(dirLight);

// --- Input Controls (WASD, Jump, Crouch, Interact, Hotbar 1-7, Mouse Look) ---
const keysPressed = {};

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keysPressed[key] = true;

  // Toggle Character Selector Screen with M
  if (key === "m") {
    const overlay = document.getElementById("char-selector-overlay");
    if (overlay) {
      const isHidden = overlay.style.display === "none";
      overlay.style.display = isHidden ? "flex" : "none";
      gameStarted = !isHidden;
      if (isHidden && document.pointerLockElement) {
        document.exitPointerLock();
      }
      renderRoleSelector();
    }
  }

  if (!gameStarted) return;

  // Hotbar slots 1-7
  if (key >= "1" && key <= "7") {
    equipHotbarSlot(parseInt(key, 10) - 1);
  }

  // Spacebar Jump
  if (e.code === "Space" && isGrounded) {
    velocity_Y = 5.5;
    isGrounded = false;
  }

  // C to Crouch
  if (key === "c") {
    isCrouching = !isCrouching;
    resolveVerticalCollisions();
  }

  // E to Interact (triggers custom onInteract callbacks registered by map scripts + grants XP)
  if (key === "e") {
    window.mapInteractables.forEach((obj) => {
      const dist = Math.hypot(Player_X - obj.position.x, Player_Z - obj.position.z);
      if (dist <= 3.0 && typeof obj.userData?.onInteract === "function") {
        obj.userData.onInteract(obj);
      }
    });
    addXP(25);
    console.log("Interact triggered! XP +25 -> Level:", playerLevel, "XP:", playerXP);
  }
});

window.addEventListener("keyup", (e) => {
  keysPressed[e.key.toLowerCase()] = false;
});

// Pointer Lock & First-Person Mouse Look
canvas.addEventListener("click", () => {
  if (gameStarted && controls === "PC" && document.pointerLockElement !== canvas) {
    canvas.requestPointerLock();
  }
});

window.addEventListener("mousemove", (e) => {
  if (gameStarted && document.pointerLockElement === canvas) {
    const sensitivity = 0.0022;
    Y_Dir -= e.movementX * sensitivity;
    X_Dir -= e.movementY * sensitivity;
    X_Dir = Math.max(-Math.PI / 2 + 0.08, Math.min(Math.PI / 2 - 0.08, X_Dir));
  }
});

// --- First-Person Player Movement, Collision & Rig Animation Update ---
function updatePlayerAndRig(delta) {
  if (!gameStarted) return;

  const baseSpeed = isCrouching ? 2.2 : 4.8;
  const turnSpeed = 2.0;

  // Arrow key look fallback
  if (keysPressed["arrowleft"]) Y_Dir += turnSpeed * delta;
  if (keysPressed["arrowright"]) Y_Dir -= turnSpeed * delta;
  if (keysPressed["arrowup"]) X_Dir = Math.min(Math.PI / 2 - 0.08, X_Dir + turnSpeed * delta);
  if (keysPressed["arrowdown"]) X_Dir = Math.max(-Math.PI / 2 + 0.08, X_Dir - turnSpeed * delta);

  // Forward & Right movement vectors based on Y_Dir (Yaw)
  const forwardX = -Math.sin(Y_Dir);
  const forwardZ = -Math.cos(Y_Dir);
  const rightX = Math.cos(Y_Dir);
  const rightZ = -Math.sin(Y_Dir);

  let moveX = 0;
  let moveZ = 0;

  if (keysPressed["w"]) { moveX += forwardX; moveZ += forwardZ; }
  if (keysPressed["s"]) { moveX -= forwardX; moveZ -= forwardZ; }
  if (keysPressed["d"]) { moveX += rightX; moveZ += rightZ; }
  if (keysPressed["a"]) { moveX -= rightX; moveZ -= rightZ; }

  const isMoving = moveX !== 0 || moveZ !== 0;
  if (isMoving) {
    const len = Math.hypot(moveX, moveZ);
    Player_X += (moveX / len) * baseSpeed * delta;
    Player_Z += (moveZ / len) * baseSpeed * delta;
    resolveHorizontalCollisions();
  }

  // Gravity & Vertical Collision
  velocity_Y -= 14.0 * delta;
  Player_Y += velocity_Y * delta;
  resolveVerticalCollisions();

  // Update Player Rig Transform & Procedural First-Person Arm/Leg Animation
  if (playerRig) {
    playerRig.root.position.set(Player_X, Player_Y, Player_Z);
    playerRig.root.rotation.y = Y_Dir + Math.PI;

    // Crouch posture
    playerRig.torso[0].position.y = isCrouching ? 0.68 : 0.92;
    playerRig.torso[1].rotation.x = isCrouching ? 0.25 : 0;

    // Swing legs when walking
    const walkCycle = performance.now() * 0.008;
    const swing = isMoving ? Math.sin(walkCycle) * 0.55 : 0;
    playerRig.leftLeg[0].rotation.x = swing;
    playerRig.rightLeg[0].rotation.x = -swing;

    // First-person viewmodel arm pose
    const bob = isMoving ? Math.sin(walkCycle * 2) * 0.04 : 0;
    playerRig.rightArm[0].rotation.x = 0.65 + bob;
    playerRig.rightArm[1].rotation.x = 0.55;
    playerRig.leftArm[0].rotation.x = 0.35 - bob;
    playerRig.leftArm[1].rotation.x = 0.35;
  }

  // True First-Person Eye-Level Camera
  const eyeHeight = (isCrouching ? 1.28 : 1.68) + Player_Y;
  const forwardEyeOffset = 0.16;
  camera.position.set(
    Player_X + forwardX * forwardEyeOffset,
    eyeHeight,
    Player_Z + forwardZ * forwardEyeOffset
  );
  camera.rotation.order = "YXZ";
  camera.rotation.y = Y_Dir;
  camera.rotation.x = X_Dir;
}

// --- Blink Timer (SCP-173 Mechanic) ---
function updateBlinkTimer(deltaMs) {
  if (!gameStarted) return;
  blink_timer -= deltaMs;
  if (blink_timer <= 0) {
    is_blinking = true;
    if (blink_timer <= -150) {
      is_blinking = false;
      blink_timer = max_blink_timer;
    }
  }
}

// --- Resource & FPS Management ---
function CheckResources(level) {
  return level;
}

function CheckFpsNow() {
  const now = performance.now();
  const deltaMs = now - lastFrameTime;
  lastFrameTime = now;
  const deltaSec = Math.min(deltaMs / 1000, 0.1);
  if (deltaSec > 0) {
    fps = Math.round(1 / deltaSec);
  }
  return { deltaSec, deltaMs };
}

function CheckFps(processPriority) {
  if (processPriority === "low") {
    CheckResources(1);
  } else if (processPriority === "medium") {
    CheckResources(2);
  } else if (processPriority === "high") {
    CheckResources(3);
  } else if (processPriority === "needed") {
    return CheckFpsNow();
  }
}

// --- Main Game Loop ---
function GameLoop() {
  const { deltaSec, deltaMs } = CheckFps("needed");
  CheckFps("medium");

  if (gameStarted && expanded_pack === true) {
    showing_expanded = true;
    hunger_thirst_decay_rate_PF = 30 / Math.max(fps, 1);
    hunger = Math.max(0, hunger - hunger_thirst_decay_rate_PF * deltaSec);
    thirst = Math.max(0, thirst - hunger_thirst_decay_rate_PF * 1.2 * deltaSec);
  }

  updateBlinkTimer(deltaMs);
  updatePlayerAndRig(deltaSec);

  renderer.render(scene, camera);
  requestAnimationFrame(GameLoop);
}

// --- Dynamic Sector & Map Loader ---
function findSectorInitFunction(mapName) {
  const entry = MAP_REGISTRY[mapName];
  const candidateNames = entry
    ? entry.initNames
    : [`init_${mapName}`, `load_${mapName}`, `build${mapName}`, `init${mapName}`];

  for (let i = 0; i < candidateNames.length; i++) {
    const fn = window[candidateNames[i]];
    if (typeof fn === "function") {
      return fn;
    }
  }
  return null;
}

function injectSectorScript(mapName, onLoaded, onError) {
  const entry = MAP_REGISTRY[mapName];
  const srcPath = entry ? entry.file : `maps/${mapName}.js`;

  const existing = document.querySelector(`script[src="${srcPath}"]`);
  if (existing) {
    onLoaded();
    return;
  }

  const scriptEl = document.createElement("script");
  scriptEl.src = srcPath;
  scriptEl.defer = true;
  scriptEl.onload = () => onLoaded();
  scriptEl.onerror = (err) => onError(err);
  document.body.appendChild(scriptEl);
}

function setPlayerPosition(x = 0, y = 0, z = 0, yaw = null) {
  Player_X = Number(x) || 0;
  Player_Y = Number(y) || 0;
  Player_Z = Number(z) || 0;
  if (typeof yaw === "number") {
    Y_Dir = yaw;
  }
  velocity_Y = 0;
  isGrounded = true;
  updatePlayerColliderBox();

  if (playerRig && playerRig.root) {
    playerRig.root.position.set(Player_X, Player_Y, Player_Z);
    playerRig.root.rotation.y = Y_Dir + Math.PI;
  }
}

function LoadCurrentMap(priority = 5, customSpawn = null) {
  if (priority <= 0) {
    console.error(`Map "${current_map}" failed to load after maximum retries.`);
    return;
  }

  try {
    console.log(`Loading sector map: ${current_map} (Attempts remaining: ${priority})`);
    clearCurrentMap();

    const runMapSetup = () => {
      const mapInitFn = findSectorInitFunction(current_map);

      if (typeof mapInitFn === "function") {
        // Call the map script's builder function (passing mapContainer, scene, and registerCollider)
        mapInitFn(mapContainer, scene, registerCollider);
      } else {
        console.warn(
          `No map builder function found for "${current_map}". Define init_${current_map}(container, scene, registerCollider) in maps/${current_map}.js.`
        );
      }

      // Place player at requested (X, Y, Z) coordinates or sector default spawn
      const fallbackSpawn = (MAP_REGISTRY[current_map] && MAP_REGISTRY[current_map].defaultSpawn) || { x: 0, y: 0, z: 0 };
      const spawn = customSpawn || fallbackSpawn;
      setPlayerPosition(spawn.x, spawn.y, spawn.z, spawn.yaw);

      // Toggle expanded surface survival mode when outside
      expanded_pack = current_map === "outside" || current_map === "outside_earth";

      // Trigger NPC-s.js spawner for this sector if defined
      if (typeof initNPCs === "function") {
        initNPCs(mapContainer, NPCs, current_map);
      }
    };

    if (findSectorInitFunction(current_map)) {
      runMapSetup();
    } else {
      injectSectorScript(
        current_map,
        runMapSetup,
        (err) => {
          console.warn(`Could not dynamically load ${current_map}.js, retrying...`, err);
          LoadCurrentMap(priority - 1, customSpawn);
        }
      );
    }
  } catch (error) {
    console.error("Failed loading map, trying again...", error);
    LoadCurrentMap(priority - 1, customSpawn);
  }
}

// Global Map-Switching API callable from any map/*.js, elevator.js, or trigger
// Supports both:
//   SwitchSector("Sector1", 10, 0, -5)
//   SwitchSector("Sector1", { x: 10, y: 0, z: -5, yaw: Math.PI })
function SwitchSector(targetMapName, xOrCoords, y, z, yaw) {
  if (!targetMapName) return;

  let spawnCoords = null;
  if (typeof xOrCoords === "object" && xOrCoords !== null) {
    spawnCoords = {
      x: Number(xOrCoords.x) || 0,
      y: Number(xOrCoords.y) || 0,
      z: Number(xOrCoords.z) || 0,
      yaw: typeof xOrCoords.yaw === "number" ? xOrCoords.yaw : undefined
    };
  } else if (typeof xOrCoords === "number" || typeof y === "number" || typeof z === "number") {
    spawnCoords = {
      x: Number(xOrCoords) || 0,
      y: Number(y) || 0,
      z: Number(z) || 0,
      yaw: typeof yaw === "number" ? yaw : undefined
    };
  }

  current_map = targetMapName;
  if (spawnCoords && MAP_REGISTRY[targetMapName]) {
    MAP_REGISTRY[targetMapName].defaultSpawn = { ...spawnCoords };
  }

  LoadCurrentMap(5, spawnCoords);
}

// Expose global aliases on window so any map script can call them directly
window.SwitchSector = SwitchSector;
window.switchMap = SwitchSector;
window.SwitchMap = SwitchSector;
window.LoadCurrentMap = LoadCurrentMap;
window.setPlayerPosition = setPlayerPosition;
window.registerCollider = registerCollider;

// --- Engine Initialization ---
function init() {
  updatePlayerColliderBox();

  if (typeof renderer !== "undefined") {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = true;
    renderer.shadowMap.needsUpdate = true;
  }

  if (typeof scene !== "undefined") {
    scene.traverse((o) => {
      if (o.isDirectionalLight && o.castShadow) {
        o.shadow.mapSize.set(512, 512);
        o.shadow.radius = 2;
        o.shadow.bias = -0.0007;
        o.shadow.normalBias = 0.04;
        if (o.shadow.camera) {
          Object.assign(o.shadow.camera, {
            left: -44,
            right: 44,
            top: 44,
            bottom: -44,
            near: 1,
            far: 120
          });
          o.shadow.camera.updateProjectionMatrix();
        }
      } else if ((o.isSpotLight || o.isPointLight) && o.castShadow) {
        o.shadow.mapSize.set(256, 256);
        o.shadow.radius = 2;
        o.shadow.bias = -0.0007;
        o.shadow.normalBias = 0.03;
      }
    });
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Open the Character Selector Screen on startup (press M anytime to reopen)
  createCharacterSelectorUI();
  GameLoop();
}

init();
