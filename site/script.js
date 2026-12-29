/*=========================================================/
/==============[ SCRIPT.JS - PART 1 OF 4 ]=================/
/====[ Core Config, Scene, Rigs, 32 Items, Rift & Init ]===/
/=========================================================*/

"use strict";

// =========================================================
// 1. GLOBAL ENGINE & PLAYER STATE VARIABLES
// =========================================================

let Player = "classD";
let current_map = "CDCZ";

let Player_X = -9.8;
let Player_Y = 0.05;
let Player_Z = 2.0;
let Player_Yaw = 0;
let Player_Pitch = 0;

let health = 100;
let stamina = 100;
let hunger = 100;
let thirst = 100;
let blink_timer = 6000;
let expanded_pack = false;

let active_effects = [];
let hotbar_items = ["fists", "mop", "glass-shiv", null, null, null, null];
let invetory = new Array(15).fill(null);
let item_held = 0;

const MAX_HOTBAR_POINTS = 21;

const ITEM_POINTS = {
  fists: 0,
  mop: 2,
  "glass-shiv": 2,
  axe: 4,
  level1card: 1,
  level2card: 1,
  level3card: 1,
  level4card: 1,
  level5card: 1,
  level6card: 1,
  OmniCard: 2,
  glock16: 3,
  deagle: 3,
  P90: 4,
  "50cal_ammo": 1,
  "302cal_ammo": 1,
  medkit: 3,
  bandage: 2,
  eye_drops: 1,
  water: 1,
  pizza: 2,
  MRE: 2,
  "coffee-beans": 1,
  "scp-500": 2,
  "scp-500-1": 2,
  "scp-207": 2,
  vial: 1,
  "008stained_vial": 1,
  SCRAMBLE_goggles: 2,
  "tatical-vest": 3,
  "tatical-helmet": 2,
  hardhat: 2
};

const BASE_MELEE_DAMAGE = 18;
const WEAPON_DAMAGE_MULT = {
  fists: 1.0,
  mop: 1.35,
  "glass-shiv": 2.1,
  axe: 2.75
};

// Contraband list ("vial" and "008stained_vial" excluded per request)
const CONTRABAND_ITEMS = new Set([
  "glass-shiv",
  "glock16",
  "deagle",
  "P90",
  "50cal_ammo",
  "302cal_ammo",
  "OmniCard",
  "level6card",
  "level5card",
  "level4card",
  "level3card",
  "level2card",
  "level1card",
  "scp-207",
  "scp-500",
  "scp-500-1",
  "SCRAMBLE_goggles",
  "axe"
]);

window.isContrabandItem = function (itemName) {
  return !!itemName && CONTRABAND_ITEMS.has(itemName);
};

function getHotbarTotalPoints() {
  let total = 0;
  for (let i = 0; i < hotbar_items.length; i++) {
    const it = hotbar_items[i];
    if (it && ITEM_POINTS[it]) total += ITEM_POINTS[it];
  }
  return total;
}

// =========================================================
// 2. ROLE DEFINITIONS & LEVEL UNLOCKS
// =========================================================

const ROLE_CONFIG = {
  classD: {
    label: "Class-D Personnel",
    minLevel: 1,
    suitColor: 0xea580c,
    accentColor: 0x9a3412,
    hotbar: ["fists", "mop", "glass-shiv", null, null, null, null]
  },
  civilian: {
    label: "Civilian",
    minLevel: 1,
    suitColor: 0x3b82f6,
    accentColor: 0x1d4ed8,
    hotbar: ["fists", "water", "pizza", null, null, null, null]
  },
  scientest: {
    label: "Foundation Scientist",
    minLevel: 2,
    suitColor: 0xf8fafc,
    accentColor: 0x0284c7,
    hotbar: ["fists", "level2card", "medkit", "eye_drops", null, null, null]
  },
  guard: {
    label: "Facility Security Guard",
    minLevel: 3,
    suitColor: 0x475569,
    accentColor: 0x0f172a,
    hotbar: ["fists", "glock16", "302cal_ammo", "level2card", "bandage", null, null]
  },
  MTF: {
    label: "MTF Operative",
    minLevel: 5,
    suitColor: 0x1e3a8a,
    accentColor: 0x0f172a,
    hotbar: ["fists", "P90", "302cal_ammo", "level3card", "medkit", "tatical-vest", null]
  },
  beta7: {
    label: "MTF Beta-7 (Maz Hatters)",
    minLevel: 7,
    suitColor: 0xd97706,
    accentColor: 0x1e293b,
    hotbar: ["fists", "P90", "302cal_ammo", "level3card", "medkit", "SCRAMBLE_goggles", null]
  },
  "NU-7": {
    label: "MTF Nu-7 (Hammer Down)",
    minLevel: 9,
    suitColor: 0x3f6212,
    accentColor: 0x1a2e05,
    hotbar: ["fists", "P90", "deagle", "50cal_ammo", "level3card", "medkit", "tatical-vest"]
  },
  epsillion11: {
    label: "MTF Epsilon-11 (Nine-Tailed Fox)",
    minLevel: 12,
    suitColor: 0x1d4ed8,
    accentColor: 0x090d16,
    hotbar: ["fists", "P90", "302cal_ammo", "level4card", "medkit", "SCRAMBLE_goggles", "tatical-vest"]
  },
  CI: {
    label: "Chaos Insurgency",
    minLevel: 14,
    suitColor: 0x14532d,
    accentColor: 0x052e16,
    hotbar: ["fists", "P90", "302cal_ammo", "level4card", "medkit", "axe", null]
  },
  deltacommand: {
    label: "CI Delta Command",
    minLevel: 18,
    suitColor: 0x064e3b,
    accentColor: 0x022c22,
    hotbar: ["fists", "P90", "deagle", "50cal_ammo", "level5card", "scp-500", "tatical-vest"]
  },
  GOC: {
    label: "GOC Strike Team",
    minLevel: 20,
    suitColor: 0x312e81,
    accentColor: 0x1e1b4b,
    hotbar: ["fists", "P90", "302cal_ammo", "level4card", "medkit", "tatical-vest", null]
  },
  aplha1: {
    label: "MTF Alpha-1 (Red Right Hand)",
    minLevel: 24,
    suitColor: 0x7f1d1d,
    accentColor: 0x090d16,
    hotbar: ["fists", "P90", "deagle", "50cal_ammo", "level5card", "scp-500", "tatical-vest"]
  },
  SiD: {
    label: "Site Director",
    minLevel: 28,
    suitColor: 0x1e293b,
    accentColor: 0xeab308,
    hotbar: ["fists", "deagle", "50cal_ammo", "level6card", "scp-500", "medkit", null]
  },
  EC: {
    label: "Ethics Committee",
    minLevel: 30,
    suitColor: 0x334155,
    accentColor: 0x38bdf8,
    hotbar: ["fists", "glock16", "302cal_ammo", "level5card", "scp-500", null, null]
  },
  council108: {
    label: "GOC Council of 108",
    minLevel: 32,
    suitColor: 0x3730a3,
    accentColor: 0xfacc15,
    hotbar: ["fists", "deagle", "50cal_ammo", "level5card", "scp-500", null, null]
  },
  O5: {
    label: "O5 Council Member",
    minLevel: 35,
    suitColor: 0x090d16,
    accentColor: 0xfacc15,
    hotbar: ["fists", "deagle", "50cal_ammo", "OmniCard", "scp-500", "SCRAMBLE_goggles", "tatical-vest"]
  }
};

// =========================================================
// 3. SAVE DATA, XP SYSTEM & POST-RUN ITEM RIFT
// =========================================================

const SAVE_STORAGE_KEY = "scp_cf_save_v1";
let saveData = {
  xp: 0,
  level: 1,
  hairStyle: "short",
  riftItem: null
};

function loadSaveData() {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      saveData = Object.assign(saveData, parsed);
    }
  } catch (e) {
    console.warn("Save load failed:", e);
  }
}

function persistSaveData() {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(saveData));
  } catch (e) {
    console.warn("Save write failed:", e);
  }
}

loadSaveData();

window.grantPlayerXP = function (amount) {
  const add = Number(amount) || 0;
  if (add <= 0) return;
  saveData.xp += add;
  const newLevel = Math.floor(saveData.xp / 100) + 1;
  if (newLevel > saveData.level) {
    saveData.level = newLevel;
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast(`LEVEL UP! Reached Level ${saveData.level}!`, "#facc15");
    }
  }
  persistSaveData();
};

window.openItemRiftModal = function () {
  let modal = document.getElementById("item-rift-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "item-rift-modal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(9,5,24,0.88);display:flex;align-items:center;justify-content:center;z-index:9950;font-family:monospace;";
    document.body.appendChild(modal);
  }

  const renderRift = () => {
    const owned = [...hotbar_items, ...invetory].filter(
      (it) => it && it !== "fists" && (ITEM_POINTS[it] || 0) <= 4
    );
    const uniqueEligible = [...new Set(owned)];

    const stashButtons =
      uniqueEligible.length === 0
        ? `<div style="color:#94a3b8;font-size:12px;">No eligible items (≤ 4 pts) currently held.</div>`
        : uniqueEligible
            .map(
              (it) => `
          <button data-rift-store="${it}" style="background:#581c87;color:#f3e8ff;border:1px solid #a855f7;padding:6px 10px;border-radius:6px;cursor:pointer;margin:3px;">
            Store ${it} (${ITEM_POINTS[it] || 0} pts)
          </button>`
            )
            .join("");

    modal.innerHTML = `
      <div style="background:#130926;border:2px solid #a855f7;border-radius:12px;padding:20px;width:430px;color:#f3e8ff;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#c084fc;font-size:15px;">✦ POST-RUN ITEM RIFT (1 ITEM ≤ 4 PTS)</strong>
          <button id="close-rift-btn" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;">X</button>
        </div>
        <div style="background:#1e1035;padding:10px;border-radius:8px;margin-bottom:12px;">
          <div style="font-size:12px;color:#a78bfa;">CURRENTLY STORED IN RIFT:</div>
          <div style="font-size:15px;font-weight:bold;margin-top:4px;color:#fff;">
            ${saveData.riftItem ? `${saveData.riftItem} (${ITEM_POINTS[saveData.riftItem] || 0} pts)` : "Empty"}
          </div>
          ${
            saveData.riftItem
              ? `<button id="clear-rift-btn" style="margin-top:6px;background:#dc2626;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-size:11px;cursor:pointer;">Discard Stored Item</button>`
              : ""
          }
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:6px;">Store from current run:</div>
        <div style="display:flex;flex-wrap:wrap;">${stashButtons}</div>
      </div>`;

    modal.querySelector("#close-rift-btn").onclick = () => {
      modal.style.display = "none";
    };
    const clearBtn = modal.querySelector("#clear-rift-btn");
    if (clearBtn) {
      clearBtn.onclick = () => {
        saveData.riftItem = null;
        persistSaveData();
        renderRift();
      };
    }
    modal.querySelectorAll("[data-rift-store]").forEach((btn) => {
      btn.onclick = () => {
        const chosen = btn.getAttribute("data-rift-store");
        saveData.riftItem = chosen;
        persistSaveData();
        renderRift();
      };
    });
  };

  modal.style.display = "flex";
  renderRift();
};

// =========================================================
// 4. THREE.JS SCENE, RENDERER, CAMERA & FRAME HOOKS
// =========================================================

const canvas = document.getElementById("game-canvas") || document.querySelector("canvas") || (() => {
  const c = document.createElement("canvas");
  c.id = "game-canvas";
  document.body.appendChild(c);
  return c;
})();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b12);
scene.fog = new THREE.FogExp2(0x070b12, 0.014);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 220);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Balanced lighting so soft shadows from maps render clearly
const ambientLight = new THREE.AmbientLight(0xcbd5e1, 0.34);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.28);
scene.add(hemiLight);

const mapContainer = new THREE.Group();
scene.add(mapContainer);

window.mapColliders = [];
window.worldItems = [];
const activeNPCs = [];

window.registerCollider = function (mesh) {
  if (mesh && !window.mapColliders.includes(mesh)) {
    window.mapColliders.push(mesh);
  }
};

// Frame hook pipeline shared across Parts 2, 3, and 4
window.engineFrameHooks = [];
window.registerEngineFrameHook = function (fn) {
  if (typeof fn === "function" && !window.engineFrameHooks.includes(fn)) {
    window.engineFrameHooks.push(fn);
  }
};

// Shared cross-sector pursuer queue (populated in Part 2 when switching sectors)
window.crossSectorPursuers = [];

// =========================================================
// 5. ALL 32 ITEMS 3D MODEL FACTORY + GLOBAL summonItem()
// =========================================================

function createItemMesh(itemName) {
  const g = new THREE.Group();
  const matDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
  const matSilver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.92 });
  const matWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  const matGlass = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45, roughness: 0.1 });

  switch (itemName) {
    case "mop": {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.35, 12), matWood);
      handle.position.y = 0.2;
      g.add(handle);
      const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.14, 0.22, 14),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 })
      );
      head.position.y = -0.52;
      g.add(head);
      break;
    }
    case "glass-shiv": {
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.024, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
      );
      g.add(wrap);
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.22, 4), matGlass);
      shard.position.y = 0.17;
      g.add(shard);
      break;
    }
    case "axe": {
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.85, 0.05), matWood);
      g.add(shaft);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.22), matSilver);
      blade.position.set(0, 0.34, 0.09);
      g.add(blade);
      break;
    }
    case "level1card":
    case "level2card":
    case "level3card":
    case "level4card":
    case "level5card":
    case "level6card":
    case "OmniCard": {
      const cardColors = {
        level1card: 0xf8fafc,
        level2card: 0x38bdf8,
        level3card: 0x22c55e,
        level4card: 0xf59e0b,
        level5card: 0xef4444,
        level6card: 0x1e293b,
        OmniCard: 0xa855f7
      };
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.01, 0.12),
        new THREE.MeshStandardMaterial({
          color: cardColors[itemName] || 0x38bdf8,
          emissive: cardColors[itemName] || 0x38bdf8,
          emissiveIntensity: 0.25,
          roughness: 0.3
        })
      );
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.182, 0.012, 0.025), matDark);
      stripe.position.z = -0.028;
      g.add(card, stripe);
      break;
    }
    case "glock16": {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 0.24), matDark);
      slide.position.set(0, 0.04, 0.04);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.13, 0.055), matDark);
      grip.position.set(0, -0.03, -0.04);
      grip.rotation.x = 0.22;
      g.add(slide, grip);
      break;
    }
    case "deagle": {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.068, 0.31), matSilver);
      slide.position.set(0, 0.045, 0.05);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.14, 0.062), matDark);
      grip.position.set(0, -0.035, -0.05);
      grip.rotation.x = 0.24;
      g.add(slide, grip);
      break;
    }
    case "P90": {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.14, 0.48), matDark);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.035, 0.32), matGlass);
      mag.position.set(0, 0.08, 0.02);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 10), matSilver);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.02, 0.28);
      g.add(body, mag, barrel);
      break;
    }
    case "50cal_ammo":
    case "302cal_ammo": {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.11, 0.11),
        new THREE.MeshStandardMaterial({
          color: itemName === "50cal_ammo" ? 0xb45309 : 0x3f6212,
          roughness: 0.5,
          metalness: 0.4
        })
      );
      g.add(box);
      break;
    }
    case "medkit": {
      const caseMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.12, 0.22),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
      );
      const cross1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.125, 0.035),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      const cross2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 0.125, 0.12),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      g.add(caseMesh, cross1, cross2);
      break;
    }
    case "bandage": {
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.09, 16),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 })
      );
      g.add(roll);
      break;
    }
    case "eye_drops": {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.032, 0.09, 14),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
      );
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.045, 14), matSilver);
      cap.position.y = 0.065;
      g.add(bottle, cap);
      break;
    }
    case "water": {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.21, 16), matGlass);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.03, 12),
        new THREE.MeshStandardMaterial({ color: 0x0284c7 })
      );
      cap.position.y = 0.12;
      g.add(bottle, cap);
      break;
    }
    case "pizza": {
      const slice = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.22, 3),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 })
      );
      slice.rotation.x = Math.PI / 2;
      slice.scale.set(1, 1, 0.14);
      g.add(slice);
      break;
    }
    case "MRE": {
      const pouch = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.05, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 })
      );
      g.add(pouch);
      break;
    }
    case "coffee-beans": {
      const bag = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.2, 0.09),
        new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 })
      );
      g.add(bag);
      break;
    }
    case "scp-500":
    case "scp-500-1": {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.11, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
      );
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 16), matSilver);
      lid.position.y = 0.065;
      g.add(jar, lid);
      break;
    }
    case "scp-207": {
      const cola = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.044, 0.22, 16),
        new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.25 })
      );
      g.add(cola);
      break;
    }
    case "vial":
    case "008stained_vial": {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 14), matGlass);
      const stopper = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.03, 14), matDark);
      stopper.position.y = 0.08;
      g.add(tube, stopper);
      if (itemName === "008stained_vial") {
        const bio = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 0.08, 12),
          new THREE.MeshBasicMaterial({ color: 0x22c55e })
        );
        bio.position.y = -0.02;
        g.add(bio);
      }
      break;
    }
    case "SCRAMBLE_goggles": {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.075, 0.09), matDark);
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.055, 0.095),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      g.add(frame, visor);
      break;
    }
    case "tatical-vest": {
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.22), matDark);
      g.add(vest);
      break;
    }
    case "tatical-helmet":
    case "hardhat": {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        itemName === "hardhat"
          ? new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
          : matDark
      );
      g.add(dome);
      break;
    }
    default: {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), matSilver);
      g.add(crate);
      break;
    }
  }

  g.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return g;
}

