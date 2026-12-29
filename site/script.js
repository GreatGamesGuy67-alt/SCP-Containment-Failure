/*=========================================/
/==========[ JAVASCRIPT ENGINE ]===========/
/==========( DO NOT STEAL CODE )===========/
/============={v1.0 - PART 1/4}============/
/=============<©SCP_GGG67A™>===============/
/=========================================*/

let Player_X = 0;
let Player_Y = 0;
let Player_Z = 0;
let X_Dir = 0;
let Y_Dir = 0;
let Z_dir = 0;
let item_held = 0;
let controlls = "PC";

const AllExsistingItems = [
  "fists", "mop", "OmniCard", "level6card", "level5card", "level4card", "level3card", "level2card", "level1card",
  "glock16", "deagle", "50cal_ammo", "302cal_ammo", "medkit", "bandage", "scp-207", "scp-500", "scp-500-1",
  "vial", "008stained_vial", "P90", "pizza", "water", "MRE", "eye_drops", "SCRAMBLE_goggles", "coffee-beans",
  "axe", "tatical-vest", "tatical-helmet", "hardhat", "glass-shiv"
];

const ITEM_POINT_WEIGHTS = {
  "fists": 0,
  "vial": 1, "008stained_vial": 1, "50cal_ammo": 1, "302cal_ammo": 1, "eye_drops": 1, "coffee-beans": 1, "water": 1,
  "level1card": 1, "level2card": 1, "level3card": 1, "level4card": 1, "level5card": 1, "level6card": 1,
  "mop": 2, "glass-shiv": 2, "bandage": 2, "pizza": 2, "MRE": 2, "scp-207": 2, "scp-500": 2, "scp-500-1": 2,
  "SCRAMBLE_goggles": 2, "tatical-helmet": 2, "hardhat": 2, "OmniCard": 2,
  "glock16": 3, "deagle": 3, "medkit": 3, "tatical-vest": 3,
  "P90": 4, "axe": 4
};
const MAX_HOTBAR_POINTS = 21;

const WEAPON_DAMAGE_MULT = {
  "fists": 1.0,
  "mop": 1.35,
  "glass-shiv": 2.1,
  "axe": 2.75
};
const BASE_MELEE_DAMAGE = 18;

const CONTRABAND_ITEMS = new Set([
  "glass-shiv", "glock16", "deagle", "P90", "50cal_ammo", "302cal_ammo",
  "OmniCard", "level6card", "level5card", "level4card", "level3card", "level2card", "level1card",
  "scp-207", "scp-500", "scp-500-1", "SCRAMBLE_goggles", "axe"
]);

window.isContrabandItem = function (itemName) {
  return !!itemName && CONTRABAND_ITEMS.has(itemName);
};

const ALL_EFFECTS = {
  "Wet_Eyes": { time: 20, type: "good", stages: 1 },
  "Scp008": { time: 120, type: "bad", stages: 5 },
  "bleeding_out": { time: 80, type: "bad", stages: 2 },
  "drunk": { time: 50, type: "mid", stages: 3 },
  "mewing": { time: 5, type: "rizz", stages: 1 },
  "blind": { time: 240, type: "bad", stages: 1 },
  "furryifying": { time: 300, type: "bad", stages: 4 },
  "forgetting_amnethic": { time: 30, type: "bad", stages: 2 },
  "remember_Mnethic": { time: 25, type: "good", stages: 1 }
};

let Player = "classD";
let hotbar_items = ["fists", "mop", "glass-shiv", null, null, null, null];
let invetory = new Array(15).fill(null);
let blink_timer = 6000;
let health = 100;
let stamnia = 100;
let active_effects = [];
let current_map = "CDCZ";
let expanded_pack = false;
let hunger_thirst_decay_rate_PF = 0;
let showing_expanded = false;
let hunger = 100;
let thirst = 100;
let fps = 60;
let startTime = Date.now();
let isDead = false;
let isMenuOpen = true;
let isInventoryOpen = false;
let isQuickMenuOpen = false;
let isHandsUp = false;
let arrestState = null;

window.activeChatNPC = null;
window.worldDroppedItems = [];
window.mapColliders = [];
window.mapWaypoints = [];
window.engineFrameHooks = [];

window.registerEngineFrameHook = function (fn) {
  if (typeof fn === "function" && !window.engineFrameHooks.includes(fn)) {
    window.engineFrameHooks.push(fn);
  }
};

/* ============================================================================
   1. ROLE DEFINITIONS & LOCALSTORAGE SAVE / POST-RUN ITEM RIFT
   ============================================================================ */
const ROLE_CONFIG = {
  "classD": {
    label: "Class-D Personnel", levelRequired: 0, faction: "Class-D", spawnMap: "CDCZ",
    spawnPos: { x: -10.4, y: 0, z: 2.0 }, spawnYaw: -Math.PI / 2,
    shirt: 0xea580c, pants: 0xc2410c, skin: 0xf1c27d, hair: "short",
    hotbar: ["fists", "mop", "glass-shiv", null, null, null, null]
  },
  "civilian": {
    label: "Facility Civilian", levelRequired: 1, faction: "Civilian", spawnMap: "outside",
    spawnPos: { x: 0, y: 0, z: 4 }, spawnYaw: 0,
    shirt: 0x3b82f6, pants: 0x1e293b, skin: 0xe0ac69, hair: "short",
    hotbar: ["fists", "water", "pizza", null, null, null, null]
  },
  "scientest": {
    label: "Research Scientist", levelRequired: 2, faction: "Foundation", spawnMap: "Sector1",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0xf8fafc, pants: 0x334155, skin: 0xffdbac, hair: "short",
    hotbar: ["fists", "level2card", "medkit", "vial", null, null, null]
  },
  "guard": {
    label: "Facility Guard", levelRequired: 3, faction: "Foundation", spawnMap: "CDCZ",
    spawnPos: { x: 0, y: 0, z: -15.0 }, spawnYaw: 0,
    shirt: 0x475569, pants: 0x1e293b, skin: 0xf1c27d, hair: "bald",
    hotbar: ["fists", "glock16", "302cal_ammo", "level2card", "bandage", null, null]
  },
  "MTF": {
    label: "MTF Operative", levelRequired: 5, faction: "Foundation", spawnMap: "Sector2",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x1d4ed8, pants: 0x0f172a, skin: 0xe0ac69, hair: "bald",
    hotbar: ["fists", "P90", "302cal_ammo", "level3card", "medkit", null, null]
  },
  "epsillion11": {
    label: "MTF Epsilon-11 (Nine-Tailed Fox)", levelRequired: 8, faction: "Foundation", spawnMap: "Sector2",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x2563eb, pants: 0x090d16, skin: 0xf1c27d, hair: "bald",
    hotbar: ["fists", "P90", "302cal_ammo", "level4card", "medkit", "SCRAMBLE_goggles", null]
  },
  "NU-7": {
    label: "MTF Nu-7 (Hammer Down)", levelRequired: 10, faction: "Foundation", spawnMap: "outside",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x3f6212, pants: 0x1a2e05, skin: 0xc68642, hair: "bald",
    hotbar: ["fists", "P90", "deagle", "50cal_ammo", "level4card", "medkit", null]
  },
  "beta7": {
    label: "MTF Beta-7 (Maz Hatters)", levelRequired: 12, faction: "Foundation", spawnMap: "Sector3",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0xeab308, pants: 0xca8a04, skin: 0xf1c27d, hair: "bald",
    hotbar: ["fists", "P90", "302cal_ammo", "level4card", "scp-500", "008stained_vial", null]
  },
  "aplha1": {
    label: "MTF Alpha-1 (Red Right Hand)", levelRequired: 15, faction: "Foundation", spawnMap: "Sector4",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x991b1b, pants: 0x090d16, skin: 0xffdbac, hair: "bald",
    hotbar: ["fists", "P90", "deagle", "50cal_ammo", "level5card", "medkit", null]
  },
  "CI": {
    label: "Chaos Insurgency", levelRequired: 18, faction: "Chaos", spawnMap: "outside",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x14532d, pants: 0x052e16, skin: 0x8d5524, hair: "bald",
    hotbar: ["fists", "P90", "302cal_ammo", "level3card", "scp-207", "axe", null]
  },
  "deltacommand": {
    label: "CI Delta Command", levelRequired: 22, faction: "Chaos", spawnMap: "outside",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x064e3b, pants: 0x022c22, skin: 0xe0ac69, hair: "short",
    hotbar: ["fists", "deagle", "50cal_ammo", "level5card", "scp-500", "axe", null]
  },
  "GOC": {
    label: "GOC Strike Team", levelRequired: 25, faction: "GOC", spawnMap: "outside",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x1e3a8a, pants: 0x172554, skin: 0xf1c27d, hair: "bald",
    hotbar: ["fists", "P90", "deagle", "50cal_ammo", "level4card", "medkit", null]
  },
  "SiD": {
    label: "Site Director", levelRequired: 28, faction: "Foundation", spawnMap: "Sector4",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x18181b, pants: 0x09090b, skin: 0xffdbac, hair: "short",
    hotbar: ["fists", "level5card", "deagle", "50cal_ammo", "medkit", null, null]
  },
  "EC_mem": {
    label: "Ethics Committee Member", levelRequired: 30, faction: "Foundation", spawnMap: "Sector4",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x312e81, pants: 0x1e1b4b, skin: 0xe0ac69, hair: "short",
    hotbar: ["fists", "level5card", "glock16", "302cal_ammo", "scp-500", null, null]
  },
  "EC_Chairman": {
    label: "Ethics Committee Chairman", levelRequired: 32, faction: "Foundation", spawnMap: "Sector4",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x4c1d95, pants: 0x1e1b4b, skin: 0xf1c27d, hair: "short",
    hotbar: ["fists", "level6card", "deagle", "50cal_ammo", "scp-500", null, null]
  },
  "council108": {
    label: "Council of 108 Delegate", levelRequired: 34, faction: "GOC", spawnMap: "outside",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x0f766e, pants: 0x134e4a, skin: 0xffdbac, hair: "short",
    hotbar: ["fists", "level5card", "glock16", "302cal_ammo", "medkit", null, null]
  },
  "O5": {
    label: "O5 Council Member", levelRequired: 35, faction: "Foundation", spawnMap: "Sector4",
    spawnPos: { x: 0, y: 0, z: 0 }, spawnYaw: 0,
    shirt: 0x09090b, pants: 0x000000, skin: 0xffdbac, hair: "short",
    hotbar: ["fists", "OmniCard", "deagle", "50cal_ammo", "scp-500", "medkit", null]
  }
};

const SAVE_STORAGE_KEY = "SCP_CF_PLAYER_SAVE_V1";

function loadPlayerSave() {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        level: Number.isFinite(parsed.level) ? parsed.level : 0,
        xp: Number.isFinite(parsed.xp) ? parsed.xp : 0,
        selectedRole: ROLE_CONFIG[parsed.selectedRole] ? parsed.selectedRole : "classD",
        hairStyle: parsed.hairStyle || "short",
        riftItem: parsed.riftItem || null
      };
    }
  } catch (e) {}
  return { level: 0, xp: 0, selectedRole: "classD", hairStyle: "short", riftItem: null };
}

function writePlayerSave(saveData) {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(saveData));
  } catch (e) {}
}

let playerSave = loadPlayerSave();

window.grantPlayerXP = function (amount) {
  playerSave.xp += amount;
  let nextReq = (playerSave.level + 1) * 100;
  while (playerSave.xp >= nextReq) {
    playerSave.xp -= nextReq;
    playerSave.level += 1;
    nextReq = (playerSave.level + 1) * 100;
  }
  writePlayerSave(playerSave);
  if (typeof updatePlayerHUD === "function") updatePlayerHUD();
};

/* ============================================================================
   2. THREE.JS SCENE, CAMERA, RENDERER & COLLISION ENGINE
   ============================================================================ */
const canvas = document.getElementById("ThreeCanvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f17);
scene.fog = new THREE.FogExp2(0x0b0f17, 0.018);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.05, 500);
const cameraHolder = new THREE.Group();
cameraHolder.add(camera);
scene.add(cameraHolder);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;


const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.55);
scene.add(ambientLight);
const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.45);
scene.add(hemiLight);

const mapContainer = new THREE.Group();
mapContainer.name = "ActiveMapContainer";
scene.add(mapContainer);

const npcContainer = new THREE.Group();
npcContainer.name = "ActiveNPCContainer";
scene.add(npcContainer);

const itemContainer = new THREE.Group();
itemContainer.name = "WorldItemsContainer";
scene.add(itemContainer);

window.registerCollider = function (obj, isSolid = true) {
  if (!obj) return null;
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const entry = { object: obj, box: box, isSolid: isSolid };
  window.mapColliders.push(entry);
  return entry;
};

window.registerWaypoint = function (name, x, y, z, type = "patrol") {
  window.mapWaypoints.push({ name: name, pos: new THREE.Vector3(x, y, z), type: type });
};

function updateDynamicColliders() {
  for (let i = 0; i < window.mapColliders.length; i++) {
    const c = window.mapColliders[i];
    if (c.object && c.object.parent) {
      c.object.updateMatrixWorld(true);
      c.box.setFromObject(c.object);
    }
  }
}

/* ============================================================================
   3. 3D ITEM MODEL FACTORY & GLOBAL window.summonItem(name, x, y, z, opts)
   ============================================================================ */
const ITEM_MATS = {
  metalDark: new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.3 }),
  metalSilver: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.75 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, roughness: 0.1 }),
  plasticRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }),
  plasticGreen: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 }),
  plasticBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 }),
  plasticYellow: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4 }),
  kevlar: new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 }),
  bread: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 }),
  cheese: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }),
  coffee: new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 }),
  glowGreen: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
  glowCyan: new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
};

function createKeycardMesh(cardType) {
  const colorMap = {
    "level1card": 0xfef08a,
    "level2card": 0x38bdf8,
    "level3card": 0x3b82f6,
    "level4card": 0xf97316,
    "level5card": 0xef4444,
    "level6card": 0xa855f7,
    "OmniCard": 0x10b981
  };
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.008, 0.17),
    new THREE.MeshStandardMaterial({ color: colorMap[cardType] || 0xffffff, roughness: 0.25, metalness: 0.3 })
  );
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.01, 0.03), ITEM_MATS.metalDark);
  stripe.position.z = -0.04;
  g.add(body, stripe);
  return g;
}

window.createItemModel = function (itemName) {
  const g = new THREE.Group();
  g.name = "ItemModel_" + itemName;

  if (itemName.endsWith("card") || itemName === "OmniCard") {
    g.add(createKeycardMesh(itemName));
    return g;
  }

  switch (itemName) {
    case "fists": {
      const fist = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.09, 0.11),
        new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 })
      );
      g.add(fist);
      break;
    }
    case "mop": {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.35, 10), ITEM_MATS.wood);
      handle.position.y = 0.45;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), ITEM_MATS.metalSilver);
      head.position.y = -0.22;
      const strands = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.16, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95 })
      );
      strands.position.y = -0.32;
      g.add(handle, head, strands);
      break;
    }
    case "glass-shiv": {
      const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.12, 10), ITEM_MATS.kevlar);
      tape.rotation.x = Math.PI / 2;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.18, 4), ITEM_MATS.glass);
      blade.rotation.x = -Math.PI / 2;
      blade.position.z = -0.14;
      g.add(tape, blade);
      break;
    }
    case "axe": {
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.045, 0.78), ITEM_MATS.wood);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.16), ITEM_MATS.metalSilver);
      blade.position.set(0, -0.06, -0.30);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.23, 0.03), ITEM_MATS.plasticRed);
      edge.position.set(0, -0.06, -0.22);
      g.add(shaft, blade, edge);
      break;
    }
    case "glock16": {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.045, 0.20), ITEM_MATS.metalDark);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.04, 8), ITEM_MATS.metalSilver);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.008, -0.11);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.11, 0.048), ITEM_MATS.kevlar);
      grip.position.set(0, -0.065, 0.055);
      grip.rotation.x = 0.22;
      g.add(slide, barrel, grip);
      break;
    }
    case "deagle": {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.058, 0.26), ITEM_MATS.metalSilver);
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.04, 0.12), ITEM_MATS.metalDark);
      barrel.position.set(0, 0.005, -0.16);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.056), ITEM_MATS.kevlar);
      grip.position.set(0, -0.075, 0.07);
      grip.rotation.x = 0.2;
      g.add(slide, barrel, grip);
      break;
    }
    case "P90": {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.14, 0.46), ITEM_MATS.kevlar);
      const topMag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.34), ITEM_MATS.glass);
      topMag.position.set(0, 0.082, -0.02);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 10), ITEM_MATS.metalDark);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.02, -0.27);
      const sight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.07), ITEM_MATS.metalDark);
      sight.position.set(0, 0.11, -0.14);
      g.add(body, topMag, barrel, sight);
      break;
    }
    case "50cal_ammo":
    case "302cal_ammo": {
      const mat = itemName === "50cal_ammo" ? ITEM_MATS.plasticRed : ITEM_MATS.plasticGreen;
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.09), mat);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.146, 0.025, 0.096), ITEM_MATS.metalDark);
      lid.position.y = 0.055;
      g.add(box, lid);
      break;
    }
    case "medkit": {
      const caseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.20, 0.11), ITEM_MATS.plasticRed);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.114), ITEM_MATS.metalSilver);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.11, 0.114), ITEM_MATS.metalSilver);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.025, 0.03), ITEM_MATS.metalDark);
      handle.position.y = 0.11;
      g.add(caseMesh, crossH, crossV, handle);
      break;
    }
    case "bandage": {
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.09, 14),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
      );
      roll.rotation.z = Math.PI / 2;
      g.add(roll);
      break;
    }
    case "scp-207": {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.21, 14), ITEM_MATS.plasticRed);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 10), ITEM_MATS.metalSilver);
      cap.position.y = 0.115;
      g.add(bottle, cap);
      break;
    }
    case "scp-500":
    case "scp-500-1": {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 12), ITEM_MATS.plasticRed);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 12), ITEM_MATS.metalSilver);
      cap.position.y = 0.05;
      g.add(jar, cap);
      break;
    }
    case "vial":
    case "008stained_vial": {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 12), ITEM_MATS.glass);
      const stopper = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.025, 10), ITEM_MATS.metalDark);
      stopper.position.y = 0.072;
      g.add(tube, stopper);
      if (itemName === "008stained_vial") {
        const bio = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 10), ITEM_MATS.glowGreen);
        bio.position.y = -0.02;
        g.add(bio);
      }
      break;
    }
    case "pizza": {
      const slice = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 3), ITEM_MATS.cheese);
      slice.rotation.x = Math.PI / 2;
      const crust = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.035), ITEM_MATS.bread);
      crust.position.z = 0.10;
      g.add(slice, crust);
      break;
    }
    case "water": {
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.20, 12), ITEM_MATS.glass);
      const waterFill = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.14, 12), ITEM_MATS.plasticBlue);
      waterFill.position.y = -0.02;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 10), ITEM_MATS.plasticBlue);
      cap.position.y = 0.11;
      g.add(bot, waterFill, cap);
      break;
    }
    case "MRE": {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.05), ITEM_MATS.wood);
      g.add(pouch);
      break;
    }
    case "eye_drops": {
      const dropper = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.08, 10), ITEM_MATS.plasticBlue);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 10), ITEM_MATS.metalSilver);
      tip.position.y = 0.052;
      g.add(dropper, tip);
      break;
    }
    case "SCRAMBLE_goggles": {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.075, 0.08), ITEM_MATS.metalDark);
      const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 12), ITEM_MATS.glowCyan);
      lensL.rotation.x = Math.PI / 2;
      lensL.position.set(-0.048, 0, -0.04);
      const lensR = lensL.clone();
      lensR.position.x = 0.048;
      g.add(frame, lensL, lensR);
      break;
    }
    case "coffee-beans": {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.20, 0.08), ITEM_MATS.coffee);
      g.add(bag);
      break;
    }
    case "tatical-vest": {
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.26), ITEM_MATS.kevlar);
      g.add(vest);
      break;
    }
    case "tatical-helmet": {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
        ITEM_MATS.kevlar
      );
      g.add(dome);
      break;
    }
    case "hardhat": {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        ITEM_MATS.plasticYellow
      );
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 14), ITEM_MATS.plasticYellow);
      g.add(dome, brim);
      break;
    }
    default: {
      const fallback = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), ITEM_MATS.metalSilver);
      g.add(fallback);
    }
  }
  return g;
};

window.summonItem = function (itemName, x = 0, y = 0.25, z = 0, options = {}) {
  const validName = AllExsistingItems.includes(itemName) ? itemName : "vial";
  const model = window.createItemModel(validName);
  model.position.set(x, y, z);
  model.scale.setScalar(options.scale || 1.15);
  itemContainer.add(model);

  const record = {
    itemName: validName,
    mesh: model,
    baseY: y,
    phase: Math.random() * Math.PI * 2
  };
  window.worldDroppedItems.push(record);
  return record;
};

/* ============================================================================
   4. FIRST-PERSON ARMS & HELD ITEM VIEWMODEL
   ============================================================================ */
const heldItemViewGroup = new THREE.Group();
heldItemViewGroup.position.set(0.28, -0.26, -0.45);
camera.add(heldItemViewGroup);

const fistSkinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 });
const leftFistMesh = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.11), fistSkinMat);
leftFistMesh.position.set(-0.24, -0.26, -0.40);
const rightFistMesh = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.11), fistSkinMat);
rightFistMesh.position.set(0.24, -0.26, -0.40);
camera.add(leftFistMesh);
camera.add(rightFistMesh);

let lastViewmodelItem = null;
function syncHeldItemViewmodel() {
  const currentItem = hotbar_items[item_held] || "fists";
  if (isHandsUp || arrestState) {
    heldItemViewGroup.visible = false;
    return;
  }
  if (currentItem === "fists") {
    heldItemViewGroup.visible = false;
    leftFistMesh.visible = true;
    rightFistMesh.visible = true;
  } else {
    leftFistMesh.visible = false;
    rightFistMesh.visible = false;
    heldItemViewGroup.visible = true;
    if (lastViewmodelItem !== currentItem) {
      while (heldItemViewGroup.children.length > 0) {
        const ch = heldItemViewGroup.children[0];
        if (ch.isLight) break;
        heldItemViewGroup.remove(ch);
      }
      const mesh = window.createItemModel(currentItem);
      heldItemViewGroup.add(mesh);
      lastViewmodelItem = currentItem;
    }
  }
}

/* ============================================================================
   5. ARTICULATED CHARACTER RIG BUILDER (3 TORSO, 2 NECK, HEAD+FACE, LIMBS, FINGERS)
   ============================================================================ */
function buildHairMesh(style, colorHex) {
  const hairMat = new THREE.MeshStandardMaterial({ color: colorHex || 0x1f1916, roughness: 0.85 });
  const g = new THREE.Group();
  if (style === "bald") return g;

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  cap.position.y = 0.02;
  g.add(cap);

  if (style === "long") {
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.10), hairMat);
    backHair.position.set(0, -0.08, -0.09);
    g.add(backHair);
  } else if (style === "spiky") {
    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 6), hairMat);
      spike.position.set(i * 0.04, 0.16, 0.02);
      g.add(spike);
    }
  }
  return g;
}

function buildRoleEquipment(roleKey, chestMesh, headGroup, rightThighMesh) {
  const tacticalRoles = new Set(["guard", "MTF", "epsillion11", "NU-7", "beta7", "aplha1", "CI", "deltacommand", "GOC"]);
  if (tacticalRoles.has(roleKey)) {
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.24), ITEM_MATS.kevlar);
    chestMesh.add(vest);

    const holster = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.11), ITEM_MATS.kevlar);
    holster.position.set(0.09, -0.05, 0);
    rightThighMesh.add(holster);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.142, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      ITEM_MATS.kevlar
    );
    helmet.position.y = 0.025;
    headGroup.add(helmet);

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.21, 0.065, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1, metalness: 0.8 })
    );
    visor.position.set(0, 0.02, 0.125);
    headGroup.add(visor);
  } else if (roleKey === "scientest" || roleKey === "SiD" || roleKey === "O5") {
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.01), ITEM_MATS.glowCyan);
    badge.position.set(-0.10, 0.06, 0.115);
    chestMesh.add(badge);
  }
}

window.createCharacterRig = function (roleKey = "classD", hairOverride = null) {
  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG["classD"];
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: cfg.pants, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });

  // 3 Torso Segments: Pelvis -> Abdomen -> Chest
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.20), pantsMat);
  pelvis.position.y = 0.92;
  pelvis.castShadow = true;
  root.add(pelvis);

  const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.20, 0.19), shirtMat);
  abdomen.position.y = 0.18;
  abdomen.castShadow = true;
  pelvis.add(abdomen);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.22), shirtMat);
  chest.position.y = 0.23;
  chest.castShadow = true;
  abdomen.add(chest);

  // 2 Neck Segments
  const neckLower = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.07, 10), skinMat);
  neckLower.position.y = 0.16;
  chest.add(neckLower);

  const neckUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.055, 0.07, 10), skinMat);
  neckUpper.position.y = 0.07;
  neckLower.add(neckUpper);

  // 1 Head + Face Mesh + Hair
  const head = new THREE.Group();
  head.position.y = 0.15;
  neckUpper.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), skinMat);
  cranium.scale.set(0.92, 1.08, 0.98);
  cranium.castShadow = true;
  head.add(cranium);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), eyeMat);
  eyeL.position.set(-0.042, 0.015, 0.112);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.042;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.045, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.01, 0.125);
  head.add(eyeL, eyeR, nose);

  const hairMesh = buildHairMesh(hairOverride || cfg.hair, 0x1c1917);
  head.add(hairMesh);

  // Helper for 3-segment limbs
  function buildArm(sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.23, 0.09, 0);
    chest.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.26, 10), shirtMat);
    upperArm.position.y = -0.13;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.25, 10), skinMat);
    forearm.position.y = -0.25;
    forearm.castShadow = true;
    upperArm.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.08, 0.035), skinMat);
    hand.position.y = -0.16;
    forearm.add(hand);

    // 5 fingers
    for (let f = 0; f < 5; f++) {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.035, 0.01), skinMat);
      finger.position.set(-0.024 + f * 0.012, -0.055, 0);
      hand.add(finger);
    }
    return { shoulder, upperArm, forearm, hand };
  }

  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.095, -0.08, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.40, 10), pantsMat);
    thigh.position.y = -0.20;
    thigh.castShadow = true;
    hip.add(thigh);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.044, 0.40, 10), pantsMat);
    shin.position.y = -0.39;
    shin.castShadow = true;
    thigh.add(shin);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.20), shoeMat);
    foot.position.set(0, -0.22, 0.04);
    shin.add(foot);

    return { hip, thigh, shin, foot };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  buildRoleEquipment(roleKey, chest, head, rightLeg.thigh);

  return {
    root,
    pelvis,
    abdomen,
    chest,
    neckLower,
    neckUpper,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg
  };
};

let playerRig = window.createCharacterRig(Player, playerSave.hairStyle);
function configureFirstPersonRigVisibility(rig) {
  rig.head.visible = false;
  rig.neckUpper.visible = false;
  rig.chest.visible = false;
  rig.abdomen.visible = false;
  rig.pelvis.visible = false;
}
configureFirstPersonRigVisibility(playerRig);
scene.add(playerRig.root);

function rebuildLocalPlayerRig() {
  if (playerRig && playerRig.root) scene.remove(playerRig.root);
  playerRig = window.createCharacterRig(Player, playerSave.hairStyle);
  configureFirstPersonRigVisibility(playerRig);
  playerRig.root.position.set(Player_X, Player_Y, Player_Z);
  scene.add(playerRig.root);
}
window.rebuildLocalPlayerRig = rebuildLocalPlayerRig;
/*=========================================/
/==========[ JAVASCRIPT ENGINE ]===========/
/==========( DO NOT STEAL CODE )===========/
/============={v1.0 - PART 2/4}============/
/=============<©SCP_GGG67A™>===============/
/=========================================*/

/* ============================================================================
   1. PLAYER COLLIDER, MOVEMENT, FIRST-PERSON PUNCH ANIMATIONS & MELEE COMBAT
   ============================================================================ */
const PLAYER_COLLIDER = {
  radius: 0.35,
  standingHeight: 1.80,
  crouchingHeight: 1.35,
  stepHeight: 0.35
};