window.summonItem = function (itemName, x, y, z, options = {}) {
  const itemGroup = createItemMesh(itemName);
  itemGroup.position.set(x, y, z);
  itemGroup.userData.isWorldItem = true;
  itemGroup.userData.itemName = itemName;
  itemGroup.userData.bobPhase = Math.random() * Math.PI * 2;
  itemGroup.userData.baseY = y;

  mapContainer.add(itemGroup);
  window.worldItems.push(itemGroup);
  return itemGroup;
};

// =========================================================
// 6. ARTICULATED CHARACTER RIGS & FIRST-PERSON VIEWMODELS
// =========================================================

let localPlayerRig = null;
let heldItemViewGroup = null;
let leftFistMesh = null;
let rightFistMesh = null;

function createCharacterRig(roleKey = "classD", hairStyle = "short") {
  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG.classD;
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.72 });
  const suitMat = new THREE.MeshStandardMaterial({ color: cfg.suitColor, roughness: 0.65 });
  const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accentColor, roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.28), suitMat);
  torso.position.y = 1.12;
  root.add(torso);

  // Head + Eyes + Hair
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), skinMat);
  head.position.y = 1.65;
  root.add(head);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
  eyeL.position.set(-0.07, 1.67, 0.165);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
  eyeR.position.set(0.07, 1.67, 0.165);
  root.add(eyeL, eyeR);

  if (hairStyle !== "bald") {
    const hairH = hairStyle === "long" ? 0.26 : 0.10;
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.34, hairH, 0.34), hairMat);
    hair.position.set(0, 1.82 - (hairH - 0.1) * 0.4, -0.01);
    root.add(hair);
  }

  // Role Helmet / Visor Gear for Security & MTF
  if (["guard", "MTF", "epsillion11", "NU-7", "beta7", "aplha1", "CI", "deltacommand", "GOC"].includes(roleKey)) {
    const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.36), accentMat);
    helmet.position.set(0, 1.77, 0);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.09, 0.04),
      new THREE.MeshBasicMaterial({ color: roleKey === "CI" || roleKey === "deltacommand" ? 0x22c55e : 0x38bdf8 })
    );
    visor.position.set(0, 1.68, 0.175);
    root.add(helmet, visor);
  }

  // Articulated Arms
  const buildArm = (xOffset) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 1.40, 0);
    const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.16), suitMat);
    armMesh.position.y = -0.26;
    const handMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), skinMat);
    handMesh.position.y = -0.58;
    shoulder.add(armMesh, handMesh);
    root.add(shoulder);
    return { shoulder, handMesh };
  };

  const leftArm = buildArm(-0.36);
  const rightArm = buildArm(0.36);

  // Articulated Legs
  const buildLeg = (xOffset) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.78, 0);
    const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.78, 0.22), accentMat);
    legMesh.position.y = -0.39;
    hip.add(legMesh);
    root.add(hip);
    return { hip };
  };

  const leftLeg = buildLeg(-0.14);
  const rightLeg = buildLeg(0.14);

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return { root, head, torso, leftArm, rightArm, leftLeg, rightLeg };
}

function setupFirstPersonHands() {
  if (heldItemViewGroup) camera.remove(heldItemViewGroup);
  if (leftFistMesh) camera.remove(leftFistMesh);
  if (rightFistMesh) camera.remove(rightFistMesh);

  const fistMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 });
  leftFistMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.15), fistMat);
  leftFistMesh.position.set(-0.32, -0.34, -0.58);
  camera.add(leftFistMesh);

  rightFistMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.15), fistMat);
  rightFistMesh.position.set(0.32, -0.34, -0.58);
  camera.add(rightFistMesh);

  heldItemViewGroup = new THREE.Group();
  heldItemViewGroup.position.set(0.34, -0.28, -0.55);
  camera.add(heldItemViewGroup);
  scene.add(camera);
}

function syncHeldItemViewmodel() {
  if (!heldItemViewGroup) setupFirstPersonHands();
  while (heldItemViewGroup.children.length > 0) {
    heldItemViewGroup.remove(heldItemViewGroup.children[0]);
  }
  const activeItem = hotbar_items[item_held];
  const isFists = !activeItem || activeItem === "fists";

  if (leftFistMesh) leftFistMesh.visible = isFists;
  if (rightFistMesh) rightFistMesh.visible = isFists;

  if (!isFists) {
    const model = createItemMesh(activeItem);
    model.rotation.x = Math.PI / 2;
    heldItemViewGroup.add(model);
  }
}

function rebuildLocalPlayerRig() {
  if (localPlayerRig && localPlayerRig.root) {
    scene.remove(localPlayerRig.root);
  }
  localPlayerRig = createCharacterRig(Player, saveData.hairStyle);
  // Hide head & torso from own first-person camera so they don't clip your view
  localPlayerRig.head.visible = false;
  localPlayerRig.torso.visible = false;
  localPlayerRig.leftArm.shoulder.visible = false;
  localPlayerRig.rightArm.shoulder.visible = false;
  scene.add(localPlayerRig.root);
  syncHeldItemViewmodel();
}

// =========================================================
// 7. ROLE SELECTOR / DEPLOYMENT MENU ([M])
// =========================================================

window.openRoleSelector = function () {
  if (document.pointerLockElement) document.exitPointerLock();

  let modal = document.getElementById("role-selector-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "role-selector-modal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.92);display:flex;align-items:center;justify-content:center;z-index:9900;font-family:monospace;";
    document.body.appendChild(modal);
  }

  const roleCards = Object.entries(ROLE_CONFIG)
    .map(([key, cfg]) => {
      const unlocked = saveData.level >= cfg.minLevel;
      const selected = Player === key;
      return `
        <button data-role-pick="${key}" ${unlocked ? "" : "disabled"} style="
          text-align:left;padding:10px 12px;border-radius:8px;
          border:2px solid ${selected ? "#38bdf8" : unlocked ? "#334155" : "#1e293b"};
          background:${unlocked ? (selected ? "#1e293b" : "#0f172a") : "#090d16"};
          color:${unlocked ? "#f8fafc" : "#475569"};
          cursor:${unlocked ? "pointer" : "not-allowed"};
        ">
          <div style="font-weight:bold;font-size:13px;">${cfg.label}</div>
          <div style="font-size:11px;color:${unlocked ? "#38bdf8" : "#ef4444"};">
            ${unlocked ? "UNLOCKED" : `LOCKED (LVL ${cfg.minLevel})`}
          </div>
        </button>`;
    })
    .join("");

  modal.innerHTML = `
    <div style="background:#0f172a;border:2px solid #38bdf8;border-radius:12px;padding:22px;width:680px;max-height:86vh;overflow-y:auto;color:#f8fafc;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div>
          <strong style="font-size:18px;color:#38bdf8;">SITE-19 PERSONNEL DEPLOYMENT</strong>
          <div style="font-size:12px;color:#94a3b8;">Level ${saveData.level} (${saveData.xp} XP)</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <select id="hair-style-select" style="background:#1e293b;color:#fff;border:1px solid #475569;padding:6px;border-radius:6px;font-family:monospace;">
            <option value="short" ${saveData.hairStyle === "short" ? "selected" : ""}>Hair: Short</option>
            <option value="long" ${saveData.hairStyle === "long" ? "selected" : ""}>Hair: Long</option>
            <option value="bald" ${saveData.hairStyle === "bald" ? "selected" : ""}>Hair: Bald</option>
          </select>
          <button id="open-rift-menu-btn" style="background:#6b21a8;color:#f3e8ff;border:1px solid #a855f7;padding:6px 12px;border-radius:6px;font-weight:bold;cursor:pointer;">✦ Open Item Rift</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:16px;">${roleCards}</div>
      <button id="deploy-role-btn" style="width:100%;background:#22c55e;color:#052e16;border:none;padding:12px;border-radius:8px;font-size:15px;font-weight:bold;cursor:pointer;">
        DEPLOY AS ${(ROLE_CONFIG[Player] || ROLE_CONFIG.classD).label.toUpperCase()}
      </button>
    </div>`;

  modal.querySelector("#hair-style-select").onchange = (e) => {
    saveData.hairStyle = e.target.value;
    persistSaveData();
  };
  modal.querySelector("#open-rift-menu-btn").onclick = window.openItemRiftModal;
  modal.querySelectorAll("[data-role-pick]").forEach((btn) => {
    btn.onclick = () => {
      const picked = btn.getAttribute("data-role-pick");
      if (ROLE_CONFIG[picked] && saveData.level >= ROLE_CONFIG[picked].minLevel) {
        Player = picked;
        window.openRoleSelector();
      }
    };
  });
  modal.querySelector("#deploy-role-btn").onclick = () => {
    modal.style.display = "none";
    const cfg = ROLE_CONFIG[Player] || ROLE_CONFIG.classD;
    hotbar_items = cfg.hotbar.slice();
    invetory = new Array(15).fill(null);
    item_held = 0;
    health = 100;
    stamina = 100;
    hunger = 100;
    thirst = 100;
    blink_timer = 6000;
    active_effects = [];

    // Withdraw Rift item if stored
    if (saveData.riftItem) {
      const emptyIdx = hotbar_items.findIndex((s) => !s);
      if (emptyIdx !== -1) hotbar_items[emptyIdx] = saveData.riftItem;
      else invetory[0] = saveData.riftItem;
      saveData.riftItem = null;
      persistSaveData();
    }

    // Class-D wakes up with Wet Eyes
    if (Player === "classD") {
      active_effects.push({ name: "Wet_Eyes", stage: 1, duration: 20 });
    }

    // Default deployment sectors per role
    if (Player === "classD") {
      current_map = "CDCZ";
      Player_X = -9.8;
      Player_Y = 0.05;
      Player_Z = 2.0;
    } else if (Player === "O5" || Player === "SiD" || Player === "EC") {
      current_map = "Sector1";
      Player_X = -32.0;
      Player_Y = 0.05;
      Player_Z = -48.0;
    } else {
      current_map = "Sector1";
      Player_X = 0.0;
      Player_Y = 0.05;
      Player_Z = 34.0;
    }

    rebuildLocalPlayerRig();
    if (typeof window.LoadCurrentMap === "function") window.LoadCurrentMap();
    if (typeof updatePlayerHUD === "function") updatePlayerHUD();
  };

  modal.style.display = "flex";
};

window.addEventListener("keydown", (e) => {
  if (e.code === "KeyM") {
    const chatOpen = document.getElementById("npc-chat-modal")?.style.display === "flex";
    if (!chatOpen) window.openRoleSelector();
  }
});

// Initialize first-person hands & open deployment menu on startup
setupFirstPersonHands();
rebuildLocalPlayerRig();
window.addEventListener("DOMContentLoaded", () => {
  window.openRoleSelector();
});
/*=========================================================/
/==============[ SCRIPT.JS - PART 2 OF 4 ]=================/
/====[ Detailed NPCs, SCP-008 Stages, Cross-Sector AI ]====/
/=========================================================*/

// =========================================================
// 1. UPGRADED DETAILED NPC & CHARACTER MESH BUILDER
// =========================================================

function buildDetailedCharacterRig(roleKey = "classD", hairStyle = "short") {
  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG.classD;
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.68 });
  const suitMat = new THREE.MeshStandardMaterial({ color: cfg.suitColor, roughness: 0.6 });
  const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accentColor, roughness: 0.5 });
  const darkGearMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.65 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.35 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 });

  // Sculpted Upper & Lower Torso + Waist Belt
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.42, 0.27), suitMat);
  chest.position.y = 1.24;
  const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.24), suitMat);
  abdomen.position.y = 0.92;
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.08, 0.26), darkGearMat);
  belt.position.y = 0.80;
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.06, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 })
  );
  buckle.position.set(0, 0.80, 0.135);
  root.add(chest, abdomen, belt, buckle);

  // Role-Specific Torso Gear (Lab Coat / Tactical Rig / Suit Tie / Inmate ID)
  const isTactical = ["guard", "MTF", "epsillion11", "NU-7", "beta7", "aplha1", "CI", "deltacommand", "GOC"].includes(roleKey);
  if (isTactical) {
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.40, 0.32), darkGearMat);
    vest.position.set(0, 1.23, 0);
    root.add(vest);
    // 3 Magazine Pouches across chest
    for (let p = -1; p <= 1; p++) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.06), accentMat);
      pouch.position.set(p * 0.15, 1.16, 0.18);
      root.add(pouch);
    }
    // Radio Shoulder Mic
    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.05), darkGearMat);
    radio.position.set(-0.20, 1.38, 0.16);
    root.add(radio);
  } else if (roleKey === "scientest") {
    const coatSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.29), suitMat);
    coatSkirt.position.set(0, 0.84, 0);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.03), accentMat);
    tie.position.set(0, 1.25, 0.145);
    const idBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.10, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    idBadge.position.set(0.15, 1.32, 0.145);
    root.add(coatSkirt, tie, idBadge);
  } else if (roleKey === "classD") {
    const idPatch = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, 0.02),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    idPatch.position.set(0.13, 1.31, 0.142);
    root.add(idPatch);
  } else if (["O5", "SiD", "EC", "council108"].includes(roleKey)) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.30, 0.03), accentMat);
    tie.position.set(0, 1.24, 0.145);
    root.add(tie);
  }

  // Neck & Detailed Head with Nose, Brow & Eyes
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.12, 12), skinMat);
  neck.position.y = 1.48;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.32, 0.30), skinMat);
  head.position.y = 1.66;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.07, 0.05), skinMat);
  nose.position.set(0, 1.64, 0.16);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.035, 0.02), eyeMat);
  eyeL.position.set(-0.07, 1.68, 0.155);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.035, 0.02), eyeMat);
  eyeR.position.set(0.07, 1.68, 0.155);
  root.add(neck, head, nose, eyeL, eyeR);

  // Hair or Tactical Helmet + Visor + Headset
  if (isTactical) {
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), accentMat);
    helmet.position.set(0, 1.71, 0);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.085, 0.05),
      new THREE.MeshBasicMaterial({ color: roleKey === "CI" || roleKey === "deltacommand" ? 0x22c55e : 0x38bdf8 })
    );
    visor.position.set(0, 1.68, 0.16);
    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), darkGearMat);
    earL.rotation.z = Math.PI / 2;
    earL.position.set(-0.175, 1.67, 0);
    const earR = earL.clone();
    earR.position.x = 0.175;
    root.add(helmet, visor, earL, earR);
  } else if (hairStyle !== "bald") {
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.32), hairMat);
    hairTop.position.set(0, 1.83, -0.01);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, hairStyle === "long" ? 0.30 : 0.16, 0.08), hairMat);
    hairBack.position.set(0, hairStyle === "long" ? 1.68 : 1.75, -0.14);
    root.add(hairTop, hairBack);
  }

  // Articulated Shoulders, Upper Arms, Forearms & Hands
  const buildDetailedArm = (xOffset) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 1.41, 0);

    const shoulderPad = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 10),
      isTactical ? darkGearMat : suitMat
    );
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.065, 0.28, 12), suitMat);
    upperArm.position.y = -0.15;

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.054, 0.26, 12),
      roleKey === "classD" ? skinMat : suitMat
    );
    forearm.position.y = -0.41;

    const handMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.12, 0.11),
      isTactical ? darkGearMat : skinMat
    );
    handMesh.position.y = -0.58;

    shoulder.add(shoulderPad, upperArm, forearm, handMesh);
    root.add(shoulder);
    return { shoulder, handMesh };
  };

  const leftArm = buildDetailedArm(-0.34);
  const rightArm = buildDetailedArm(0.34);

  // Articulated Thighs, Kneepads, Shins & Combat Boots
  const buildDetailedLeg = (xOffset) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.77, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.084, 0.36, 12), accentMat);
    thigh.position.y = -0.18;

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.34, 12), accentMat);
    shin.position.y = -0.52;

    if (isTactical) {
      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.06), darkGearMat);
      kneePad.position.set(0, -0.36, 0.085);
      hip.add(kneePad);
    }

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.24), bootMat);
    boot.position.set(0, -0.71, 0.03);

    hip.add(thigh, shin, boot);
    root.add(hip);
    return { hip };
  };

  const leftLeg = buildDetailedLeg(-0.13);
  const rightLeg = buildDetailedLeg(0.13);

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return { root, head, torso: chest, leftArm, rightArm, leftLeg, rightLeg };
}