let playerYaw = 0;
let playerPitch = 0;
let playerVelY = 0;
let isGrounded = true;
let isCrouching = false;
let isSprinting = false;
let equippedArmorBonus = 0;
let equippedHelmetBonus = 0;

let meleeCooldown = 0;
let meleeSwingTimer = 0;
let punchHandToggle = 0;

const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (isDead || isMenuOpen || isInventoryOpen || isQuickMenuOpen || window.activeChatNPC) return;

  if (e.code === "KeyC") isCrouching = !isCrouching;
  if (e.code === "KeyB") triggerManualBlink();
  if (e.code === "KeyG") dropHeldItem();
  if (e.code === "KeyI") toggleInventoryModal();
  if (e.code === "KeyF") performMeleeOrUseAction();
  if (e.code === "KeyE") handlePlayerInteract();
  if (e.code === "KeyT") openNearestNPCChat();

  if (e.code >= "Digit1" && e.code <= "Digit7") {
    item_held = parseInt(e.code.replace("Digit", ""), 10) - 1;
    syncHeldItemViewmodel();
    updatePlayerHUD();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

window.addEventListener("wheel", (e) => {
  if (isDead || isMenuOpen || isInventoryOpen || isQuickMenuOpen || window.activeChatNPC) return;
  item_held = (item_held + (e.deltaY > 0 ? 1 : 6)) % 7;
  syncHeldItemViewmodel();
  updatePlayerHUD();
});

canvas.addEventListener("click", () => {
  if (!isDead && !isMenuOpen && !isInventoryOpen && !isQuickMenuOpen && !window.activeChatNPC) {
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock();
    }
  }
});

window.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement !== canvas || isDead || isMenuOpen || isInventoryOpen || isQuickMenuOpen) return;
  playerYaw -= e.movementX * 0.0022;
  playerPitch = Math.max(-Math.PI * 0.46, Math.min(Math.PI * 0.46, playerPitch - e.movementY * 0.0022));
  camera.rotation.order = "YXZ";
  camera.rotation.y = playerYaw;
  camera.rotation.x = playerPitch;
  if (playerRig && playerRig.root) {
    playerRig.root.rotation.y = playerYaw + Math.PI;
  }
});

window.addEventListener("mousedown", (e) => {
  if (e.button === 0 && document.pointerLockElement === canvas) {
    if (!isDead && !isMenuOpen && !isInventoryOpen && !isQuickMenuOpen && !isHandsUp && !arrestState) {
      performMeleeOrUseAction();
    }
  }
});

function resolvePlayerCollisions(nextX, nextY, nextZ) {
  const h = isCrouching ? PLAYER_COLLIDER.crouchingHeight : PLAYER_COLLIDER.standingHeight;
  const r = PLAYER_COLLIDER.radius;
  const pBox = new THREE.Box3();

  // Horizontal X
  pBox.set(
    new THREE.Vector3(nextX - r, Player_Y + PLAYER_COLLIDER.stepHeight, Player_Z - r),
    new THREE.Vector3(nextX + r, Player_Y + h, Player_Z + r)
  );
  for (let i = 0; i < window.mapColliders.length; i++) {
    const c = window.mapColliders[i];
    if (!c.isSolid) continue;
    if (pBox.intersectsBox(c.box)) {
      nextX = Player_X;
      break;
    }
  }

  // Horizontal Z
  pBox.set(
    new THREE.Vector3(nextX - r, Player_Y + PLAYER_COLLIDER.stepHeight, nextZ - r),
    new THREE.Vector3(nextX + r, Player_Y + h, nextZ + r)
  );
  for (let i = 0; i < window.mapColliders.length; i++) {
    const c = window.mapColliders[i];
    if (!c.isSolid) continue;
    if (pBox.intersectsBox(c.box)) {
      nextZ = Player_Z;
      break;
    }
  }

  // Vertical Y
  let floorY = 0;
  pBox.set(
    new THREE.Vector3(nextX - r, nextY, nextZ - r),
    new THREE.Vector3(nextX + r, nextY + h, nextZ + r)
  );
  for (let i = 0; i < window.mapColliders.length; i++) {
    const c = window.mapColliders[i];
    if (!c.isSolid) continue;
    if (pBox.intersectsBox(c.box)) {
      if (Player_Y >= c.box.max.y - PLAYER_COLLIDER.stepHeight && playerVelY <= 0) {
        floorY = Math.max(floorY, c.box.max.y);
      } else if (playerVelY > 0 && Player_Y + h <= c.box.min.y + 0.25) {
        playerVelY = 0;
      }
    }
  }

  if (nextY <= floorY) {
    nextY = floorY;
    playerVelY = 0;
    isGrounded = true;
  } else {
    isGrounded = false;
  }

  Player_X = nextX;
  Player_Y = nextY;
  Player_Z = nextZ;
}

function updatePlayerMovement(dt) {
  if (isDead || isMenuOpen || isInventoryOpen || isQuickMenuOpen || window.activeChatNPC) return;

  if (arrestState && arrestState.phase === "escorting") {
    const eyeH = 1.62;
    cameraHolder.position.set(Player_X, Player_Y + eyeH, Player_Z);
    if (playerRig && playerRig.root) playerRig.root.position.set(Player_X, Player_Y, Player_Z);
    return;
  }

  let forward = 0;
  let strafe = 0;
  if (keys["KeyW"]) forward += 1;
  if (keys["KeyS"]) forward -= 1;
  if (keys["KeyD"]) strafe += 1;
  if (keys["KeyA"]) strafe -= 1;

  isSprinting = !!keys["ShiftLeft"] && forward > 0 && !isCrouching && stamnia > 5;
  if (isSprinting) {
    stamnia = Math.max(0, stamnia - 18 * dt);
  } else {
    stamnia = Math.min(100, stamnia + 11 * dt);
  }

  let speed = isCrouching ? 2.1 : isSprinting ? 6.2 : 3.9;
  if (active_effects.some((ef) => ef.name === "scp207_boost")) speed *= 1.32;

  const sinY = Math.sin(playerYaw);
  const cosY = Math.cos(playerYaw);
  const moveX = (-sinY * forward + cosY * strafe);
  const moveZ = (-cosY * forward - sinY * strafe);
  const len = Math.hypot(moveX, moveZ) || 1;
  const normX = (forward !== 0 || strafe !== 0) ? (moveX / len) * speed : 0;
  const normZ = (forward !== 0 || strafe !== 0) ? (moveZ / len) * speed : 0;

  if (keys["Space"] && isGrounded) {
    playerVelY = 5.4;
    isGrounded = false;
  }
  playerVelY -= 14.5 * dt;

  resolvePlayerCollisions(Player_X + normX * dt, Player_Y + playerVelY * dt, Player_Z + normZ * dt);

  const eyeHeight = isCrouching ? 1.24 : 1.66;
  cameraHolder.position.set(Player_X, Player_Y + eyeHeight, Player_Z);
  if (playerRig && playerRig.root) {
    playerRig.root.position.set(Player_X, Player_Y, Player_Z);
  }

  // First-person punch / weapon swing animation
  if (meleeSwingTimer > 0) {
    meleeSwingTimer = Math.max(0, meleeSwingTimer - dt);
    const swingProgress = Math.sin((1 - meleeSwingTimer / 0.28) * Math.PI);
    const held = hotbar_items[item_held] || "fists";
    if (held === "fists") {
      if (punchHandToggle === 0) {
        rightFistMesh.position.set(0.20 - swingProgress * 0.14, -0.22 + swingProgress * 0.08, -0.40 - swingProgress * 0.34);
        leftFistMesh.position.set(-0.24, -0.26, -0.40);
      } else {
        leftFistMesh.position.set(-0.20 + swingProgress * 0.14, -0.22 + swingProgress * 0.08, -0.40 - swingProgress * 0.34);
        rightFistMesh.position.set(0.24, -0.26, -0.40);
      }
    } else {
      heldItemViewGroup.position.set(0.28 - swingProgress * 0.16, -0.26 - swingProgress * 0.08, -0.45 - swingProgress * 0.24);
      heldItemViewGroup.rotation.x = -swingProgress * 0.95;
    }
  } else {
    leftFistMesh.position.set(-0.24, -0.26, -0.40);
    rightFistMesh.position.set(0.24, -0.26, -0.40);
    heldItemViewGroup.rotation.x = 0;
  }
}

window.setPlayerPosition = function (x, y, z, yaw = null) {
  Player_X = x;
  Player_Y = y;
  Player_Z = z;
  playerVelY = 0;
  if (typeof yaw === "number") {
    playerYaw = yaw;
    camera.rotation.y = yaw;
  }
  const eyeHeight = isCrouching ? 1.24 : 1.66;
  cameraHolder.position.set(Player_X, Player_Y + eyeHeight, Player_Z);
  if (playerRig && playerRig.root) {
    playerRig.root.position.set(Player_X, Player_Y, Player_Z);
    playerRig.root.rotation.y = playerYaw + Math.PI;
  }
};

/* ============================================================================
   2. ALL ITEMS USABLE (LIKE EYE DROPS -> WET EYES) + MELEE COMBAT
   ============================================================================ */
const CONSUMABLE_OR_GEAR_ITEMS = new Set([
  "eye_drops", "medkit", "bandage", "scp-500", "scp-500-1", "scp-207",
  "water", "pizza", "MRE", "coffee-beans", "vial", "008stained_vial",
  "tatical-vest", "tatical-helmet", "hardhat", "SCRAMBLE_goggles"
]);

window.applyPlayerEffect = function (effectName, customTime = null) {
  const def = ALL_EFFECTS[effectName];
  const duration = customTime !== null ? customTime : (def ? def.time : 20);
  const existing = active_effects.find((e) => e.name === effectName);
  if (existing) {
    existing.remaining = Math.max(existing.remaining, duration);
  } else {
    active_effects.push({ name: effectName, remaining: duration, stage: 1 });
  }
  updatePlayerHUD();
};

window.useItemFromSlot = function (slotIndex, fromBackpack = false) {
  const arr = fromBackpack ? invetory : hotbar_items;
  const item = arr[slotIndex];
  if (!item || item === "fists") return false;

  let consumed = false;
  switch (item) {
    case "eye_drops":
      blink_timer = 6000;
      window.applyPlayerEffect("Wet_Eyes", 20);
      consumed = true;
      break;
    case "medkit":
      health = Math.min(100, health + 65);
      active_effects = active_effects.filter((e) => e.name !== "bleeding_out");
      consumed = true;
      break;
    case "bandage":
      health = Math.min(100, health + 25);
      active_effects = active_effects.filter((e) => e.name !== "bleeding_out");
      consumed = true;
      break;
    case "scp-500":
    case "scp-500-1":
      health = 100;
      active_effects = [];
      consumed = true;
      break;
    case "scp-207":
      stamnia = 100;
      health = Math.min(100, health + 15);
      window.applyPlayerEffect("scp207_boost", 35);
      consumed = true;
      break;
    case "water":
      thirst = Math.min(100, thirst + 45);
      stamnia = Math.min(100, stamnia + 25);
      consumed = true;
      break;
    case "pizza":
    case "MRE":
      hunger = Math.min(100, hunger + 50);
      health = Math.min(100, health + 15);
      consumed = true;
      break;
    case "coffee-beans":
      stamnia = 100;
      blink_timer = 6000;
      window.applyPlayerEffect("Wet_Eyes", 15);
      consumed = true;
      break;
    case "vial":
      // Clean empty/saline vial refreshes eyes briefly
      blink_timer = 6000;
      window.applyPlayerEffect("Wet_Eyes", 10);
      consumed = true;
      break;
    case "008stained_vial":
      window.applyPlayerEffect("Scp008", 120);
      consumed = true;
      break;
    case "tatical-vest":
      equippedArmorBonus = 0.35;
      consumed = true;
      break;
    case "tatical-helmet":
    case "hardhat":
      equippedHelmetBonus = 0.25;
      consumed = true;
      break;
    case "SCRAMBLE_goggles":
      window.applyPlayerEffect("remember_Mnethic", 60);
      consumed = true;
      break;
    default:
      return false;
  }

  if (consumed) {
    arr[slotIndex] = null;
    if (!fromBackpack && item_held === slotIndex) {
      item_held = 0;
      syncHeldItemViewmodel();
    }
    updatePlayerHUD();
    return true;
  }
  return false;
};

function performMeleeOrUseAction() {
  const held = hotbar_items[item_held] || "fists";

  // If holding a firearm, let Part 4 handle shooting
  if (held === "glock16" || held === "deagle" || held === "P90") return;

  // If holding a consumable or wearable gear (like eye_drops, medkit, vest), use it immediately!
  if (CONSUMABLE_OR_GEAR_ITEMS.has(held)) {
    window.useItemFromSlot(item_held, false);
    return;
  }

  if (meleeCooldown > 0) return;
  meleeCooldown = 0.42;
  meleeSwingTimer = 0.28;
  punchHandToggle = (punchHandToggle + 1) % 2;

  const mult = WEAPON_DAMAGE_MULT[held] || 1.0;
  const reach = held === "mop" ? 2.85 : 2.35;
  const damage = Math.round(BASE_MELEE_DAMAGE * mult);

  const forwardDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion())).normalize();
  let bestTarget = null;
  let bestDist = reach;

  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;
    const toNPC = new THREE.Vector3(
      npc.group.position.x - Player_X,
      0,
      npc.group.position.z - Player_Z
    );
    const dist = toNPC.length();
    if (dist > reach) continue;
    if (dist > 0.01) {
      toNPC.normalize();
      const flatForward = new THREE.Vector3(forwardDir.x, 0, forwardDir.z).normalize();
      if (flatForward.dot(toNPC) < 0.45) continue;
    }
    if (dist < bestDist) {
      bestDist = dist;
      bestTarget = npc;
    }
  }

  if (bestTarget) {
    bestTarget.health = Math.max(0, bestTarget.health - damage);
    if (bestTarget.health <= 0) {
      window.defeatNPC(bestTarget);
    } else {
      bestTarget.hostile = true;
      bestTarget.stealthPacified = false;
      bestTarget.objective = "terminate_classD";
      window.alertGuardsInLineOfSight(bestTarget);
    }
  }
}

/* ============================================================================
   3. FIXED LINE-OF-SIGHT, FLOATING RED "!" ALERT & SMART NPC AI
   ============================================================================ */
const activeNPCs = [];
window.activeNPCs = activeNPCs;