// =========================================================
// 2. PLAYER CONTROLS, COLLISION & INTERACTION
// =========================================================

const keysPressed = {};
let isMenuOpen = false;
let isChatOpen = false;
let isDead = false;
let isCrouching = false;

let velocityY = 0;
let isGrounded = true;
const GRAVITY = -22.0;
const JUMP_FORCE = 7.8;

const meleeRaycaster = new THREE.Raycaster();
let meleeCooldown = 0;
let meleeSwingTimer = 0;
let punchHandToggle = 0;

function triggerManualBlink() {
  if (isDead || isMenuOpen) return;
  const hasWetEyes = Array.isArray(active_effects) && active_effects.some((e) => e.name === "Wet_Eyes");
  blink_timer = hasWetEyes ? 14000 : 6000;
  const overlay = document.getElementById("blink-overlay");
  if (overlay) {
    overlay.style.opacity = "1";
    setTimeout(() => {
      overlay.style.opacity = "0";
    }, 175);
  }
}

function getEyeHeight() {
  return isCrouching ? 1.05 : 1.68;
}

function resolvePlayerCollisions(nextX, nextZ) {
  const radius = 0.42;
  let rx = nextX;
  let rz = nextZ;

  if (!Array.isArray(window.mapColliders)) return { x: rx, z: rz };

  for (let i = 0; i < window.mapColliders.length; i++) {
    const col = window.mapColliders[i];
    if (!col || (col.position && col.position.y < -2.0)) continue;

    const box = new THREE.Box3().setFromObject(col);
    if (box.max.y <= 0.08 || box.min.y >= 2.2) continue;

    const closestX = Math.max(box.min.x, Math.min(rx, box.max.x));
    const closestZ = Math.max(box.min.z, Math.min(rz, box.max.z));
    const dx = rx - closestX;
    const dz = rz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = radius - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
      } else {
        const penLeft = Math.abs(rx - box.min.x);
        const penRight = Math.abs(box.max.x - rx);
        const penTop = Math.abs(rz - box.min.z);
        const penBot = Math.abs(box.max.z - rz);
        const minPen = Math.min(penLeft, penRight, penTop, penBot);
        if (minPen === penLeft) rx = box.min.x - radius;
        else if (minPen === penRight) rx = box.max.x + radius;
        else if (minPen === penTop) rz = box.min.z - radius;
        else rz = box.max.z + radius;
      }
    }
  }
  return { x: rx, z: rz };
}

function updatePlayerMovement(dt) {
  if (isDead || isMenuOpen || isChatOpen) return;

  // SCP-008 Stages 4-5 movement slowdown from severe infection
  const scp008 = active_effects.find((e) => e.name === "Scp008");
  const infectionSlow = scp008 && scp008.stage >= 4 ? 0.65 : 1.0;

  const forward = (keysPressed["KeyW"] ? 1 : 0) - (keysPressed["KeyS"] ? 1 : 0);
  const strafe = (keysPressed["KeyD"] ? 1 : 0) - (keysPressed["KeyA"] ? 1 : 0);
  const wantsSprint =
    (keysPressed["ShiftLeft"] || keysPressed["ShiftRight"]) && forward > 0 && !isCrouching && stamina > 5;

  let speed = 4.4 * infectionSlow;
  if (isCrouching) speed = 2.1 * infectionSlow;
  else if (wantsSprint) {
    speed = 6.9 * infectionSlow;
    stamina = Math.max(0, stamina - 18 * dt);
  } else {
    stamina = Math.min(100, stamina + 14 * dt);
  }

  if (forward !== 0 || strafe !== 0) {
    const sinY = Math.sin(Player_Yaw);
    const cosY = Math.cos(Player_Yaw);
    let moveX = -sinY * forward + cosY * strafe;
    let moveZ = -cosY * forward - sinY * strafe;
    const len = Math.hypot(moveX, moveZ);
    if (len > 0) {
      moveX = (moveX / len) * speed * dt;
      moveZ = (moveZ / len) * speed * dt;
    }
    const resolved = resolvePlayerCollisions(Player_X + moveX, Player_Z + moveZ);
    Player_X = resolved.x;
    Player_Z = resolved.z;
  }

  velocityY += GRAVITY * dt;
  Player_Y += velocityY * dt;
  if (Player_Y <= 0) {
    Player_Y = 0;
    velocityY = 0;
    isGrounded = true;
  }

  camera.position.set(Player_X, Player_Y + getEyeHeight(), Player_Z);
  camera.rotation.order = "YXZ";
  camera.rotation.y = Player_Yaw;
  camera.rotation.x = Player_Pitch;

    if (localPlayerRig && localPlayerRig.root) {
    localPlayerRig.root.visible = false;
  }


  if (meleeSwingTimer > 0) {
    meleeSwingTimer = Math.max(0, meleeSwingTimer - dt);
    const swingProgress = Math.sin((1 - meleeSwingTimer / 0.26) * Math.PI);
    const activeItem = hotbar_items[item_held];
    if (!activeItem || activeItem === "fists") {
      if (punchHandToggle === 0 && rightFistMesh) {
        rightFistMesh.position.z = -0.58 - swingProgress * 0.42;
        rightFistMesh.position.y = -0.34 + swingProgress * 0.14;
      } else if (leftFistMesh) {
        leftFistMesh.position.z = -0.58 - swingProgress * 0.42;
        leftFistMesh.position.y = -0.34 + swingProgress * 0.14;
      }
    } else if (heldItemViewGroup) {
      heldItemViewGroup.rotation.x = -swingProgress * 1.15;
      heldItemViewGroup.position.z = -0.55 - swingProgress * 0.25;
    }
  } else {
    if (rightFistMesh) rightFistMesh.position.set(0.32, -0.34, -0.58);
    if (leftFistMesh) leftFistMesh.position.set(-0.32, -0.34, -0.58);
    if (heldItemViewGroup) {
      heldItemViewGroup.rotation.x = 0;
      heldItemViewGroup.position.set(0.34, -0.28, -0.55);
    }
  }
}

// =========================================================
// 3. SCP-008 DISEASE PROGRESSION, VIGNETTE & TUNNEL VISION
// =========================================================

let scp008SymptomTimer = 0;
const SCP008_STAGE2_POPUPS = [
  "*flu-like symptoms*",
  "*cough*",
  "*feverish chills*",
  "*muscle aches*",
  "*dry hacking cough*"
];

function updateSCP008Progression(dt) {
  const overlay = document.getElementById("scp008-vignette-overlay");
  const scp008 = active_effects.find((e) => e.name === "Scp008");

  if (!scp008 || isDead) {
    if (overlay) overlay.style.opacity = "0";
    scp008SymptomTimer = 0;
    return;
  }

  // Advance infection stage every 14 seconds up to Stage 5
  scp008.stageProgress = (scp008.stageProgress || 0) + dt;
  if (scp008.stageProgress >= 14.0 && scp008.stage < 5) {
    scp008.stageProgress = 0;
    scp008.stage += 1;
    scp008.duration = Math.max(scp008.duration, 30);
    window.showStatusToast(`⚠️ SCP-008 Infection progressed to Stage ${scp008.stage}!`, "#ef4444");
  }

  const stage = scp008.stage;

  // Stage 2+: Periodic symptom popups (*flu-like symptoms*, *cough*, etc.)
  if (stage >= 2) {
    scp008SymptomTimer += dt;
    const interval = stage >= 4 ? 4.2 : 6.5;
    if (scp008SymptomTimer >= interval) {
      scp008SymptomTimer = 0;
      const msg = SCP008_STAGE2_POPUPS[Math.floor(Math.random() * SCP008_STAGE2_POPUPS.length)];
      window.showStatusToast(msg, stage >= 4 ? "#dc2626" : "#f87171");
    }
  }

  // Stage 3+: Security & MTF put player on terminate order!
  if (stage >= 3) {
    for (let i = 0; i < activeNPCs.length; i++) {
      const n = activeNPCs[i];
      if (n.isDead) continue;
      if (["guard", "MTF", "epsillion11", "NU-7", "aplha1", "beta7"].includes(n.role)) {
        const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
        if (d <= 22.0 && hasLineOfSight(n.group.position, { x: Player_X, z: Player_Z })) {
          n.hostile = true;
          n.stealthPacified = false;
          n.objective = "terminate_classD";
        }
      }
    }
  }

  // Red vignette that deepens with stage + Stages 4-5 dark tunnel vision
  if (overlay) {
    overlay.style.opacity = "1";
    const pulse = 0.04 * Math.sin(performance.now() * 0.006);
    if (stage === 1) {
      overlay.style.background = `radial-gradient(circle, rgba(185,28,28,0) 58%, rgba(185,28,28,${0.32 + pulse}) 100%)`;
    } else if (stage === 2) {
      overlay.style.background = `radial-gradient(circle, rgba(185,28,28,0.06) 46%, rgba(153,27,27,${0.55 + pulse}) 100%)`;
    } else if (stage === 3) {
      overlay.style.background = `radial-gradient(circle, rgba(153,27,27,0.14) 36%, rgba(127,29,29,${0.76 + pulse}) 100%)`;
    } else if (stage === 4) {
      // Stage 4: Deep crimson + encroaching tunnel vision
      overlay.style.background = `radial-gradient(circle, rgba(127,29,29,0.20) 22%, rgba(69,10,10,0.88) 46%, rgba(5,0,0,0.97) 75%)`;
    } else {
      // Stage 5: Severe narrow tunnel vision + heavy crimson bleed
      overlay.style.background = `radial-gradient(circle, rgba(127,29,29,0.28) 12%, rgba(45,4,4,0.94) 30%, rgba(0,0,0,0.995) 54%)`;
    }
  }
}

// =========================================================
// 4. ITEM USAGE, DROPPING, MELEE COMBAT & GUARD AGGRO
// =========================================================

function applyStatusEffect(name, stage = 1, duration = 20) {
  const existing = active_effects.find((e) => e.name === name);
  if (existing) {
    existing.stage = Math.max(existing.stage, stage);
    existing.duration = Math.max(existing.duration, duration);
  } else {
    active_effects.push({ name, stage, duration, stageProgress: 0 });
  }
}

function useItemAction(itemName, slotIndex = -1, fromBackpack = false) {
  if (!itemName) return false;
  let consumed = false;

  switch (itemName) {
    case "eye_drops":
      applyStatusEffect("Wet_Eyes", 1, 25);
      window.showStatusToast("Used Eye Drops: Wet Eyes active!", "#38bdf8");
      consumed = true;
      break;
    case "medkit":
      health = Math.min(100, health + 65);
      active_effects = active_effects.filter((e) => e.name !== "bleeding_out");
      window.showStatusToast("Used Medkit: +65 HP & bleeding stopped.", "#22c55e");
      consumed = true;
      break;
    case "bandage":
      health = Math.min(100, health + 25);
      active_effects = active_effects.filter((e) => e.name !== "bleeding_out");
      window.showStatusToast("Used Bandage: +25 HP.", "#22c55e");
      consumed = true;
      break;
    case "scp-500":
    case "scp-500-1":
      health = 100;
      active_effects = [];
      window.showStatusToast("Swallowed SCP-500: Full health & SCP-008 cured!", "#a855f7");
      consumed = true;
      break;
    case "scp-207":
      stamina = 100;
      health = Math.min(100, health + 15);
      applyStatusEffect("SCP-207_Boost", 1, 30);
      window.showStatusToast("Drank SCP-207: Max Stamina!", "#ef4444");
      consumed = true;
      break;
    case "water":
      thirst = Math.min(100, thirst + 45);
      stamina = Math.min(100, stamina + 20);
      window.showStatusToast("Drank Water: +45 Thirst, +20 Stamina.", "#38bdf8");
      consumed = true;
      break;
    case "pizza":
    case "MRE":
      hunger = Math.min(100, hunger + 50);
      health = Math.min(100, health + 15);
      window.showStatusToast(`Ate ${itemName}: +50 Hunger, +15 HP.`, "#f59e0b");
      consumed = true;
      break;
    case "coffee-beans":
      stamina = 100;
      blink_timer = 6000;
      window.showStatusToast("Ate Coffee Beans: Stamina & Blink restored!", "#d97706");
      consumed = true;
      break;
    case "008stained_vial":
      applyStatusEffect("Scp008", 1, 90);
      window.showStatusToast("⚠️ Exposed to SCP-008 prion sample!", "#ef4444");
      consumed = true;
      break;
    case "tatical-vest":
      applyStatusEffect("Tactical_Armor", 1, 999);
      window.showStatusToast("Equipped Tactical Vest.", "#38bdf8");
      consumed = true;
      break;
    case "tatical-helmet":
    case "hardhat":
      applyStatusEffect("Head_Protection", 1, 999);
      window.showStatusToast(`Equipped ${itemName}.`, "#38bdf8");
      consumed = true;
      break;
    default:
      return false;
  }

  if (consumed && slotIndex >= 0) {
    if (fromBackpack) invetory[slotIndex] = null;
    else {
      hotbar_items[slotIndex] = slotIndex === 0 && Player === "classD" ? "fists" : null;
      syncHeldItemViewmodel();
    }
    updatePlayerHUD();
  }
  return consumed;
}

window.dropHeldItem = function () {
  if (isDead || isMenuOpen || isChatOpen) return;
  const item = hotbar_items[item_held];
  if (!item || item === "fists") {
    window.showStatusToast("Cannot drop fists or empty slot.", "#94a3b8");
    return;
  }
  const dropX = Player_X - Math.sin(Player_Yaw) * 1.15;
  const dropZ = Player_Z - Math.cos(Player_Yaw) * 1.15;
  if (typeof window.summonItem === "function") {
    window.summonItem(item, dropX, 0.25, dropZ);
  }
  hotbar_items[item_held] = item_held === 0 ? "fists" : null;
  syncHeldItemViewmodel();
  updatePlayerHUD();
  window.showStatusToast(`Dropped ${item}.`, "#cbd5e1");
};

function addItemToPlayer(itemName) {
  if (!itemName) return false;
  const pts = ITEM_POINTS[itemName] || 0;
  const currentPts = getHotbarTotalPoints();

  if (currentPts + pts <= MAX_HOTBAR_POINTS) {
    for (let i = 0; i < hotbar_items.length; i++) {
      if (!hotbar_items[i]) {
        hotbar_items[i] = itemName;
        syncHeldItemViewmodel();
        updatePlayerHUD();
        return true;
      }
    }
  }
  for (let i = 0; i < invetory.length; i++) {
    if (!invetory[i]) {
      invetory[i] = itemName;
      updatePlayerHUD();
      return true;
    }
  }
  window.showStatusToast("Inventory & Hotbar full!", "#ef4444");
  return false;
}