function createAlertSprite() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.beginPath();
  ctx.arc(32, 32, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 42px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 32, 34);

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.45, 0.45, 1);
  sprite.position.set(0, 2.18, 0);
  sprite.visible = false;
  return sprite;
}

function hasLineOfSight(fromPos, toPos) {
  const start = new THREE.Vector3(fromPos.x, 1.35, fromPos.z);
  const end = new THREE.Vector3(toPos.x, 1.35, toPos.z);
  const dir = new THREE.Vector3().subVectors(end, start);
  const dist = dir.length();
  if (dist < 0.25) return true;
  dir.normalize();

  const ray = new THREE.Ray(start, dir);
  const hitPt = new THREE.Vector3();

  for (let i = 0; i < window.mapColliders.length; i++) {
    const c = window.mapColliders[i];
    if (!c.isSolid) continue;
    // Skip low furniture/benches and ceiling beams so walls/closed doors accurately block sight
    if (c.box.max.y < 1.15 || c.box.min.y > 1.55) continue;

    if (ray.intersectBox(c.box, hitPt)) {
      if (start.distanceTo(hitPt) < dist - 0.25) return false;
    }
  }
  return true;
}

window.alertGuardsInLineOfSight = function (originNPC) {
  const isStaff = !["classD", "Class-D", "civilian", "CI", "deltacommand"].includes(Player);
  if (isStaff && originNPC && originNPC.role === "classD") return;

  for (let i = 0; i < activeNPCs.length; i++) {
    const n = activeNPCs[i];
    if (n.isDead || n.role !== "guard") continue;
    const d = Math.hypot(n.group.position.x - originNPC.group.position.x, n.group.position.z - originNPC.group.position.z);
    if (d <= 22.0 && hasLineOfSight(n.group.position, originNPC.group.position)) {
      n.hostile = true;
      n.stealthPacified = false;
      n.objective = "terminate_classD";
    }
  }
};


window.defeatNPC = function (npc) {
  if (npc.isDead) return;
  npc.isDead = true;
  npc.hostile = false;
  if (npc.alertSprite) npc.alertSprite.visible = false;
  npc.group.rotation.z = Math.PI / 2;
  npc.group.position.y = 0.22;

  if (npc.role === "guard") {
    window.summonItem("level2card", npc.group.position.x + 0.35, 0.22, npc.group.position.z + 0.2);
  }
  window.grantPlayerXP(35);
};

window.spawnNPC = function (roleKey = "classD", x = 0, y = 0, z = 0, options = {}) {
  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG["classD"];
  const rig = window.createCharacterRig(roleKey, options.hair || cfg.hair);
  rig.root.position.set(x, y, z);

  const alertSprite = createAlertSprite();
  rig.root.add(alertSprite);
  npcContainer.add(rig.root);

  const npc = {
    id: options.name || `${roleKey}_${activeNPCs.length + 1}`,
    role: roleKey,
    rig: rig,
    group: rig.root,
    alertSprite: alertSprite,
    homePos: new THREE.Vector3(x, y, z),
    targetPos: new THREE.Vector3(x, y, z),
    health: roleKey === "guard" ? 110 : 80,
    isDead: false,
    hostile: false,
    stealthPacified: false,
    hiddenFromGuardTimer: 0,
    batonCooldown: 0,
    batonSwingTimer: 0,
    wanderCooldown: 1 + Math.random() * 2,
    walkCycle: Math.random() * 6,
    objective: options.objective || "patrol_sector",
    thought: "Staying alert.",
    effects: options.effects || [],
    pockets: [...(cfg.hotbar || []).filter((it) => it && it !== "fists")],
    timedFollowTimer: 0,
    timedStayTimer: 0,
    chatMemory: []
  };

  activeNPCs.push(npc);
  return npc;
};

function checkGuardAggroConditions(npc) {
  if (npc.role !== "guard" || npc.isDead || isDead || isHandsUp || arrestState) return;
  if (Player !== "classD" && Player !== "Class-D") return;

  const dist = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
  if (dist > 16.5) return;

  const canSee = hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z });
  if (!canSee) return;

  // 1. Holding contraband in front of a guard (triggers "!" + hostility)
  const held = hotbar_items[item_held];
  if (window.isContrabandItem(held)) {
    npc.hostile = true;
    npc.stealthPacified = false;
    npc.objective = "terminate_classD";
    npc.thought = `Contraband detected (${held})!`;
    return;
  }

  // 2. Outside CDCZ, guards are automatically hostile to Class-D unless stealth-escaped
  if (current_map !== "CDCZ" && !npc.stealthPacified) {
    npc.hostile = true;
    npc.objective = "terminate_classD";
    npc.thought = "Escaped Class-D outside CDCZ!";
  }
}

function updateNPCs(dt) {
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;

    if (npc.batonCooldown > 0) npc.batonCooldown = Math.max(0, npc.batonCooldown - dt);
    if (npc.batonSwingTimer > 0) npc.batonSwingTimer = Math.max(0, npc.batonSwingTimer - dt);

    checkGuardAggroConditions(npc);

    // Show floating red "!" whenever a Guard/MTF is hostile
    if (npc.alertSprite) {
      npc.alertSprite.visible = !!npc.hostile;
    }

    // 15-second crouch & hide stealth escape when chased by a guard
    if (npc.role === "guard" && npc.hostile && !isDead) {
      const dist = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
      const canSee = dist <= 18.0 && hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z });
      if (isCrouching && !canSee) {
        npc.hiddenFromGuardTimer += dt;
        if (npc.hiddenFromGuardTimer >= 15.0) {
          npc.hostile = false;
          npc.stealthPacified = true;
          npc.hiddenFromGuardTimer = 0;
          npc.objective = "patrol_sector";
          if (npc.alertSprite) npc.alertSprite.visible = false;
        }
      } else {
        npc.hiddenFromGuardTimer = 0;
      }
    }

    // Determine movement destination
    let moveSpeed = 1.65;
    if (npc.timedFollowTimer > 0) {
      npc.timedFollowTimer -= dt;
      npc.targetPos.set(Player_X, 0, Player_Z);
      moveSpeed = 3.1;
      if (npc.timedFollowTimer <= 0) {
        npc.timedStayTimer = 5.0;
        if (typeof appendChatBubble === "function") appendChatBubble(npc.id, "what's wrong", false);
      }
    } else if (npc.timedStayTimer > 0) {
      npc.timedStayTimer -= dt;
      npc.targetPos.copy(npc.group.position);
      if (npc.timedStayTimer <= 0) {
        if (typeof appendChatBubble === "function") appendChatBubble(npc.id, "I'm leaving you lied", false);
        npc.objective = "patrol_sector";
      }
    } else if (npc.hostile && !isDead) {
      npc.targetPos.set(Player_X, 0, Player_Z);
      moveSpeed = 2.85;
    } else {
      npc.wanderCooldown -= dt;
      if (npc.wanderCooldown <= 0) {
        npc.wanderCooldown = 2.5 + Math.random() * 3.5;
        npc.targetPos.set(
          npc.homePos.x + (Math.random() - 0.5) * 4.5,
          0,
          npc.homePos.z + (Math.random() - 0.5) * 4.5
        );
      }
    }

    const dx = npc.targetPos.x - npc.group.position.x;
    const dz = npc.targetPos.z - npc.group.position.z;
    const distToTarget = Math.hypot(dx, dz);
    const stopDist = npc.hostile ? 1.55 : (npc.timedFollowTimer > 0 ? 1.8 : 0.25);

    if (distToTarget > stopDist) {
      const stepX = (dx / distToTarget) * moveSpeed * dt;
      const stepZ = (dz / distToTarget) * moveSpeed * dt;
      const nextX = npc.group.position.x + stepX;
      const nextZ = npc.group.position.z + stepZ;

      const npcBox = new THREE.Box3(
        new THREE.Vector3(nextX - 0.32, 0.35, nextZ - 0.32),
        new THREE.Vector3(nextX + 0.32, 1.75, nextZ + 0.32)
      );
      let blocked = false;
      for (let c = 0; c < window.mapColliders.length; c++) {
        if (window.mapColliders[c].isSolid && npcBox.intersectsBox(window.mapColliders[c].box)) {
          blocked = true;
          break;
        }
      }

      if (!blocked) {
        npc.group.position.x = nextX;
        npc.group.position.z = nextZ;
        npc.group.rotation.y = Math.atan2(dx, dz);
        npc.walkCycle += dt * moveSpeed * 3.2;
        const swing = Math.sin(npc.walkCycle) * 0.55;
        npc.rig.leftLeg.hip.rotation.x = swing;
        npc.rig.rightLeg.hip.rotation.x = -swing;
        npc.rig.leftArm.shoulder.rotation.x = -swing * 0.6;
        npc.rig.rightArm.shoulder.rotation.x = swing * 0.6;
      } else {
        npc.wanderCooldown = 0;
      }
    } else {
      npc.rig.leftLeg.hip.rotation.x = 0;
      npc.rig.rightLeg.hip.rotation.x = 0;
    }

    // Guard baton melee attack
    if (npc.role === "guard" && npc.hostile && !isDead) {
      const distP = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
      if (distP <= 2.15 && hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z })) {
        if (npc.batonCooldown <= 0) {
          npc.batonCooldown = 1.85;
          npc.batonSwingTimer = 0.35;
          const dmg = Math.max(4, Math.round(15 * (1 - equippedArmorBonus)));
          health = Math.max(0, health - dmg);
          if (health <= 0 && !isDead) {
            triggerPlayerDeath(`Terminated by ${npc.id}'s stun baton.`);
          }
        }
      }
      npc.rig.rightArm.shoulder.rotation.x = npc.batonSwingTimer > 0 ? -Math.PI * 0.75 : -0.35;
    }
  }
}

/* ============================================================================
   4. INTERACTION (PICKUP, DEAD BODY POCKETS, MAP DOORS/BENCHES) & CHAT
   ============================================================================ */
function addItemToPlayerStorage(itemName) {
  const w = ITEM_POINT_WEIGHTS[itemName] || 1;
  const currentPts = hotbar_items.reduce((acc, it) => acc + (it ? (ITEM_POINT_WEIGHTS[it] || 0) : 0), 0);

  if (currentPts + w <= MAX_HOTBAR_POINTS) {
    const freeHb = hotbar_items.indexOf(null);
    if (freeHb !== -1) {
      hotbar_items[freeHb] = itemName;
      syncHeldItemViewmodel();
      updatePlayerHUD();
      return true;
    }
  }
  const freeBag = invetory.indexOf(null);
  if (freeBag !== -1) {
    invetory[freeBag] = itemName;
    updatePlayerHUD();
    return true;
  }
  return false;
}

function handlePlayerInteract() {
  // 1. Pick up nearby loose world item
  for (let i = window.worldDroppedItems.length - 1; i >= 0; i--) {
    const itemRec = window.worldDroppedItems[i];
    const d = Math.hypot(itemRec.mesh.position.x - Player_X, itemRec.mesh.position.z - Player_Z);
    if (d <= 2.6) {
      if (addItemToPlayerStorage(itemRec.itemName)) {
        itemContainer.remove(itemRec.mesh);
        window.worldDroppedItems.splice(i, 1);
        return;
      }
    }
  }

  // 2. Search nearby dead NPC pockets
  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (!npc.isDead) continue;
    const d = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
    if (d <= 2.5) {
      openDeadBodyPockets(npc);
      return;
    }
  }

  // 3. Raycast against interactive map objects (cell doors, benches, basketball, terminals)
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  raycaster.far = 3.6;
  const hits = raycaster.intersectObjects(mapContainer.children, true);
  for (let i = 0; i < hits.length; i++) {
    let obj = hits[i].object;
    while (obj) {
      if (typeof obj.userData.onInteract === "function") {
        obj.userData.onInteract();
        return;
      }
      obj = obj.parent;
    }
  }
}

function dropHeldItem() {
  const held = hotbar_items[item_held];
  if (!held || held === "fists") return;
  hotbar_items[item_held] = null;
  const dropX = Player_X - Math.sin(playerYaw) * 0.9;
  const dropZ = Player_Z - Math.cos(playerYaw) * 0.9;
  window.summonItem(held, dropX, Player_Y + 0.25, dropZ);
  syncHeldItemViewmodel();
  updatePlayerHUD();
}

/* ============================================================================
   5. NLP + SLM NPC CHAT SYSTEM
   ============================================================================ */
const NPC_SLM_ENGINE = {
  classifyIntent(text) {
    const c = text.toLowerCase().trim();
    if (/follow me because\s+(.+)/i.test(c)) return "follow_because";
    if (/\b(hi|hello|hey|yo|sup)\b/.test(c)) return "greeting";
    if (/\b(card|keycard|exit|door|sector|escape)\b/.test(c)) return "ask_escape";
    return "general";
  },
  generateReply(npc, playerText) {
    // Re-aggro stealth-pacified guards if you talk to them
    if (npc.role === "guard" && npc.stealthPacified && (Player === "classD" || Player === "Class-D")) {
      npc.stealthPacified = false;
      npc.hostile = true;
      npc.objective = "terminate_classD";
      return "Hey—you're that escaped Class-D! Stop right there!";
    }

    const intent = this.classifyIntent(playerText);
    if (intent === "follow_because") {
      npc.timedFollowTimer = 8.0;
      npc.timedStayTimer = 0;
      return "ok I'm coming to help you";
    }
    if (npc.hostile) return "Step back! Security force authorized!";
    if (intent === "ask_escape") {
      return npc.role === "guard"
        ? "Stay behind the yellow line unless you have Level 2 clearance."
        : "Guards carry Level 2 keycards. Get past the North blast door to reach Sector 1.";
    }
    if (intent === "greeting") {
      return npc.role === "guard"
        ? `Keep moving, ${Player}. Everything is under Site-19 surveillance.`
        : `Hey, keep your head down—guards will jump you if they see contraband.`;
    }
    return npc.role === "guard"
      ? "Move along and keep your hands visible."
      : "I'm just trying to survive this shift without getting sent to testing.";
  }
};
window.NPC_SLM_ENGINE = NPC_SLM_ENGINE;

const chatBoxUI = document.createElement("div");
chatBoxUI.style.cssText =
  "position:fixed;bottom:110px;left:50%;transform:translateX(-50%);width:420px;max-width:92vw;" +
  "background:rgba(10,14,22,0.94);border:1px solid #38bdf8;border-radius:10px;padding:12px;" +
  "color:#f8fafc;font-family:'Segoe UI',sans-serif;font-size:13px;z-index:60;display:none;";
chatBoxUI.innerHTML =
  `<div style="display:flex;justify-content:space-between;margin-bottom:6px;">` +
  `<strong id="chat-npc-title" style="color:#38bdf8;">Comms</strong>` +
  `<button id="chat-close-btn" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-weight:bold;">✕</button></div>` +
  `<div id="chat-log" style="max-height:130px;overflow-y:auto;margin-bottom:8px;padding:6px;background:rgba(15,23,42,0.7);border-radius:6px;"></div>` +
  `<div style="display:flex;gap:6px;">` +
  `<input id="chat-input" type="text" placeholder="Say something (e.g. follow me because...)" style="flex:1;padding:6px 8px;border-radius:6px;border:1px solid #334155;background:#0f172a;color:#fff;" />` +
  `<button id="chat-send-btn" style="padding:6px 12px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">Send</button></div>`;
document.body.appendChild(chatBoxUI);

function appendChatBubble(speaker, msg, isPlayer) {
  const log = document.getElementById("chat-log");
  if (!log) return;
  const row = document.createElement("div");
  row.style.marginBottom = "4px";
  row.innerHTML = `<strong style="color:${isPlayer ? "#facc15" : "#38bdf8"};">${speaker}:</strong> <span>${msg}</span>`;
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
}
window.appendChatBubble = appendChatBubble;

function openNPCChatWithTarget(npc) {
  if (!npc || npc.isDead) return;
  window.activeChatNPC = npc;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  document.getElementById("chat-npc-title").textContent = `${npc.id} (${npc.role})`;
  document.getElementById("chat-log").innerHTML = "";
  chatBoxUI.style.display = "block";
  const inp = document.getElementById("chat-input");
  inp.value = "";
  inp.focus();
}
window.openNPCChatWithTarget = openNPCChatWithTarget;

function openNearestNPCChat() {
  let nearest = null;
  let bestD = 5.5;
  for (let i = 0; i < activeNPCs.length; i++) {
    const n = activeNPCs[i];
    if (n.isDead) continue;
    const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
    if (d < bestD) {
      bestD = d;
      nearest = n;
    }
  }
  if (nearest) openNPCChatWithTarget(nearest);
}
window.openNearestNPCChat = openNearestNPCChat;

function closeNPCChat() {
  window.activeChatNPC = null;
  chatBoxUI.style.display = "none";
}
window.closeNPCChat = closeNPCChat;

document.getElementById("chat-close-btn").onclick = closeNPCChat;
document.getElementById("chat-send-btn").onclick = () => {
  const inp = document.getElementById("chat-input");
  const txt = inp.value.trim();
  if (!txt || !window.activeChatNPC) return;
  appendChatBubble("You", txt, true);
  inp.value = "";
  const reply = NPC_SLM_ENGINE.generateReply(window.activeChatNPC, txt);
  setTimeout(() => {
    if (window.activeChatNPC) appendChatBubble(window.activeChatNPC.id, reply, false);
  }, 250);
};
document.getElementById("chat-input").addEventListener("keydown", (e) => {
  e.stopPropagation();
  if (e.key === "Enter") document.getElementById("chat-send-btn").click();
  if (e.key === "Escape") closeNPCChat();
});

/* ============================================================================
   6. DEAD BODY POCKETS, 15-SLOT INVENTORY [I], HUD, ROLE MENU & RESPAWN
   ============================================================================ */
const modalOverlay = document.createElement("div");
modalOverlay.style.cssText =
  "position:fixed;inset:0;background:rgba(6,10,16,0.86);z-index:80;display:flex;" +
  "align-items:center;justify-content:center;font-family:'Segoe UI',sans-serif;color:#f8fafc;";
document.body.appendChild(modalOverlay);

function openDeadBodyPockets(npc) {
  isInventoryOpen = true;
  if (document.pointerLockElement === canvas) document.exitPointerLock();

  const renderPockets = () => {
    const rows = npc.pockets.length === 0
      ? `<p style="color:#94a3b8;">Pockets are empty.</p>`
      : npc.pockets.map((it, idx) =>
          `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#1e293b;border-radius:6px;margin-bottom:6px;">` +
          `<span>${it} (${ITEM_POINT_WEIGHTS[it] || 1} pts)</span>` +
          `<button data-take="${idx}" style="background:#16a34a;border:none;color:#fff;padding:4px 10px;border-radius:5px;cursor:pointer;">Take</button></div>`
        ).join("");

    modalOverlay.style.display = "flex";
    modalOverlay.innerHTML =
      `<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:12px;padding:18px;width:360px;">` +
      `<h3 style="margin:0 0 10px;color:#38bdf8;">Pockets: ${npc.id}</h3>${rows}` +
      `<button id="close-pockets-btn" style="margin-top:8px;width:100%;padding:8px;border:none;border-radius:6px;background:#334155;color:#fff;cursor:pointer;">Close</button></div>`;

    modalOverlay.querySelectorAll("[data-take]").forEach((btn) => {
      btn.onclick = () => {
        const idx = parseInt(btn.getAttribute("data-take"), 10);
        const item = npc.pockets[idx];
        if (item && addItemToPlayerStorage(item)) {
          npc.pockets.splice(idx, 1);
          renderPockets();
        }
      };
    });
    document.getElementById("close-pockets-btn").onclick = () => {
      isInventoryOpen = false;
      modalOverlay.style.display = "none";
    };
  };
  renderPockets();
}

function toggleInventoryModal() {
  if (isInventoryOpen) {
    isInventoryOpen = false;
    modalOverlay.style.display = "none";
    return;
  }
  isInventoryOpen = true;
  if (document.pointerLockElement === canvas) document.exitPointerLock();

  const renderInv = () => {
    const hbHtml = hotbar_items.map((it, idx) => {
      if (!it) return `<div style="padding:6px;background:#1e293b;border-radius:6px;color:#64748b;">[${idx + 1}] Empty</div>`;
      const canUse = CONSUMABLE_OR_GEAR_ITEMS.has(it);
      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:#1e293b;border-radius:6px;margin-bottom:4px;">` +
        `<span>[${idx + 1}] ${it}</span><div>` +
        (canUse ? `<button data-use-hb="${idx}" style="margin-right:4px;background:#0284c7;border:none;color:#fff;padding:3px 7px;border-radius:4px;cursor:pointer;">Use</button>` : "") +
        (it !== "fists" ? `<button data-stash="${idx}" style="background:#475569;border:none;color:#fff;padding:3px 7px;border-radius:4px;cursor:pointer;">↓Bag</button>` : "") +
        `</div></div>`;
    }).join("");

    const bagHtml = invetory.map((it, idx) => {
      if (!it) return "";
      const canUse = CONSUMABLE_OR_GEAR_ITEMS.has(it);
      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:#1e293b;border-radius:6px;margin-bottom:4px;">` +
        `<span>${it}</span><div>` +
        (canUse ? `<button data-use-bag="${idx}" style="margin-right:4px;background:#0284c7;border:none;color:#fff;padding:3px 7px;border-radius:4px;cursor:pointer;">Use</button>` : "") +
        `<button data-equip="${idx}" style="background:#16a34a;border:none;color:#fff;padding:3px 7px;border-radius:4px;cursor:pointer;">Equip</button></div></div>`;
    }).join("") || `<p style="color:#64748b;">Backpack is empty.</p>`;

    modalOverlay.style.display = "flex";
    modalOverlay.innerHTML =
      `<div style="background:#0f172a;border:1px solid #38bdf8;border-radius:12px;padding:18px;width:540px;max-width:94vw;max-height:82vh;overflow-y:auto;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">` +
      `<h3 style="margin:0;color:#38bdf8;">Inventory & Hotbar [I]</h3>` +
      `<button id="close-inv-btn" style="background:#ef4444;border:none;color:#fff;padding:4px 10px;border-radius:6px;cursor:pointer;">Close</button></div>` +
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">` +
      `<div><h4 style="margin:0 0 6px;color:#facc15;">Hotbar (Max 21 pts)</h4>${hbHtml}</div>` +
      `<div><h4 style="margin:0 0 6px;color:#94a3b8;">Backpack (15 Slots)</h4>${bagHtml}</div></div></div>`;

    modalOverlay.querySelectorAll("[data-use-hb]").forEach((b) => {
      b.onclick = () => { window.useItemFromSlot(parseInt(b.getAttribute("data-use-hb"), 10), false); renderInv(); };
    });
    modalOverlay.querySelectorAll("[data-use-bag]").forEach((b) => {
      b.onclick = () => { window.useItemFromSlot(parseInt(b.getAttribute("data-use-bag"), 10), true); renderInv(); };
    });
    modalOverlay.querySelectorAll("[data-stash]").forEach((b) => {
      b.onclick = () => {
        const i = parseInt(b.getAttribute("data-stash"), 10);
        const free = invetory.indexOf(null);
        if (free !== -1 && hotbar_items[i]) {
          invetory[free] = hotbar_items[i];
          hotbar_items[i] = null;
          syncHeldItemViewmodel();
          updatePlayerHUD();
          renderInv();
        }
      };
    });
    modalOverlay.querySelectorAll("[data-equip]").forEach((b) => {
      b.onclick = () => {
        const i = parseInt(b.getAttribute("data-equip"), 10);
        const it = invetory[i];
        const free = hotbar_items.indexOf(null);
        const pts = hotbar_items.reduce((a, x) => a + (x ? (ITEM_POINT_WEIGHTS[x] || 0) : 0), 0);
        if (it && free !== -1 && pts + (ITEM_POINT_WEIGHTS[it] || 1) <= MAX_HOTBAR_POINTS) {
          hotbar_items[free] = it;
          invetory[i] = null;
          syncHeldItemViewmodel();
          updatePlayerHUD();
          renderInv();
        }
      };
    });
    document.getElementById("close-inv-btn").onclick = toggleInventoryModal;
  };
  renderInv();
}
window.toggleInventoryModal = toggleInventoryModal;

function openItemRiftModal(onBackCallback = null) {
  const candidates = [...hotbar_items, ...invetory].filter(
    (it) => it && it !== "fists" && (ITEM_POINT_WEIGHTS[it] || 1) <= 4
  );

  const renderRift = () => {
    modalOverlay.style.display = "flex";
    modalOverlay.innerHTML =
      `<div style="background:#130f26;border:1px solid #a855f7;border-radius:12px;padding:18px;width:400px;">` +
      `<h3 style="margin:0 0 8px;color:#c084fc;">✦ Post-Run Item Rift (1 Item ≤ 4 pts)</h3>` +
      `<p style="font-size:12px;color:#cbd5e1;">Currently Stored: <strong>${playerSave.riftItem || "None"}</strong></p>` +
      `<div style="margin:10px 0;">` +
      (candidates.length
        ? candidates.map((it, idx) =>
            `<button data-rift-store="${idx}" style="display:block;width:100%;text-align:left;margin-bottom:5px;padding:7px 10px;border:1px solid #7e22ce;background:#1e1b4b;color:#fff;border-radius:6px;cursor:pointer;">Store ${it} (${ITEM_POINT_WEIGHTS[it] || 1} pts)</button>`
          ).join("")
        : `<p style="color:#94a3b8;font-size:12px;">No eligible items in inventory to store.</p>`) +
      `</div>` +
      `<button id="rift-done-btn" style="width:100%;padding:8px;border:none;border-radius:6px;background:#7e22ce;color:#fff;font-weight:bold;cursor:pointer;">Done</button></div>`;

    modalOverlay.querySelectorAll("[data-rift-store]").forEach((btn) => {
      btn.onclick = () => {
        const it = candidates[parseInt(btn.getAttribute("data-rift-store"), 10)];
        if (it) {
          playerSave.riftItem = it;
          writePlayerSave(playerSave);
          renderRift();
        }
      };
    });
    document.getElementById("rift-done-btn").onclick = () => {
      if (typeof onBackCallback === "function") onBackCallback();
      else showRoleSelectorModal();
    };
  };
  renderRift();
}
window.openItemRiftModal = openItemRiftModal;

function showRoleSelectorModal() {
  isMenuOpen = true;
  if (document.pointerLockElement === canvas) document.exitPointerLock();

  const cardsHtml = Object.entries(ROLE_CONFIG).map(([key, cfg]) => {
    const unlocked = playerSave.level >= cfg.levelRequired;
    return `<div style="padding:10px;border-radius:8px;border:1px solid ${unlocked ? "#38bdf8" : "#334155"};background:${unlocked ? "#1e293b" : "#0f172a"};opacity:${unlocked ? 1 : 0.55};">` +
      `<div style="font-weight:bold;color:#f8fafc;">${cfg.label}</div>` +
      `<div style="font-size:11px;color:#94a3b8;margin:4px 0;">Faction: ${cfg.faction} | Req Lv.${cfg.levelRequired}</div>` +
      (unlocked
        ? `<button data-deploy="${key}" style="width:100%;padding:6px;border:none;border-radius:5px;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">Deploy</button>`
        : `<div style="font-size:11px;color:#f87171;">Locked (Need Level ${cfg.levelRequired})</div>`) +
      `</div>`;
  }).join("");

  modalOverlay.style.display = "flex";
  modalOverlay.innerHTML =
    `<div style="background:#0b111e;border:1px solid #38bdf8;border-radius:14px;padding:20px;width:720px;max-width:95vw;max-height:86vh;overflow-y:auto;">` +
    `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">` +
    `<div><h2 style="margin:0;color:#38bdf8;">SITE-19 DEPLOYMENT</h2>` +
    `<div style="font-size:12px;color:#94a3b8;">Level ${playerSave.level} (${playerSave.xp} XP) | Rift Item: ${playerSave.riftItem || "Empty"}</div></div>` +
    `<button id="open-rift-menu-btn" style="padding:7px 12px;border:none;border-radius:6px;background:#7e22ce;color:#fff;font-weight:bold;cursor:pointer;">✦ Open Item Rift</button></div>` +
    `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;">${cardsHtml}</div></div>`;

  document.getElementById("open-rift-menu-btn").onclick = () => openItemRiftModal(showRoleSelectorModal);
  modalOverlay.querySelectorAll("[data-deploy]").forEach((btn) => {
    btn.onclick = () => deployRole(btn.getAttribute("data-deploy"));
  });
}
window.showRoleSelectorModal = showRoleSelectorModal;