window.alertGuardsInLineOfSight = function (originNPC) {
  const isStaff = !["classD", "Class-D", "civilian", "CI", "deltacommand"].includes(Player);
  if (isStaff && originNPC && originNPC.role === "classD") return;

  for (let i = 0; i < activeNPCs.length; i++) {
    const n = activeNPCs[i];
    if (n.isDead || (n.role !== "guard" && n.role !== "MTF")) continue;
    const d = Math.hypot(n.group.position.x - originNPC.group.position.x, n.group.position.z - originNPC.group.position.z);
    if (d <= 22.0 && hasLineOfSight(n.group.position, originNPC.group.position)) {
      n.hostile = true;
      n.stealthPacified = false;
      n.objective = "terminate_classD";
      n.repathTimer = 0;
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

  if (npc.role === "guard" && typeof window.summonItem === "function") {
    window.summonItem("level2card", npc.group.position.x + 0.35, 0.22, npc.group.position.z + 0.2);
  }
  if (typeof window.grantPlayerXP === "function") {
    window.grantPlayerXP(npc.role === "guard" || npc.role === "MTF" ? 35 : 15);
  }
};

function performMeleeOrUseAction() {
  if (isDead || isMenuOpen || isChatOpen || meleeCooldown > 0) return;
  const activeItem = hotbar_items[item_held];

  if (activeItem === "glock16" || activeItem === "deagle" || activeItem === "P90") return;

  if (activeItem && useItemAction(activeItem, item_held, false)) {
    meleeCooldown = 0.4;
    return;
  }

  meleeCooldown = 0.42;
  meleeSwingTimer = 0.26;
  punchHandToggle = (punchHandToggle + 1) % 2;

  const mult = WEAPON_DAMAGE_MULT[activeItem] || 1.0;
  const dmg = Math.round(BASE_MELEE_DAMAGE * mult);
  const reach = activeItem === "mop" ? 2.85 : 2.35;

  const forward = new THREE.Vector3(-Math.sin(Player_Yaw), 0, -Math.cos(Player_Yaw)).normalize();
  let hitNPC = null;
  let bestDist = reach + 0.5;

  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;
    const dx = npc.group.position.x - Player_X;
    const dz = npc.group.position.z - Player_Z;
    const dist = Math.hypot(dx, dz);
    if (dist <= reach) {
      const dirToNPC = new THREE.Vector3(dx, 0, dz).normalize();
      const dot = forward.dot(dirToNPC);
      if (dot > 0.52 && dist < bestDist) {
        bestDist = dist;
        hitNPC = npc;
      }
    }
  }

  if (hitNPC) {
    hitNPC.health = Math.max(0, hitNPC.health - dmg);
    hitNPC.hostile = true;
    hitNPC.stealthPacified = false;
    hitNPC.objective = "terminate_classD";
    hitNPC.repathTimer = 0;
    window.alertGuardsInLineOfSight(hitNPC);

    if (hitNPC.health <= 0) {
      window.defeatNPC(hitNPC);
    }
  }
}

// =========================================================
// 5. COLLIDER-AWARE A* PATHFINDING & LINE OF SIGHT
// =========================================================

const losRaycaster = new THREE.Raycaster();

function hasLineOfSight(fromPos, toPos) {
  if (!Array.isArray(window.mapColliders) || window.mapColliders.length === 0) return true;
  const start = new THREE.Vector3(fromPos.x, 1.35, fromPos.z);
  const end = new THREE.Vector3(toPos.x, 1.35, toPos.z);
  const diff = new THREE.Vector3().subVectors(end, start);
  const dist = diff.length();
  if (dist < 0.25) return true;

  losRaycaster.set(start, diff.normalize());
  losRaycaster.far = dist - 0.25;

  const activeWalls = [];
  for (let i = 0; i < window.mapColliders.length; i++) {
    const c = window.mapColliders[i];
    if (!c || (c.position && c.position.y < -2.0)) continue;
    const b = new THREE.Box3().setFromObject(c);
    if (b.max.y < 1.15 || b.min.y > 1.85) continue;
    activeWalls.push(c);
  }

  const hits = losRaycaster.intersectObjects(activeWalls, true);
  return hits.length === 0;
}

let cachedObstacleBoxes = [];
let obstacleCacheTimestamp = 0;

function getNavObstacleBoxes() {
  const now = performance.now();
  if (now - obstacleCacheTimestamp < 400 && cachedObstacleBoxes.length > 0) {
    return cachedObstacleBoxes;
  }
  obstacleCacheTimestamp = now;
  cachedObstacleBoxes = [];
  if (!Array.isArray(window.mapColliders)) return cachedObstacleBoxes;

  for (let i = 0; i < window.mapColliders.length; i++) {
    const col = window.mapColliders[i];
    if (!col || (col.position && col.position.y < -2.0)) continue;
    const b = new THREE.Box3().setFromObject(col);
    if (b.max.y <= 0.12 || b.min.y >= 2.05) continue;
    cachedObstacleBoxes.push(b);
  }
  return cachedObstacleBoxes;
}

function isGridPointBlocked(wx, wz, clearance = 0.52) {
  const boxes = getNavObstacleBoxes();
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (
      wx + clearance > b.min.x &&
      wx - clearance < b.max.x &&
      wz + clearance > b.min.z &&
      wz - clearance < b.max.z
    ) {
      return true;
    }
  }
  return false;
}

function findNearestWalkableNode(wx, wz, step) {
  const gx = Math.round(wx / step);
  const gz = Math.round(wz / step);
  if (!isGridPointBlocked(gx * step, gz * step, 0.48)) return { gx, gz };

  for (let r = 1; r <= 4; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const nx = gx + dx;
        const nz = gz + dz;
        if (!isGridPointBlocked(nx * step, nz * step, 0.48)) {
          return { gx: nx, gz: nz };
        }
      }
    }
  }
  return { gx, gz };
}

function findAStarPath(startPos, goalPos) {
  const step = 0.85;
  const startNode = findNearestWalkableNode(startPos.x, startPos.z, step);
  const goalNode = findNearestWalkableNode(goalPos.x, goalPos.z, step);

  if (startNode.gx === goalNode.gx && startNode.gz === goalNode.gz) {
    return [new THREE.Vector3(goalPos.x, 0, goalPos.z)];
  }

  const key = (x, z) => `${x},${z}`;
  const openSet = new Map();
  const closedSet = new Set();

  const startKey = key(startNode.gx, startNode.gz);
  openSet.set(startKey, {
    gx: startNode.gx,
    gz: startNode.gz,
    g: 0,
    f: Math.hypot(goalNode.gx - startNode.gx, goalNode.gz - startNode.gz),
    parent: null
  });

  const dirs = [
    [1, 0, 1.0],
    [-1, 0, 1.0],
    [0, 1, 1.0],
    [0, -1, 1.0],
    [1, 1, 1.414],
    [1, -1, 1.414],
    [-1, 1, 1.414],
    [-1, -1, 1.414]
  ];

  let bestPartial = openSet.get(startKey);
  let iterations = 0;
  const MAX_ITERS = 650;

  while (openSet.size > 0 && iterations < MAX_ITERS) {
    iterations++;
    let current = null;
    for (const node of openSet.values()) {
      if (!current || node.f < current.f) current = node;
    }

    if (current.gx === goalNode.gx && current.gz === goalNode.gz) {
      const path = [];
      let cur = current;
      while (cur && cur.parent) {
        path.unshift(new THREE.Vector3(cur.gx * step, 0, cur.gz * step));
        cur = cur.parent;
      }
      if (path.length > 0) {
        path[path.length - 1].set(goalNode.gx * step, 0, goalNode.gz * step);
      }
      return path;
    }

    const cKey = key(current.gx, current.gz);
    openSet.delete(cKey);
    closedSet.add(cKey);

    if (
      Math.hypot(goalNode.gx - current.gx, goalNode.gz - current.gz) <
      Math.hypot(goalNode.gx - bestPartial.gx, goalNode.gz - bestPartial.gz)
    ) {
      bestPartial = current;
    }

    for (const [dx, dz, cost] of dirs) {
      const nx = current.gx + dx;
      const nz = current.gz + dz;
      const nKey = key(nx, nz);
      if (closedSet.has(nKey)) continue;

      const wx = nx * step;
      const wz = nz * step;
      if (isGridPointBlocked(wx, wz, 0.48)) continue;

      if (dx !== 0 && dz !== 0) {
        if (
          isGridPointBlocked((current.gx + dx) * step, current.gz * step, 0.46) ||
          isGridPointBlocked(current.gx * step, (current.gz + dz) * step, 0.46)
        ) {
          continue;
        }
      }

      const gScore = current.g + cost;
      const existing = openSet.get(nKey);
      if (!existing || gScore < existing.g) {
        const hScore = Math.hypot(goalNode.gx - nx, goalNode.gz - nz);
        openSet.set(nKey, {
          gx: nx,
          gz: nz,
          g: gScore,
          f: gScore + hScore,
          parent: current
        });
      }
    }
  }

  const partialPath = [];
  let cur = bestPartial;
  while (cur && cur.parent) {
    partialPath.unshift(new THREE.Vector3(cur.gx * step, 0, cur.gz * step));
    cur = cur.parent;
  }
  return partialPath;
}

function resolveNPCCollisions(npc, nextX, nextZ) {
  const radius = 0.40;
  let rx = nextX;
  let rz = nextZ;
  const boxes = getNavObstacleBoxes();

  for (let i = 0; i < boxes.length; i++) {
    const box = boxes[i];
    const closestX = Math.max(box.min.x, Math.min(rx, box.max.x));
    const closestZ = Math.max(box.min.z, Math.min(rz, box.max.z));
    const dx = rx - closestX;
    const dz = rz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = radius - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
      }
    }
  }
  return { x: rx, z: rz };
}

// =========================================================
// 6. DETAILED NPC SPAWNING, STEALTH ESCAPE & A* PURSUIT AI
// =========================================================

function createAlertSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fef2f2";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 78px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(0.55, 0.55, 1);
  sprite.position.set(0, 2.28, 0);
  sprite.visible = false;
  return sprite;
}

window.spawnNPC = function (roleKey, x, y, z, options = {}) {
  let px = x, py = y, pz = z, opts = options;
  if (typeof x === "object" && x !== null) {
    px = x.x || 0;
    py = x.y || 0;
    pz = x.z || 0;
    opts = y || {};
  }

  const rig = buildDetailedCharacterRig(roleKey, opts.hairStyle || "short");
  rig.root.position.set(px, py, pz);

  const alertSprite = createAlertSprite();
  rig.root.add(alertSprite);

  const roleCfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG.classD;
  const defaultLoot = (roleCfg.hotbar || []).filter((it) => it && it !== "fists");

  const npc = {
    id: opts.name || `${roleKey}-${activeNPCs.length + 1}`,
    role: roleKey,
    group: rig.root,
    rig: rig,
    alertSprite: alertSprite,
    health: opts.health || 100,
    maxHealth: opts.maxHealth || 100,
    isDead: false,
    hostile: !!opts.hostile,
    stealthPacified: false,
    stealthTimer: 0,
    objective: opts.objective || "patrol_sector",
    thought: "",
    homePos: new THREE.Vector3(px, py, pz),
    targetPos: null,
    path: [],
    pathIndex: 0,
    repathTimer: 0,
    stuckTimer: 0,
    lastCheckPos: new THREE.Vector3(px, py, pz),
    walkPhase: Math.random() * Math.PI * 2,
    batonCooldown: 0,
    batonSwingTimer: 0,
    isFollowingPlayer: false,
    timedFollowTimer: 0,
    timedStayTimer: 0,
    loot: Array.isArray(opts.loot) ? opts.loot.slice() : defaultLoot
  };

  mapContainer.add(rig.root);
  activeNPCs.push(npc);
  return npc;
};

function checkGuardAggroConditions(npc) {
  if (npc.isDead || (npc.role !== "guard" && npc.role !== "MTF")) return;
  if (npc.stealthPacified) return;

  const isNonAuthorized = ["classD", "Class-D", "civilian", "CI", "deltacommand"].includes(Player);
  if (!isNonAuthorized) return;

  const dist = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
  if (dist > 18.0) return;

  if (!hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z })) return;

  if (current_map !== "CDCZ" && (Player === "classD" || Player === "Class-D")) {
    if (!npc.hostile) {
      npc.hostile = true;
      npc.objective = "terminate_classD";
      npc.repathTimer = 0;
    }
    return;
  }

  const heldItem = hotbar_items[item_held];
  if (typeof isContrabandItem === "function" && isContrabandItem(heldItem)) {
    if (!npc.hostile) {
      npc.hostile = true;
      npc.objective = "terminate_classD";
      npc.repathTimer = 0;
    }
  }
}

function updateNPCs(dt) {
  if (isDead) return;

  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) continue;

    if (npc.batonCooldown > 0) npc.batonCooldown = Math.max(0, npc.batonCooldown - dt);
    if (npc.batonSwingTimer > 0) npc.batonSwingTimer = Math.max(0, npc.batonSwingTimer - dt);
    if (npc.repathTimer > 0) npc.repathTimer = Math.max(0, npc.repathTimer - dt);

    checkGuardAggroConditions(npc);

    if (npc.alertSprite) {
      npc.alertSprite.visible = !!npc.hostile;
    }

    const distToPlayer = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
    const canSeePlayer = distToPlayer <= 20.0 && hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z });

    // 15-second crouch & hide stealth escape mechanic
    if (npc.hostile) {
      if (isCrouching && !canSeePlayer) {
        npc.stealthTimer += dt;
        if (npc.stealthTimer >= 15.0) {
          npc.hostile = false;
          npc.stealthPacified = true;
          npc.stealthTimer = 0;
          npc.objective = "patrol_sector";
          npc.path = [];
          npc.targetPos = null;
          window.showStatusToast(`${npc.id} lost sight of you.`, "#38bdf8");
          continue;
        }
      } else if (canSeePlayer) {
        npc.stealthTimer = 0;
      }
    }

    // Timed follow -> stay still 5s -> leave sequence
    if (npc.timedFollowTimer > 0) {
      npc.timedFollowTimer -= dt;
      if (npc.timedFollowTimer <= 0) {
        npc.timedFollowTimer = 0;
        npc.isFollowingPlayer = false;
        npc.timedStayTimer = 5.0;
        npc.path = [];
        addChatBubbleLog(npc.id, "What's wrong?");
      }
    } else if (npc.timedStayTimer > 0) {
      npc.timedStayTimer -= dt;
      if (npc.timedStayTimer <= 0) {
        npc.timedStayTimer = 0;
        npc.objective = "patrol_sector";
        addChatBubbleLog(npc.id, "I'm leaving, you lied.");
      }
      continue;
    }

    let moveSpeed = 2.0;
    let desiredGoal = null;

    if (npc.hostile) {
      moveSpeed = npc.role === "MTF" ? 3.45 : 2.95;
      desiredGoal = new THREE.Vector3(Player_X, 0, Player_Z);
    } else if (npc.isFollowingPlayer || npc.timedFollowTimer > 0) {
      moveSpeed = 3.25;
      if (distToPlayer > 2.2) {
        desiredGoal = new THREE.Vector3(Player_X, 0, Player_Z);
      }
    } else {
      if (!npc.targetPos || npc.pathIndex >= npc.path.length) {
        if (Math.random() < dt * 0.45) {
          for (let attempt = 0; attempt < 6; attempt++) {
            const rx = npc.homePos.x + (Math.random() - 0.5) * 11.0;
            const rz = npc.homePos.z + (Math.random() - 0.5) * 11.0;
            if (!isGridPointBlocked(rx, rz, 0.55)) {
              npc.targetPos = new THREE.Vector3(rx, 0, rz);
              npc.path = findAStarPath(npc.group.position, npc.targetPos);
              npc.pathIndex = 0;
              break;
            }
          }
        }
      }
    }

    if (desiredGoal) {
      const stopDist = npc.hostile ? 1.55 : 2.2;
      if (distToPlayer > stopDist) {
        if (npc.repathTimer <= 0 || npc.pathIndex >= npc.path.length) {
          npc.repathTimer = 0.42;
          npc.path = findAStarPath(npc.group.position, desiredGoal);
          npc.pathIndex = 0;
        }
      } else {
        npc.path = [];
      }
    }

    let isMoving = false;
    if (npc.path && npc.pathIndex < npc.path.length) {
      const wp = npc.path[npc.pathIndex];
      const dx = wp.x - npc.group.position.x;
      const dz = wp.z - npc.group.position.z;
      const d = Math.hypot(dx, dz);

      if (d < 0.35) {
        npc.pathIndex++;
      } else {
        isMoving = true;
        const stepX = (dx / d) * moveSpeed * dt;
        const stepZ = (dz / d) * moveSpeed * dt;
        const resolved = resolveNPCCollisions(npc, npc.group.position.x + stepX, npc.group.position.z + stepZ);
        npc.group.position.x = resolved.x;
        npc.group.position.z = resolved.z;
        npc.group.rotation.y = Math.atan2(dx, dz);
      }

      npc.stuckTimer += dt;
      if (npc.stuckTimer >= 0.65) {
        const movedSinceCheck = Math.hypot(
          npc.group.position.x - npc.lastCheckPos.x,
          npc.group.position.z - npc.lastCheckPos.z
        );
        npc.lastCheckPos.copy(npc.group.position);
        npc.stuckTimer = 0;
        if (movedSinceCheck < 0.18) {
          npc.repathTimer = 0;
          npc.targetPos = null;
          npc.path = [];
        }
      }
    } else if (npc.hostile || npc.isFollowingPlayer) {
      npc.group.rotation.y = Math.atan2(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
    }

    if (isMoving) {
      npc.walkPhase += dt * moveSpeed * 2.8;
      const swing = Math.sin(npc.walkPhase) * 0.55;
      npc.rig.leftLeg.hip.rotation.x = swing;
      npc.rig.rightLeg.hip.rotation.x = -swing;
      npc.rig.leftArm.shoulder.rotation.x = -swing * 0.65;
      npc.rig.rightArm.shoulder.rotation.x = swing * 0.65;
    } else {
      npc.rig.leftLeg.hip.rotation.x = 0;
      npc.rig.rightLeg.hip.rotation.x = 0;
      npc.rig.leftArm.shoulder.rotation.x = 0;
      npc.rig.rightArm.shoulder.rotation.x = 0;
    }

    if (npc.hostile && distToPlayer <= 2.15 && canSeePlayer) {
      if (npc.batonCooldown <= 0) {
        npc.batonCooldown = 1.85;
        npc.batonSwingTimer = 0.35;
        let dmg = npc.role === "guard" || npc.role === "MTF" ? 15 : 10;
        if (active_effects.some((e) => e.name === "Tactical_Armor")) {
          dmg = Math.round(dmg * 0.65);
        }
        health = Math.max(0, health - dmg);
        updatePlayerHUD();
        if (health <= 0 && !isDead) {
          triggerPlayerDeath(`Terminated by ${npc.id}.`);
        }
      }
      if (npc.batonSwingTimer > 0) {
        npc.rig.rightArm.shoulder.rotation.x = -Math.PI * 0.78;
      }
    }
  }
}

// =========================================================
// 7. CROSS-SECTOR PURSUER (X,Y,Z) ETA CAPTURE & SPAWN
// =========================================================

const CARD_CLEARANCE_LEVEL = {
  level1card: 1,
  level2card: 2,
  level3card: 3,
  level4card: 4,
  level5card: 5,
  level6card: 6,
  OmniCard: 99
};

function getNPCDoorClearance(npc) {
  const r = String(npc.role || "").toLowerCase();
  if (r.includes("scp") || npc.isSCP) return 99;
  const cfgItems = (ROLE_CONFIG[npc.role] && ROLE_CONFIG[npc.role].hotbar) || [];
  const all = [...(npc.loot || []), ...cfgItems];
  let max = 0;
  for (let i = 0; i < all.length; i++) {
    const v = CARD_CLEARANCE_LEVEL[all[i]] || 0;
    if (v > max) max = v;
  }
  return max;
}

function capturePursuersBeforeSwitch(doorX, doorY, doorZ, destMap) {
  const reqLevel = destMap === "Sector4" ? 5 : destMap === "Sector3" ? 4 : 2;
  const captured = [];

  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (!npc || npc.isDead || !npc.group) continue;
    const isPursuing =
      npc.hostile ||
      npc.objective === "terminate_classD" ||
      npc.isFollowingPlayer ||
      npc.timedFollowTimer > 0;
    if (!isPursuing) continue;

    const nx = npc.group.position.x;
    const ny = npc.group.position.y;
    const nz = npc.group.position.z;
    const dist = Math.hypot(doorX - nx, doorZ - nz);
    if (dist > 38.0) continue;

    if (getNPCDoorClearance(npc) < reqLevel) continue;

    const speed = String(npc.role).toLowerCase().includes("scp") ? 8.5 : npc.role === "MTF" ? 3.45 : 2.95;
    const eta = Math.max(2.0, dist / speed + 2.3);

    captured.push({
      role: npc.role,
      name: npc.id,
      health: npc.health,
      maxHealth: npc.maxHealth,
      hostile: npc.hostile,
      objective: npc.objective,
      isFollowingPlayer: npc.isFollowingPlayer,
      timedFollowTimer: npc.timedFollowTimer,
      loot: npc.loot.slice(),
      originPos: { x: nx, y: ny, z: nz },
      doorPos: { x: doorX, y: doorY, z: doorZ },
      etaSeconds: eta
    });
  }

  window.crossSectorPursuers = captured;
}

function updateCrossSectorPursuerQueue(dt) {
  if (isDead || isMenuOpen || !Array.isArray(window.crossSectorPursuers)) return;
  if (window.crossSectorPursuers.length === 0) return;

  for (let i = window.crossSectorPursuers.length - 1; i >= 0; i--) {
    const p = window.crossSectorPursuers[i];
    p.etaSeconds -= dt;
    if (p.etaSeconds <= 0) {
      window.crossSectorPursuers.splice(i, 1);
      const entry = p.entrySpawn || { x: Player_X, y: 0.05, z: Player_Z };
      const offset = ((i % 3) - 1) * 1.1;
      const spawned = window.spawnNPC(p.role, entry.x + offset, entry.y, entry.z, {
        name: p.name,
        objective: p.objective,
        loot: p.loot
      });
      if (spawned) {
        spawned.health = p.health;
        spawned.maxHealth = p.maxHealth;
        spawned.hostile = p.hostile;
        spawned.stealthPacified = false;
        spawned.isFollowingPlayer = p.isFollowingPlayer;
        spawned.timedFollowTimer = p.timedFollowTimer;
      }
      window.showStatusToast(
        p.hostile ? `⚠️ Blast door opened — ${p.name} entered after you!` : `🚪 ${p.name} followed you through the blast door.`,
        p.hostile ? "#ef4444" : "#38bdf8"
      );
    }
  }
}

// =========================================================
// 8. NLP / SLM CHAT SYSTEM & DEAD-BODY POCKET LOOTING
// =========================================================

let activeChatNPC = null;

function addChatBubbleLog(sender, text) {
  const log = document.getElementById("npc-chat-log");
  if (!log) return;
  const line = document.createElement("div");
  line.style.marginBottom = "6px";
  line.innerHTML = `<strong style="color:#38bdf8;">${sender}:</strong> <span style="color:#f1f5f9;">${text}</span>`;
  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
}

const NPC_SLM_ENGINE = {
  generateReply(npc, rawText) {
    const t = rawText.toLowerCase().trim();

    if (npc.stealthPacified && (npc.role === "guard" || npc.role === "MTF")) {
      npc.stealthPacified = false;
      npc.hostile = true;
      npc.objective = "terminate_classD";
      return "There you are! Thought you could hide?!";
    }

    if (/\bfollow me because\b/.test(t)) {
      npc.hostile = false;
      npc.isFollowingPlayer = true;
      npc.timedFollowTimer = 8.0;
      npc.timedStayTimer = 0;
      npc.repathTimer = 0;
      return "Ok, I'm coming to help you.";
    }

    if (/\b(follow me|come with me)\b/.test(t)) {
      if (npc.hostile) return "Step back! Not taking orders from you!";
      npc.isFollowingPlayer = true;
      npc.timedFollowTimer = 0;
      npc.repathTimer = 0;
      return "Lead the way, I'm right behind you.";
    }

    if (/\b(stop|stay here|wait here)\b/.test(t)) {
      npc.isFollowingPlayer = false;
      npc.timedFollowTimer = 0;
      npc.path = [];
      return "Holding position here.";
    }

    if (npc.hostile) return "Stand down immediately!";
    if (npc.role === "scientest") return "Keep clear of containment doors unless authorized.";
    if (npc.role === "guard" || npc.role === "MTF") return "Stay behind the security perimeter and keep moving.";
    return "Keep your head down—rumor has it there's a breach in heavy containment.";
  }
};

window.openNPCChat = function (npc) {
  if (!npc || npc.isDead || isDead) return;
  activeChatNPC = npc;
  isChatOpen = true;
  if (document.pointerLockElement) document.exitPointerLock();

  const modal = document.getElementById("npc-chat-modal");
  const header = document.getElementById("npc-chat-title");
  const input = document.getElementById("npc-chat-input");
  if (modal && header && input) {
    header.textContent = `COMMS // ${npc.id} (${npc.role.toUpperCase()})`;
    modal.style.display = "flex";
    input.value = "";
    setTimeout(() => input.focus(), 30);
  }
};

window.closeNPCChat = function () {
  activeChatNPC = null;
  isChatOpen = false;
  const modal = document.getElementById("npc-chat-modal");
  if (modal) modal.style.display = "none";
};