function deployRole(roleKey) {
  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG["classD"];
  Player = roleKey;
  playerSave.selectedRole = roleKey;
  writePlayerSave(playerSave);

  health = 100;
  stamnia = 100;
  hunger = 100;
  thirst = 100;
  blink_timer = 6000;
  active_effects = [];
  equippedArmorBonus = 0;
  equippedHelmetBonus = 0;
  isDead = false;
  isHandsUp = false;
  arrestState = null;

  // Class-D starts with Wet_Eyes ("just woke up")
  if (roleKey === "classD") {
    window.applyPlayerEffect("Wet_Eyes", 20);
  }

  hotbar_items = [...cfg.hotbar];
  invetory = new Array(15).fill(null);

  if (playerSave.riftItem) {
    addItemToPlayerStorage(playerSave.riftItem);
    playerSave.riftItem = null;
    writePlayerSave(playerSave);
  }

  item_held = 0;
  rebuildLocalPlayerRig();
  syncHeldItemViewmodel();

  isMenuOpen = false;
  modalOverlay.style.display = "none";
  window.SwitchSector(cfg.spawnMap, cfg.spawnPos.x, cfg.spawnPos.y, cfg.spawnPos.z, cfg.spawnYaw);
  updatePlayerHUD();
}

function triggerPlayerDeath(reason = "Subject Terminated.") {
  if (isDead) return;
  isDead = true;
  if (document.pointerLockElement === canvas) document.exitPointerLock();

  const showDeath = () => {
    modalOverlay.style.display = "flex";
    modalOverlay.innerHTML =
      `<div style="background:#190a0d;border:2px solid #ef4444;border-radius:14px;padding:24px;width:420px;text-align:center;">` +
      `<h2 style="margin:0 0 8px;color:#ef4444;">[ SUBJECT TERMINATED ]</h2>` +
      `<p style="color:#fca5a5;margin-bottom:16px;">${reason}</p>` +
      `<button id="death-rift-btn" style="width:100%;padding:9px;margin-bottom:8px;border:none;border-radius:6px;background:#7e22ce;color:#fff;font-weight:bold;cursor:pointer;">✦ Post-Run Item Rift (Store 1 Item ≤ 4pts)</button>` +
      `<button id="death-respawn-btn" style="width:100%;padding:10px;margin-bottom:8px;border:none;border-radius:6px;background:#dc2626;color:#fff;font-weight:bold;cursor:pointer;">Respawn Now</button>` +
      `<button id="death-role-btn" style="width:100%;padding:8px;border:none;border-radius:6px;background:#334155;color:#fff;cursor:pointer;">Change Role</button></div>`;

    document.getElementById("death-rift-btn").onclick = () => openItemRiftModal(showDeath);
    document.getElementById("death-respawn-btn").onclick = () => deployRole(Player);
    document.getElementById("death-role-btn").onclick = showRoleSelectorModal;
  };
  showDeath();
}
window.triggerPlayerDeath = triggerPlayerDeath;

/* ============================================================================
   7. HUD OVERLAY, BLINK SYSTEM & MAP SWITCHING
   ============================================================================ */
const hudContainer = document.createElement("div");
hudContainer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:35;font-family:'Segoe UI',sans-serif;";
hudContainer.innerHTML =
  `<div id="crosshair" style="position:fixed;top:50%;left:50%;width:6px;height:6px;background:#fff;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 4px #000;"></div>` +
  `<div id="blink-overlay" style="position:fixed;inset:0;background:#000;opacity:0;transition:opacity 0.08s;"></div>` +
  `<div id="hud-top-left" style="position:fixed;top:14px;left:14px;background:rgba(10,15,24,0.82);border:1px solid #334155;border-radius:8px;padding:8px 12px;color:#f8fafc;font-size:12px;"></div>` +
  `<div id="hud-bottom-left" style="position:fixed;bottom:14px;left:14px;background:rgba(10,15,24,0.85);border:1px solid #334155;border-radius:10px;padding:10px 12px;color:#f8fafc;font-size:12px;width:220px;"></div>` +
  `<div id="hud-hotbar" style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);display:flex;gap:6px;"></div>`;
document.body.appendChild(hudContainer);

function triggerManualBlink() {
  blink_timer = 6000;
  const overlay = document.getElementById("blink-overlay");
  if (overlay) {
    overlay.style.opacity = "1";
    setTimeout(() => { overlay.style.opacity = "0"; }, 160);
  }
}

function updatePlayerHUD() {
  const topEl = document.getElementById("hud-top-left");
  const botEl = document.getElementById("hud-bottom-left");
  const hbEl = document.getElementById("hud-hotbar");
  if (!topEl || !botEl || !hbEl) return;

  topEl.innerHTML =
    `<strong>${(ROLE_CONFIG[Player] || { label: Player }).label}</strong> | Lv.${playerSave.level}<br>` +
    `<span style="color:#94a3b8;">Sector: ${current_map} | [0] Actions [I] Bag [B] Blink</span>`;

  const blinkPct = Math.round((blink_timer / 6000) * 100);
  const effectsStr = active_effects.map((e) => `${e.name} (${Math.ceil(e.remaining)}s)`).join(", ") || "None";

  botEl.innerHTML =
    `<div style="margin-bottom:4px;">HP: ${Math.ceil(health)}/100<div style="height:6px;background:#1e293b;border-radius:4px;"><div style="width:${health}%;height:100%;background:#22c55e;border-radius:4px;"></div></div></div>` +
    `<div style="margin-bottom:4px;">Stamina: ${Math.ceil(stamnia)}/100<div style="height:6px;background:#1e293b;border-radius:4px;"><div style="width:${stamnia}%;height:100%;background:#38bdf8;border-radius:4px;"></div></div></div>` +
    `<div style="margin-bottom:4px;">Blink: ${(blink_timer / 1000).toFixed(1)}s<div style="height:6px;background:#1e293b;border-radius:4px;"><div style="width:${blinkPct}%;height:100%;background:#facc15;border-radius:4px;"></div></div></div>` +
    `<div style="font-size:11px;color:#cbd5e1;">Effects: ${effectsStr}</div>`;

  const totalPts = hotbar_items.reduce((s, it) => s + (it ? (ITEM_POINT_WEIGHTS[it] || 0) : 0), 0);
  hbEl.innerHTML = hotbar_items.map((it, idx) => {
    const active = idx === item_held;
    return `<div style="padding:6px 9px;border-radius:7px;background:${active ? "rgba(14,165,233,0.9)" : "rgba(15,23,42,0.85)"};border:1px solid ${active ? "#fff" : "#334155"};color:#fff;font-size:11px;min-width:64px;text-align:center;">` +
      `<div style="font-weight:bold;">[${idx + 1}]</div><div>${it || "-"}</div></div>`;
  }).join("") + `<div style="padding:6px 8px;border-radius:7px;background:rgba(15,23,42,0.85);border:1px solid #334155;color:#facc15;font-size:11px;display:flex;align-items:center;">${totalPts}/${MAX_HOTBAR_POINTS}p</div>`;
}
window.updatePlayerHUD = updatePlayerHUD;

function updateVitalsAndEffects(dt) {
  if (isDead || isMenuOpen) return;

  const hasWetEyes = active_effects.some((e) => e.name === "Wet_Eyes");
  const blinkDrain = hasWetEyes ? 500 : 1000;
  blink_timer -= blinkDrain * dt;
  if (blink_timer <= 0) triggerManualBlink();

  for (let i = active_effects.length - 1; i >= 0; i--) {
    const ef = active_effects[i];
    ef.remaining -= dt;
    if (ef.name === "bleeding_out") health = Math.max(0, health - 1.5 * dt);
    if (ef.name === "Scp008") health = Math.max(0, health - 0.8 * dt);
    if (ef.remaining <= 0) active_effects.splice(i, 1);
  }
}

const MAP_INIT_FNS = {
  "CDCZ": () => window.init_CDCZ,
  "Sector1": () => window.init_Sector1,
  "Sector2": () => window.init_Sector2,
  "Sector3": () => window.init_Sector3,
  "Sector4": () => window.init_Sector4,
  "elevator": () => window.init_elevator,
  "outside": () => window.init_outside,
  "outside_earth": () => window.init_outside_earth
};

window.SwitchSector = function (targetMap, x = 0, y = 0, z = 0, yaw = 0) {
  if (typeof x === "object" && x !== null) {
    yaw = x.yaw || 0;
    z = x.z || 0;
    y = x.y || 0;
    x = x.x || 0;
  }
  current_map = targetMap;
  expanded_pack = targetMap === "outside" || targetMap === "outside_earth";

  while (mapContainer.children.length > 0) mapContainer.remove(mapContainer.children[0]);
  while (npcContainer.children.length > 0) npcContainer.remove(npcContainer.children[0]);
  while (itemContainer.children.length > 0) itemContainer.remove(itemContainer.children[0]);

  activeNPCs.length = 0;
  window.worldDroppedItems.length = 0;
  window.mapColliders.length = 0;
  window.mapWaypoints.length = 0;

  const initFn = MAP_INIT_FNS[targetMap] ? MAP_INIT_FNS[targetMap]() : null;
  if (typeof initFn === "function") {
    initFn(mapContainer, scene, window.registerCollider);
  }

  window.setPlayerPosition(x, y, z, yaw);
  updatePlayerHUD();
};
window.switchMap = window.SwitchSector;

/* ============================================================================
   8. MAIN GAME LOOP
   ============================================================================ */
let prevFrameTime = performance.now();
function GameLoop(now) {
  const dt = Math.min(0.1, (now - prevFrameTime) / 1000);
  prevFrameTime = now;

  if (meleeCooldown > 0) meleeCooldown = Math.max(0, meleeCooldown - dt);
  updateDynamicColliders();
  updatePlayerMovement(dt);
  updateNPCs(dt);
  updateVitalsAndEffects(dt);

  for (let i = 0; i < window.worldDroppedItems.length; i++) {
    const it = window.worldDroppedItems[i];
    it.phase += dt * 2.5;
    it.mesh.rotation.y += dt * 1.6;
    it.mesh.position.y = it.baseY + Math.sin(it.phase) * 0.05;
  }

  for (let i = 0; i < window.engineFrameHooks.length; i++) {
    window.engineFrameHooks[i](dt);
  }

  updatePlayerHUD();
  renderer.render(scene, camera);
  requestAnimationFrame(GameLoop);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

showRoleSelectorModal();
requestAnimationFrame(GameLoop);
/*=========================================/
/==========[ JAVASCRIPT ENGINE ]===========/
/==========( DO NOT STEAL CODE )===========/
/============={v1.0 - PART 3/4}============/
/=============<©SCP_GGG67A™>===============/
/=========================================*/

(function () {
  "use strict";

  const ARRESTING_ROLES = new Set(["guard", "MTF", "epsillion11", "NU-7", "aplha1", "beta7"]);
  let handsUpAnchorX = 0;
  let handsUpAnchorZ = 0;
  let cuffVisualGroup = null;

  /* ==========================================================================
     1. 3D MASTER CUFFS & HANDS-UP POSE
     ========================================================================== */
  function ensureCuffVisual(visible) {
    if (!cuffVisualGroup) {
      cuffVisualGroup = new THREE.Group();
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.25 });
      const cuffL = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 16), steelMat);
      cuffL.position.set(-0.08, 0, 0);
      const cuffR = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 16), steelMat);
      cuffR.position.set(0.08, 0, 0);
      const chain = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.014), steelMat);
      cuffVisualGroup.add(cuffL, cuffR, chain);
      cuffVisualGroup.position.set(0, -0.22, -0.36);
      camera.add(cuffVisualGroup);
    }
    cuffVisualGroup.visible = !!visible;
  }

  function applyHandsUpAndCuffPose() {
    if (arrestState && arrestState.phase === "escorting") {
      leftFistMesh.visible = true;
      rightFistMesh.visible = true;
      leftFistMesh.position.set(-0.08, -0.22, -0.36);
      rightFistMesh.position.set(0.08, -0.22, -0.36);
      ensureCuffVisual(true);
      return;
    }

    ensureCuffVisual(false);
    if (isHandsUp) {
      leftFistMesh.visible = true;
      rightFistMesh.visible = true;
      leftFistMesh.position.set(-0.22, 0.06, -0.36);
      rightFistMesh.position.set(0.22, 0.06, -0.36);
    }
  }

  function showStatusToast(msg, color = "#38bdf8") {
    let toast = document.getElementById("scp-status-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "scp-status-toast";
      toast.style.cssText =
        "position:fixed;top:64px;left:50%;transform:translateX(-50%);padding:8px 16px;" +
        "background:rgba(10,14,22,0.92);border-radius:8px;font-family:'Segoe UI',sans-serif;" +
        "font-size:13px;font-weight:bold;z-index:70;pointer-events:none;transition:opacity 0.25s;";
      document.body.appendChild(toast);
    }
    toast.style.border = `1px solid ${color}`;
    toast.style.color = color;
    toast.textContent = msg;
    toast.style.opacity = "1";
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      toast.style.opacity = "0";
    }, 3200);
  }
  window.showStatusToast = showStatusToast;

  function triggerHandsViolationAttack(reasonText) {
    isHandsUp = false;
    ensureCuffVisual(false);
    syncHeldItemViewmodel();

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (npc.isDead || !ARRESTING_ROLES.has(npc.role)) continue;
      const d = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
      if (d <= 20.0) {
        npc.hostile = true;
        npc.stealthPacified = false;
        npc.objective = "terminate_classD";
        npc.thought = reasonText;
      }
    }
    showStatusToast(`⚠️ ${reasonText} — Security attacking!`, "#ef4444");
  }

  /* ==========================================================================
     2. HANDS-UP TOGGLE & STRICT COMPLIANCE ENFORCEMENT
     ========================================================================== */
  function setHandsUpState(active) {
    if (isDead || isMenuOpen) return;
    if (arrestState && arrestState.phase === "escorting" && !active) return;

    const wasHandsUp = isHandsUp;
    isHandsUp = !!active;

    if (isHandsUp) {
      handsUpAnchorX = Player_X;
      handsUpAnchorZ = Player_Z;

      for (let i = 0; i < activeNPCs.length; i++) {
        const npc = activeNPCs[i];
        if (npc.isDead || !ARRESTING_ROLES.has(npc.role)) continue;
        const d = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
        if (d <= 18.0) {
          npc.hostile = false;
          npc.objective = "watch_classD";
          npc.thought = "Subject has hands raised. Freeze!";
        }
      }
      showStatusToast("🙌 HANDS RAISED — Freeze! Moving or lowering hands will make security attack.", "#38bdf8");
    } else if (wasHandsUp && !arrestState) {
      const beingWatched = activeNPCs.some(
        (n) => !n.isDead && ARRESTING_ROLES.has(n.role) && n.objective === "watch_classD"
      );
      if (beingWatched) {
        triggerHandsViolationAttack("Lowered hands without surrendering!");
        return;
      }
      syncHeldItemViewmodel();
      showStatusToast("Hands lowered.", "#94a3b8");
    }
  }
  window.setHandsUpState = setHandsUpState;

  /* ==========================================================================
     3. SURRENDER, CONTRABAND CONFISCATION & ESCORT TO CDCZ CELL
     ========================================================================== */
  function confiscateAllContraband() {
    const seized = [];
    for (let i = 0; i < hotbar_items.length; i++) {
      if (window.isContrabandItem(hotbar_items[i])) {
        seized.push(hotbar_items[i]);
        hotbar_items[i] = null;
      }
    }
    for (let i = 0; i < invetory.length; i++) {
      if (window.isContrabandItem(invetory[i])) {
        seized.push(invetory[i]);
        invetory[i] = null;
      }
    }
    item_held = 0;
    syncHeldItemViewmodel();
    updatePlayerHUD();
    return seized;
  }

  function initiateSurrenderToOfficer(specificOfficer = null) {
    if (isDead || arrestState) return false;

    let officer = specificOfficer;
    if (!officer) {
      let bestDist = 22.0;
      for (let i = 0; i < activeNPCs.length; i++) {
        const n = activeNPCs[i];
        if (n.isDead || !ARRESTING_ROLES.has(n.role)) continue;
        const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
        if (d < bestDist) {
          bestDist = d;
          officer = n;
        }
      }
    }

    if (!officer) {
      showStatusToast("No Guard or MTF unit nearby to surrender to.", "#94a3b8");
      return false;
    }

    isHandsUp = true;
    handsUpAnchorX = Player_X;
    handsUpAnchorZ = Player_Z;

    for (let i = 0; i < activeNPCs.length; i++) {
      if (ARRESTING_ROLES.has(activeNPCs[i].role)) {
        activeNPCs[i].hostile = false;
        activeNPCs[i].objective = "watch_classD";
      }
    }

    arrestState = {
      officer: officer,
      phase: "approaching",
      escortTimer: 0
    };

    showStatusToast(`⛓️ Surrendering to ${officer.id} — Stay still while they apply master cuffs!`, "#facc15");
    return true;
  }
  window.initiateSurrenderToOfficer = initiateSurrenderToOfficer;

  // Hook "I surrender" into NPC_SLM_ENGINE
  if (window.NPC_SLM_ENGINE) {
    const origClassify = window.NPC_SLM_ENGINE.classifyIntent.bind(window.NPC_SLM_ENGINE);
    window.NPC_SLM_ENGINE.classifyIntent = function (text) {
      const c = text.toLowerCase().trim();
      if (/\b(i surrender|surrender|i give up|hands up|dont shoot|don't shoot)\b/.test(c)) {
        return "surrender";
      }
      return origClassify(text);
    };

    const origReply = window.NPC_SLM_ENGINE.generateReply.bind(window.NPC_SLM_ENGINE);
    window.NPC_SLM_ENGINE.generateReply = function (npc, playerText) {
      if (this.classifyIntent(playerText) === "surrender") {
        if (ARRESTING_ROLES.has(npc.role)) {
          initiateSurrenderToOfficer(npc);
          setTimeout(() => window.closeNPCChat(), 900);
          return "Hands up! Stay right there while I apply master cuffs and escort you to CDCZ.";
        }
        return "I'm not security—say that to a Guard or MTF unit!";
      }
      return origReply(npc, playerText);
    };
  }

  function updateArrestAndEscort(dt) {
    // Check movement violation while hands are raised before cuffs are applied
    if (isHandsUp && (!arrestState || arrestState.phase === "approaching") && !isDead) {
      const moved = Math.hypot(Player_X - handsUpAnchorX, Player_Z - handsUpAnchorZ);
      if (moved > 0.45) {
        arrestState = null;
        triggerHandsViolationAttack("Moved with hands raised!");
      }
    }

    applyHandsUpAndCuffPose();
    if (!arrestState || isDead) return;

    const officer = arrestState.officer;
    if (!officer || officer.isDead) {
      arrestState = null;
      isHandsUp = false;
      ensureCuffVisual(false);
      syncHeldItemViewmodel();
      return;
    }

    if (arrestState.phase === "approaching") {
      officer.hostile = false;
      officer.targetPos.set(Player_X, 0, Player_Z);
      const d = Math.hypot(Player_X - officer.group.position.x, Player_Z - officer.group.position.z);

      if (d <= 2.1) {
        const seized = confiscateAllContraband();
        arrestState.phase = "escorting";
        arrestState.escortTimer = 2.4;
        const seizedText = seized.length ? `Seized: ${seized.join(", ")}` : "No contraband found.";
        showStatusToast(`⛓️ Master Cuffs Applied by ${officer.id}! ${seizedText}`, "#f97316");
      }
    } else if (arrestState.phase === "escorting") {
      arrestState.escortTimer -= dt;
      officer.group.position.set(
        Player_X - Math.sin(playerYaw) * 1.25,
        Player_Y,
        Player_Z - Math.cos(playerYaw) * 1.25
      );

      if (arrestState.escortTimer <= 0) {
        arrestState = null;
        isHandsUp = false;
        ensureCuffVisual(false);

        if (Player !== "classD") {
          Player = "classD";
          rebuildLocalPlayerRig();
        }
        syncHeldItemViewmodel();

        if (current_map !== "CDCZ") {
          window.SwitchSector("CDCZ", -10.4, 0, 2.0, -Math.PI / 2);
        } else {
          window.setPlayerPosition(-10.4, 0, 2.0, -Math.PI / 2);
        }
        showStatusToast("🔒 Escorted back to CDCZ Cell D-01 and uncuffed.", "#38bdf8");
      }
    }
  }

  /* ==========================================================================
     4. [0] QUICK ACTION MENU
     ========================================================================== */
  const quickMenuUI = document.createElement("div");
  quickMenuUI.style.cssText =
    "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:300px;" +
    "background:rgba(10,15,24,0.95);border:1px solid #38bdf8;border-radius:12px;padding:14px;" +
    "color:#f8fafc;font-family:'Segoe UI',sans-serif;z-index:75;display:none;";
  quickMenuUI.innerHTML =
    `<div style="font-weight:bold;color:#38bdf8;margin-bottom:10px;text-align:center;">Quick Actions [0]</div>` +
    `<button id="qa-hands-btn" style="display:block;width:100%;padding:8px;margin-bottom:6px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:bold;cursor:pointer;">🙌 Raise / Lower Hands</button>` +
    `<button id="qa-surrender-btn" style="display:block;width:100%;padding:8px;margin-bottom:6px;border:none;border-radius:6px;background:#ea580c;color:#fff;font-weight:bold;cursor:pointer;">⛓️ Surrender to Guard / MTF</button>` +
    `<button id="qa-chat-btn" style="display:block;width:100%;padding:8px;margin-bottom:6px;border:none;border-radius:6px;background:#334155;color:#fff;cursor:pointer;">💬 Chat to Closest Person</button>` +
    `<button id="qa-inv-btn" style="display:block;width:100%;padding:8px;margin-bottom:6px;border:none;border-radius:6px;background:#334155;color:#fff;cursor:pointer;">🎒 Check Inventory [I]</button>` +
    `<button id="qa-close-btn" style="display:block;width:100%;padding:6px;border:none;border-radius:6px;background:#1e293b;color:#94a3b8;cursor:pointer;">Cancel</button>`;
  document.body.appendChild(quickMenuUI);

  function toggleQuickMenu() {
    if (isDead || isMenuOpen || isInventoryOpen || window.activeChatNPC) return;
    isQuickMenuOpen = !isQuickMenuOpen;
    quickMenuUI.style.display = isQuickMenuOpen ? "block" : "none";
    if (isQuickMenuOpen && document.pointerLockElement === canvas) {
      document.exitPointerLock();
    }
  }

  document.getElementById("qa-hands-btn").onclick = () => {
    toggleQuickMenu();
    setHandsUpState(!isHandsUp);
  };
  document.getElementById("qa-surrender-btn").onclick = () => {
    toggleQuickMenu();
    initiateSurrenderToOfficer(null);
  };
  document.getElementById("qa-chat-btn").onclick = () => {
    toggleQuickMenu();
    window.openNearestNPCChat();
  };
  document.getElementById("qa-inv-btn").onclick = () => {
    toggleQuickMenu();
    window.toggleInventoryModal();
  };
  document.getElementById("qa-close-btn").onclick = toggleQuickMenu;

  window.addEventListener("keydown", (e) => {
    if (e.code === "Digit0" || e.code === "Numpad0") {
      toggleQuickMenu();
    }
  });

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateArrestAndEscort);
  }
})();
/*=========================================/
/==========[ JAVASCRIPT ENGINE ]===========/
/==========( DO NOT STEAL CODE )===========/
/============={v1.0 - PART 4/4}============/
/=============<©SCP_GGG67A™>===============/
/=========================================*/