function openBodyLootModal(npc) {
  if (!npc || !npc.isDead) return;
  isMenuOpen = true;
  if (document.pointerLockElement) document.exitPointerLock();

  let modal = document.getElementById("body-loot-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "body-loot-modal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.78);display:flex;align-items:center;justify-content:center;z-index:9500;font-family:monospace;";
    document.body.appendChild(modal);
  }

  const renderLoot = () => {
    const itemsHtml =
      npc.loot.length === 0
        ? `<div style="color:#94a3b8;padding:12px 0;">Pockets are empty.</div>`
        : npc.loot
            .map(
              (item, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;background:#1e293b;padding:8px 12px;border-radius:6px;margin-bottom:6px;">
            <span style="color:#f8fafc;">${item} <span style="color:#38bdf8;">(${ITEM_POINTS[item] || 0} pts)</span></span>
            <button data-loot-idx="${idx}" style="background:#22c55e;color:#052e16;border:none;padding:4px 10px;border-radius:4px;font-weight:bold;cursor:pointer;">Take</button>
          </div>`
            )
            .join("");

    modal.innerHTML = `
      <div style="background:#0f172a;border:2px solid #38bdf8;border-radius:10px;padding:18px;width:360px;color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <strong style="color:#38bdf8;">SEARCHING POCKETS // ${npc.id}</strong>
          <button id="close-loot-btn" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;">X</button>
        </div>
        <div>${itemsHtml}</div>
      </div>`;

    modal.querySelector("#close-loot-btn").onclick = () => {
      modal.style.display = "none";
      isMenuOpen = false;
    };
    modal.querySelectorAll("[data-loot-idx]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-loot-idx"));
        const chosen = npc.loot[idx];
        if (chosen && addItemToPlayer(chosen)) {
          npc.loot.splice(idx, 1);
          renderLoot();
        }
      };
    });
  };

  modal.style.display = "flex";
  renderLoot();
}

function handlePlayerInteract() {
  if (isDead || isMenuOpen || isChatOpen) return;

  for (let i = 0; i < activeNPCs.length; i++) {
    const npc = activeNPCs[i];
    if (npc.isDead) {
      const d = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
      if (d <= 2.8) {
        openBodyLootModal(npc);
        return;
      }
    }
  }

  meleeRaycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  meleeRaycaster.far = 4.2;
  const targets = [...(window.worldItems || []), ...mapContainer.children];
  const hits = meleeRaycaster.intersectObjects(targets, true);

  for (let i = 0; i < hits.length; i++) {
    let cur = hits[i].object;
    while (cur && cur !== scene) {
      if (cur.userData && cur.userData.isWorldItem) {
        if (addItemToPlayer(cur.userData.itemName)) {
          mapContainer.remove(cur);
          const idx = window.worldItems.indexOf(cur);
          if (idx !== -1) window.worldItems.splice(idx, 1);
          window.showStatusToast(`Picked up ${cur.userData.itemName}`, "#22c55e");
        }
        return;
      }
      if (cur.userData && typeof cur.userData.onInteract === "function") {
        cur.userData.onInteract();
        return;
      }
      cur = cur.parent;
    }
  }
}

// =========================================================
// 9. VITALS, HUD, RESPAWN & CLEAN SECTOR SWITCHING
// =========================================================

window.showStatusToast = function (msg, color = "#38bdf8") {
  let toast = document.getElementById("status-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "status-toast";
    toast.style.cssText =
      "position:fixed;top:64px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.92);padding:8px 16px;border-radius:8px;font-family:monospace;font-size:13px;font-weight:bold;z-index:9200;pointer-events:none;transition:opacity 0.25s;";
    document.body.appendChild(toast);
  }
  toast.style.border = `1px solid ${color}`;
  toast.style.color = color;
  toast.textContent = msg;
  toast.style.opacity = "1";
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.style.opacity = "0";
  }, 2600);
};

function updateEffectsAndVitals(dt) {
  if (isDead || isMenuOpen) return;

  blink_timer -= dt * 1000;
  if (blink_timer <= 0) {
    triggerManualBlink();
  }

  for (let i = active_effects.length - 1; i >= 0; i--) {
    const ef = active_effects[i];
    ef.duration -= dt;
    if (ef.name === "bleeding_out") health = Math.max(0, health - 1.5 * ef.stage * dt);
    else if (ef.name === "Scp008") health = Math.max(0, health - 0.65 * ef.stage * dt);
    if (ef.duration <= 0) active_effects.splice(i, 1);
  }

  if (expanded_pack) {
    hunger = Math.max(0, hunger - 0.35 * dt);
    thirst = Math.max(0, thirst - 0.5 * dt);
    if (hunger === 0 || thirst === 0) health = Math.max(0, health - 2.0 * dt);
  }

  if (health <= 0 && !isDead) {
    triggerPlayerDeath("Vital signs flatlined.");
  }
}

function createHUDAndModals() {
  if (document.getElementById("player-hud")) return;

  const scp008Overlay = document.createElement("div");
  scp008Overlay.id = "scp008-vignette-overlay";
  scp008Overlay.style.cssText =
    "position:fixed;inset:0;opacity:0;pointer-events:none;z-index:7950;transition:opacity 0.35s;";
  document.body.appendChild(scp008Overlay);

  const blinkOverlay = document.createElement("div");
  blinkOverlay.id = "blink-overlay";
  blinkOverlay.style.cssText =
    "position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:8000;transition:opacity 0.08s;";
  document.body.appendChild(blinkOverlay);

  const hud = document.createElement("div");
  hud.id = "player-hud";
  hud.innerHTML = `
    <div id="crosshair" style="position:fixed;top:50%;left:50%;width:6px;height:6px;background:rgba(255,255,255,0.85);border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:8100;"></div>
    <div id="hud-top-left" style="position:fixed;top:14px;left:14px;background:rgba(15,23,42,0.84);border:1px solid #334155;border-radius:8px;padding:8px 14px;color:#f8fafc;font-family:monospace;font-size:12px;z-index:8100;"></div>
    <div id="hud-bottom-left" style="position:fixed;bottom:16px;left:16px;width:230px;background:rgba(15,23,42,0.86);border:1px solid #334155;border-radius:8px;padding:10px;color:#f8fafc;font-family:monospace;font-size:11px;z-index:8100;">
      <div>HP: <span id="hud-hp-val">100</span></div>
      <div style="background:#1e293b;height:8px;border-radius:4px;margin:3px 0 7px;"><div id="hud-hp-bar" style="background:#22c55e;height:100%;width:100%;border-radius:4px;"></div></div>
      <div>STAMINA: <span id="hud-stam-val">100</span></div>
      <div style="background:#1e293b;height:7px;border-radius:4px;margin:3px 0 7px;"><div id="hud-stam-bar" style="background:#eab308;height:100%;width:100%;border-radius:4px;"></div></div>
      <div>BLINK [B]: <span id="hud-blink-val">6.0s</span></div>
      <div style="background:#1e293b;height:6px;border-radius:4px;margin:3px 0;"><div id="hud-blink-bar" style="background:#38bdf8;height:100%;width:100%;border-radius:4px;"></div></div>
      <div id="hud-effects-list" style="margin-top:6px;color:#38bdf8;"></div>
    </div>
    <div id="hud-hotbar" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);display:flex;gap:6px;background:rgba(15,23,42,0.88);border:1px solid #334155;border-radius:8px;padding:8px;font-family:monospace;z-index:8100;"></div>
    <div id="npc-chat-modal" style="position:fixed;bottom:110px;left:50%;transform:translateX(-50%);width:420px;background:rgba(15,23,42,0.95);border:2px solid #38bdf8;border-radius:10px;padding:12px;display:none;flex-direction:column;gap:8px;font-family:monospace;z-index:9300;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span id="npc-chat-title" style="color:#38bdf8;font-weight:bold;">COMMS</span>
        <button id="npc-chat-close" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:2px 8px;cursor:pointer;">ESC</button>
      </div>
      <div id="npc-chat-log" style="height:120px;overflow-y:auto;background:#020617;padding:8px;border-radius:6px;font-size:12px;"></div>
      <div style="display:flex;gap:6px;">
        <input id="npc-chat-input" type="text" placeholder="Say something..." style="flex:1;background:#1e293b;border:1px solid #475569;color:#fff;padding:6px 8px;border-radius:6px;font-family:monospace;" />
        <button id="npc-chat-send" style="background:#0284c7;color:#fff;border:none;border-radius:6px;padding:6px 12px;font-weight:bold;cursor:pointer;">Send</button>
      </div>
    </div>
  `;
  document.body.appendChild(hud);

  document.getElementById("npc-chat-close").onclick = window.closeNPCChat;
  const sendChat = () => {
    const inp = document.getElementById("npc-chat-input");
    if (!inp || !activeChatNPC) return;
    const msg = inp.value.trim();
    if (!msg) return;
    addChatBubbleLog("You", msg);
    const reply = NPC_SLM_ENGINE.generateReply(activeChatNPC, msg);
    addChatBubbleLog(activeChatNPC.id, reply);
    inp.value = "";
  };
  document.getElementById("npc-chat-send").onclick = sendChat;
  document.getElementById("npc-chat-input").onkeydown = (e) => {
    if (e.key === "Enter") sendChat();
    if (e.key === "Escape") window.closeNPCChat();
  };
}

function updatePlayerHUD() {
  createHUDAndModals();
  const topLeft = document.getElementById("hud-top-left");
  if (topLeft) {
    topLeft.textContent = `ROLE: ${Player} | LVL ${saveData.level} (${saveData.xp} XP) | SECTOR: ${current_map} | [E] Interact [T] Chat [G] Drop [I] Bag`;
  }
  const hpVal = document.getElementById("hud-hp-val");
  const hpBar = document.getElementById("hud-hp-bar");
  if (hpVal && hpBar) {
    hpVal.textContent = Math.ceil(health);
    hpBar.style.width = `${Math.max(0, Math.min(100, health))}%`;
    hpBar.style.background = health > 50 ? "#22c55e" : health > 25 ? "#f59e0b" : "#ef4444";
  }
  const stamVal = document.getElementById("hud-stam-val");
  const stamBar = document.getElementById("hud-stam-bar");
  if (stamVal && stamBar) {
    stamVal.textContent = Math.ceil(stamina);
    stamBar.style.width = `${Math.max(0, Math.min(100, stamina))}%`;
  }
  const blinkVal = document.getElementById("hud-blink-val");
  const blinkBar = document.getElementById("hud-blink-bar");
  if (blinkVal && blinkBar) {
    blinkVal.textContent = `${(Math.max(0, blink_timer) / 1000).toFixed(1)}s`;
    blinkBar.style.width = `${Math.max(0, Math.min(100, (blink_timer / 6000) * 100))}%`;
  }
  const efList = document.getElementById("hud-effects-list");
  if (efList) {
    efList.textContent = active_effects
      .map((e) => (e.name === "Scp008" ? `SCP-008 [Stage ${e.stage}]` : `${e.name} (${Math.ceil(e.duration)}s)`))
      .join(" | ");
  }
  const hotbarEl = document.getElementById("hud-hotbar");
  if (hotbarEl) {
    hotbarEl.innerHTML = hotbar_items
      .map((item, idx) => {
        const active = idx === item_held;
        return `<div style="min-width:74px;padding:6px 8px;border-radius:6px;border:2px solid ${
          active ? "#38bdf8" : "#334155"
        };background:${active ? "#1e293b" : "#0f172a"};color:#f8fafc;font-size:11px;text-align:center;">
          <div style="color:#94a3b8;">[${idx + 1}]</div>
          <div style="font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item || "Empty"}</div>
        </div>`;
      })
      .join("");
  }
}

window.toggleInventoryModal = function () {
  if (isDead || isChatOpen) return;
  let modal = document.getElementById("backpack-modal");
  if (modal && modal.style.display === "flex") {
    modal.style.display = "none";
    isMenuOpen = false;
    return;
  }
  isMenuOpen = true;
  if (document.pointerLockElement) document.exitPointerLock();

  if (!modal) {
    modal = document.createElement("div");
    modal.id = "backpack-modal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.82);display:flex;align-items:center;justify-content:center;z-index:9400;font-family:monospace;";
    document.body.appendChild(modal);
  }

  const renderBag = () => {
    const bagHtml = invetory
      .map((item, idx) => {
        if (!item) {
          return `<div style="background:#0f172a;border:1px dashed #334155;padding:8px;border-radius:6px;color:#475569;text-align:center;">Slot ${idx + 1}</div>`;
        }
        return `<div style="background:#1e293b;border:1px solid #475569;padding:8px;border-radius:6px;color:#f8fafc;">
          <div style="font-weight:bold;margin-bottom:4px;">${item}</div>
          <div style="display:flex;gap:4px;">
            <button data-equip="${idx}" style="flex:1;background:#0284c7;color:#fff;border:none;border-radius:4px;padding:3px;cursor:pointer;">Equip</button>
            <button data-use="${idx}" style="flex:1;background:#22c55e;color:#052e16;border:none;border-radius:4px;padding:3px;cursor:pointer;">Use</button>
          </div>
        </div>`;
      })
      .join("");

    modal.innerHTML = `
      <div style="background:#0f172a;border:2px solid #38bdf8;border-radius:12px;padding:18px;width:540px;color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <strong>BACKPACK (15 SLOTS) // HOTBAR WEIGHT: ${getHotbarTotalPoints()}/${MAX_HOTBAR_POINTS} PTS</strong>
          <button id="close-bag-btn" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;">Close [I]</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">${bagHtml}</div>
      </div>`;

    modal.querySelector("#close-bag-btn").onclick = () => {
      modal.style.display = "none";
      isMenuOpen = false;
    };
    modal.querySelectorAll("[data-equip]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-equip"));
        const it = invetory[idx];
        if (!it) return;
        const pts = ITEM_POINTS[it] || 0;
        if (getHotbarTotalPoints() + pts > MAX_HOTBAR_POINTS) {
          window.showStatusToast("Exceeds 21-point hotbar limit!", "#ef4444");
          return;
        }
        const emptySlot = hotbar_items.findIndex((s) => !s);
        if (emptySlot === -1) {
          window.showStatusToast("No open hotbar slot!", "#ef4444");
          return;
        }
        hotbar_items[emptySlot] = it;
        invetory[idx] = null;
        syncHeldItemViewmodel();
        updatePlayerHUD();
        renderBag();
      };
    });
    modal.querySelectorAll("[data-use]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-use"));
        useItemAction(invetory[idx], idx, true);
        renderBag();
      };
    });
  };

  modal.style.display = "flex";
  renderBag();
};

function triggerPlayerDeath(reason) {
  isDead = true;
  if (document.pointerLockElement) document.exitPointerLock();

  let deathScreen = document.getElementById("death-screen");
  if (!deathScreen) {
    deathScreen = document.createElement("div");
    deathScreen.id = "death-screen";
    deathScreen.style.cssText =
      "position:fixed;inset:0;background:rgba(69,10,10,0.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fef2f2;font-family:monospace;z-index:9800;";
    document.body.appendChild(deathScreen);
  }
  deathScreen.innerHTML = `
    <h1 style="font-size:32px;letter-spacing:3px;margin:0;">[ SUBJECT TERMINATED ]</h1>
    <div style="color:#fca5a5;">${reason || "Killed in action."}</div>
    <div style="display:flex;gap:12px;margin-top:8px;">
      <button id="respawn-btn" style="background:#22c55e;color:#052e16;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">[R] RESPAWN</button>
      <button id="rift-death-btn" style="background:#6b21a8;color:#f3e8ff;border:1px solid #a855f7;padding:10px 18px;border-radius:8px;font-weight:bold;cursor:pointer;">✦ ITEM RIFT</button>
      <button id="role-select-death-btn" style="background:#38bdf8;color:#082f49;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">CHANGE ROLE [M]</button>
    </div>`;
  deathScreen.style.display = "flex";
  deathScreen.querySelector("#respawn-btn").onclick = window.respawnPlayer;
  deathScreen.querySelector("#rift-death-btn").onclick = window.openItemRiftModal;
  deathScreen.querySelector("#role-select-death-btn").onclick = () => {
    deathScreen.style.display = "none";
    isDead = false;
    if (typeof window.openRoleSelector === "function") window.openRoleSelector();
  };
}

window.respawnPlayer = function () {
  isDead = false;
  health = 100;
  stamina = 100;
  hunger = 100;
  thirst = 100;
  blink_timer = 6000;
  active_effects = [];
  velocityY = 0;
  window.crossSectorPursuers = [];

  const deathScreen = document.getElementById("death-screen");
  if (deathScreen) deathScreen.style.display = "none";

  const cfg = ROLE_CONFIG[Player] || ROLE_CONFIG.classD;
  hotbar_items = cfg.hotbar.slice();
  invetory = new Array(15).fill(null);
  item_held = 0;

  if (saveData.riftItem) {
    const emptyIdx = hotbar_items.findIndex((s) => !s);
    if (emptyIdx !== -1) hotbar_items[emptyIdx] = saveData.riftItem;
    else invetory[0] = saveData.riftItem;
    saveData.riftItem = null;
    persistSaveData();
  }

  if (Player === "classD" || Player === "Class-D") {
    applyStatusEffect("Wet_Eyes", 1, 20);
  }

  syncHeldItemViewmodel();
  window.LoadCurrentMap();
  updatePlayerHUD();
};

// =========================================================
// 10. CLEAN MAP LOADING & SECTOR SWITCHING
// =========================================================

window.setPlayerPosition = function (x, y, z, yaw = 0) {
  Player_X = Number(x) || 0;
  Player_Y = Math.max(0.05, Number(y) || 0.05);
  Player_Z = Number(z) || 0;
  Player_Yaw = Number(yaw) || 0;
  velocityY = 0;
  isGrounded = true;

  if (camera) {
    camera.position.set(Player_X, Player_Y + getEyeHeight(), Player_Z);
    camera.rotation.order = "YXZ";
    camera.rotation.y = Player_Yaw;
  }
  if (localPlayerRig && localPlayerRig.root) {
    localPlayerRig.root.position.set(Player_X, Player_Y, Player_Z);
    localPlayerRig.root.rotation.y = Player_Yaw + Math.PI;
  }
};

window.LoadCurrentMap = function () {
  while (mapContainer.children.length > 0) {
    mapContainer.remove(mapContainer.children[0]);
  }
  window.mapColliders = [];
  cachedObstacleBoxes = [];
  obstacleCacheTimestamp = 0;
  activeNPCs.length = 0;
  if (Array.isArray(window.worldItems)) window.worldItems.length = 0;

  isMenuOpen = false;
  isChatOpen = false;

  const initFnName = `init_${current_map}`;
  if (typeof window[initFnName] === "function") {
    window[initFnName](mapContainer, scene);
  } else {
    console.warn(`[Engine] Map initializer window.${initFnName} not found!`);
  }

  if (current_map === "Sector1") {
    const comingFromSec2 = Player_Z < -45.0;
    if (comingFromSec2) {
      window.setPlayerPosition(32.0, 0.05, -51.0, Math.PI);
    } else {
      window.setPlayerPosition(0.0, 0.05, 34.0, 0.0);
    }
  }

  // Record entry door coordinates for any cross-sector pursuers currently on their way
  if (Array.isArray(window.crossSectorPursuers) && window.crossSectorPursuers.length > 0) {
    for (let i = 0; i < window.crossSectorPursuers.length; i++) {
      window.crossSectorPursuers[i].entrySpawn = { x: Player_X, y: Player_Y, z: Player_Z };
    }
  }

  getNavObstacleBoxes();
};

window.SwitchSector = function (targetMap, x = 0, y = 0, z = 0, yaw = 0) {
  if (!targetMap) return;
  capturePursuersBeforeSwitch(Player_X, Player_Y, Player_Z, targetMap);
  current_map = targetMap;
  Player_X = x;
  Player_Y = y;
  Player_Z = z;
  Player_Yaw = yaw;
  window.LoadCurrentMap();
  updatePlayerHUD();
};
window.switchMap = window.SwitchSector;
window.SwitchMap = window.SwitchSector;

// =========================================================
// 11. KEYBOARD / MOUSE LISTENERS & MAIN ENGINE LOOP
// =========================================================

window.addEventListener("keydown", (e) => {
  keysPressed[e.code] = true;
  if (isChatOpen) return;

  if (e.code === "KeyR" && isDead) {
    window.respawnPlayer();
    return;
  }
  if (e.code === "KeyB") triggerManualBlink();
  if (e.code === "KeyE") handlePlayerInteract();
  if (e.code === "KeyG") window.dropHeldItem();
  if (e.code === "KeyI") window.toggleInventoryModal();
  if (e.code === "KeyC") isCrouching = !isCrouching;
  if (e.code === "Space" && isGrounded && !isDead && !isMenuOpen) {
    velocityY = JUMP_FORCE;
    isGrounded = false;
  }
  if (e.code === "KeyT" && !isDead && !isMenuOpen) {
    let closest = null;
    let bestD = 5.5;
    for (let i = 0; i < activeNPCs.length; i++) {
      const n = activeNPCs[i];
      if (n.isDead) continue;
      const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
      if (d < bestD) {
        bestD = d;
        closest = n;
      }
    }
    if (closest) {
      e.preventDefault();
      window.openNPCChat(closest);
    }
  }
  if (e.code.startsWith("Digit")) {
    const slot = Number(e.code.replace("Digit", "")) - 1;
    if (slot >= 0 && slot < 7) {
      item_held = slot;
      syncHeldItemViewmodel();
      updatePlayerHUD();
    }
  }
});

window.addEventListener("keyup", (e) => {
  keysPressed[e.code] = false;
});

canvas.addEventListener("click", () => {
  if (!isDead && !isMenuOpen && !isChatOpen && document.pointerLockElement !== canvas) {
    canvas.requestPointerLock();
  }
});

window.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement === canvas && !isDead && !isMenuOpen && !isChatOpen) {
    Player_Yaw -= e.movementX * 0.0022;
    Player_Pitch = Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, Player_Pitch - e.movementY * 0.0022));
  }
});

window.addEventListener("mousedown", (e) => {
  if (e.button === 0 && document.pointerLockElement === canvas) {
    performMeleeOrUseAction();
  }
});

let lastFrameTime = performance.now();
function GameLoop(now) {
  const dt = Math.min(0.08, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if (meleeCooldown > 0) meleeCooldown = Math.max(0, meleeCooldown - dt);

  updatePlayerMovement(dt);
  updateNPCs(dt);
  updateCrossSectorPursuerQueue(dt);
  updateEffectsAndVitals(dt);
  updateSCP008Progression(dt);
  updatePlayerHUD();

  if (Array.isArray(window.engineFrameHooks)) {
    for (let i = 0; i < window.engineFrameHooks.length; i++) {
      window.engineFrameHooks[i](dt);
    }
  }

  renderer.render(scene, camera);
  requestAnimationFrame(GameLoop);
}

requestAnimationFrame(GameLoop);
/*=========================================================/
/==============[ SCRIPT.JS - PART 3 OF 4 ]=================/
/====[ Surrender, Master Cuffs, Escort & [0] Quick Menu ]==/
/=========================================================*/

(function () {
  "use strict";

  const ARRESTING_ROLES = new Set([
    "guard",
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7"
  ]);

  let isHandsUp = false;
  let handsUpAnchorX = 0;
  let handsUpAnchorZ = 0;
  let arrestState = null; // { officer, phase: "approaching" | "cuffing" | "escorting", timer: 0 }
  let cuffVisualGroup = null;

  // =========================================================
  // 1. 3D MASTER CUFFS & HANDS-UP POSE VISUALS
  // =========================================================

  function ensureCuffVisual(visible) {
    if (!localPlayerRig || !localPlayerRig.root) return;
    if (!cuffVisualGroup) {
      cuffVisualGroup = new THREE.Group();
      const steelMat = new THREE.MeshStandardMaterial({
        color: 0xd1d5db,
        metalness: 0.9,
        roughness: 0.25
      });
      const cuffL = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 10, 20), steelMat);
      cuffL.position.set(-0.14, 1.05, 0.26);
      cuffL.rotation.x = Math.PI / 2;

      const cuffR = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 10, 20), steelMat);
      cuffR.position.set(0.14, 1.05, 0.26);
      cuffR.rotation.x = Math.PI / 2;

      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), steelMat);
      chain.rotation.z = Math.PI / 2;
      chain.position.set(0, 1.05, 0.26);

      cuffVisualGroup.add(cuffL, cuffR, chain);
      localPlayerRig.root.add(cuffVisualGroup);
    }
    cuffVisualGroup.visible = !!visible;
  }

  function applyHandsUpAndCuffPose() {
    const cuffed = arrestState && (arrestState.phase === "cuffing" || arrestState.phase === "escorting");
    ensureCuffVisual(cuffed);

    // First-person hand visuals
    if (leftFistMesh && rightFistMesh) {
      const activeItem = hotbar_items[item_held];
      const unarmed = !activeItem || activeItem === "fists";
      if (isHandsUp && unarmed) {
        leftFistMesh.visible = true;
        rightFistMesh.visible = true;
        leftFistMesh.position.set(-0.34, 0.14, -0.46);
        rightFistMesh.position.set(0.34, 0.14, -0.46);
      } else if (cuffed) {
        leftFistMesh.visible = true;
        rightFistMesh.visible = true;
        leftFistMesh.position.set(-0.14, -0.26, -0.48);
        rightFistMesh.position.set(0.14, -0.26, -0.48);
      }
    }

    // Third-person rig arm rotation
    if (localPlayerRig && localPlayerRig.leftArm && localPlayerRig.rightArm) {
      if (isHandsUp) {
        localPlayerRig.leftArm.shoulder.rotation.x = Math.PI * 0.88;
        localPlayerRig.rightArm.shoulder.rotation.x = Math.PI * 0.88;
      } else if (cuffed) {
        localPlayerRig.leftArm.shoulder.rotation.x = -0.55;
        localPlayerRig.rightArm.shoulder.rotation.x = -0.55;
      } else {
        localPlayerRig.leftArm.shoulder.rotation.x = 0;
        localPlayerRig.rightArm.shoulder.rotation.x = 0;
      }
    }
  }

  // =========================================================
  // 2. HANDS-UP & STRICT COMPLIANCE ENFORCEMENT
  // =========================================================

  function triggerHandsViolationAttack(reason) {
    isHandsUp = false;
    arrestState = null;
    ensureCuffVisual(false);
    updateArrestBanner("");

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (npc.isDead || !ARRESTING_ROLES.has(npc.role)) continue;
      const dist = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
      if (dist <= 22.0) {
        npc.hostile = true;
        npc.stealthPacified = false;
        npc.objective = "terminate_classD";
        npc.repathTimer = 0;
      }
    }
    window.showStatusToast(`⚠️ ${reason} — Security opening fire!`, "#ef4444");
  }

  function setHandsUpState(active) {
    if (isDead || isMenuOpen) return;
    if (arrestState && arrestState.phase !== "approaching" && !active) return;

    const wasHandsUp = isHandsUp;
    isHandsUp = !!active;

    if (isHandsUp) {
      handsUpAnchorX = Player_X;
      handsUpAnchorZ = Player_Z;

      for (let i = 0; i < activeNPCs.length; i++) {
        const npc = activeNPCs[i];
        if (npc.isDead || !ARRESTING_ROLES.has(npc.role)) continue;
        const dist = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
        if (dist <= 20.0) {
          npc.hostile = false;
          npc.objective = "watch_classD";
        }
      }
      window.showStatusToast("🙌 HANDS RAISED — Freeze! Moving or lowering hands will make security attack.", "#38bdf8");
    } else if (wasHandsUp && !arrestState) {
      const beingWatched = activeNPCs.some(
        (n) =>
          !n.isDead &&
          ARRESTING_ROLES.has(n.role) &&
          Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z) <= 20.0
      );
      if (beingWatched) {
        triggerHandsViolationAttack("Lowered hands without surrendering!");
      } else {
        window.showStatusToast("Hands lowered.", "#94a3b8");
      }
    }
  }

  // =========================================================
  // 3. SURRENDER, CONTRABAND CONFISCATION & ESCORT TO CDCZ
  // =========================================================

  function confiscateAllContraband() {
    const seized = [];
    for (let i = 0; i < hotbar_items.length; i++) {
      if (typeof isContrabandItem === "function" && isContrabandItem(hotbar_items[i])) {
        seized.push(hotbar_items[i]);
        hotbar_items[i] = i === 0 ? "fists" : null;
      }
    }
    for (let i = 0; i < invetory.length; i++) {
      if (typeof isContrabandItem === "function" && isContrabandItem(invetory[i])) {
        seized.push(invetory[i]);
        invetory[i] = null;
      }
    }
    item_held = 0;
    syncHeldItemViewmodel();
    updatePlayerHUD();
    return seized;
  }

  function updateArrestBanner(text) {
    let banner = document.getElementById("arrest-status-banner");
    if (!text) {
      if (banner) banner.style.display = "none";
      return;
    }
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "arrest-status-banner";
      banner.style.cssText =
        "position:fixed;top:106px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.94);border:2px solid #f59e0b;color:#fde68a;padding:8px 18px;border-radius:8px;font-family:monospace;font-size:13px;font-weight:bold;z-index:9250;pointer-events:none;";
      document.body.appendChild(banner);
    }
    banner.textContent = text;
    banner.style.display = "block";
  }

  function startSurrenderSequence(officer) {
    if (!officer || officer.isDead) return;
    isHandsUp = true;
    handsUpAnchorX = Player_X;
    handsUpAnchorZ = Player_Z;

    for (let i = 0; i < activeNPCs.length; i++) {
      if (ARRESTING_ROLES.has(activeNPCs[i].role)) {
        activeNPCs[i].hostile = false;
        activeNPCs[i].objective = "patrol_sector";
      }
    }

    officer.isFollowingPlayer = false;
    officer.timedFollowTimer = 0;
    officer.repathTimer = 0;

    arrestState = {
      officer: officer,
      phase: "approaching",
      timer: 0
    };
    updateArrestBanner(`⛓️ SURRENDERING — ${officer.id} is approaching to apply master cuffs...`);
  }

  function findNearestSecurityOfficer(maxRange = 24.0) {
    let best = null;
    let bestD = maxRange;
    for (let i = 0; i < activeNPCs.length; i++) {
      const n = activeNPCs[i];
      if (n.isDead || !ARRESTING_ROLES.has(n.role)) continue;
      const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }

  function updateArrestAndEscort(dt) {
    // Enforce strict freeze while hands are raised prior to cuffing
    if (isHandsUp && (!arrestState || arrestState.phase === "approaching") && !isDead) {
      const moved = Math.hypot(Player_X - handsUpAnchorX, Player_Z - handsUpAnchorZ);
      if (moved > 0.45) {
        triggerHandsViolationAttack("Moved while hands were raised!");
        return;
      }
    }

    applyHandsUpAndCuffPose();
    if (!arrestState || isDead) return;

    const officer = arrestState.officer;
    if (!officer || officer.isDead) {
      arrestState = null;
      isHandsUp = false;
      ensureCuffVisual(false);
      updateArrestBanner("");
      return;
    }

    if (arrestState.phase === "approaching") {
      const dx = Player_X - officer.group.position.x;
      const dz = Player_Z - officer.group.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 1.35) {
        const step = Math.min(dist, 3.2 * dt);
        officer.group.position.x += (dx / dist) * step;
        officer.group.position.z += (dz / dist) * step;
        officer.group.rotation.y = Math.atan2(dx, dz);
      } else {
        arrestState.phase = "cuffing";
        arrestState.timer = 1.4;
        isHandsUp = false;
        const seized = confiscateAllContraband();
        const seizedMsg = seized.length > 0 ? ` Confiscated: ${seized.join(", ")}.` : " No contraband found.";
        updateArrestBanner(`⛓️ MASTER CUFFS APPLIED by ${officer.id}.${seizedMsg}`);
      }
    } else if (arrestState.phase === "cuffing") {
      arrestState.timer -= dt;
      if (arrestState.timer <= 0) {
        arrestState.phase = "escorting";
        arrestState.timer = 2.6;
        updateArrestBanner(`🚓 ESCORTING TO CDCZ CONTAINMENT CELL...`);
      }
    } else if (arrestState.phase === "escorting") {
      // Guide player along behind officer during escort transition
      const leadX = officer.group.position.x + Math.sin(officer.group.rotation.y) * 0.8;
      const leadZ = officer.group.position.z + Math.cos(officer.group.rotation.y) * 0.8;
      officer.group.position.z -= 2.4 * dt;
      Player_X = leadX;
      Player_Z = leadZ;

      arrestState.timer -= dt;
      if (arrestState.timer <= 0) {
        arrestState = null;
        isHandsUp = false;
        ensureCuffVisual(false);
        updateArrestBanner("");

        if (Player !== "classD") {
          Player = "classD";
          rebuildLocalPlayerRig();
        }
        window.crossSectorPursuers = [];
        window.SwitchSector("CDCZ", -9.8, 0.05, 2.0, 0);
        window.showStatusToast("🔒 Master cuffs removed. Returned to CDCZ Cell D-01.", "#f59e0b");
      }
    }
  }

  // Hook "I surrender" into NPC_SLM_ENGINE
  if (typeof NPC_SLM_ENGINE !== "undefined" && typeof NPC_SLM_ENGINE.generateReply === "function") {
    const origGenerateReply = NPC_SLM_ENGINE.generateReply.bind(NPC_SLM_ENGINE);
    NPC_SLM_ENGINE.generateReply = function (npc, rawText) {
      const c = String(rawText || "").toLowerCase();
      if (/\b(i surrender|surrender|i give up|hands up|don't shoot|dont shoot)\b/.test(c)) {
        if (ARRESTING_ROLES.has(npc.role)) {
          setTimeout(() => {
            window.closeNPCChat();
            startSurrenderSequence(npc);
          }, 850);
          return "Hands behind your back! Hold still—applying master cuffs and taking you back to CDCZ.";
        }
        return "I'm not security—you can only surrender to a Guard or MTF!";
      }
      return origGenerateReply(npc, rawText);
    };
  }

  // =========================================================
  // 4. [0] KEY QUICK ACTION MENU
  // =========================================================

  function toggleQuickActionMenu() {
    if (isDead || isChatOpen) return;
    let menu = document.getElementById("quick-action-menu");
    if (menu && menu.style.display === "flex") {
      menu.style.display = "none";
      isMenuOpen = false;
      return;
    }

    isMenuOpen = true;
    if (document.pointerLockElement) document.exitPointerLock();

    if (!menu) {
      menu = document.createElement("div");
      menu.id = "quick-action-menu";
      menu.style.cssText =
        "position:fixed;inset:0;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;z-index:9450;font-family:monospace;";
      document.body.appendChild(menu);
    }

    menu.innerHTML = `
      <div style="background:#0f172a;border:2px solid #38bdf8;border-radius:12px;padding:18px;width:340px;display:flex;flex-direction:column;gap:10px;color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:#38bdf8;">QUICK ACTIONS [0]</strong>
          <button id="qa-close" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:2px 8px;cursor:pointer;">X</button>
        </div>
        <button id="qa-hands" style="background:#0284c7;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;cursor:pointer;">
          ${isHandsUp ? "⬇️ Lower Hands" : "🙌 Hands Up (Freeze / Hold Fire)"}
        </button>
        <button id="qa-surrender" style="background:#f59e0b;color:#0f172a;border:none;padding:10px;border-radius:8px;font-weight:bold;cursor:pointer;">
          ⛓️ Surrender to Nearest Guard / MTF
        </button>
        <button id="qa-chat" style="background:#1e293b;color:#f8fafc;border:1px solid #475569;padding:10px;border-radius:8px;font-weight:bold;cursor:pointer;">
          💬 Chat to Closest Person
        </button>
        <button id="qa-inv" style="background:#1e293b;color:#f8fafc;border:1px solid #475569;padding:10px;border-radius:8px;font-weight:bold;cursor:pointer;">
          🎒 Check Inventory [I]
        </button>
      </div>`;

    const closeMenu = () => {
      menu.style.display = "none";
      isMenuOpen = false;
    };

    menu.querySelector("#qa-close").onclick = closeMenu;
    menu.querySelector("#qa-hands").onclick = () => {
      closeMenu();
      setHandsUpState(!isHandsUp);
    };
    menu.querySelector("#qa-surrender").onclick = () => {
      closeMenu();
      const officer = findNearestSecurityOfficer(24.0);
      if (officer) startSurrenderSequence(officer);
      else window.showStatusToast("No Guard or MTF unit within surrender range.", "#94a3b8");
    };
    menu.querySelector("#qa-chat").onclick = () => {
      closeMenu();
      let closest = null;
      let bestD = 6.0;
      for (let i = 0; i < activeNPCs.length; i++) {
        const n = activeNPCs[i];
        if (n.isDead) continue;
        const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
        if (d < bestD) {
          bestD = d;
          closest = n;
        }
      }
      if (closest) window.openNPCChat(closest);
      else window.showStatusToast("No one nearby to talk to.", "#94a3b8");
    };
    menu.querySelector("#qa-inv").onclick = () => {
      closeMenu();
      window.toggleInventoryModal();
    };

    menu.style.display = "flex";
  }

  window.addEventListener("keydown", (e) => {
    if (e.code === "Digit0" || e.code === "Numpad0") {
      toggleQuickActionMenu();
    }
  });

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateArrestAndEscort);
  }
})();
/*=========================================================/
/==============[ SCRIPT.JS - PART 4 OF 4 ]=================/
/====[ Firearms, AI Ranged Combat, Arrow Look & Colliders ]=/
/=========================================================*/

(function () {
  "use strict";

  // =========================================================
  // 1. FIREARM SPECS, AMMO STATE & HUD COUNTER
  // =========================================================

  const WEAPON_SPECS = {
    glock16: {
      label: "Glock-16",
      damage: 26,
      headshotMult: 2.0,
      fireRate: 0.22,
      magSize: 15,
      ammoType: "302cal_ammo",
      auto: false,
      spread: 0.014,
      range: 55
    },
    deagle: {
      label: "Desert Eagle .50",
      damage: 54,
      headshotMult: 2.3,
      fireRate: 0.42,
      magSize: 7,
      ammoType: "50cal_ammo",
      auto: false,
      spread: 0.018,
      range: 65
    },
    P90: {
      label: "FN P90 SMG",
      damage: 19,
      headshotMult: 1.85,
      fireRate: 0.095,
      magSize: 50,
      ammoType: "302cal_ammo",
      auto: true,
      spread: 0.026,
      range: 50
    }
  };

  const weaponMagazines = {
    glock16: 15,
    deagle: 7,
    P90: 50
  };

  let fireCooldown = 0;
  let reloadTimer = 0;
  let isTriggerHeld = false;
  let recoilKick = 0;

  const activeTracers = [];
  const gunRaycaster = new THREE.Raycaster();

  const muzzleFlashLight = new THREE.PointLight(0xfbbf24, 0, 9);
  scene.add(muzzleFlashLight);

  function countReserveAmmo(ammoItemName) {
    let packs = 0;
    for (let i = 0; i < hotbar_items.length; i++) {
      if (hotbar_items[i] === ammoItemName) packs++;
    }
    for (let i = 0; i < invetory.length; i++) {
      if (invetory[i] === ammoItemName) packs++;
    }
    return packs * 30;
  }

  function consumeOneAmmoPack(ammoItemName) {
    for (let i = 0; i < hotbar_items.length; i++) {
      if (hotbar_items[i] === ammoItemName) {
        hotbar_items[i] = null;
        return true;
      }
    }
    for (let i = 0; i < invetory.length; i++) {
      if (invetory[i] === ammoItemName) {
        invetory[i] = null;
        return true;
      }
    }
    return false;
  }

  function updateAmmoHUD() {
    let ammoHud = document.getElementById("weapon-ammo-hud");
    const activeItem = hotbar_items[item_held];
    const spec = WEAPON_SPECS[activeItem];

    if (!spec || isDead) {
      if (ammoHud) ammoHud.style.display = "none";
      return;
    }

    if (!ammoHud) {
      ammoHud = document.createElement("div");
      ammoHud.id = "weapon-ammo-hud";
      ammoHud.style.cssText =
        "position:fixed;bottom:16px;right:16px;background:rgba(15,23,42,0.88);border:1px solid #38bdf8;border-radius:8px;padding:10px 14px;color:#f8fafc;font-family:monospace;font-size:12px;text-align:right;z-index:8100;";
      document.body.appendChild(ammoHud);
    }

    const inMag = weaponMagazines[activeItem] || 0;
    const reserve = countReserveAmmo(spec.ammoType);
    ammoHud.style.display = "block";
    ammoHud.innerHTML = `
      <div style="color:#38bdf8;font-weight:bold;">${spec.label.toUpperCase()}</div>
      <div style="font-size:16px;font-weight:bold;margin:2px 0;">
        ${reloadTimer > 0 ? "RELOADING..." : `${inMag} / ${spec.magSize}`}
      </div>
      <div style="color:#94a3b8;font-size:11px;">RESERVE (${spec.ammoType}): ${reserve} [R]</div>
    `;
  }

  // =========================================================
  // 2. BULLET TRACERS, SHOOTING & RELOADING
  // =========================================================

  function spawnBulletTracer(startVec, endVec, colorHex = 0xfef08a) {
    const geom = new THREE.BufferGeometry().setFromPoints([startVec, endVec]);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geom, mat);
    scene.add(line);
    activeTracers.push({ line, life: 0.08 });
  }

  function startWeaponReload() {
    if (isDead || isMenuOpen || isChatOpen || reloadTimer > 0) return;
    const activeItem = hotbar_items[item_held];
    const spec = WEAPON_SPECS[activeItem];
    if (!spec) return;

    if ((weaponMagazines[activeItem] || 0) >= spec.magSize) return;
    if (!consumeOneAmmoPack(spec.ammoType)) {
      window.showStatusToast(`No ${spec.ammoType} left to reload!`, "#ef4444");
      return;
    }

    reloadTimer = 1.35;
    window.showStatusToast(`Reloading ${spec.label}...`, "#38bdf8");
    updatePlayerHUD();
    updateAmmoHUD();
  }

  function fireCurrentWeapon() {
    if (isDead || isMenuOpen || isChatOpen || fireCooldown > 0 || reloadTimer > 0) return;
    const activeItem = hotbar_items[item_held];
    const spec = WEAPON_SPECS[activeItem];
    if (!spec) return;

    const currentAmmo = weaponMagazines[activeItem] || 0;
    if (currentAmmo <= 0) {
      window.showStatusToast("Click! Magazine empty — press [R] to reload.", "#f59e0b");
      fireCooldown = 0.25;
      return;
    }

    weaponMagazines[activeItem] = currentAmmo - 1;
    fireCooldown = spec.fireRate;
    recoilKick = Math.min(0.14, recoilKick + 0.055);
    Player_Pitch = Math.min(Math.PI / 2 - 0.05, Player_Pitch + 0.016);

    const origin = new THREE.Vector3();
    camera.getWorldPosition(origin);

    const dir = new THREE.Vector3(
      (Math.random() - 0.5) * spec.spread,
      (Math.random() - 0.5) * spec.spread,
      -1
    )
      .applyQuaternion(camera.quaternion)
      .normalize();

    const muzzleOrigin = origin
      .clone()
      .addScaledVector(dir, 0.55)
      .add(new THREE.Vector3(0, -0.08, 0));

    muzzleFlashLight.position.copy(muzzleOrigin);
    muzzleFlashLight.intensity = 3.2;

    gunRaycaster.set(origin, dir);
    gunRaycaster.far = spec.range;

    // 1. Check wall/map hit distance first
    let wallDist = spec.range;
    if (Array.isArray(window.mapColliders) && window.mapColliders.length > 0) {
      const activeCols = window.mapColliders.filter((c) => c && (!c.position || c.position.y > -2.0));
      const wallHits = gunRaycaster.intersectObjects(activeCols, true);
      if (wallHits.length > 0) {
        wallDist = wallHits[0].distance;
      }
    }

    // 2. Check NPC hit before wallDist
    let hitNPC = null;
    let hitDist = wallDist;
    let isHeadshot = false;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead || !npc.group) continue;
      const npcHits = gunRaycaster.intersectObjects(npc.group.children, true);
      if (npcHits.length > 0 && npcHits[0].distance < hitDist) {
        hitDist = npcHits[0].distance;
        hitNPC = npc;
        isHeadshot = npcHits[0].point.y >= npc.group.position.y + 1.48;
      }
    }

    const endPoint = origin.clone().addScaledVector(dir, hitDist);
    spawnBulletTracer(muzzleOrigin, endPoint, 0xfef08a);

    if (hitNPC) {
      const dmg = Math.round(spec.damage * (isHeadshot ? spec.headshotMult : 1.0));
      hitNPC.health = Math.max(0, hitNPC.health - dmg);
      hitNPC.hostile = true;
      hitNPC.stealthPacified = false;
      hitNPC.objective = "terminate_classD";
      hitNPC.repathTimer = 0;

      if (typeof window.alertGuardsInLineOfSight === "function") {
        window.alertGuardsInLineOfSight(hitNPC);
      }

      if (isHeadshot) {
        window.showStatusToast(`HEADSHOT! -${dmg} HP`, "#facc15");
      }

      if (hitNPC.health <= 0 && typeof window.defeatNPC === "function") {
        window.defeatNPC(hitNPC);
      }
    }

    // Gunshot noise alerts nearby security if player is Class-D/CI
    if (["classD", "Class-D", "civilian", "CI", "deltacommand"].includes(Player)) {
      for (let i = 0; i < activeNPCs.length; i++) {
        const n = activeNPCs[i];
        if (n.isDead || (n.role !== "guard" && n.role !== "MTF")) continue;
        const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
        if (d <= 24.0 && hasLineOfSight(n.group.position, { x: Player_X, z: Player_Z })) {
          n.hostile = true;
          n.stealthPacified = false;
          n.objective = "terminate_classD";
          n.repathTimer = 0;
        }
      }
    }

    updateAmmoHUD();
  }

  // =========================================================
  // 3. AI MTF / TACTICAL RANGED COMBAT
  // =========================================================

  const RANGED_NPC_ROLES = new Set([
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7",
    "GOC",
    "CI",
    "deltacommand"
  ]);

  function updateNPCRangedCombat(dt) {
    if (isDead || isMenuOpen) return;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead || !npc.hostile || !RANGED_NPC_ROLES.has(npc.role)) continue;

      npc.gunCooldown = Math.max(0, (npc.gunCooldown || 0) - dt);
      const dist = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);

      if (dist > 2.2 && dist <= 26.0 && hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z })) {
        npc.group.rotation.y = Math.atan2(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);

        if (npc.gunCooldown <= 0) {
          npc.gunCooldown = 1.15;
          const start = new THREE.Vector3(npc.group.position.x, 1.38, npc.group.position.z);
          const target = new THREE.Vector3(
            Player_X + (Math.random() - 0.5) * 0.55,
            1.25 + (Math.random() - 0.5) * 0.35,
            Player_Z + (Math.random() - 0.5) * 0.55
          );
          spawnBulletTracer(start, target, 0x38bdf8);

          if (Math.random() < 0.62) {
            let dmg = 11;
            if (active_effects.some((e) => e.name === "Tactical_Armor")) {
              dmg = Math.round(dmg * 0.65);
            }
            health = Math.max(0, health - dmg);
            updatePlayerHUD();
            if (health <= 0 && !isDead && typeof triggerPlayerDeath === "function") {
              triggerPlayerDeath(`Shot by ${npc.id}.`);
            }
          }
        }
      }
    }
  }

  // =========================================================
  // 4. ARROW-KEY CAMERA LOOK & BASKETBALL HOOP COLLIDER SCANNER
  // =========================================================

  function updateArrowKeyLook(dt) {
    if (isDead || isMenuOpen || isChatOpen) return;
    const turnSpeed = 2.1;
    const pitchSpeed = 1.65;

    if (keysPressed["ArrowLeft"]) Player_Yaw += turnSpeed * dt;
    if (keysPressed["ArrowRight"]) Player_Yaw -= turnSpeed * dt;
    if (keysPressed["ArrowUp"]) {
      Player_Pitch = Math.min(Math.PI / 2 - 0.05, Player_Pitch + pitchSpeed * dt);
    }
    if (keysPressed["ArrowDown"]) {
      Player_Pitch = Math.max(-Math.PI / 2 + 0.05, Player_Pitch - pitchSpeed * dt);
    }
  }

  let lastScannedMap = "";
  function ensureHoopAndGymColliders() {
    if (typeof current_map === "undefined" || current_map === lastScannedMap) return;
    if (!mapContainer || mapContainer.children.length === 0) return;
    lastScannedMap = current_map;

    mapContainer.traverse((obj) => {
      if (!obj.isMesh || window.mapColliders.includes(obj)) return;
      const box = new THREE.Box3().setFromObject(obj);
      const size = new THREE.Vector3();
      box.getSize(size);

      // Detect vertical hoop stanchions / posts
      if (size.y >= 1.8 && size.y <= 4.2 && size.x <= 0.45 && size.z <= 0.45 && box.min.y <= 0.25) {
        window.registerCollider(obj);
      }
    });
  }

  // =========================================================
  // 5. INPUT LISTENERS & FRAME HOOK REGISTRATION
  // =========================================================

  window.addEventListener("mousedown", (e) => {
    if (e.button === 0 && document.pointerLockElement === canvas) {
      isTriggerHeld = true;
      fireCurrentWeapon();
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button === 0) {
      isTriggerHeld = false;
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyR" && !isDead && !isMenuOpen && !isChatOpen) {
      startWeaponReload();
    }
  });

  function updatePart4Frame(dt) {
    if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt);

    if (reloadTimer > 0) {
      reloadTimer = Math.max(0, reloadTimer - dt);
      if (reloadTimer === 0) {
        const activeItem = hotbar_items[item_held];
        const spec = WEAPON_SPECS[activeItem];
        if (spec) {
          weaponMagazines[activeItem] = spec.magSize;
          window.showStatusToast(`${spec.label} reloaded!`, "#22c55e");
        }
      }
    }

    if (muzzleFlashLight.intensity > 0) {
      muzzleFlashLight.intensity = Math.max(0, muzzleFlashLight.intensity - dt * 45);
    }

    if (recoilKick > 0 && heldItemViewGroup) {
      recoilKick = Math.max(0, recoilKick - dt * 0.65);
      heldItemViewGroup.position.z = -0.55 + recoilKick;
    }

    const activeItem = hotbar_items[item_held];
    if (isTriggerHeld && WEAPON_SPECS[activeItem] && WEAPON_SPECS[activeItem].auto) {
      fireCurrentWeapon();
    }

    for (let i = activeTracers.length - 1; i >= 0; i--) {
      activeTracers[i].life -= dt;
      if (activeTracers[i].life <= 0) {
        scene.remove(activeTracers[i].line);
        activeTracers[i].line.geometry.dispose();
        activeTracers[i].line.material.dispose();
        activeTracers.splice(i, 1);
      }
    }

    updateNPCRangedCombat(dt);
    updateArrowKeyLook(dt);
    ensureHoopAndGymColliders();
    updateAmmoHUD();
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updatePart4Frame);
  }
})();
/*=========================================================/
/========[ SCP-008 OUTBREAK & ZOMBIE INFECTION ]===========/
/=========================================================*/

(function () {
  "use strict";

  const ZOMBIE_HIT_INFECTION_CHANCE = 0.15; // 15% chance per zombie melee strike

  // =========================================================
  // 1. CONVERT AN NPC INTO AN SCP-008 ZOMBIE INSTANCE
  // =========================================================

  function turnNPCIntoZombie(npc) {
    if (!npc || npc.isDead || npc.isZombie) return;
    npc.isZombie = true;
    npc.infected008 = true;
    npc.hostile = true;
    npc.stealthPacified = false;
    npc.objective = "infect_targets";
    npc.health = Math.max(npc.health, 130);
    npc.maxHealth = 130;
    npc.zombieAttackCooldown = 0;

    // Tint exposed skin sickly necrotic green & add crimson blood/prion eyes
    if (npc.group) {
      npc.group.traverse((obj) => {
        if (obj.isMesh && obj.material && obj.material.color) {
          const hex = obj.material.color.getHex();
          // Skin tone 0xf1c27d -> necrotic green
          if (hex === 0xf1c27d) {
            obj.material = obj.material.clone();
            obj.material.color.setHex(0x65a30d);
            obj.material.roughness = 0.85;
          }
          // Dark eyes -> glowing crimson infected eyes
          if (hex === 0x0f172a && obj.geometry && obj.geometry.parameters && obj.geometry.parameters.width < 0.06) {
            obj.material = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
          }
        }
      });
    }

    // Outstretched zombie arms pose
    if (npc.rig && npc.rig.leftArm && npc.rig.rightArm) {
      npc.rig.leftArm.shoulder.rotation.x = -Math.PI * 0.48;
      npc.rig.rightArm.shoulder.rotation.x = -Math.PI * 0.48;
    }

    window.showStatusToast(`☣️ ${npc.id} mutated into an SCP-008 instance!`, "#dc2626");
  }

  // Support direct spawning via spawnNPC("scp008", x, y, z)
  if (typeof window.spawnNPC === "function") {
    const origSpawnNPC = window.spawnNPC;
    window.spawnNPC = function (roleKey, x, y, z, options) {
      const isDirect008 = String(roleKey || "").toLowerCase() === "scp008";
      const actualRole = isDirect008 ? "classD" : roleKey;
      const npc = origSpawnNPC.call(this, actualRole, x, y, z, options);
      if (npc && (isDirect008 || (options && options.isZombie))) {
        npc.id = (options && options.name) || `SCP-008-1 (${activeNPCs.length})`;
        turnNPCIntoZombie(npc);
      }
      return npc;
    };
  }

  // =========================================================
  // 2. HIT NPC WITH 008STAINED_VIAL TO INFECT THEM
  // =========================================================

  const vialRay = new THREE.Raycaster();

  window.addEventListener(
    "mousedown",
    function (e) {
      if (e.button !== 0) return;
      if (typeof isDead !== "undefined" && isDead) return;
      if (typeof isMenuOpen !== "undefined" && isMenuOpen) return;
      if (typeof isChatOpen !== "undefined" && isChatOpen) return;
      if (document.pointerLockElement !== canvas) return;

      const activeItem =
        typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
          ? hotbar_items[item_held]
          : null;

      if (activeItem !== "008stained_vial") return;

      // Check if an NPC is directly in front of player within melee reach (2.5m)
      const forward = new THREE.Vector3(-Math.sin(Player_Yaw), 0, -Math.cos(Player_Yaw)).normalize();
      let targetNPC = null;
      let bestDist = 2.6;

      for (let i = 0; i < activeNPCs.length; i++) {
        const npc = activeNPCs[i];
        if (!npc || npc.isDead) continue;
        const dx = npc.group.position.x - Player_X;
        const dz = npc.group.position.z - Player_Z;
        const dist = Math.hypot(dx, dz);
        if (dist <= bestDist) {
          const dir = new THREE.Vector3(dx, 0, dz).normalize();
          if (forward.dot(dir) > 0.52) {
            bestDist = dist;
            targetNPC = npc;
          }
        }
      }

      // If aiming at an NPC, smash/inject the vial onto them instead of drinking it yourself!
      if (targetNPC) {
        e.stopImmediatePropagation();

        // Consume the vial from active slot
        hotbar_items[item_held] = item_held === 0 && Player === "classD" ? "fists" : null;
        if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
        if (typeof updatePlayerHUD === "function") updatePlayerHUD();

        targetNPC.infected008 = true;
        targetNPC.infectionTimer = 4.0; // Mutates 4 seconds after exposure
        targetNPC.hostile = true;
        window.showStatusToast(`🧪 Struck ${targetNPC.id} with SCP-008 vial!`, "#ef4444");

        if (typeof window.alertGuardsInLineOfSight === "function") {
          window.alertGuardsInLineOfSight(targetNPC);
        }
      }
    },
    true // Capture phase so it intercepts before self-consume in Part 2
  );

  // =========================================================
  // 3. ZOMBIE AI, 15% HIT INFECTION CHANCE & NPC SPREAD
  // =========================================================

  function updateSCP008Zombies(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (!Array.isArray(activeNPCs)) return;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead) continue;

      // Countdown to mutation after vial hit or zombie bite
      if (npc.infected008 && !npc.isZombie) {
        npc.infectionTimer = (npc.infectionTimer || 5.0) - dt;
        if (npc.infectionTimer <= 0) {
          turnNPCIntoZombie(npc);
        }
        continue;
      }

      if (!npc.isZombie) continue;

      // Keep outstretched zombie arms locked while shambling
      if (npc.rig && npc.rig.leftArm && npc.rig.rightArm) {
        const lurch = Math.sin(performance.now() * 0.008 + i) * 0.14;
        npc.rig.leftArm.shoulder.rotation.x = -Math.PI * 0.48 + lurch;
        npc.rig.rightArm.shoulder.rotation.x = -Math.PI * 0.48 - lurch;
      }

      npc.zombieAttackCooldown = Math.max(0, (npc.zombieAttackCooldown || 0) - dt);

      // 1. Check melee strike against Player (15% chance to infect with Scp008)
      const distToPlayer = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
      if (distToPlayer <= 2.15 && npc.zombieAttackCooldown <= 0 && hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z })) {
        npc.zombieAttackCooldown = 1.65;

        // Roll 15% infection chance on hit
        if (Math.random() < ZOMBIE_HIT_INFECTION_CHANCE) {
          const alreadyInfected = active_effects.some((ef) => ef.name === "Scp008");
          if (!alreadyInfected && typeof applyStatusEffect === "function") {
            applyStatusEffect("Scp008", 1, 90);
            window.showStatusToast("☣️ Scratched by SCP-008 — YOU ARE INFECTED!", "#dc2626");
          } else if (alreadyInfected) {
            const ef = active_effects.find((x) => x.name === "Scp008");
            if (ef) ef.stageProgress = (ef.stageProgress || 0) + 4.0;
          }
        }
      }

      // 2. Allow zombies to also attack & infect nearby living human NPCs (15% chance)
      let nearestHuman = null;
      let nearestDist = 14.0;
      for (let j = 0; j < activeNPCs.length; j++) {
        const other = activeNPCs[j];
        if (!other || other.isDead || other.isZombie || other.infected008) continue;
        const d = Math.hypot(other.group.position.x - npc.group.position.x, other.group.position.z - npc.group.position.z);
        if (d < nearestDist) {
          nearestDist = d;
          nearestHuman = other;
        }
      }

      if (nearestHuman && nearestDist < distToPlayer) {
        npc.hostile = true;
        if (nearestDist > 1.5) {
          if (npc.repathTimer <= 0 && typeof findAStarPath === "function") {
            npc.repathTimer = 0.5;
            npc.path = findAStarPath(npc.group.position, nearestHuman.group.position);
            npc.pathIndex = 0;
          }
        } else if (npc.zombieAttackCooldown <= 0) {
          npc.zombieAttackCooldown = 1.65;
          nearestHuman.health = Math.max(0, nearestHuman.health - 18);
          nearestHuman.hostile = true;
          if (Math.random() < ZOMBIE_HIT_INFECTION_CHANCE) {
            nearestHuman.infected008 = true;
            nearestHuman.infectionTimer = 6.0;
          }
          if (nearestHuman.health <= 0 && typeof window.defeatNPC === "function") {
            window.defeatNPC(nearestHuman);
          }
        }
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateSCP008Zombies);
  }
})();
/*=========================================================/
/=============[ BIND [F] KEY TO ATTACK / SHOOT ]===========/
/=========================================================*/
window.addEventListener("keydown", function (e) {
  if (e.code !== "KeyF") return;
  if (typeof isDead !== "undefined" && isDead) return;
  if (typeof isMenuOpen !== "undefined" && isMenuOpen) return;
  if (typeof isChatOpen !== "undefined" && isChatOpen) return;

  if (typeof fireCurrentWeapon === "function") fireCurrentWeapon();
  if (typeof performMeleeOrUseAction === "function") performMeleeOrUseAction();
});