(function () {
  "use strict";

  const WEAPON_SPECS = {
    "glock16": {
      magSize: 17,
      ammoType: "302cal_ammo",
      fireRate: 0.24,
      auto: false,
      damage: 26,
      headshotMult: 2.0,
      range: 65,
      spread: 0.015,
      recoil: 0.032,
      tracerColor: 0xfacc15
    },
    "deagle": {
      magSize: 7,
      ammoType: "50cal_ammo",
      fireRate: 0.48,
      auto: false,
      damage: 62,
      headshotMult: 2.35,
      range: 85,
      spread: 0.01,
      recoil: 0.075,
      tracerColor: 0xf97316
    },
    "P90": {
      magSize: 50,
      ammoType: "302cal_ammo",
      fireRate: 0.085,
      auto: true,
      damage: 21,
      headshotMult: 1.85,
      range: 75,
      spread: 0.028,
      recoil: 0.02,
      tracerColor: 0x38bdf8
    }
  };

  const MTF_RANGED_ROLES = new Set([
    "MTF", "epsillion11", "NU-7", "aplha1", "beta7", "GOC", "CI", "deltacommand"
  ]);

  const magAmmo = { "glock16": 17, "deagle": 7, "P90": 50 };
  let fireTimer = 0;
  let reloadTimer = 0;
  let reloadingWeapon = null;
  let isTriggerHeld = false;
  const activeTracers = [];

  /* ==========================================================================
     1. MUZZLE FLASH, BULLET TRACERS & AMMO HUD
     ========================================================================== */
  const muzzleLight = new THREE.PointLight(0xffb703, 0, 7);
  muzzleLight.position.set(0, 0.05, -0.35);
  heldItemViewGroup.add(muzzleLight);

  const ammoHud = document.createElement("div");
  ammoHud.id = "hud-ammo-box";
  ammoHud.style.cssText =
    "position:fixed;bottom:14px;right:14px;background:rgba(10,15,24,0.88);" +
    "border:1px solid #38bdf8;border-radius:10px;padding:10px 14px;color:#f8fafc;" +
    "font-family:'Segoe UI',sans-serif;font-size:13px;display:none;z-index:36;text-align:right;";
  document.body.appendChild(ammoHud);

  function countReserveAmmo(ammoItemName) {
    let packs = 0;
    for (let i = 0; i < hotbar_items.length; i++) {
      if (hotbar_items[i] === ammoItemName) packs++;
    }
    for (let i = 0; i < invetory.length; i++) {
      if (invetory[i] === ammoItemName) packs++;
    }
    return packs;
  }

  function consumeOneAmmoPack(ammoItemName) {
    const hbIdx = hotbar_items.indexOf(ammoItemName);
    if (hbIdx !== -1) {
      hotbar_items[hbIdx] = null;
      return true;
    }
    const bagIdx = invetory.indexOf(ammoItemName);
    if (bagIdx !== -1) {
      invetory[bagIdx] = null;
      return true;
    }
    return false;
  }

  function spawnBulletTracer(startPos, endPos, colorHex) {
    const dist = startPos.distanceTo(endPos);
    if (dist < 0.1) return;
    const geom = new THREE.CylinderGeometry(0.012, 0.012, dist, 6);
    geom.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
    const beam = new THREE.Mesh(geom, mat);
    beam.position.copy(startPos).lerp(endPos, 0.5);
    beam.lookAt(endPos);
    scene.add(beam);
    activeTracers.push({ mesh: beam, life: 0.09, maxLife: 0.09 });
  }

  /* ==========================================================================
     2. PLAYER FIREARM SHOOTING & RELOADING ([R])
     ========================================================================== */
  function startWeaponReload() {
    const held = hotbar_items[item_held];
    const spec = WEAPON_SPECS[held];
    if (!spec || reloadTimer > 0) return;
    if (magAmmo[held] >= spec.magSize) return;
    if (countReserveAmmo(spec.ammoType) <= 0) {
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(`No ${spec.ammoType} left in hotbar or bag!`, "#ef4444");
      }
      return;
    }
    reloadingWeapon = held;
    reloadTimer = 1.35;
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast(`Reloading ${held}...`, "#38bdf8");
    }
  }

  function firePlayerGun() {
    const held = hotbar_items[item_held];
    const spec = WEAPON_SPECS[held];
    if (!spec || fireTimer > 0 || reloadTimer > 0) return;
    if (isDead || isMenuOpen || isInventoryOpen || isQuickMenuOpen || isHandsUp || arrestState) return;

    if (magAmmo[held] <= 0) {
      startWeaponReload();
      return;
    }

    magAmmo[held] -= 1;
    fireTimer = spec.fireRate;
    muzzleLight.intensity = 3.5;

    // Recoil kick
    playerPitch = Math.min(Math.PI * 0.46, playerPitch + spec.recoil);
    camera.rotation.x = playerPitch;
    heldItemViewGroup.position.z = -0.36;

    const origin = new THREE.Vector3();
    camera.getWorldPosition(origin);

    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));
    dir.x += (Math.random() - 0.5) * spec.spread;
    dir.y += (Math.random() - 0.5) * spec.spread;
    dir.z += (Math.random() - 0.5) * spec.spread;
    dir.normalize();

    const ray = new THREE.Ray(origin, dir);
    let closestDist = spec.range;
    const hitPt = new THREE.Vector3();

    // Check wall/map colliders first
    for (let i = 0; i < window.mapColliders.length; i++) {
      const c = window.mapColliders[i];
      if (!c.isSolid) continue;
      if (ray.intersectBox(c.box, hitPt)) {
        const d = origin.distanceTo(hitPt);
        if (d < closestDist) closestDist = d;
      }
    }

    // Check NPC hitboxes (body + head)
    let hitNPC = null;
    let isHeadshot = false;
    const npcBox = new THREE.Box3();
    const headBox = new THREE.Box3();

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (npc.isDead) continue;
      const p = npc.group.position;

      headBox.set(
        new THREE.Vector3(p.x - 0.22, p.y + 1.45, p.z - 0.22),
        new THREE.Vector3(p.x + 0.22, p.y + 1.88, p.z + 0.22)
      );
      if (ray.intersectBox(headBox, hitPt)) {
        const d = origin.distanceTo(hitPt);
        if (d < closestDist) {
          closestDist = d;
          hitNPC = npc;
          isHeadshot = true;
        }
      }

      npcBox.set(
        new THREE.Vector3(p.x - 0.34, p.y + 0.05, p.z - 0.34),
        new THREE.Vector3(p.x + 0.34, p.y + 1.45, p.z + 0.34)
      );
      if (ray.intersectBox(npcBox, hitPt)) {
        const d = origin.distanceTo(hitPt);
        if (d < closestDist) {
          closestDist = d;
          hitNPC = npc;
          isHeadshot = false;
        }
      }
    }

    const muzzleWorld = new THREE.Vector3();
    heldItemViewGroup.getWorldPosition(muzzleWorld);
    const endPoint = origin.clone().addScaledVector(dir, closestDist);
    spawnBulletTracer(muzzleWorld, endPoint, spec.tracerColor);

    if (hitNPC) {
      const totalDmg = Math.round(spec.damage * (isHeadshot ? spec.headshotMult : 1.0));
      hitNPC.health = Math.max(0, hitNPC.health - totalDmg);
      if (hitNPC.health <= 0) {
        window.defeatNPC(hitNPC);
      } else {
        hitNPC.hostile = true;
hitNPC.stealthPacified = false;
hitNPC.objective = "terminate_classD";
const isFoundationPersonnel = !["classD", "civilian", "CI", "deltacommand"].includes(Player);
if (!isFoundationPersonnel || hitNPC.role !== "classD") {
  window.alertGuardsInLineOfSight(hitNPC);
}

      }
    }

    // Gunshot sound alerts guards within 26m
    for (let i = 0; i < activeNPCs.length; i++) {
      const n = activeNPCs[i];
      if (n.isDead || (n.role !== "guard" && !MTF_RANGED_ROLES.has(n.role))) continue;
      const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
      if (d <= 26.0) {
        n.hostile = true;
        n.stealthPacified = false;
        n.objective = "terminate_classD";
      }
    }
  }

  window.addEventListener("mousedown", (e) => {
    if (e.button === 0 && document.pointerLockElement === canvas) {
      isTriggerHeld = true;
      firePlayerGun();
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button === 0) isTriggerHeld = false;
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyR" && !isDead && !isMenuOpen && !isInventoryOpen && !window.activeChatNPC) {
      startWeaponReload();
    }
  });

  /* ==========================================================================
     3. AI MTF RANGED COMBAT & ARROW-KEY CAMERA LOOK
     ========================================================================== */
  function updateArrowKeyLook(dt) {
    if (isDead || isMenuOpen || isInventoryOpen || isQuickMenuOpen || window.activeChatNPC) return;
    const turnSpeed = 2.05;
    let changed = false;
    if (keys["ArrowLeft"]) { playerYaw += turnSpeed * dt; changed = true; }
    if (keys["ArrowRight"]) { playerYaw -= turnSpeed * dt; changed = true; }
    if (keys["ArrowUp"]) { playerPitch = Math.min(Math.PI * 0.46, playerPitch + turnSpeed * 0.75 * dt); changed = true; }
    if (keys["ArrowDown"]) { playerPitch = Math.max(-Math.PI * 0.46, playerPitch - turnSpeed * 0.75 * dt); changed = true; }
    if (changed) {
      camera.rotation.order = "YXZ";
      camera.rotation.y = playerYaw;
      camera.rotation.x = playerPitch;
      if (playerRig && playerRig.root) playerRig.root.rotation.y = playerYaw + Math.PI;
    }
  }

  function updateMTFRangedCombat(dt) {
    if (isDead || isMenuOpen || isHandsUp || arrestState) return;
    const isPlayerHostileTarget = (Player === "classD" || Player === "Class-D" || Player === "CI" || Player === "deltacommand");

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (npc.isDead || !MTF_RANGED_ROLES.has(npc.role)) continue;

      if (typeof npc.gunCooldown !== "number") npc.gunCooldown = 0;
      if (npc.gunCooldown > 0) npc.gunCooldown = Math.max(0, npc.gunCooldown - dt);

      const dist = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
      if (dist <= 28.0 && (npc.hostile || (isPlayerHostileTarget && current_map !== "CDCZ"))) {
        npc.hostile = true;
        if (npc.alertSprite) npc.alertSprite.visible = true;
        npc.group.rotation.y = Math.atan2(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);

        if (npc.gunCooldown <= 0) {
          npc.gunCooldown = 0.65;
          const startPos = new THREE.Vector3(npc.group.position.x, 1.38, npc.group.position.z);
          const endPos = new THREE.Vector3(
            Player_X + (Math.random() - 0.5) * 0.6,
            Player_Y + 1.25 + (Math.random() - 0.5) * 0.4,
            Player_Z + (Math.random() - 0.5) * 0.6
          );
          spawnBulletTracer(startPos, endPos, 0x38bdf8);

          if (Math.random() < 0.65) {
            const dmg = Math.max(3, Math.round(9 * (1 - equippedArmorBonus)));
            health = Math.max(0, health - dmg);
            if (health <= 0 && !isDead) {
              window.triggerPlayerDeath(`Terminated by ${npc.id} gunfire.`);
            }
          }
        }
      }
    }
  }

  /* ==========================================================================
     4. BASKETBALL HOOP & GYM OBSTACLE COLLIDER SCANNER
     ========================================================================== */
  let lastScannedMap = "";
  function scanAndRegisterGymObstacleColliders() {
    if (lastScannedMap === current_map) return;
    lastScannedMap = current_map;

    mapContainer.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      const alreadyRegistered = window.mapColliders.some((c) => c.object === obj);
      if (alreadyRegistered) return;

      obj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj);
      const size = new THREE.Vector3();
      box.getSize(size);

      // Detect vertical basketball hoop poles / stanchions
      const isHoopPole = size.y > 2.2 && size.x < 0.6 && size.z < 0.6 && box.min.y <= 0.25;
      if (isHoopPole) {
        window.registerCollider(obj, true);
      }
    });
  }

  /* ==========================================================================
     5. PER-FRAME FIREARM & COMBAT HOOK
     ========================================================================== */
  function updatePart4Systems(dt) {
    scanAndRegisterGymObstacleColliders();
    updateArrowKeyLook(dt);

    if (fireTimer > 0) fireTimer = Math.max(0, fireTimer - dt);
    if (muzzleLight.intensity > 0) muzzleLight.intensity = Math.max(0, muzzleLight.intensity - dt * 35);

    const held = hotbar_items[item_held];
    const spec = WEAPON_SPECS[held];

    if (reloadTimer > 0) {
      reloadTimer -= dt;
      if (reloadTimer <= 0 && reloadingWeapon) {
        const rSpec = WEAPON_SPECS[reloadingWeapon];
        if (rSpec && consumeOneAmmoPack(rSpec.ammoType)) {
          magAmmo[reloadingWeapon] = rSpec.magSize;
        }
        reloadingWeapon = null;
      }
    }

    if (isTriggerHeld && spec && spec.auto) {
      firePlayerGun();
    }

    if (spec && !isDead && !isMenuOpen) {
      ammoHud.style.display = "block";
      const packs = countReserveAmmo(spec.ammoType);
      ammoHud.innerHTML =
        `<strong style="color:#38bdf8;">${held.toUpperCase()}</strong><br>` +
        `Ammo: <strong>${magAmmo[held]} / ${spec.magSize}</strong> | Reserve Packs: ${packs}<br>` +
        `<span style="font-size:11px;color:#94a3b8;">[LMB] Fire | [R] Reload</span>`;
    } else {
      ammoHud.style.display = "none";
    }

    for (let i = activeTracers.length - 1; i >= 0; i--) {
      const tr = activeTracers[i];
      tr.life -= dt;
      tr.mesh.material.opacity = Math.max(0, tr.life / tr.maxLife);
      if (tr.life <= 0) {
        scene.remove(tr.mesh);
        tr.mesh.geometry.dispose();
        tr.mesh.material.dispose();
        activeTracers.splice(i, 1);
      }
    }

    updateMTFRangedCombat(dt);
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updatePart4Systems);
  }
})();
/*=========================================================/
/===========[ WET EYES BLINK PAUSE EXTENSION ]=============/
/=========================================================*/

(function () {
  "use strict";

  const NORMAL_BLINK_MS = 6000;
  let pausedBlinkValue = NORMAL_BLINK_MS;
  let wasWetEyesActive = false;

  function hasWetEyesEffect() {
    return Array.isArray(active_effects) && active_effects.some((e) => e.name === "Wet_Eyes");
  }

  function updateWetEyesBlinkPause() {
    if (isDead || isMenuOpen) return;

    const wetEyesActive = hasWetEyesEffect();
    const blinkFill = document.getElementById("hud-blink-fill");
    const blinkText = document.getElementById("hud-blink-text");

    if (wetEyesActive) {
      // Lock in the current blink_timer value when Wet_Eyes first activates
      if (!wasWetEyesActive) {
        pausedBlinkValue = Math.max(500, blink_timer);
      }

      // Freeze blink_timer at the paused value so it never drains or triggers auto-blink
      blink_timer = pausedBlinkValue;

      // Update HUD bar & text to show paused status
      const pct = Math.max(0, Math.min(100, (blink_timer / NORMAL_BLINK_MS) * 100));
      if (blinkFill) blinkFill.style.width = `${pct}%`;
      if (blinkText) blinkText.textContent = `PAUSED (Wet Eyes)`;
    }

    wasWetEyesActive = wetEyesActive;
  }

  // If the player presses [B] manually while Wet_Eyes is active, reset the paused value to full
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyB" && !isDead && !isMenuOpen && !window.activeChatNPC) {
      if (hasWetEyesEffect()) {
        pausedBlinkValue = NORMAL_BLINK_MS;
        blink_timer = NORMAL_BLINK_MS;
      }
    }
  });

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateWetEyesBlinkPause);
  }
})();
/*=========================================================/
/=============[ STANDALONE XP REWARDS BLOCK ]==============/
/=========================================================*/

(function () {
  "use strict";

  let survivalXpTimer = 0;
  let basketXpCooldown = 0;

  function updateStandaloneXPRewards(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (typeof isMenuOpen !== "undefined" && isMenuOpen) return;

    // 1. Grant +3 XP every 60 seconds survived
    survivalXpTimer += dt;
    if (survivalXpTimer >= 60.0) {
      survivalXpTimer -= 60.0;
      if (typeof grantXP === "function") {
        grantXP(3);
      }
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("⏱️ Survived 1 minute: +3 XP", "#38bdf8");
      }
    }

    // 2. Automatically detect basketball rim scores in CDCZ (+10 XP) without editing CDCZ.js
    if (basketXpCooldown > 0) {
      basketXpCooldown = Math.max(0, basketXpCooldown - dt);
    }

    if (
      typeof current_map !== "undefined" &&
      current_map === "CDCZ" &&
      basketXpCooldown <= 0 &&
      typeof mapContainer !== "undefined"
    ) {
      // Find the basketball mesh (SphereGeometry radius ~0.13) inside mapContainer
      let ball = null;
      mapContainer.traverse((obj) => {
        if (
          !ball &&
          obj.isMesh &&
          obj.geometry &&
          obj.geometry.type === "SphereGeometry" &&
          obj.geometry.parameters &&
          Math.abs(obj.geometry.parameters.radius - 0.13) < 0.01
        ) {
          ball = obj;
        }
      });

      if (ball) {
        const atRimHeight = Math.abs(ball.position.y - 3.05) < 0.22;
        const atRimZ = Math.abs(ball.position.z - 12.5) < 0.28;
        const atWestHoop = Math.abs(ball.position.x - 16.14) < 0.28;
        const atEastHoop = Math.abs(ball.position.x - 35.86) < 0.28;

        if (atRimHeight && atRimZ && (atWestHoop || atEastHoop)) {
          basketXpCooldown = 2.0; // Prevent double-counting the same shot
          if (typeof grantXP === "function") {
            grantXP(10);
          }
          if (typeof window.showStatusToast === "function") {
            window.showStatusToast("🏀 Basket Scored! +10 XP", "#f97316");
          }
        }
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateStandaloneXPRewards);
  }
})();
/*=========================================================/
/=============[ HELD ITEM HAND CLEANUP FIX ]==============/
/=========================================================*/

(function () {
  "use strict";

  let prevHandItem = "__init__";

  function enforceSingleHeldItem() {
    if (typeof localPlayerRig === "undefined" || !localPlayerRig || !localPlayerRig.heldItemAnchor) return;
    const anchor = localPlayerRig.heldItemAnchor;
    const activeItem =
      typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
        ? hotbar_items[item_held]
        : null;

    // Force-clear if more than 1 item mesh is stuck in hand or if activeItem changed
    if (activeItem !== prevHandItem || anchor.children.length > 1) {
      prevHandItem = activeItem;
      while (anchor.children.length > 0) {
        anchor.remove(anchor.children[0]);
      }
      if (activeItem && activeItem !== "fists" && typeof createItemMesh === "function") {
        const mesh = createItemMesh(activeItem);
        if (mesh) {
          mesh.rotation.x = Math.PI / 2;
          anchor.add(mesh);
        }
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(enforceSingleHeldItem);
  }
})();
