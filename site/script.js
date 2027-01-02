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
    minLevel: 0,
    suitColor: 0xea580c,
    accentColor: 0x9a3412,
    hotbar: ["fists", "mop", "glass-shiv", null, null, null, null]
  },
  civilian: {
    label: "Civilian",
    minLevel: 0,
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
    hotbar: ["fists", "scp-500-1", "302cal_ammo", "level3card", "medkit", "SCRAMBLE_goggles", "008stained_vial"]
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
    hotbar: ["fists", "P90", "302cal_ammo", "level4card", "medkit", "axe", "008stained_vial"]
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
          <button id="open-rift-menu-btn" style="background:#6b21a8;color:#f3e8ff;border:1px solid #a855f7;padding:6px 12px;border-radius:6px;font-weight:bold;cursor:pointer;">✦ Open Item Rift</button><button id="open-settings-role-btn" onclick="window.toggleSettingsModal()" style="background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;padding:6px 12px;border-radius:6px;font-weight:bold;cursor:pointer;">⚙️ Settings</button>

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
        // Unique deployment sectors & coordinates per role
    if (Player === "classD") {
      current_map = "CDCZ";
      Player_X = -9.8;
      Player_Y = 0.05;
      Player_Z = 2.0;
    } else if (Player === "civilian") {
      current_map = "outside";
      Player_X = 12.0;
      Player_Y = 0.05;
      Player_Z = 18.0;
    } else if (Player === "scientest") {
      current_map = "Sector2";
      Player_X = -36.5;
      Player_Y = 0.05;
      Player_Z = -34.0;
    } else if (Player === "guard") {
      current_map = "Sector1";
      Player_X = 0.0;
      Player_Y = 0.05;
      Player_Z = 34.0;
    } else if (Player === "MTF") {
      current_map = "Sector2";
      Player_X = 34.0;
      Player_Y = 0.05;
      Player_Z = -34.0;
    } else if (Player === "beta7") {
      current_map = "Sector3";
      Player_X = 14.0;
      Player_Y = 0.05;
      Player_Z = -12.0;
    } else if (Player === "NU-7") {
      current_map = "Sector4";
      Player_X = -16.0;
      Player_Y = 0.05;
      Player_Z = 10.0;
    } else if (Player === "epsillion11") {
      current_map = "elevator";
      Player_X = 0.0;
      Player_Y = 0.05;
      Player_Z = 0.0;
    } else if (Player === "CI") {
      current_map = "outside";
      Player_X = -24.0;
      Player_Y = 0.05;
      Player_Z = -16.0;
    } else if (Player === "deltacommand") {
      current_map = "outside";
      Player_X = -28.0;
      Player_Y = 0.05;
      Player_Z = -20.0;
    } else if (Player === "GOC") {
      current_map = "outside";
      Player_X = 26.0;
      Player_Y = 0.05;
      Player_Z = -14.0;
    } else if (Player === "aplha1") {
      current_map = "O5_wing";
      Player_X = -8.0;
      Player_Y = 0.05;
      Player_Z = 6.0;
    } else if (Player === "SiD") {
      current_map = "O5_wing";
      Player_X = 10.0;
      Player_Y = 0.05;
      Player_Z = -6.0;
    } else if (Player === "EC") {
      current_map = "O5_wing";
      Player_X = -10.0;
      Player_Y = 0.05;
      Player_Z = -6.0;
    } else if (Player === "council108") {
      current_map = "outside";
      Player_X = 30.0;
      Player_Y = 0.05;
      Player_Z = -18.0;
    } else if (Player === "O5") {
      current_map = "O5_wing";
      Player_X = 0.0;
      Player_Y = 0.05;
      Player_Z = -12.0;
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
  return isCrouching ? 0.80 : 1.68;
}

function canStandUp() {
  if (!Array.isArray(window.mapColliders)) return true;
  const standRadius = 0.34;
  const baseY = typeof Player_Y !== "undefined" ? Player_Y : 0;
  const standTopY = baseY + 1.85;
  const box = new THREE.Box3();

  for (let i = 0; i < window.mapColliders.length; i++) {
    const col = window.mapColliders[i];
    if (!col || !col.parent || (col.position && col.position.y < -2.0)) continue;

    col.updateWorldMatrix(true, false);
    box.setFromObject(col);
    if (box.isEmpty()) continue;

    if (box.max.y <= baseY + 0.95 || box.min.y >= standTopY) continue;

    const closestX = Math.max(box.min.x, Math.min(Player_X, box.max.x));
    const closestZ = Math.max(box.min.z, Math.min(Player_Z, box.max.z));
    const dx = Player_X - closestX;
    const dz = Player_Z - closestZ;
    if (dx * dx + dz * dz < standRadius * standRadius) {
      return false;
    }
  }
  return true;
}

function resolvePlayerCollisions(nextX, nextZ) {
  const radius = isCrouching ? 0.28 : 0.42;
  let rx = nextX;
  let rz = nextZ;

  if (!Array.isArray(window.mapColliders)) return { x: rx, z: rz };

  const baseY = typeof Player_Y !== "undefined" ? Player_Y : 0;
  const playerTopY = baseY + (isCrouching ? 0.95 : 1.85);
  const box = new THREE.Box3();

  for (let i = 0; i < window.mapColliders.length; i++) {
    const col = window.mapColliders[i];
    if (!col || !col.parent || (col.position && col.position.y < -2.0)) continue;

    col.updateWorldMatrix(true, false);
    box.setFromObject(col);
    if (box.isEmpty()) continue;

    // Ignore thin floor/catwalk slabs under the player's feet so you can walk over them
    const slabHeight = box.max.y - box.min.y;
    if (slabHeight <= 0.45 && box.max.y <= baseY + 0.35) continue;

    if (box.max.y <= baseY + 0.14 || box.min.y >= playerTopY) continue;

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

function resolveVerticalCollisions(prevY, nextY) {
  let groundY = 0;
  let hitCeiling = false;

  if (Array.isArray(window.mapColliders)) {
    const radius = isCrouching ? 0.26 : 0.36;
    const headClearance = getEyeHeight() + 0.14;
    const box = new THREE.Box3();

    for (let i = 0; i < window.mapColliders.length; i++) {
      const col = window.mapColliders[i];
      if (!col || !col.parent || (col.position && col.position.y < -2.0)) continue;

      col.updateWorldMatrix(true, false);
      box.setFromObject(col);
      if (box.isEmpty()) continue;

      const closestX = Math.max(box.min.x, Math.min(Player_X, box.max.x));
      const closestZ = Math.max(box.min.z, Math.min(Player_Z, box.max.z));
      const dx = Player_X - closestX;
      const dz = Player_Z - closestZ;
      if (dx * dx + dz * dz >= radius * radius) continue;

      // Land on top of tables, crates, stairs, catwalks, and elevator decks
      if (velocityY <= 0 && prevY >= box.max.y - 0.25 && nextY <= box.max.y + 0.02) {
        if (box.max.y > groundY) {
          groundY = box.max.y;
        }
      }

      // Stop head against ceilings and low vent roofs when jumping
      if (velocityY > 0 && prevY + headClearance <= box.min.y + 0.12 && nextY + headClearance >= box.min.y) {
        nextY = box.min.y - headClearance;
        hitCeiling = true;
      }
    }
  }

  if (hitCeiling && velocityY > 0) {
    velocityY = 0;
  }

  if (nextY <= groundY) {
    return { y: groundY, grounded: true };
  }
  return { y: nextY, grounded: false };
}

function updatePlayerMovement(dt) {
  if (isDead || isMenuOpen || isChatOpen) return;

  // SCP-008 Stages 4-5 movement slowdown from severe infection
  const scp008 = active_effects.find((e) => e.name === "Scp008");
  const infectionSlow = scp008 && scp008.stage >= 4 ? 0.65 : 1.0;
const scp207Count = active_effects.filter((e) => e.name === "SCP-207_Boost").length;
const colaBoost = scp207Count > 0 ? 1.0 + Math.min(0.75, scp207Count * 0.35) : 1.0;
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

  const prevY = Player_Y;
  velocityY += GRAVITY * dt;
  const vert = resolveVerticalCollisions(prevY, Player_Y + velocityY * dt);
  Player_Y = vert.y;
  isGrounded = vert.grounded;
  if (isGrounded && velocityY < 0) {
    velocityY = 0;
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
    if (npc.isDead || npc.isSCP) continue;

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
  if (e.code === "KeyC") {
    if (!isCrouching) {
      isCrouching = true;
    } else if (canStandUp()) {
      isCrouching = false;
    } else {
      window.showStatusToast("Low ceiling — cannot stand up inside vent!", "#f59e0b");
    }
  }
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
/*=========================================================/
/=========[ DUAL HOTBAR + BACKPACK [I] MODAL FIX ]=========/
/=========================================================*/

(function () {
  "use strict";

  window.toggleInventoryModal = function () {
    if (typeof isDead !== "undefined" && isDead) return;
    if (typeof isChatOpen !== "undefined" && isChatOpen) return;

    let invModal = document.getElementById("inventory-modal");
    if (invModal && invModal.style.display === "flex") {
      invModal.style.display = "none";
      if (typeof isMenuOpen !== "undefined") isMenuOpen = false;
      return;
    }

    if (typeof isMenuOpen !== "undefined") isMenuOpen = true;
    if (document.pointerLockElement) document.exitPointerLock();

    if (!invModal) {
      invModal = document.createElement("div");
      invModal.id = "inventory-modal";
      invModal.style.cssText =
        "position:fixed;inset:0;background:rgba(2,6,23,0.78);display:flex;align-items:center;justify-content:center;z-index:9400;font-family:monospace;";
      document.body.appendChild(invModal);
    }

    const renderDualInventory = () => {
      const currentWeight =
        typeof getHotbarWeight === "function" ? getHotbarWeight() : 0;
      const maxPts = typeof MAX_HOTBAR_POINTS !== "undefined" ? MAX_HOTBAR_POINTS : 21;

      const hotbarHtml = hotbar_items
        .map((item, idx) => {
          const pts =
            item && typeof Item_Weight !== "undefined" && Item_Weight[item]
              ? `${Item_Weight[item]}pt`
              : "0pt";
          const canMove = item && item !== "fists";
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;background:#1e293b;border:1px solid ${
              idx === item_held ? "#38bdf8" : "#334155"
            };padding:6px 8px;border-radius:6px;margin-bottom:5px;font-size:12px;">
              <span>[${idx + 1}] ${item ? `${item} (${pts})` : "<span style='color:#64748b'>Empty</span>"}</span>
              <div style="display:flex;gap:4px;">
                ${
                  canMove
                    ? `<button data-hb-bag="${idx}" style="background:#0284c7;color:#fff;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;font-size:11px;">↓Bag</button>
                       <button data-hb-drop="${idx}" style="background:#dc2626;color:#fff;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;font-size:11px;">Drop</button>`
                    : ""
                }
              </div>
            </div>`;
        })
        .join("");

      const bagHtml = invetory
        .map((item, idx) => {
          const pts =
            item && typeof Item_Weight !== "undefined" && Item_Weight[item]
              ? `${Item_Weight[item]}pt`
              : "";
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;background:#0f172a;border:1px solid #334155;padding:5px 8px;border-radius:6px;margin-bottom:4px;font-size:12px;">
              <span>Slot ${idx + 1}: ${item ? `${item} (${pts})` : "<span style='color:#475569'>Empty</span>"}</span>
              ${
                item
                  ? `<div style="display:flex;gap:4px;">
                      <button data-bag-equip="${idx}" style="background:#16a34a;color:#fff;border:none;padding:3px 6px;border-radius:4px;cursor:pointer;font-size:11px;">Equip</button>
                      <button data-bag-use="${idx}" style="background:#2563eb;color:#fff;border:none;padding:3px 6px;border-radius:4px;cursor:pointer;font-size:11px;">Use</button>
                      <button data-bag-drop="${idx}" style="background:#dc2626;color:#fff;border:none;padding:3px 6px;border-radius:4px;cursor:pointer;font-size:11px;">Drop</button>
                    </div>`
                  : ""
              }
            </div>`;
        })
        .join("");

      invModal.innerHTML = `
        <div style="background:#0f172a;border:2px solid #38bdf8;border-radius:12px;padding:18px;width:720px;max-width:95vw;max-height:85vh;overflow-y:auto;color:#f8fafc;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <strong style="color:#38bdf8;font-size:14px;">INVENTORY & BACKPACK // HOTBAR WEIGHT: ${currentWeight}/${maxPts} PTS</strong>
            <button id="close-dual-inv" style="background:#ef4444;color:#fff;border:none;padding:4px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">Close [I]</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:14px;">
            <div>
              <div style="color:#94a3b8;font-size:11px;margin-bottom:6px;font-weight:bold;">7-SLOT HOTBAR</div>
              ${hotbarHtml}
            </div>
            <div>
              <div style="color:#94a3b8;font-size:11px;margin-bottom:6px;font-weight:bold;">15-SLOT BACKPACK</div>
              ${bagHtml}
            </div>
          </div>
        </div>`;

      invModal.querySelector("#close-dual-inv").onclick = () => {
        invModal.style.display = "none";
        if (typeof isMenuOpen !== "undefined") isMenuOpen = false;
      };

      // Move Hotbar -> Backpack
      invModal.querySelectorAll("[data-hb-bag]").forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.getAttribute("data-hb-bag"));
          const emptyBag = invetory.findIndex((x) => !x);
          if (emptyBag === -1) {
            if (typeof window.showStatusToast === "function") window.showStatusToast("Backpack is full!", "#ef4444");
            return;
          }
          invetory[emptyBag] = hotbar_items[i];
          hotbar_items[i] = null;
          if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
          if (typeof updatePlayerHUD === "function") updatePlayerHUD();
          renderDualInventory();
        };
      });

      // Drop directly from Hotbar
      invModal.querySelectorAll("[data-hb-drop]").forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.getAttribute("data-hb-drop"));
          const dropped = hotbar_items[i];
          if (!dropped || dropped === "fists") return;
          hotbar_items[i] = null;
          if (typeof window.summonItem === "function") {
            const fx = Player_X - Math.sin(Player_Yaw) * 1.15;
            const fz = Player_Z - Math.cos(Player_Yaw) * 1.15;
            window.summonItem(dropped, fx, 0.25, fz);
          }
          if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
          if (typeof updatePlayerHUD === "function") updatePlayerHUD();
          renderDualInventory();
        };
      });

      // Equip Backpack -> Hotbar
      invModal.querySelectorAll("[data-bag-equip]").forEach((btn) => {
        btn.onclick = () => {
          const b = Number(btn.getAttribute("data-bag-equip"));
          const item = invetory[b];
          const emptyHb = hotbar_items.findIndex((x) => !x);
          const w = typeof Item_Weight !== "undefined" ? Item_Weight[item] || 1 : 1;
          if (emptyHb === -1 || currentWeight + w > maxPts) {
            if (typeof window.showStatusToast === "function") window.showStatusToast("No hotbar space or exceeds 21pt limit!", "#ef4444");
            return;
          }
          hotbar_items[emptyHb] = item;
          invetory[b] = null;
          if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
          if (typeof updatePlayerHUD === "function") updatePlayerHUD();
          renderDualInventory();
        };
      });

      // Use from Backpack
      invModal.querySelectorAll("[data-bag-use]").forEach((btn) => {
        btn.onclick = () => {
          const b = Number(btn.getAttribute("data-bag-use"));
          const item = invetory[b];
          if (item && typeof useItemAction === "function" && useItemAction(item)) {
            invetory[b] = null;
            if (typeof updatePlayerHUD === "function") updatePlayerHUD();
            renderDualInventory();
          }
        };
      });

      // Drop from Backpack
      invModal.querySelectorAll("[data-bag-drop]").forEach((btn) => {
        btn.onclick = () => {
          const b = Number(btn.getAttribute("data-bag-drop"));
          const dropped = invetory[b];
          if (!dropped) return;
          invetory[b] = null;
          if (typeof window.summonItem === "function") {
            const fx = Player_X - Math.sin(Player_Yaw) * 1.15;
            const fz = Player_Z - Math.cos(Player_Yaw) * 1.15;
            window.summonItem(dropped, fx, 0.25, fz);
          }
          renderDualInventory();
        };
      });
    };

    renderDualInventory();
    invModal.style.display = "flex";
  };
})();
/*=========================================================/
/==[ STANDALONE MULTI-PLATFORM: PC / MOBILE / PAD / VR ]===/
/=========================================================*/
(function () {
  "use strict";

  let platformMode = "PC"; // "PC" | "MOBILE" | "CONTROLLER" | "VR"
  let xrSession = null;

  // Virtual joystick & touch-look state
  const touchState = {
    joyId: null,
    joyMouseDown: false,
    joyOriginX: 0,
    joyOriginY: 0,
    moveX: 0,
    moveZ: 0,
    lookId: null,
    lookMouseDown: false,
    lastLookX: 0,
    lastLookY: 0
  };

  // Gamepad button edge-detection state
  const prevPadButtons = new Array(20).fill(false);
  let activeGamepadIndex = null;

  // Helper to check if any blocking UI modal is actually visible on screen
  function isAnyBlockingModalVisible() {
    const modalIds = [
      "role-selector-modal",
      "backpack-modal",
      "quick-action-menu",
      "body-loot-modal",
      "item-rift-modal",
      "npc-chat-modal",
      "death-screen"
    ];
    for (let i = 0; i < modalIds.length; i++) {
      const el = document.getElementById(modalIds[i]);
      if (el && el.style.display && el.style.display !== "none") {
        return true;
      }
    }
    return false;
  }

  // =========================================================
  // 1. TOP-RIGHT CORNER PLATFORM SWITCHER HUD
  // =========================================================
  function createPlatformCornerHUD() {
    if (document.getElementById("platform-corner-bar")) return;

    const bar = document.createElement("div");
    bar.id = "platform-corner-bar";
    bar.style.cssText =
      "position:fixed;top:14px;right:14px;display:flex;gap:5px;background:rgba(15,23,42,0.92);border:1px solid #38bdf8;border-radius:8px;padding:6px;font-family:monospace;z-index:9600;";

    const modes = [
      { id: "PC", label: "PC" },
      { id: "MOBILE", label: "MOBILE" },
    ];

    modes.forEach(({ id, label }) => {
      const btn = document.createElement("button");
      btn.id = `mode-btn-${id}`;
      btn.textContent = label;
      btn.style.cssText =
        "padding:5px 9px;border-radius:5px;border:1px solid #334155;font-family:monospace;font-size:12px;font-weight:bold;cursor:pointer;transition:0.15s;";
      btn.onclick = (e) => {
        e.stopPropagation();
        window.setPlatformMode(id);
      };
      bar.appendChild(btn);
    });

    document.body.appendChild(bar);
  }

  // =========================================================
  // 2. MOBILE TOUCH CONTROLS OVERLAY (JOYSTICK + ACTION PADS)
  // =========================================================
  function createMobileControlsUI() {
    if (document.getElementById("mobile-touch-controls")) return;

    const wrap = document.createElement("div");
    wrap.id = "mobile-touch-controls";
    wrap.style.cssText =
      "position:fixed;inset:0;pointer-events:none;display:none;z-index:8500;user-select:none;-webkit-user-select:none;";

    // Left Virtual Joystick Base & Knob
    const joyBase = document.createElement("div");
    joyBase.id = "mobile-joy-base";
    joyBase.style.cssText =
      "position:fixed;bottom:92px;left:28px;width:120px;height:120px;border-radius:50%;background:rgba(15,23,42,0.55);border:2px solid rgba(56,189,248,0.65);pointer-events:auto;touch-action:none;cursor:grab;";

    const joyKnob = document.createElement("div");
    joyKnob.id = "mobile-joy-knob";
    joyKnob.style.cssText =
      "position:absolute;top:38px;left:38px;width:44px;height:44px;border-radius:50%;background:rgba(56,189,248,0.85);box-shadow:0 0 10px rgba(56,189,248,0.6);pointer-events:none;";
    joyBase.appendChild(joyKnob);
    wrap.appendChild(joyBase);

    // Right-Side Look Touch Zone (Drag anywhere on right half to rotate camera)
    const lookZone = document.createElement("div");
    lookZone.id = "mobile-look-zone";
    lookZone.style.cssText =
      "position:fixed;top:60px;right:0;width:55vw;height:calc(100vh - 150px);pointer-events:auto;touch-action:none;";
    wrap.appendChild(lookZone);

    // Right-Side Action Buttons Cluster
    const btnStyle =
      "pointer-events:auto;touch-action:none;border-radius:50%;border:2px solid #38bdf8;background:rgba(15,23,42,0.78);color:#f8fafc;font-family:monospace;font-weight:bold;font-size:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(0,0,0,0.45);cursor:pointer;";

    const actions = [
      {
        id: "m-btn-fire",
        label: "USE/FIRE",
        css: "bottom:110px;right:26px;width:68px;height:68px;border-color:#ef4444;background:rgba(127,29,29,0.82);",
        onStart: () => {
          if (typeof fireCurrentWeapon === "function") fireCurrentWeapon();
          if (typeof performMeleeOrUseAction === "function") performMeleeOrUseAction();
        }
      },
      {
        id: "m-btn-interact",
        label: "[E] USE",
        css: "bottom:192px;right:34px;width:54px;height:54px;border-color:#22c55e;",
        onStart: () => {
          if (typeof handlePlayerInteract === "function") handlePlayerInteract();
        }
      },
      {
        id: "m-btn-jump",
        label: "JUMP",
        css: "bottom:108px;right:108px;width:54px;height:54px;",
        onStart: () => {
          if (typeof isGrounded !== "undefined" && isGrounded && !isAnyBlockingModalVisible()) {
            velocityY = typeof JUMP_FORCE !== "undefined" ? JUMP_FORCE : 7.8;
            isGrounded = false;
          }
        }
      },
      {
        id: "m-btn-crouch",
        label: "CROUCH",
        css: "bottom:174px;right:102px;width:52px;height:52px;",
        onStart: () => {
          if (typeof isCrouching !== "undefined") isCrouching = !isCrouching;
        }
      },
      {
        id: "m-btn-reload",
        label: "[R]",
        css: "bottom:238px;right:96px;width:46px;height:46px;",
        onStart: () => {
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyR" }));
        }
      },
      {
        id: "m-btn-bag",
        label: "BAG",
        css: "top:64px;right:16px;width:48px;height:36px;border-radius:8px;",
        onStart: () => {
          if (typeof window.toggleInventoryModal === "function") window.toggleInventoryModal();
        }
      },
      {
        id: "m-btn-quick",
        label: "[0] ACT",
        css: "top:64px;right:72px;width:56px;height:36px;border-radius:8px;",
        onStart: () => {
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "Digit0" }));
        }
      },
      {
        id: "m-btn-blink",
        label: "BLINK",
        css: "top:64px;right:136px;width:52px;height:36px;border-radius:8px;",
        onStart: () => {
          if (typeof triggerManualBlink === "function") triggerManualBlink();
        }
      }
    ];

    actions.forEach((act) => {
      const b = document.createElement("button");
      b.id = act.id;
      b.textContent = act.label;
      b.style.cssText = `position:fixed;${act.css}${btnStyle}`;
      const triggerAct = (e) => {
        e.preventDefault();
        e.stopPropagation();
        act.onStart();
      };
      b.addEventListener("touchstart", triggerAct, { passive: false });
      b.addEventListener("mousedown", triggerAct);
      wrap.appendChild(b);
    });

    document.body.appendChild(wrap);

    // Make Hotbar Slots Tappable on Mobile
    const hotbarEl = document.getElementById("hud-hotbar");
    if (hotbarEl) {
      const selectHotbarSlot = (e) => {
        if (platformMode !== "MOBILE") return;
        const slotDiv = e.target.closest("#hud-hotbar > div");
        if (!slotDiv) return;
        const idx = Array.from(hotbarEl.children).indexOf(slotDiv);
        if (idx >= 0 && idx < 7) {
          item_held = idx;
          if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
          if (typeof updatePlayerHUD === "function") updatePlayerHUD();
        }
      };
      hotbarEl.addEventListener("touchstart", selectHotbarSlot);
      hotbarEl.addEventListener("mousedown", selectHotbarSlot);
    }

    // Joystick Helper (Supports both Touch AND Mouse drag for desktop testing)
    const updateStickFromClientXY = (clientX, clientY) => {
      const dx = clientX - touchState.joyOriginX;
      const dy = clientY - touchState.joyOriginY;
      const maxR = 42;
      const dist = Math.min(maxR, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const clampedX = Math.cos(ang) * dist;
      const clampedY = Math.sin(ang) * dist;

      joyKnob.style.transform = `translate(${clampedX}px, ${clampedY}px)`;
      touchState.moveX = clampedX / maxR;
      touchState.moveZ = clampedY / maxR;
    };

    const clearStick = () => {
      touchState.joyId = null;
      touchState.joyMouseDown = false;
      touchState.moveX = 0;
      touchState.moveZ = 0;
      joyKnob.style.transform = "translate(0px, 0px)";
    };

    joyBase.addEventListener("touchstart", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const t = e.changedTouches[0];
      const rect = joyBase.getBoundingClientRect();
      touchState.joyId = t.identifier;
      touchState.joyOriginX = rect.left + rect.width / 2;
      touchState.joyOriginY = rect.top + rect.height / 2;
      updateStickFromClientXY(t.clientX, t.clientY);
    }, { passive: false });

    joyBase.addEventListener("touchmove", (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === touchState.joyId) {
          updateStickFromClientXY(t.clientX, t.clientY);
        }
      }
    }, { passive: false });

    joyBase.addEventListener("touchend", (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchState.joyId) clearStick();
      }
    });
    joyBase.addEventListener("touchcancel", clearStick);

    // Mouse support on Joystick so clicking MOBILE on PC works too
    joyBase.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = joyBase.getBoundingClientRect();
      touchState.joyMouseDown = true;
      touchState.joyOriginX = rect.left + rect.width / 2;
      touchState.joyOriginY = rect.top + rect.height / 2;
      updateStickFromClientXY(e.clientX, e.clientY);
    });

    window.addEventListener("mousemove", (e) => {
      if (touchState.joyMouseDown) {
        updateStickFromClientXY(e.clientX, e.clientY);
      }
      if (touchState.lookMouseDown && !isAnyBlockingModalVisible()) {
        const dx = e.clientX - touchState.lastLookX;
        const dy = e.clientY - touchState.lastLookY;
        touchState.lastLookX = e.clientX;
        touchState.lastLookY = e.clientY;
        Player_Yaw -= dx * 0.0055;
        Player_Pitch = Math.max(
          -Math.PI / 2 + 0.05,
          Math.min(Math.PI / 2 - 0.05, Player_Pitch - dy * 0.0055)
        );
      }
    });

    window.addEventListener("mouseup", () => {
      if (touchState.joyMouseDown) clearStick();
      touchState.lookMouseDown = false;
    });

    // Camera Look Drag Listeners (Touch + Mouse)
    lookZone.addEventListener("touchstart", (e) => {
      e.preventDefault();
      if (touchState.lookId === null) {
        const t = e.changedTouches[0];
        touchState.lookId = t.identifier;
        touchState.lastLookX = t.clientX;
        touchState.lastLookY = t.clientY;
      }
    }, { passive: false });

    lookZone.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (isAnyBlockingModalVisible()) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier !== touchState.lookId) continue;
        const dx = t.clientX - touchState.lastLookX;
        const dy = t.clientY - touchState.lastLookY;
        touchState.lastLookX = t.clientX;
        touchState.lastLookY = t.clientY;

        Player_Yaw -= dx * 0.0055;
        Player_Pitch = Math.max(
          -Math.PI / 2 + 0.05,
          Math.min(Math.PI / 2 - 0.05, Player_Pitch - dy * 0.0055)
        );
      }
    }, { passive: false });

    const resetLook = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchState.lookId) {
          touchState.lookId = null;
        }
      }
    };
    lookZone.addEventListener("touchend", resetLook);
    lookZone.addEventListener("touchcancel", resetLook);

    lookZone.addEventListener("mousedown", (e) => {
      if (platformMode !== "MOBILE") return;
      e.preventDefault();
      touchState.lookMouseDown = true;
      touchState.lastLookX = e.clientX;
      touchState.lastLookY = e.clientY;
    });
  }

  // =========================================================
  // 3. CONTROLLER (GAMEPAD API) SUPPORT & CONTROLS GUIDE
  // =========================================================
  let padBanner = null;
  function updateControllerBanner(pad) {
    if (platformMode !== "CONTROLLER") {
      if (padBanner) padBanner.style.display = "none";
      return;
    }
    if (!padBanner) {
      padBanner = document.createElement("div");
      padBanner.id = "controller-status-banner";
      padBanner.style.cssText =
        "position:fixed;top:56px;right:14px;background:rgba(15,23,42,0.92);border:1px solid #22c55e;color:#bbf7d0;padding:7px 12px;border-radius:6px;font-family:monospace;font-size:11px;line-height:1.45;text-align:right;z-index:9600;";
      document.body.appendChild(padBanner);
    }
    padBanner.style.display = "block";
    if (!pad) {
      padBanner.style.borderColor = "#f59e0b";
      padBanner.style.color = "#fde68a";
      padBanner.innerHTML = "🎮 No Controller Detected<br>Press any button on your gamepad";
    } else {
      padBanner.style.borderColor = "#22c55e";
      padBanner.style.color = "#bbf7d0";
      padBanner.innerHTML =
        `🎮 ${pad.id.slice(0, 26)}<br>` +
        `[LS] Move/Sprint | [RS] Look | [RT] Fire/Use<br>` +
        `[A] Jump | [B] Crouch | [X] Reload | [Y] Interact<br>` +
        `[LB/RB] Hotbar | [LT] Blink | [Select] Bag | [Start] Roles`;
    }
  }

  window.addEventListener("gamepadconnected", (e) => {
    activeGamepadIndex = e.gamepad.index;
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast(`🎮 Controller Connected: ${e.gamepad.id.slice(0, 28)}`, "#22c55e");
    }
    if (platformMode === "PC") {
      window.setPlatformMode("CONTROLLER");
    }
  });

  window.addEventListener("gamepaddisconnected", (e) => {
    if (activeGamepadIndex === e.gamepad.index) {
      activeGamepadIndex = null;
    }
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast("🎮 Controller Disconnected", "#f59e0b");
    }
  });

  function getActiveGamepad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    if (activeGamepadIndex !== null && pads[activeGamepadIndex]) {
      return pads[activeGamepadIndex];
    }
    for (let i = 0; i < pads.length; i++) {
      if (pads[i]) {
        activeGamepadIndex = pads[i].index;
        return pads[i];
      }
    }
    return null;
  }

  function updateGamepadControls(dt) {
    const pad = getActiveGamepad();
    updateControllerBanner(pad);
    if (!pad) return;

    const btnPressed = (idx) => !!(pad.buttons[idx] && pad.buttons[idx].pressed);
    const justPressed = (idx) => btnPressed(idx) && !prevPadButtons[idx];

    if (justPressed(9)) {
      if (typeof window.openRoleSelector === "function") window.openRoleSelector();
    }
    if (justPressed(8)) {
      if (typeof window.toggleInventoryModal === "function") window.toggleInventoryModal();
    }
    if (typeof isDead !== "undefined" && isDead && justPressed(2)) {
      if (typeof window.respawnPlayer === "function") window.respawnPlayer();
    }

    if (!isAnyBlockingModalVisible()) {
      const deadzone = 0.16;

      // Left Stick: Movement (Axes 0 = X, 1 = Y)
      const lx = Math.abs(pad.axes[0] || 0) > deadzone ? pad.axes[0] : 0;
      const ly = Math.abs(pad.axes[1] || 0) > deadzone ? pad.axes[1] : 0;
      const moveMag = Math.hypot(lx, ly);

      if (moveMag > 0.05) {
        const forward = -ly;
        const strafe = lx;
        const isSprinting = (btnPressed(10) || moveMag > 0.88) && !isCrouching && stamina > 5;
        const speed = isCrouching ? 2.1 : isSprinting ? 6.9 : 4.4;
        if (isSprinting) stamina = Math.max(0, stamina - 18 * dt);

        const sinY = Math.sin(Player_Yaw);
        const cosY = Math.cos(Player_Yaw);
        const stepX = (-sinY * forward + cosY * strafe) * speed * dt;
        const stepZ = (-cosY * forward - sinY * strafe) * speed * dt;

        if (typeof resolvePlayerCollisions === "function") {
          const resolved = resolvePlayerCollisions(Player_X + stepX, Player_Z + stepZ);
          Player_X = resolved.x;
          Player_Z = resolved.z;
        } else {
          Player_X += stepX;
          Player_Z += stepZ;
        }
      }

      // Right Stick: Camera Look (Axes 2 = Yaw, 3 = Pitch)
      const rx = Math.abs(pad.axes[2] || 0) > deadzone ? pad.axes[2] : 0;
      const ry = Math.abs(pad.axes[3] || 0) > deadzone ? pad.axes[3] : 0;
      if (rx !== 0 || ry !== 0) {
        Player_Yaw -= rx * 2.4 * dt;
        Player_Pitch = Math.max(
          -Math.PI / 2 + 0.05,
          Math.min(Math.PI / 2 - 0.05, Player_Pitch - ry * 1.9 * dt)
        );
      }

      // Face Buttons (0=A/Cross, 1=B/Circle, 2=X/Square, 3=Y/Triangle)
      if (justPressed(0) && typeof isGrounded !== "undefined" && isGrounded) {
        velocityY = typeof JUMP_FORCE !== "undefined" ? JUMP_FORCE : 7.8;
        isGrounded = false;
      }
      if (justPressed(1) && typeof isCrouching !== "undefined") {
        isCrouching = !isCrouching;
      }
      if (justPressed(2)) {
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyR" }));
      }
      if (justPressed(3)) {
        if (typeof handlePlayerInteract === "function") handlePlayerInteract();
      }

      // Bumpers & Triggers (4=LB, 5=RB, 6=LT, 7=RT)
      if (justPressed(4)) {
        item_held = (item_held + 6) % 7;
        if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
        if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      }
      if (justPressed(5)) {
        item_held = (item_held + 1) % 7;
        if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
        if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      }
      if (justPressed(6)) {
        if (typeof triggerManualBlink === "function") triggerManualBlink();
      }

      // RT -> Fire / Melee / Use Held Item
      const rtVal = pad.buttons[7] ? pad.buttons[7].value : 0;
      if (rtVal > 0.35 || btnPressed(7)) {
        if (typeof fireCurrentWeapon === "function") fireCurrentWeapon();
        if (justPressed(7) && typeof performMeleeOrUseAction === "function") {
          performMeleeOrUseAction();
        }
      }

      // D-Pad (12=Up, 13=Down, 14=Left, 15=Right)
      if (justPressed(12)) {
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "Digit0" }));
      }
      if (justPressed(13)) {
        if (typeof window.dropHeldItem === "function") window.dropHeldItem();
      }
      if (justPressed(14)) {
        item_held = (item_held + 6) % 7;
        if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
        if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      }
      if (justPressed(15)) {
        item_held = (item_held + 1) % 7;
        if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
        if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      }
    }

    for (let i = 0; i < prevPadButtons.length; i++) {
      prevPadButtons[i] = btnPressed(i);
    }
  }

  // =========================================================
  // 4. VR MODE (WEBXR HEADSET OR STEREOSCOPIC SPLIT-SCREEN)
  // =========================================================
  let vrBanner = null;
  function setVRBanner(text) {
    if (!text) {
      if (vrBanner) vrBanner.style.display = "none";
      return;
    }
    if (!vrBanner) {
      vrBanner = document.createElement("div");
      vrBanner.style.cssText =
        "position:fixed;top:56px;right:14px;background:rgba(15,23,42,0.92);border:1px solid #a855f7;color:#e9d5ff;padding:6px 12px;border-radius:6px;font-family:monospace;font-size:11px;z-index:9600;";
      document.body.appendChild(vrBanner);
    }
    vrBanner.textContent = text;
    vrBanner.style.display = "block";
  }

  async function enableVRMode() {
    if (navigator.xr && typeof navigator.xr.isSessionSupported === "function") {
      try {
        const supported = await navigator.xr.isSessionSupported("immersive-vr");
        if (supported && renderer && renderer.xr) {
          renderer.xr.enabled = true;
          xrSession = await navigator.xr.requestSession("immersive-vr", {
            optionalFeatures: ["local-floor", "bounded-floor"]
          });
          await renderer.xr.setSession(xrSession);
          xrSession.addEventListener("end", () => {
            xrSession = null;
            renderer.xr.enabled = false;
            window.setPlatformMode("PC");
          });
          setVRBanner("🥽 WebXR Headset Active");
          return;
        }
      } catch (err) {
        console.warn("WebXR fallback to Stereoscopic Split-Screen:", err);
      }
    }
    setVRBanner("🥽 VR Split-Screen Active (Tilt phone, gamepad, or drag to look)");
  }

  function disableVRMode() {
    if (xrSession) {
      xrSession.end().catch(() => {});
      xrSession = null;
    }
    if (typeof renderer !== "undefined" && renderer) {
      if (renderer.xr) renderer.xr.enabled = false;
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
    }
    setVRBanner("");
  }

  window.addEventListener("deviceorientation", (e) => {
    if (platformMode !== "VR" || xrSession || e.beta === null || e.gamma === null) return;
    if (isAnyBlockingModalVisible()) return;
    const tiltTurn = THREE.MathUtils.degToRad(e.gamma || 0);
    if (Math.abs(tiltTurn) > 0.12) {
      Player_Yaw -= tiltTurn * 0.035;
    }
  });

  // =========================================================
  // 5. MODE SWITCHER CONTROLLER
  // =========================================================
  window.setPlatformMode = function (mode) {
    platformMode = mode;
    createPlatformCornerHUD();
    createMobileControlsUI();

    ["PC", "MOBILE", "CONTROLLER", "VR"].forEach((m) => {
      const btn = document.getElementById(`mode-btn-${m}`);
      if (!btn) return;
      const active = m === mode;
      btn.style.background = active ? "#38bdf8" : "#1e293b";
      btn.style.color = active ? "#090d16" : "#cbd5e1";
    });

    const mobileUI = document.getElementById("mobile-touch-controls");
    if (mobileUI) {
      mobileUI.style.display = mode === "MOBILE" || (mode === "VR" && !xrSession) ? "block" : "none";
    }

    if (mode !== "PC" && document.pointerLockElement) {
      document.exitPointerLock();
    }

    if (mode === "VR") {
      enableVRMode();
    } else {
      disableVRMode();
    }

    if (mode !== "CONTROLLER" && padBanner) {
      padBanner.style.display = "none";
    }

    if (typeof window.showStatusToast === "function") {
      window.showStatusToast(`Control Mode: ${mode}`, "#38bdf8");
    }
  };

  // =========================================================
  // 6. PER-FRAME HOOK (MOBILE JOYSTICK, GAMEPAD & VR STEREO)
  // =========================================================
  function updateMultiPlatformFrame(dt) {
    const blocked = isAnyBlockingModalVisible();

    // 1. Mobile Touch Joystick Movement
    if ((platformMode === "MOBILE" || platformMode === "VR") && !blocked) {
      const forward = -touchState.moveZ;
      const strafe = touchState.moveX;
      const mag = Math.hypot(forward, strafe);

      if (mag > 0.12) {
        const isSprinting = mag > 0.85 && !isCrouching && stamina > 5;
        const speed = isCrouching ? 2.1 : isSprinting ? 6.9 : 4.4;
        if (isSprinting) stamina = Math.max(0, stamina - 18 * dt);

        const sinY = Math.sin(Player_Yaw);
        const cosY = Math.cos(Player_Yaw);
        const moveX = (-sinY * forward + cosY * strafe) * speed * dt;
        const moveZ = (-cosY * forward - sinY * strafe) * speed * dt;

        if (typeof resolvePlayerCollisions === "function") {
          const resolved = resolvePlayerCollisions(Player_X + moveX, Player_Z + stepZ_safe(moveZ));
          Player_X = resolved.x;
          Player_Z = resolved.z;
        } else {
          Player_X += moveX;
          Player_Z += moveZ;
        }

        // Sync camera position immediately so movement is visible
        if (typeof camera !== "undefined" && camera) {
          const eyeH = typeof isCrouching !== "undefined" && isCrouching ? 1.05 : 1.68;
          camera.position.set(Player_X, Player_Y + eyeH, Player_Z);
        }
      }
    }

    // 2. Gamepad / Controller Polling
    if (platformMode === "CONTROLLER" || platformMode === "VR") {
      updateGamepadControls(dt);
    }

    // 3. Stereoscopic Side-by-Side Render for VR Fallback
    if (platformMode === "VR" && !xrSession && renderer && scene && camera) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const halfW = Math.floor(w / 2);
      const ipdOffset = 0.032;

      const rightVec = new THREE.Vector3(Math.cos(Player_Yaw), 0, -Math.sin(Player_Yaw));
      const basePos = camera.position.clone();

      renderer.setScissorTest(true);

      // Left Eye
      camera.aspect = halfW / h;
      camera.updateProjectionMatrix();
      camera.position.copy(basePos).addScaledVector(rightVec, -ipdOffset);
      renderer.setViewport(0, 0, halfW, h);
      renderer.setScissor(0, 0, halfW, h);
      renderer.render(scene, camera);

      // Right Eye
      camera.position.copy(basePos).addScaledVector(rightVec, ipdOffset);
      renderer.setViewport(halfW, 0, w - halfW, h);
      renderer.setScissor(halfW, 0, w - halfW, h);
      renderer.render(scene, camera);

      camera.position.copy(basePos);
      renderer.setScissorTest(false);
    }
  }

  function stepZ_safe(val) {
    return Number.isFinite(val) ? val : 0;
  }

  // Initialize HUD & auto-detect device on startup
  createPlatformCornerHUD();
  createMobileControlsUI();

  const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  window.setPlatformMode(isTouchDevice ? "MOBILE" : "PC");

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateMultiPlatformFrame);
  }
})();
/*=========================================================/
/====[ STANDALONE SCP MODULE: 173, 096, 049 & 457 ]========/
/=========================================================*/
(function () {
  "use strict";

  // =========================================================
  // 1. HIGH-POLY 3D SCP RIG BUILDERS
  // =========================================================

  function buildSCP173Rig() {
    const root = new THREE.Group();

    const texCanvas = document.createElement("canvas");
    texCanvas.width = 256;
    texCanvas.height = 256;
    const ctx = texCanvas.getContext("2d");
    ctx.fillStyle = "#c8b99e";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(68,64,60,0.12)" : "rgba(255,255,255,0.1)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
    const concreteTex = new THREE.CanvasTexture(texCanvas);

    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      color: 0xd6c7ae,
      roughness: 0.92,
      metalness: 0.05
    });
    const rebarMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6, metalness: 0.8 });
    const redPaintMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
    const greenPaintMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });

    const lowerTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.62, 20), concreteMat);
    lowerTorso.position.y = 0.88;
    const waistPinch = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.22, 20), concreteMat);
    waistPinch.position.y = 1.26;
    const upperTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.21, 0.48, 20), concreteMat);
    upperTorso.position.y = 1.56;
    root.add(lowerTorso, waistPinch, upperTorso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 20), concreteMat);
    head.scale.set(0.95, 1.18, 0.95);
    head.position.set(0, 2.04, 0.02);
    root.add(head);

    const eyeL = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 10, 18), greenPaintMat);
    eyeL.position.set(-0.10, 2.12, 0.28);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.10;

    const browMark = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.04), redPaintMat);
    browMark.position.set(0, 2.21, 0.27);
    const mouthRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 10, 18), redPaintMat);
    mouthRing.position.set(0, 1.94, 0.29);
    root.add(eyeL, eyeR, browMark, mouthRing);

    [
      [-0.08, 0.04, 0.12],
      [0.09, -0.03, -0.15],
      [0.0, 0.06, 0.05]
    ].forEach(([rx, rz, tilt]) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 8), rebarMat);
      bar.position.set(rx, 2.42, rz);
      bar.rotation.z = tilt;
      root.add(bar);
    });

    const buildArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.32, 1.66, 0);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.56, 14), concreteMat);
      arm.rotation.x = -Math.PI * 0.44;
      arm.rotation.z = side * -0.18;
      arm.position.set(side * 0.05, -0.05, 0.26);
      const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), concreteMat);
      handMesh.position.set(side * 0.09, -0.09, 0.53);
      shoulder.add(arm, handMesh);
      root.add(shoulder);
      return { shoulder, handMesh };
    };

    const buildLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.15, 0.60, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.60, 16), concreteMat);
      leg.position.y = -0.30;
      hip.add(leg);
      root.add(hip);
      return { hip };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return { root, head, torso: upperTorso, leftArm, rightArm, leftLeg, rightLeg };
  }

  function buildSCP096Rig() {
    const root = new THREE.Group();
    const paleSkinMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.78,
      metalness: 0.05
    });
    const ribMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 });
    const eyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const jawMat = new THREE.MeshBasicMaterial({ color: 0x450a0a });

    // Tall, emaciated skeletal torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.86, 0.20), paleSkinMat);
    torso.position.y = 1.48;
    root.add(torso);

    // Visible ribcage ridges
    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.035, 0.22), ribMat);
      rib.position.set(0, 1.32 + r * 0.12, 0);
      root.add(rib);
    }

    // Elongated head with wide hollow eyes & unhinged jaw
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.26), paleSkinMat);
    head.position.set(0, 2.12, 0.03);
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.02), eyeGlowMat);
    eyeL.position.set(-0.06, 2.17, 0.165);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.06;

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.05), jawMat);
    jaw.position.set(0, 1.98, 0.15);
    jaw.visible = false; // Opens wide when enraged!
    root.add(head, eyeL, eyeR, jaw);

    // Extremely long, thin arms reaching down to knees
    const buildArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.25, 1.85, 0);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 1.15, 12), paleSkinMat);
      arm.position.y = -0.56;
      const handMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.06), paleSkinMat);
      handMesh.position.y = -1.16;
      shoulder.add(arm, handMesh);
      root.add(shoulder);
      return { shoulder, handMesh };
    };

    // Long, spindly legs
    const buildLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.11, 1.05, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 1.05, 12), paleSkinMat);
      leg.position.y = -0.525;
      hip.add(leg);
      root.add(hip);
      return { hip };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return { root, head, torso, jaw, leftArm, rightArm, leftLeg, rightLeg };
  }

  function buildSCP049Rig() {
    const root = new THREE.Group();
    const robeMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.85, metalness: 0.1 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.2 });
    const maskMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.1 });
    const lensMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // Heavy Plague Doctor Cloak & Robes
    const lowerRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 0.95, 18), robeMat);
    lowerRobe.position.y = 0.55;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.65, 0.28), robeMat);
    torso.position.y = 1.28;
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), robeMat);
    hood.position.set(0, 1.76, -0.02);
    const shoulderMantle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 0.24, 18), leatherMat);
    shoulderMantle.position.y = 1.54;
    root.add(lowerRobe, torso, hood, shoulderMantle);

    // Ceramic Plague Doctor Mask + Curved Beak
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.28), maskMat);
    head.position.set(0, 1.74, 0.03);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.30, 14), maskMat);
    beak.rotation.x = Math.PI * 0.56;
    beak.position.set(0, 1.70, 0.28);

    const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 14), lensMat);
    eyeL.rotation.x = Math.PI / 2;
    eyeL.position.set(-0.07, 1.78, 0.17);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.07;
    root.add(head, beak, eyeL, eyeR);

    const buildArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.32, 1.50, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.56, 12), robeMat);
      sleeve.position.y = -0.26;
      const handMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.11), leatherMat);
      handMesh.position.y = -0.56;
      shoulder.add(sleeve, handMesh);
      root.add(shoulder);
      return { shoulder, handMesh };
    };

    const buildLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.13, 0.75, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.75, 12), leatherMat);
      leg.position.y = -0.375;
      hip.add(leg);
      root.add(hip);
      return { hip };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return { root, head, torso, leftArm, rightArm, leftLeg, rightLeg };
  }

  function buildSCP457Rig() {
    const root = new THREE.Group();
    const coreFlameMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const outerFlameMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.4,
      roughness: 0.4,
      transparent: true,
      opacity: 0.88
    });
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

    // Glowing Fire PointLight attached to SCP-457
    const fireLight = new THREE.PointLight(0xf97316, 2.4, 14);
    fireLight.position.set(0, 1.5, 0);
    root.add(fireLight);

    // Incandescent Humanoid Fire Body
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.26), outerFlameMat);
    torso.position.y = 1.15;
    const innerCore = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.14), coreFlameMat);
    innerCore.position.y = 1.15;
    root.add(torso, innerCore);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), outerFlameMat);
    head.position.y = 1.70;
    const crownFlame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12), emberMat);
    crownFlame.position.y = 1.98;
    root.add(head, crownFlame);

    const buildArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.33, 1.42, 0);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.58, 12), outerFlameMat);
      arm.position.y = -0.28;
      const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), coreFlameMat);
      handMesh.position.y = -0.58;
      shoulder.add(arm, handMesh);
      root.add(shoulder);
      return { shoulder, handMesh };
    };

    const buildLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.14, 0.80, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.065, 0.80, 12), outerFlameMat);
      leg.position.y = -0.40;
      hip.add(leg);
      root.add(hip);
      return { hip };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    return { root, head, torso, crownFlame, fireLight, leftArm, rightArm, leftLeg, rightLeg };
  }

  // =========================================================
  // 2. HOOK INTO window.spawnNPC FOR SCP-173, 096, 049, 457
  // =========================================================
  const SCP_BUILDERS = {
    scp173: { label: "SCP-173", health: 9999, build: buildSCP173Rig },
    scp096: { label: "SCP-096", health: 4500, build: buildSCP096Rig },
    scp049: { label: "SCP-049", health: 650, build: buildSCP049Rig },
    scp457: { label: "SCP-457", health: 800, build: buildSCP457Rig }
  };

  if (typeof window.spawnNPC === "function") {
    const prevSpawnNPC = window.spawnNPC;
    window.spawnNPC = function (roleKey, x, y, z, options = {}) {
      const normalized = String(roleKey || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const scpSpec = SCP_BUILDERS[normalized];
      if (!scpSpec) {
        return prevSpawnNPC.call(this, roleKey, x, y, z, options);
      }

      let px = x, py = y, pz = z, opts = options;
      if (typeof x === "object" && x !== null) {
        px = x.x || 0;
        py = x.y || 0;
        pz = x.z || 0;
        opts = y || {};
      }

      const rig = scpSpec.build();
      rig.root.position.set(px, py, pz);

      const npc = {
        id: opts.name || scpSpec.label,
        role: normalized,
        scpType: normalized,
        isSCP: true,
        group: rig.root,
        rig: rig,
        alertSprite: null,
        health: opts.health || scpSpec.health,
        maxHealth: opts.health || scpSpec.health,
        isDead: false,
        hostile: normalized === "scp457" || normalized === "scp049",
        stealthPacified: false,
        stealthTimer: 0,
        objective: "contain_breach",
        homePos: new THREE.Vector3(px, py, pz),
        targetPos: null,
        path: [],
        pathIndex: 0,
        repathTimer: 0,
        stuckTimer: 0,
        lastCheckPos: new THREE.Vector3(px, py, pz),
        walkPhase: 0,
        attackCooldown: 0,
        // SCP-173 state
        wasObservedLastFrame: false,
        // SCP-096 state: "docile" | "triggered" | "enraged"
        rageState: "docile",
        rageWindupTimer: 0,
        loot: []
      };

      mapContainer.add(rig.root);
      activeNPCs.push(npc);
      return npc;
    };
  }

  // =========================================================
  // 3. SHARED LINE-OF-SIGHT & MOVEMENT HELPERS
  // =========================================================
  const scpCheckRay = new THREE.Raycaster();
  scpCheckRay.isSCPLOS = true;
  const scpViewFrustum = new THREE.Frustum();
  const scpProjMatrix = new THREE.Matrix4();

  function hasClearVisualLOS(fromVec3, toVec3) {
    if (!Array.isArray(window.mapColliders) || window.mapColliders.length === 0) return true;
    const dir = new THREE.Vector3().subVectors(toVec3, fromVec3);
    const dist = dir.length();
    if (dist < 3.25) return true;

    scpCheckRay.set(fromVec3, dir.normalize());
    scpCheckRay.far = dist - 0.2;

    const opaqueWalls = [];
    for (let i = 0; i < window.mapColliders.length; i++) {
      const c = window.mapColliders[i];
      if (!c || (c.position && c.position.y < -2.0)) continue;
      const mats = Array.isArray(c.material) ? c.material : [c.material];
      if (mats.some((m) => m && (m.transparent || m.opacity < 0.9 || m.alphaTest > 0))) continue;
      const b = new THREE.Box3().setFromObject(c);
      if (b.max.y < 0.8 || b.min.y > 2.1) continue;
      opaqueWalls.push(c);
    }

    return scpCheckRay.intersectObjects(opaqueWalls, true).length === 0;
  }

  function isPlayerLookingAtSCP(npc, maxDist, minDot) {
    if (typeof isDead !== "undefined" && isDead) return false;
    const dx = npc.group.position.x - Player_X;
    const dz = npc.group.position.z - Player_Z;
    const dist = Math.hypot(dx, dz);
    if (dist > maxDist) return false;

      let inCameraView = false;
    if (typeof camera !== "undefined" && camera) {
      camera.updateMatrixWorld(true);
      camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      scpProjMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      scpViewFrustum.setFromProjectionMatrix(scpProjMatrix);
      const npcBox = new THREE.Box3().setFromObject(npc.group);
      npcBox.expandByScalar(0.25);
      inCameraView = scpViewFrustum.intersectsBox(npcBox);
    }

    if (!inCameraView) {
      const camForwardX = -Math.sin(Player_Yaw);
      const camForwardZ = -Math.cos(Player_Yaw);
      const dot = (camForwardX * dx + camForwardZ * dz) / (dist || 1);
      if (dot < minDot) return false;
    }

    const eyePos = new THREE.Vector3(Player_X, (typeof Player_Y !== "undefined" ? Player_Y : 0) + 1.55, Player_Z);
    const nx = npc.group.position.x;
    const ny = npc.group.position.y;
    const nz = npc.group.position.z;

    const targetPoints = [
      new THREE.Vector3(nx, ny + 1.95, nz),
      new THREE.Vector3(nx, ny + 1.25, nz),
      new THREE.Vector3(nx - 0.25, ny + 1.4, nz),
      new THREE.Vector3(nx + 0.25, ny + 1.4, nz),
      new THREE.Vector3(nx, ny + 1.4, nz - 0.25),
      new THREE.Vector3(nx, ny + 1.4, nz + 0.25)
    ];

    for (let i = 0; i < targetPoints.length; i++) {
      if (hasClearVisualLOS(eyePos, targetPoints[i])) {
        return true;
      }
    }
    return false;
  }

    function moveSCPAlongAStar(npc, goalPos, speed, dt) {
    const distToGoal = Math.hypot(goalPos.x - npc.group.position.x, goalPos.z - npc.group.position.z);
    if (distToGoal <= 1.25) return distToGoal;

    npc.repathTimer = Math.max(0, (npc.repathTimer || 0) - dt);
    if (npc.repathTimer <= 0 && typeof findAStarPath === "function") {
      npc.repathTimer = 0.3;
      npc.path = findAStarPath(npc.group.position, goalPos);
      npc.pathIndex = 0;
    }

    let moved = false;
    if (npc.path && npc.pathIndex < npc.path.length) {
      const wp = npc.path[npc.pathIndex];
      const dx = wp.x - npc.group.position.x;
      const dz = wp.z - npc.group.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.4) {
        npc.pathIndex++;
      } else {
        const step = Math.min(d, speed * dt);
        let nextX = npc.group.position.x + (dx / d) * step;
        let nextZ = npc.group.position.z + (dz / d) * step;
        if (typeof resolveNPCCollisions === "function") {
          const res = resolveNPCCollisions(npc, nextX, nextZ);
          nextX = res.x;
          nextZ = res.z;
        }
        npc.group.position.x = nextX;
        npc.group.position.z = nextZ;
        npc.group.rotation.y = Math.atan2(dx, dz);
        moved = true;
      }
    } else if (typeof hasLineOfSight === "function" && hasLineOfSight(npc.group.position, goalPos)) {
      // Only move directly if there is clear unobstructed Line of Sight (never walk through closed doors/walls!)
      const dx = goalPos.x - npc.group.position.x;
      const dz = goalPos.z - npc.group.position.z;
      const step = Math.min(distToGoal - 1.15, speed * dt);
      let nextX = npc.group.position.x + (dx / distToGoal) * step;
      let nextZ = npc.group.position.z + (dz / distToGoal) * step;
      if (typeof resolveNPCCollisions === "function") {
        const res = resolveNPCCollisions(npc, nextX, nextZ);
        nextX = res.x;
        nextZ = res.z;
      }
      npc.group.position.x = nextX;
      npc.group.position.z = nextZ;
      npc.group.rotation.y = Math.atan2(dx, dz);
      moved = true;
    }

    if (moved && npc.scpType !== "scp173" && npc.rig && npc.rig.leftLeg && npc.rig.rightLeg) {
      npc.walkPhase += dt * speed * 2.5;
      const swing = Math.sin(npc.walkPhase) * 0.55;
      npc.rig.leftLeg.hip.rotation.x = swing;
      npc.rig.rightLeg.hip.rotation.x = -swing;
    }

    return distToGoal;
  }

  // =========================================================
  // 4. INDIVIDUAL SCP AI BEHAVIORS (173, 096, 049, 457)
  // =========================================================

  // --- SCP-173: Freezes when watched; teleports/surges on blink or broken LOS ---
  function updateSCP173(npc, dt) {
    npc.hostile = false; // Override base human AI
    const blinkOverlay = document.getElementById("blink-overlay");
    const eyesClosed =
      (blinkOverlay && parseFloat(blinkOverlay.style.opacity || "0") > 0.4) ||
      (typeof blink_timer !== "undefined" && blink_timer <= 180);

    const playerWatching = !eyesClosed && isPlayerLookingAtSCP(npc, 34.0, 0.48);

    // Also check if any living human NPC is watching SCP-173
    let npcWatching = false;
    for (let i = 0; i < activeNPCs.length; i++) {
      const other = activeNPCs[i];
      if (!other || other === npc || other.isDead || other.isSCP || other.isZombie) continue;
      const dx = npc.group.position.x - other.group.position.x;
      const dz = npc.group.position.z - other.group.position.z;
      const d = Math.hypot(dx, dz);
      if (d <= 22.0) {
        const dot = (Math.sin(other.group.rotation.y) * dx + Math.cos(other.group.rotation.y) * dz) / (d || 1);
        if (dot > 0.55 && typeof hasLineOfSight === "function" && hasLineOfSight(other.group.position, npc.group.position)) {
          npcWatching = true;
          break;
        }
      }
    }

    if (playerWatching || npcWatching) {
      npc.wasObservedLastFrame = true;
      return;
    }

    if (npc.wasObservedLastFrame) {
      npc.wasObservedLastFrame = false;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("*Concrete scraping echoes nearby...*", "#f59e0b");
      }
    }

    const dist = moveSCPAlongAStar(npc, { x: Player_X, z: Player_Z }, 13.5, dt);
    if (dist <= 1.85 && npc.attackCooldown <= 0 && !isDead) {
      npc.attackCooldown = 1.5;
      health = 0;
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      if (typeof triggerPlayerDeath === "function") {
        triggerPlayerDeath("Neck snapped by SCP-173.");
      }
    }
  }

  // --- SCP-096: Docile until face is seen (unless wearing SCRAMBLE_goggles) ---
  function updateSCP096(npc, dt) {
    npc.hostile = false; // Override base human AI
    const wearingScramble =
      (typeof hotbar_items !== "undefined" && hotbar_items.includes("SCRAMBLE_goggles")) ||
      (typeof invetory !== "undefined" && invetory.includes("SCRAMBLE_goggles"));

    if (npc.rageState === "docile") {
      // Crouched weeping pose
      if (npc.rig.leftArm && npc.rig.rightArm) {
        npc.rig.leftArm.shoulder.rotation.x = -Math.PI * 0.72;
        npc.rig.rightArm.shoulder.rotation.x = -Math.PI * 0.72;
      }
      // Check if player looks at SCP-096's face without SCRAMBLE goggles
            if (!wearingScramble && isPlayerLookingAtSCP(npc, 28.0, 0.55)) {
        npc.rageState = "triggered";
        npc.rageWindupTimer = 4.5;
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("⚠️ YOU SAW SCP-096'S FACE! RUN!", "#ef4444");
        }
      }
      return;
    }

    if (npc.rageState === "triggered") {
      // Screaming & shaking windup before charging
      npc.rageWindupTimer -= dt;
      npc.group.position.x += (Math.random() - 0.5) * 0.08;
      if (npc.rig.jaw) npc.rig.jaw.visible = true;
      if (npc.rig.leftArm && npc.rig.rightArm) {
        npc.rig.leftArm.shoulder.rotation.x = -Math.PI * 0.85 + Math.sin(performance.now() * 0.03) * 0.25;
        npc.rig.rightArm.shoulder.rotation.x = -Math.PI * 0.85 - Math.sin(performance.now() * 0.03) * 0.25;
      }
      if (npc.rageWindupTimer <= 0) {
        npc.rageState = "enraged";
      }
      return;
    }

    // Enraged sprint charge (11.5 m/s)
    if (npc.rig.leftArm && npc.rig.rightArm) {
      npc.rig.leftArm.shoulder.rotation.x = -Math.PI * 0.45;
      npc.rig.rightArm.shoulder.rotation.x = -Math.PI * 0.45;
    }
    const dist = moveSCPAlongAStar(npc, { x: Player_X, z: Player_Z }, 11.5, dt);
    if (dist <= 1.9 && npc.attackCooldown <= 0 && !isDead) {
      npc.attackCooldown = 1.2;
      health = 0;
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      if (typeof triggerPlayerDeath === "function") {
        triggerPlayerDeath("Eliminated by SCP-096.");
      }
    }
  }

  // --- SCP-049: Stalks targets, kills on touch, and resurrects dead NPCs as zombies ---
  function updateSCP049(npc, dt) {
    npc.hostile = false; // Override base human AI

    // Check if there is a nearby dead human NPC to resurrect into an SCP-049-2 zombie
    let corpse = null;
    let bestCorpseDist = 14.0;
    for (let i = 0; i < activeNPCs.length; i++) {
      const other = activeNPCs[i];
      if (!other || other === npc || !other.isDead || other.isSCP || other.resurrectedBy049) continue;
      const d = Math.hypot(other.group.position.x - npc.group.position.x, other.group.position.z - npc.group.position.z);
      if (d < bestCorpseDist) {
        bestCorpseDist = d;
        corpse = other;
      }
    }

    if (corpse) {
      const d = moveSCPAlongAStar(npc, corpse.group.position, 3.1, dt);
      if (d <= 1.65) {
        corpse.resurrectedBy049 = true;
        corpse.isDead = false;
        corpse.isZombie = true;
        corpse.hostile = true;
        corpse.health = 120;
        corpse.group.rotation.z = 0;
        corpse.group.position.y = 0;
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(`🩺 SCP-049 cured ${corpse.id} into SCP-049-2!`, "#a855f7");
        }
      }
      return;
    }

    // Otherwise pursue the player with outstretched hand
    if (npc.rig.rightArm) {
      npc.rig.rightArm.shoulder.rotation.x = -Math.PI * 0.42;
    }
    const dist = moveSCPAlongAStar(npc, { x: Player_X, z: Player_Z }, 3.4, dt);
    if (dist <= 1.75 && npc.attackCooldown <= 0 && !isDead) {
      npc.attackCooldown = 1.5;
      health = 0;
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      if (typeof triggerPlayerDeath === "function") {
        triggerPlayerDeath("Cured of the Pestilence by SCP-049.");
      }
    }
  }

  // --- SCP-457: Burning Man with thermal aura damage & ignition ---
  function updateSCP457(npc, dt) {
    npc.hostile = false; // Override base human AI

    // Flicker flame light & crown
    if (npc.rig.fireLight) {
      npc.rig.fireLight.intensity = 2.1 + Math.sin(performance.now() * 0.025) * 0.5;
    }
    if (npc.rig.crownFlame) {
      npc.rig.crownFlame.scale.y = 0.85 + Math.sin(performance.now() * 0.03) * 0.25;
    }

    const dist = moveSCPAlongAStar(npc, { x: Player_X, z: Player_Z }, 3.6, dt);

    // Thermal aura burns player within 3.8 meters
    if (dist <= 3.8 && !isDead) {
      health = Math.max(0, health - 14 * dt);
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      if (health <= 0 && typeof triggerPlayerDeath === "function") {
        triggerPlayerDeath("Incinerated by SCP-457.");
      }
    }
  }

  // =========================================================
  // 5. PER-FRAME ENGINE HOOK
  // =========================================================
  function updateAllSCPs(dt) {
    if (!Array.isArray(activeNPCs)) return;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || !npc.isSCP || npc.isDead) continue;

      npc.attackCooldown = Math.max(0, (npc.attackCooldown || 0) - dt);

      switch (npc.scpType) {
        case "scp173":
          updateSCP173(npc, dt);
          break;
        case "scp096":
          updateSCP096(npc, dt);
          break;
        case "scp049":
          updateSCP049(npc, dt);
          break;
        case "scp457":
          updateSCP457(npc, dt);
          break;
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
      // =========================================================
  // PERSISTENT CROSS-SECTOR SCP PURSUIT & 096 RAGE STATE
  // =========================================================
  window.scp096GlobalEnraged = false;
  const pendingSCPTransfers = [];

  if (typeof window.SwitchSector === "function") {
    const origSwitchSector = window.SwitchSector;
    window.SwitchSector = function (targetMap, x, y, z, yaw) {
      if (Array.isArray(activeNPCs)) {
        for (let i = 0; i < activeNPCs.length; i++) {
          const npc = activeNPCs[i];
          if (!npc || !npc.isSCP || npc.isDead) continue;

          // Only transfer SCPs that are actively hunting (096 must be triggered/enraged)
          if (npc.scpType === "scp096" && npc.rageState === "docile") continue;

          const dist = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
          if (dist > 38.0) continue;

          const speed = npc.scpType === "scp096" ? 11.5 : npc.scpType === "scp173" ? 13.5 : 4.5;
          pendingSCPTransfers.push({
            scpType: npc.scpType,
            name: npc.id,
            health: npc.health,
            maxHealth: npc.maxHealth,
            rageState: npc.rageState || "enraged",
            eta: Math.max(2.0, dist / speed + 2.0)
          });
        }
      }
      return origSwitchSector.apply(this, arguments);
    };
    window.switchMap = window.SwitchSector;
    window.SwitchMap = window.SwitchSector;
  }

  // Inside updateAllSCPs(dt), count down pendingSCPTransfers and spawn them enraged:
    function updatePendingSCPTransfers(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    for (let i = pendingSCPTransfers.length - 1; i >= 0; i--) {
      const p = pendingSCPTransfers[i];
      p.eta -= dt;
      if (p.eta <= 0) {
        pendingSCPTransfers.splice(i, 1);
        const spawned = window.spawnNPC(p.scpType, Player_X, 0.05, Player_Z, {
          name: p.name,
          health: p.health
        });
        if (spawned) {
          spawned.maxHealth = p.maxHealth;
          if (p.scpType === "scp096") {
            spawned.rageState = p.rageState === "docile" ? "enraged" : p.rageState;
            if (spawned.rig && spawned.rig.jaw) spawned.rig.jaw.visible = true;
          }
          if (typeof window.showStatusToast === "function") {
            window.showStatusToast(`⚠️ ${p.name} breached through the blast door behind you!`, "#ef4444");
          }
        }
      }
    }
  }

  window.registerEngineFrameHook(function (dt) {
    updatePendingSCPTransfers(dt);
    updateAllSCPs(dt);
  });
  }
})();
/*=========================================================/
/====[ SETTINGS GEAR MENU & PERFORMANCE OPTIMIZATION ]=====/
/=========================================================*/
(function () {
  "use strict";

  const SETTINGS_KEY = "scp_cf_settings_v1";

  // Global settings object accessible anywhere in your game & map scripts
  window.gameSettings = {
    sfxVolume: 0.75,     // 0.0 to 1.0
    jumpScares: true,    // true | false
    qualityLevel: 3,     // 1 (Low/Off) to 5 (Ultra)
    simDistance: 35,     // 10m to 80m simulation & entity render radius
    expandedPack: false  // true | false (locked mid-run once active; requires death/respawn to turn off)
  };

  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (saved && typeof saved === "object") {
      Object.assign(window.gameSettings, saved);
    }
  } catch (e) {
    console.warn("Could not load settings:", e);
  }

  function saveGameSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(window.gameSettings));
    } catch (e) {}
  }

  // =========================================================
  // EXPANDED PACK STATE (Civilian, window.outside(), & Setting)
  // =========================================================
  let isOutside = false;

  function syncExpandedPackState() {
    const shouldBeActive =
      !!window.gameSettings.expandedPack ||
      isOutside ||
      (typeof Player !== "undefined" && Player === "civilian");

    if (typeof expanded_pack !== "undefined") {
      // Once enabled during an active life, it stays locked ON until death/respawn
      if (typeof isDead !== "undefined" && !isDead && expanded_pack && !shouldBeActive) {
        return;
      }
      expanded_pack = shouldBeActive;
    }
  }

  window.outside = function (state = true) {
    isOutside = !!state;
    syncExpandedPackState();
    if (typeof expanded_pack !== "undefined" && expanded_pack && typeof window.showStatusToast === "function") {
      window.showStatusToast("🎒 Expanded Survival active (Hunger & Thirst enabled).", "#f59e0b");
    }
  };

  // =========================================================
  // 1. DIRTY-CHECKED HUD (Eliminates 60fps DOM Rebuilds)
  // =========================================================
  let lastHudSnapshot = "";
  let lastHotbarSnapshot = "";

  if (typeof updatePlayerHUD === "function") {
    const origUpdateHUD = updatePlayerHUD;
    let hudInitialized = false;

    window.updatePlayerHUD = function () {
      if (!hudInitialized) {
        origUpdateHUD();
        hudInitialized = true;
      }

      syncExpandedPackState();

      // Inject Hunger & Thirst bars into #hud-bottom-left once
      const bottomLeft = document.getElementById("hud-bottom-left");
      if (bottomLeft && !document.getElementById("hud-survival-bars")) {
        const survivalDiv = document.createElement("div");
        survivalDiv.id = "hud-survival-bars";
        survivalDiv.style.cssText = "display:none;margin-top:6px;";
        survivalDiv.innerHTML = `
          <div>HUNGER: <span id="hud-hunger-val">100</span></div>
          <div style="background:#1e293b;height:6px;border-radius:4px;margin:3px 0 6px;"><div id="hud-hunger-bar" style="background:#f97316;height:100%;width:100%;border-radius:4px;"></div></div>
          <div>THIRST: <span id="hud-thirst-val">100</span></div>
          <div style="background:#1e293b;height:6px;border-radius:4px;margin:3px 0;"><div id="hud-thirst-bar" style="background:#0ea5e9;height:100%;width:100%;border-radius:4px;"></div></div>
        `;
        const effectsEl = document.getElementById("hud-effects-list");
        if (effectsEl) bottomLeft.insertBefore(survivalDiv, effectsEl);
        else bottomLeft.appendChild(survivalDiv);
      }

      const hpInt = Math.ceil(health);
      const stamInt = Math.ceil(stamina);
      const hungerInt = typeof hunger !== "undefined" ? Math.ceil(hunger) : 100;
      const thirstInt = typeof thirst !== "undefined" ? Math.ceil(thirst) : 100;
      const packOn = typeof expanded_pack !== "undefined" && !!expanded_pack;
      const blinkTenths = (Math.max(0, blink_timer) / 1000).toFixed(1);
      const effectsKey = active_effects
        .map((e) => (e.name === "Scp008" ? `008_${e.stage}` : `${e.name}_${Math.ceil(e.duration)}`))
        .join(",");
      const topKey = `${Player}_${saveData.level}_${saveData.xp}_${current_map}`;

      // Only update stat bars & text if a displayed value actually changed
      const hudKey = `${topKey}|${hpInt}|${stamInt}|${blinkTenths}|${effectsKey}|${packOn}|${hungerInt}|${thirstInt}`;
      if (hudKey !== lastHudSnapshot) {
        lastHudSnapshot = hudKey;

        const topLeft = document.getElementById("hud-top-left");
        if (topLeft) {
          topLeft.textContent = `ROLE: ${Player} | LVL ${saveData.level} (${saveData.xp} XP) | SECTOR: ${current_map} | [E] Interact [T] Chat [G] Drop [I] Bag`;
        }
        const hpVal = document.getElementById("hud-hp-val");
        const hpBar = document.getElementById("hud-hp-bar");
        if (hpVal && hpBar) {
          hpVal.textContent = hpInt;
          hpBar.style.width = `${Math.max(0, Math.min(100, health))}%`;
          hpBar.style.background = health > 50 ? "#22c55e" : health > 25 ? "#f59e0b" : "#ef4444";
        }
        const stamVal = document.getElementById("hud-stam-val");
        const stamBar = document.getElementById("hud-stam-bar");
        if (stamVal && stamBar) {
          stamVal.textContent = stamInt;
          stamBar.style.width = `${Math.max(0, Math.min(100, stamina))}%`;
        }
        const blinkVal = document.getElementById("hud-blink-val");
        const blinkBar = document.getElementById("hud-blink-bar");
        if (blinkVal && blinkBar) {
          blinkVal.textContent = `${blinkTenths}s`;
          blinkBar.style.width = `${Math.max(0, Math.min(100, (blink_timer / 6000) * 100))}%`;
        }
        const survWrap = document.getElementById("hud-survival-bars");
        if (survWrap) {
          survWrap.style.display = packOn ? "block" : "none";
          if (packOn) {
            const hVal = document.getElementById("hud-hunger-val");
            const hBar = document.getElementById("hud-hunger-bar");
            const tVal = document.getElementById("hud-thirst-val");
            const tBar = document.getElementById("hud-thirst-bar");
            if (hVal && hBar) {
              hVal.textContent = hungerInt;
              hBar.style.width = `${Math.max(0, Math.min(100, hungerInt))}%`;
            }
            if (tVal && tBar) {
              tVal.textContent = thirstInt;
              tBar.style.width = `${Math.max(0, Math.min(100, thirstInt))}%`;
            }
          }
        }
        const efList = document.getElementById("hud-effects-list");
        if (efList) {
          efList.textContent = active_effects
            .map((e) => (e.name === "Scp008" ? `SCP-008 [Stage ${e.stage}]` : `${e.name} (${Math.ceil(e.duration)}s)`))
            .join(" | ");
        }
      }

      // Only rebuild hotbar HTML when items or selected slot change
      const hotbarKey = `${item_held}|${hotbar_items.join(",")}`;
      if (hotbarKey !== lastHotbarSnapshot) {
        lastHotbarSnapshot = hotbarKey;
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
    };
  }

  // =========================================================
  // 2. SAFE 15HZ LINE-OF-SIGHT RAYCAST THROTTLE
  // =========================================================
  const losResultCache = new Map();
  const LOS_CHECK_INTERVAL_MS = 1000 / 15; // 15 checks per second

  if (typeof THREE !== "undefined" && THREE.Raycaster && THREE.Raycaster.prototype.intersectObjects) {
    const origIntersectObjects = THREE.Raycaster.prototype.intersectObjects;
    THREE.Raycaster.prototype.intersectObjects = function (objects, recursive, optionalTarget) {
      // Only throttle mid-range NPC Line-of-Sight checks (far between 4.5 and 36), never gunshots or E-interact
            // Only throttle mid-range NPC Line-of-Sight checks (far between 4.5 and 36), never SCP vision, gunshots, or E-interact
      if (
        !this.isSCPLOS &&
        !optionalTarget &&
        this.far > 4.5 &&
        this.far <= 36.0 &&
        Array.isArray(objects) &&
        objects.length > 4
      ) {
        const o = this.ray.origin;
        const d = this.ray.direction;
        const cacheKey = `${o.x.toFixed(1)},${o.z.toFixed(1)}>${d.x.toFixed(2)},${d.z.toFixed(2)}@${this.far.toFixed(0)}`;
        const now = performance.now();
        const entry = losResultCache.get(cacheKey);
        if (entry && now - entry.time < LOS_CHECK_INTERVAL_MS) {
          return entry.hits;
        }
        const hits = origIntersectObjects.call(this, objects, recursive, optionalTarget);
        if (losResultCache.size > 250) losResultCache.clear();
        losResultCache.set(cacheKey, { time: now, hits: hits });
        return hits;
      }
      return origIntersectObjects.call(this, objects, recursive, optionalTarget);
    };
  }

  // =========================================================
  // 3. WEB AUDIO SFX ENGINE (Footsteps, Gunshots, Jump Scares)
  // =========================================================
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  window.playGameSound = function (type, volumeMult = 1.0) {
    const masterVol = (window.gameSettings.sfxVolume || 0) * volumeMult;
    if (masterVol <= 0.01) return;

    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === "footstep") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(115 + Math.random() * 25, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.09);
      gain.gain.setValueAtTime(masterVol * 0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "gunshot" || type === "deagle" || type === "P90" || type === "glock16") {
      const duration = type === "deagle" ? 0.26 : type === "P90" ? 0.13 : 0.18;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(type === "deagle" ? 1800 : 2600, now);
      filter.frequency.exponentialRampToValueAtTime(280, now + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(masterVol * (type === "deagle" ? 0.65 : 0.45), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } else if (type === "melee") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.11);
      gain.gain.setValueAtTime(masterVol * 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === "jumpscare") {
      if (!window.gameSettings.jumpScares) return;
      [140, 149, 440, 622].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 0.72, now + 0.55);
        gain.gain.setValueAtTime(masterVol * 0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.62);
      });
    }
  };

  window.triggerJumpScare = function (flashColor = "rgba(220,38,38,0.45)") {
    if (!window.gameSettings.jumpScares) return;
    window.playGameSound("jumpscare", 1.0);

    let flash = document.getElementById("jumpscare-flash-overlay");
    if (!flash) {
      flash = document.createElement("div");
      flash.id = "jumpscare-flash-overlay";
      flash.style.cssText =
        "position:fixed;inset:0;pointer-events:none;z-index:9750;opacity:0;transition:opacity 0.12s;";
      document.body.appendChild(flash);
    }
    flash.style.background = flashColor;
    flash.style.opacity = "1";
    setTimeout(() => {
      flash.style.opacity = "0";
    }, 180);
  };

  window.addEventListener("mousedown", (e) => {
    if (e.button === 0 && typeof canvas !== "undefined" && document.pointerLockElement === canvas) {
      const item = typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
        ? hotbar_items[item_held]
        : null;
      if (item === "glock16" || item === "deagle" || item === "P90") {
        window.playGameSound(item);
      } else {
        window.playGameSound("melee");
      }
    }
  });

  if (typeof window.showStatusToast === "function") {
    const origToast = window.showStatusToast;
    window.showStatusToast = function (msg, color) {
      if (
        typeof msg === "string" &&
        (msg.includes("SAW SCP-096") || msg.includes("Concrete scraping") || msg.includes("breached through"))
      ) {
        window.triggerJumpScare();
      }
      return origToast.apply(this, arguments);
    };
  }

  // =========================================================
  // 4. QUALITY / PERFORMANCE PRESETS (1 TO 5)
  // =========================================================
  const QUALITY_PRESETS = {
    1: {
      name: "1 - Potato (Max FPS)",
      desc: "Shadows: OFF | Pixel Ratio: 0.65x | Short View Distance",
      shadowsEnabled: false,
      shadowType: THREE.BasicShadowMap,
      mapSize: 512,
      shadowInterval: 999,
      pixelRatio: 0.65,
      fogDensity: 0.024,
      itemShadows: false
    },
    2: {
      name: "2 - Low (Rough Shadows)",
      desc: "Shadows: Basic (Hard Edges, 512px, Static) | Ratio: 0.9x",
      shadowsEnabled: true,
      shadowType: THREE.BasicShadowMap,
      mapSize: 512,
      shadowInterval: 999,
      pixelRatio: 0.9,
      fogDensity: 0.018,
      itemShadows: false
    },
    3: {
      name: "3 - Medium (Balanced)",
      desc: "Shadows: PCF Medium (1024px, 10fps) | Ratio: 1.15x",
      shadowsEnabled: true,
      shadowType: THREE.PCFShadowMap,
      mapSize: 1024,
      shadowInterval: 0.1,
      pixelRatio: 1.15,
      fogDensity: 0.014,
      itemShadows: false
    },
    4: {
      name: "4 - High (Soft Shadows)",
      desc: "Shadows: PCFSoft (1024px, 20fps) | Ratio: 1.35x",
      shadowsEnabled: true,
      shadowType: THREE.PCFSoftShadowMap,
      mapSize: 1024,
      shadowInterval: 0.05,
      pixelRatio: 1.35,
      fogDensity: 0.012,
      itemShadows: true
    },
    5: {
      name: "5 - Ultra (Full Quality)",
      desc: "Shadows: PCFSoft (2048px, Real-time) | Ratio: 1.5x",
      shadowsEnabled: true,
      shadowType: THREE.PCFSoftShadowMap,
      mapSize: 2048,
      shadowInterval: 0,
      pixelRatio: 1.5,
      fogDensity: 0.01,
      itemShadows: true
    }
  };

  let currentShadowInterval = 0.1;
  let shadowRefreshTimer = 0;

  window.applyQualityPreset = function (level) {
    const lvl = Math.max(1, Math.min(5, Number(level) || 3));
    window.gameSettings.qualityLevel = lvl;
    const preset = QUALITY_PRESETS[lvl];
    currentShadowInterval = preset.shadowInterval;

    if (typeof renderer !== "undefined" && renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatio));
      renderer.shadowMap.enabled = preset.shadowsEnabled;
      renderer.shadowMap.type = preset.shadowType;
      renderer.shadowMap.autoUpdate = preset.shadowsEnabled && preset.shadowInterval === 0;
      renderer.shadowMap.needsUpdate = true;
    }

    if (typeof camera !== "undefined" && camera) {
      const simDist = Math.max(10, Math.min(80, Number(window.gameSettings.simDistance) || 35));
      camera.far = Math.max(simDist + 18, lvl === 1 ? 45 : 160);
      camera.updateProjectionMatrix();
    }

    if (typeof scene !== "undefined" && scene) {
      if (scene.fog && scene.fog.isFogExp2) {
        scene.fog.density = preset.fogDensity;
      }
      scene.traverse((obj) => {
        if (obj.isLight && obj.shadow) {
          obj.castShadow = preset.shadowsEnabled;
          if (obj.shadow.mapSize.width !== preset.mapSize) {
            obj.shadow.mapSize.set(preset.mapSize, preset.mapSize);
            if (obj.shadow.map) {
              obj.shadow.map.dispose();
              obj.shadow.map = null;
            }
          }
        }
        if (obj.userData && obj.userData.isWorldItem) {
          obj.traverse((child) => {
            if (child.isMesh) child.castShadow = preset.itemShadows;
          });
        }
      });
    }

    saveGameSettings();
  };

  // =========================================================
  // 5. SIMULATION DISTANCE CULLING (NPCs, Items & Distant Props)
  // =========================================================
  const suspendedNPCs = [];
  let simCullTimer = 0;

  function updateSimulationDistance(dt) {
    if (typeof Player_X === "undefined" || typeof Player_Z === "undefined") return;
    simCullTimer += dt;
    if (simCullTimer < 0.25) return;
    simCullTimer = 0;

    const maxDist = Math.max(10, Math.min(80, Number(window.gameSettings.simDistance) || 35));
    const maxDistSq = maxDist * maxDist;
    const wakeDistSq = (maxDist * 0.92) * (maxDist * 0.92);

    if (Array.isArray(activeNPCs)) {
      for (let i = activeNPCs.length - 1; i >= 0; i--) {
        const npc = activeNPCs[i];
        if (!npc || !npc.group) continue;

        const isActivePursuer =
          npc.hostile ||
          npc.isFollowingPlayer ||
          npc.timedFollowTimer > 0 ||
          (npc.isSCP && npc.scpType === "scp096" && npc.rageState !== "docile");

        if (isActivePursuer) {
          npc.group.visible = true;
          continue;
        }

        const dx = npc.group.position.x - Player_X;
        const dz = npc.group.position.z - Player_Z;
        const dSq = dx * dx + dz * dz;

        if (dSq > maxDistSq) {
          npc.group.visible = false;
          suspendedNPCs.push(npc);
          activeNPCs.splice(i, 1);
        } else {
          npc.group.visible = true;
        }
      }
    }

    for (let i = suspendedNPCs.length - 1; i >= 0; i--) {
      const npc = suspendedNPCs[i];
      if (!npc || !npc.group || !npc.group.parent) {
        suspendedNPCs.splice(i, 1);
        continue;
      }

      const dx = npc.group.position.x - Player_X;
      const dz = npc.group.position.z - Player_Z;
      if (dx * dx + dz * dz <= wakeDistSq) {
        npc.group.visible = true;
        activeNPCs.push(npc);
        suspendedNPCs.splice(i, 1);
      }
    }

    if (Array.isArray(window.worldItems)) {
      for (let i = 0; i < window.worldItems.length; i++) {
        const item = window.worldItems[i];
        if (!item) continue;
        const dx = item.position.x - Player_X;
        const dz = item.position.z - Player_Z;
        item.visible = dx * dx + dz * dz <= maxDistSq;
      }
    }
  }

  // =========================================================
  // 6. GEAR BUTTON NEXT TO CONTROLS MENU & SETTINGS MODAL
  // =========================================================
  function injectGearButtonAndModal() {
    const cornerBar = document.getElementById("platform-corner-bar");
    if (cornerBar && !document.getElementById("settings-gear-btn")) {
      const gearBtn = document.createElement("button");
      gearBtn.id = "settings-gear-btn";
      gearBtn.title = "Game Settings";
      gearBtn.innerHTML = "⚙️";
      gearBtn.style.cssText =
        "padding:4px 9px;margin-left:4px;border-radius:5px;border:1px solid #38bdf8;background:#0f172a;color:#f8fafc;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;";
      gearBtn.onclick = (e) => {
        e.stopPropagation();
        window.toggleSettingsModal();
      };
      cornerBar.appendChild(gearBtn);
    }

    if (document.getElementById("game-settings-modal")) return;

    const modal = document.createElement("div");
    modal.id = "game-settings-modal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.78);display:none;align-items:center;justify-content:center;z-index:9901;font-family:monospace;";

    modal.innerHTML = `
      <div style="background:#0f172a;border:2px solid #38bdf8;border-radius:12px;padding:20px;width:410px;max-width:92vw;color:#f8fafc;box-shadow:0 12px 32px rgba(0,0,0,0.65);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid #1e293b;padding-bottom:10px;">
          <strong style="color:#38bdf8;font-size:15px;">⚙️ FACILITY SETTINGS</strong>
          <button id="close-settings-btn" style="background:#ef4444;color:#fff;border:none;border-radius:5px;padding:3px 9px;font-weight:bold;cursor:pointer;">X</button>
        </div>

        <!-- 1. Sound Effects Volume Slider -->
        <div style="margin-bottom:12px;background:#1e293b;padding:11px;border-radius:8px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
            <label for="set-sfx-slider" style="font-weight:bold;color:#e2e8f0;">🔊 Sound Volume (Steps & Guns)</label>
            <span id="set-sfx-label" style="color:#38bdf8;font-weight:bold;">75%</span>
          </div>
          <input id="set-sfx-slider" type="range" min="0" max="100" value="75" style="width:100%;accent-color:#38bdf8;cursor:pointer;" />
          <div style="display:flex;gap:6px;margin-top:8px;">
            <button id="test-step-btn" style="flex:1;background:#0f172a;color:#cbd5e1;border:1px solid #475569;padding:4px;border-radius:4px;font-size:11px;cursor:pointer;">Test Step</button>
            <button id="test-gun-btn" style="flex:1;background:#0f172a;color:#cbd5e1;border:1px solid #475569;padding:4px;border-radius:4px;font-size:11px;cursor:pointer;">Test Gunshot</button>
          </div>
        </div>

        <!-- 2. Jump Scare Toggle -->
        <div style="margin-bottom:12px;background:#1e293b;padding:11px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-weight:bold;color:#e2e8f0;">👻 Jump Scares</div>
            <div style="font-size:11px;color:#94a3b8;">SCP-173 / SCP-096 audio & screen flashes</div>
          </div>
          <button id="set-jumpscare-btn" style="padding:6px 14px;border-radius:6px;border:none;font-weight:bold;cursor:pointer;font-family:monospace;">ON</button>
        </div>

        <!-- 3. Expanded Pack Toggle (Locked mid-run once active; must die to turn off) -->
        <div style="margin-bottom:12px;background:#1e293b;padding:11px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-weight:bold;color:#e2e8f0;">🎒 Expanded Pack</div>
            <div id="set-expanded-desc" style="font-size:11px;color:#94a3b8;">Hunger & Thirst survival (must die to turn off)</div>
          </div>
          <button id="set-expanded-btn" style="padding:6px 14px;border-radius:6px;border:none;font-weight:bold;cursor:pointer;font-family:monospace;">OFF</button>
        </div>

        <!-- 4. Simulation Distance Slider (10m - 80m) -->
        <div style="margin-bottom:12px;background:#1e293b;padding:11px;border-radius:8px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
            <label for="set-sim-slider" style="font-weight:bold;color:#e2e8f0;">📡 Simulation Distance</label>
            <span id="set-sim-label" style="color:#f59e0b;font-weight:bold;">35m</span>
          </div>
          <input id="set-sim-slider" type="range" min="10" max="80" step="5" value="35" style="width:100%;accent-color:#f59e0b;cursor:pointer;" />
          <div style="font-size:11px;color:#94a3b8;margin-top:5px;">Freezes & hides idle NPCs/items beyond this radius for higher FPS</div>
        </div>

        <!-- 5. Quality / Performance Slider (1-5) -->
        <div style="margin-bottom:4px;background:#1e293b;padding:11px;border-radius:8px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
            <label for="set-qual-slider" style="font-weight:bold;color:#e2e8f0;">🖥️ Quality / Performance</label>
            <span id="set-qual-label" style="color:#22c55e;font-weight:bold;">3 - Medium</span>
          </div>
          <input id="set-qual-slider" type="range" min="1" max="5" step="1" value="3" style="width:100%;accent-color:#22c55e;cursor:pointer;" />
          <div id="set-qual-desc" style="font-size:11px;color:#94a3b8;margin-top:6px;"></div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const sfxSlider = modal.querySelector("#set-sfx-slider");
    const sfxLabel = modal.querySelector("#set-sfx-label");
    const jsBtn = modal.querySelector("#set-jumpscare-btn");
    const expBtn = modal.querySelector("#set-expanded-btn");
    const expDesc = modal.querySelector("#set-expanded-desc");
    const simSlider = modal.querySelector("#set-sim-slider");
    const simLabel = modal.querySelector("#set-sim-label");
    const qualSlider = modal.querySelector("#set-qual-slider");
    const qualLabel = modal.querySelector("#set-qual-label");
    const qualDesc = modal.querySelector("#set-qual-desc");

    const syncModalUI = () => {
      const pct = Math.round((window.gameSettings.sfxVolume || 0) * 100);
      sfxSlider.value = pct;
      sfxLabel.textContent = `${pct}%`;

      const jsOn = !!window.gameSettings.jumpScares;
      jsBtn.textContent = jsOn ? "ON" : "OFF";
      jsBtn.style.background = jsOn ? "#22c55e" : "#475569";
      jsBtn.style.color = jsOn ? "#052e16" : "#f8fafc";

      const alive = typeof isDead !== "undefined" && !isDead;
      const runActive = typeof expanded_pack !== "undefined" && !!expanded_pack;
      const expSettingOn = !!window.gameSettings.expandedPack;
      const lockedMidRun = alive && (runActive || expSettingOn);

      expBtn.textContent = lockedMidRun ? "ON (LOCKED)" : expSettingOn ? "ON" : "OFF";
      expBtn.style.background = expSettingOn || runActive ? "#f59e0b" : "#475569";
      expBtn.style.color = expSettingOn || runActive ? "#0f172a" : "#f8fafc";
      expBtn.style.opacity = lockedMidRun ? "0.7" : "1";
      expBtn.style.cursor = lockedMidRun ? "not-allowed" : "pointer";
      expDesc.textContent = lockedMidRun
        ? "Active this run — must die to turn off"
        : "Hunger & Thirst survival (must die to turn off)";

      const simDist = Math.max(10, Math.min(80, Number(window.gameSettings.simDistance) || 35));
      simSlider.value = simDist;
      simLabel.textContent = `${simDist}m`;

      const lvl = window.gameSettings.qualityLevel || 3;
      const preset = QUALITY_PRESETS[lvl];
      qualSlider.value = lvl;
      qualLabel.textContent = preset.name;
      qualDesc.textContent = preset.desc;
    };

    sfxSlider.oninput = () => {
      window.gameSettings.sfxVolume = Number(sfxSlider.value) / 100;
      sfxLabel.textContent = `${sfxSlider.value}%`;
      saveGameSettings();
    };

    modal.querySelector("#test-step-btn").onclick = () => window.playGameSound("footstep");
    modal.querySelector("#test-gun-btn").onclick = () => window.playGameSound("deagle");

    jsBtn.onclick = () => {
      window.gameSettings.jumpScares = !window.gameSettings.jumpScares;
      saveGameSettings();
      syncModalUI();
    };

    expBtn.onclick = () => {
      const alive = typeof isDead !== "undefined" && !isDead;
      const currentlyActive =
        !!window.gameSettings.expandedPack || (typeof expanded_pack !== "undefined" && !!expanded_pack);

      if (currentlyActive && alive) {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("⚠️ Expanded Pack cannot be turned off mid-run! Die to disable.", "#ef4444");
        }
        return;
      }

      window.gameSettings.expandedPack = !window.gameSettings.expandedPack;
      saveGameSettings();
      syncExpandedPackState();
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      syncModalUI();
    };

    simSlider.oninput = () => {
      window.gameSettings.simDistance = Number(simSlider.value);
      simLabel.textContent = `${simSlider.value}m`;
      window.applyQualityPreset(window.gameSettings.qualityLevel);
      saveGameSettings();
    };

    qualSlider.oninput = () => {
      window.applyQualityPreset(Number(qualSlider.value));
      syncModalUI();
    };

    modal.querySelector("#close-settings-btn").onclick = () => {
      modal.style.display = "none";
      if (typeof isMenuOpen !== "undefined") isMenuOpen = false;
    };

    modal._syncUI = syncModalUI;
    syncModalUI();
  }

  window.toggleSettingsModal = function () {
    injectGearButtonAndModal();
    const modal = document.getElementById("game-settings-modal");
    if (!modal) return;

    if (modal.style.display === "flex") {
      modal.style.display = "none";
      if (typeof isMenuOpen !== "undefined") isMenuOpen = false;
    } else {
      if (document.pointerLockElement) document.exitPointerLock();
      if (typeof isMenuOpen !== "undefined") isMenuOpen = true;
      modal._syncUI();
      modal.style.display = "flex";
    }
  };

  // =========================================================
  // 7. PER-FRAME FOOTSTEP AUDIO, SIM DISTANCE & SHADOW THROTTLE
  // =========================================================
  let lastFootstepX = typeof Player_X !== "undefined" ? Player_X : 0;
  let lastFootstepZ = typeof Player_Z !== "undefined" ? Player_Z : 0;
  let stepDistanceAccum = 0;

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(function (dt) {
      if (!document.getElementById("settings-gear-btn")) {
        injectGearButtonAndModal();
      }

      updateSimulationDistance(dt);

      if (typeof Player_X !== "undefined" && typeof isGrounded !== "undefined" && isGrounded) {
        const moved = Math.hypot(Player_X - lastFootstepX, Player_Z - lastFootstepZ);
        lastFootstepX = Player_X;
        lastFootstepZ = Player_Z;

        if (moved > 0.001 && moved < 4.0) {
          stepDistanceAccum += moved;
          const stepStride = typeof isCrouching !== "undefined" && isCrouching ? 1.55 : 2.15;
          if (stepDistanceAccum >= stepStride) {
            stepDistanceAccum = 0;
            const vol = typeof isCrouching !== "undefined" && isCrouching ? 0.35 : 0.85;
            window.playGameSound("footstep", vol);
          }
        }
      }

      const lvl = window.gameSettings.qualityLevel || 3;
      if (lvl >= 3 && lvl <= 4 && renderer && renderer.shadowMap.enabled) {
        shadowRefreshTimer += dt;
        if (shadowRefreshTimer >= currentShadowInterval) {
          shadowRefreshTimer = 0;
          renderer.shadowMap.needsUpdate = true;
        }
      }
    });
  }

  // =========================================================
  // 8. SAFE GEOMETRY CLEANUP, RESPAWN RESET & QUALITY SYNC
  // =========================================================
  if (typeof window.respawnPlayer === "function") {
    const prevRespawn = window.respawnPlayer;
    window.respawnPlayer = function () {
      isOutside = false;
      const res = prevRespawn.apply(this, arguments);
      if (typeof expanded_pack !== "undefined") {
        expanded_pack =
          !!window.gameSettings.expandedPack || (typeof Player !== "undefined" && Player === "civilian");
      }
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      return res;
    };
  }

  if (typeof window.LoadCurrentMap === "function") {
    const prevLoadMap = window.LoadCurrentMap;
    window.LoadCurrentMap = function () {
      suspendedNPCs.length = 0;
      losResultCache.clear();
      if (typeof mapContainer !== "undefined" && mapContainer) {
        mapContainer.traverse((obj) => {
          if (obj.isMesh && obj.geometry) {
            obj.geometry.dispose();
          }
        });
      }
      lastHudSnapshot = "";
      lastHotbarSnapshot = "";

      const res = prevLoadMap.apply(this, arguments);
      syncExpandedPackState();
      window.applyQualityPreset(window.gameSettings.qualityLevel);
      return res;
    };
  }

  // Initialize on load
  syncExpandedPackState();
  injectGearButtonAndModal();
  window.applyQualityPreset(window.gameSettings.qualityLevel);
})();
/*=========================================================/
/====[ SAFE 008 VIAL STRIKE FOR PC, [F] & MOBILE ]=========/
/=========================================================*/
(function () {
  "use strict";

  if (typeof useItemAction === "function") {
    const origUseItemAction = useItemAction;
    window.useItemAction = function (itemName, slotIndex = -1, fromBackpack = false) {
      // When holding 008stained_vial in hotbar (not clicking Use in backpack), check for an NPC target first
      if (itemName === "008stained_vial" && !fromBackpack && Array.isArray(activeNPCs)) {
        const forward = new THREE.Vector3(-Math.sin(Player_Yaw), 0, -Math.cos(Player_Yaw)).normalize();
        let targetNPC = null;
        let bestDist = 2.8;

        for (let i = 0; i < activeNPCs.length; i++) {
          const npc = activeNPCs[i];
          if (!npc || npc.isDead || npc.isSCP || npc.isZombie) continue;
          const dx = npc.group.position.x - Player_X;
          const dz = npc.group.position.z - Player_Z;
          const dist = Math.hypot(dx, dz);
          if (dist <= bestDist) {
            const dir = new THREE.Vector3(dx, 0, dz).normalize();
            if (forward.dot(dir) > 0.45) {
              bestDist = dist;
              targetNPC = npc;
            }
          }
        }

        if (targetNPC) {
          if (slotIndex >= 0) {
            hotbar_items[slotIndex] = slotIndex === 0 && Player === "classD" ? "fists" : null;
            if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
            if (typeof updatePlayerHUD === "function") updatePlayerHUD();
          }
          targetNPC.infected008 = true;
          targetNPC.infectionTimer = 4.0;
          targetNPC.hostile = true;
          if (typeof window.showStatusToast === "function") {
            window.showStatusToast(`🧪 Struck ${targetNPC.id} with SCP-008 vial!`, "#ef4444");
          }
          if (typeof window.alertGuardsInLineOfSight === "function") {
            window.alertGuardsInLineOfSight(targetNPC);
          }
          return true;
        }
      }

      return origUseItemAction.apply(this, arguments);
    };
  }
})();
/*=========================================================/
/=====[ GUARDS & MTF TARGET & SHOOT SCP-008 ZOMBIES ]======/
/=========================================================*/
(function () {
  "use strict";

  const SECURITY_ROLES = new Set([
    "guard",
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7",
    "GOC"
  ]);

  function spawnGuardTracer(startVec, endVec) {
    if (typeof scene === "undefined") return;
    const geom = new THREE.BufferGeometry().setFromPoints([startVec, endVec]);
    const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geom, mat);
    scene.add(line);
    setTimeout(() => {
      scene.remove(line);
      geom.dispose();
      mat.dispose();
    }, 80);
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(function (dt) {
      if (typeof isDead !== "undefined" && isDead) return;
      if (!Array.isArray(activeNPCs)) return;

      for (let i = 0; i < activeNPCs.length; i++) {
        const guard = activeNPCs[i];
        if (!guard || guard.isDead || guard.isZombie || guard.isSCP) continue;
        if (!SECURITY_ROLES.has(guard.role)) continue;

        guard.antiZombieCooldown = Math.max(0, (guard.antiZombieCooldown || 0) - dt);

        // Find closest living SCP-008-1 zombie within 22m
        let closestZombie = null;
        let bestDist = 22.0;

        for (let j = 0; j < activeNPCs.length; j++) {
          const z = activeNPCs[j];
          if (!z || z.isDead || !z.isZombie) continue;
          const d = Math.hypot(z.group.position.x - guard.group.position.x, z.group.position.z - guard.group.position.z);
          if (d < bestDist && typeof hasLineOfSight === "function" && hasLineOfSight(guard.group.position, z.group.position)) {
            bestDist = d;
            closestZombie = z;
          }
        }

        if (closestZombie) {
          // Focus fire on the 008-1 zombie instead of falsely shooting an innocent player
          const playerIsThreat =
            ["classD", "Class-D", "CI", "deltacommand"].includes(Player) ||
            (Array.isArray(active_effects) && active_effects.some((e) => e.name === "Scp008" && e.stage >= 3));

          if (!playerIsThreat) {
            guard.hostile = false;
          }

          // Face the zombie & fire bursts
          guard.group.rotation.y = Math.atan2(
            closestZombie.group.position.x - guard.group.position.x,
            closestZombie.group.position.z - guard.group.position.z
          );

          if (guard.antiZombieCooldown <= 0) {
            guard.antiZombieCooldown = guard.role === "guard" ? 0.95 : 0.65;

            const start = new THREE.Vector3(guard.group.position.x, 1.38, guard.group.position.z);
            const end = new THREE.Vector3(closestZombie.group.position.x, 1.28, closestZombie.group.position.z);
            spawnGuardTracer(start, end);

            if (typeof window.playGameSound === "function") {
              window.playGameSound(guard.role === "guard" ? "glock16" : "P90", 0.45);
            }

            const dmg = guard.role === "guard" ? 24 : 20;
            closestZombie.health = Math.max(0, closestZombie.health - dmg);
            if (closestZombie.health <= 0 && typeof window.defeatNPC === "function") {
              window.defeatNPC(closestZombie);
            }
          }
        }
      }
    });
  }
})();
/*=========================================================/
/==[ STEALTH VIAL / 008 VIAL USE FOR FOUNDATION STAFF ]====/
/=========================================================*/
(function () {
  "use strict";

  const NON_STAFF_ROLES = new Set([
    "classD",
    "Class-D",
    "civilian",
    "CI",
    "deltacommand"
  ]);

  function isFoundationStaffRole() {
    return typeof Player !== "undefined" && !NON_STAFF_ROLES.has(Player);
  }

  window.addEventListener(
    "mousedown",
    function (e) {
      if (e.button !== 0) return;
      if (!isFoundationStaffRole()) return;
      if (typeof isDead !== "undefined" && isDead) return;
      if (typeof isMenuOpen !== "undefined" && isMenuOpen) return;
      if (typeof isChatOpen !== "undefined" && isChatOpen) return;
      if (typeof canvas !== "undefined" && document.pointerLockElement !== canvas) return;

      const activeItem =
        typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
          ? hotbar_items[item_held]
          : null;

      if (activeItem !== "vial" && activeItem !== "008stained_vial") return;
      if (!Array.isArray(activeNPCs)) return;

      // Check for an NPC within melee reach (2.6m) in front of the player
      const forward = new THREE.Vector3(-Math.sin(Player_Yaw), 0, -Math.cos(Player_Yaw)).normalize();
      let targetNPC = null;
      let bestDist = 2.6;

      for (let i = 0; i < activeNPCs.length; i++) {
        const npc = activeNPCs[i];
        if (!npc || npc.isDead || npc.isSCP) continue;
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

      if (!targetNPC) return;

      // Intercept before Part 2 melee or old SCP-008 vial handler sets hostile = true (!)
      e.stopImmediatePropagation();

      // Consume the vial from the active hotbar slot
      hotbar_items[item_held] = null;
      if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();

      // Keep target calm (no "!" alert icon above their head)
      targetNPC.hostile = false;
      if (targetNPC.alertSprite) targetNPC.alertSprite.visible = false;

      if (activeItem === "008stained_vial") {
        targetNPC.infected008 = true;
        targetNPC.infectionTimer = 9.0; // Mutates silently after 9 seconds
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(`🧪 Administered SCP-008 sample to ${targetNPC.id}.`, "#38bdf8");
        }
      } else {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(`🧪 Used sample vial on ${targetNPC.id}.`, "#22c55e");
        }
      }
    },
    true // Capture phase so it runs before all other mousedown listeners
  );
})();
/*=========================================================/
/====[ STAFF VIAL [F]/MOBILE + KID-FRIENDLY MODE ]=========/
/=========================================================*/
(function () {
  "use strict";

  const NON_STAFF_ROLES = new Set([
    "classD",
    "Class-D",
    "civilian",
    "CI",
    "deltacommand"
  ]);

  function isFoundationStaffRole() {
    return typeof Player !== "undefined" && !NON_STAFF_ROLES.has(Player);
  }

  // =========================================================
  // 1. UNIFIED STAFF SILENT VIAL & SAMPLE COLLECTION (PC, [F], MOBILE)
  // =========================================================
  if (typeof performMeleeOrUseAction === "function") {
    const origPerformMeleeOrUse = performMeleeOrUseAction;
    window.performMeleeOrUseAction = function () {
      if (
        typeof isDead !== "undefined" && !isDead &&
        typeof isMenuOpen !== "undefined" && !isMenuOpen &&
        typeof isChatOpen !== "undefined" && !isChatOpen &&
        typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
      ) {
        const activeItem = hotbar_items[item_held];

        if ((activeItem === "vial" || activeItem === "008stained_vial") && Array.isArray(activeNPCs)) {
          const forward = new THREE.Vector3(-Math.sin(Player_Yaw), 0, -Math.cos(Player_Yaw)).normalize();
          let targetNPC = null;
          let bestDist = 2.8;

          for (let i = 0; i < activeNPCs.length; i++) {
            const npc = activeNPCs[i];
            if (!npc || npc.isDead || npc.isSCP) continue;
            const dx = npc.group.position.x - Player_X;
            const dz = npc.group.position.z - Player_Z;
            const dist = Math.hypot(dx, dz);
            if (dist <= bestDist) {
              const dir = new THREE.Vector3(dx, 0, dz).normalize();
              if (forward.dot(dir) > 0.45) {
                bestDist = dist;
                targetNPC = npc;
              }
            }
          }

          if (targetNPC) {
            const staff = isFoundationStaffRole();

            // Normal vial used on an infected/zombie NPC collects a sample -> 008stained_vial!
            if (activeItem === "vial" && (targetNPC.isZombie || targetNPC.infected008)) {
              hotbar_items[item_held] = "008stained_vial";
              if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
              if (typeof updatePlayerHUD === "function") updatePlayerHUD();
              if (typeof window.showStatusToast === "function") {
                window.showStatusToast(
                  window.gameSettings?.kidFriendly ? "🧪 Collected slime sample!" : "🧪 Collected SCP-008 sample into vial!",
                  "#22c55e"
                );
              }
              return;
            }

            // Consume the vial
            hotbar_items[item_held] = item_held === 0 && Player === "classD" ? "fists" : null;
            if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
            if (typeof updatePlayerHUD === "function") updatePlayerHUD();

            // Staff: calm use (NO "!" icon above target, no guard aggro)
            // Non-staff: target reacts & nearby guards in LOS alert
            if (staff) {
              targetNPC.hostile = false;
              if (targetNPC.alertSprite) targetNPC.alertSprite.visible = false;
            } else {
              targetNPC.hostile = true;
              if (typeof window.alertGuardsInLineOfSight === "function") {
                window.alertGuardsInLineOfSight(targetNPC);
              }
            }

            if (activeItem === "008stained_vial") {
              targetNPC.infected008 = true;
              targetNPC.infectionTimer = 4.0;
              if (typeof window.showStatusToast === "function") {
                window.showStatusToast(
                  staff
                    ? `🧪 Administered sample to ${targetNPC.id}.`
                    : `🧪 Struck ${targetNPC.id} with sample vial!`,
                  staff ? "#38bdf8" : "#ef4444"
                );
              }
            } else if (typeof window.showStatusToast === "function") {
              window.showStatusToast(`🧪 Used sample vial on ${targetNPC.id}.`, "#22c55e");
            }
            return;
          }
        }
      }

      return origPerformMeleeOrUse.apply(this, arguments);
    };
  }

  // =========================================================
  // 2. KID-FRIENDLY MODE: ITEM NAMES, NERF BLASTERS & SAFE VISUALS
  // =========================================================
  window.gameSettings = window.gameSettings || {};
  if (typeof window.gameSettings.kidFriendly !== "boolean") {
    window.gameSettings.kidFriendly = false;
  }

  const KID_ITEM_NAMES = {
    "glass-shiv": "sword",
    glock16: "nerf gun",
    deagle: "mega nerf gun",
    P90: "rapid nerf gun",
    "302cal_ammo": "foam darts",
    "50cal_ammo": "mega darts",
    "008stained_vial": "slime vial"
  };

  window.getDisplayItemName = function (itemName) {
    if (!itemName) return "Empty";
    if (window.gameSettings && window.gameSettings.kidFriendly && KID_ITEM_NAMES[itemName]) {
      return KID_ITEM_NAMES[itemName];
    }
    return itemName;
  };

  // Override 3D item mesh builder:
  // - Guns become bright blue/orange Nerf blasters when Kid-Friendly is ON
  // - glass-shiv keeps its exact original appearance (only renamed to "sword")
  if (typeof createItemMesh === "function") {
    const origCreateItemMesh = createItemMesh;
    window.createItemMesh = function (itemName) {
      if (
        window.gameSettings &&
        window.gameSettings.kidFriendly &&
        (itemName === "glock16" || itemName === "deagle" || itemName === "P90")
      ) {
        const g = new THREE.Group();
        const nerfBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.1 });
        const nerfOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.1 });
        const nerfYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });

        if (itemName === "glock16") {
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.068, 0.24), nerfBlue);
          body.position.set(0, 0.04, 0.04);
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 12), nerfOrange);
          tip.rotation.x = Math.PI / 2;
          tip.position.set(0, 0.04, 0.17);
          const grip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.13, 0.058), nerfOrange);
          grip.position.set(0, -0.03, -0.04);
          grip.rotation.x = 0.22;
          g.add(body, tip, grip);
        } else if (itemName === "deagle") {
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.08, 0.31), nerfOrange);
          body.position.set(0, 0.045, 0.05);
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.09, 14), nerfYellow);
          drum.rotation.x = Math.PI / 2;
          drum.position.set(0, 0.04, 0.03);
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.045, 12), nerfBlue);
          tip.rotation.x = Math.PI / 2;
          tip.position.set(0, 0.045, 0.21);
          const grip = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.14, 0.064), nerfBlue);
          grip.position.set(0, -0.035, -0.05);
          grip.rotation.x = 0.24;
          g.add(body, drum, tip, grip);
        } else {
          // P90 -> Rapid Nerf Blaster with top dart drum
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.14, 0.46), nerfBlue);
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.045, 18), nerfOrange);
          drum.position.set(0, 0.085, 0.02);
          const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.08, 12), nerfOrange);
          muzzle.rotation.x = Math.PI / 2;
          muzzle.position.set(0, 0.02, 0.26);
          g.add(body, drum, muzzle);
        }

        g.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        return g;
      }

      return origCreateItemMesh.apply(this, arguments);
    };
  }

  // Filter status toasts & death screen text when Kid-Friendly Mode is ON
  function sanitizeKidText(str) {
    if (!window.gameSettings?.kidFriendly || typeof str !== "string") return str;
    return str
      .replace(/\bglass-shiv\b/gi, "sword")
      .replace(/\bglock16\b/gi, "nerf gun")
      .replace(/\bGlock-16\b/g, "Nerf Gun")
      .replace(/\bdeagle\b/gi, "mega nerf gun")
      .replace(/\bDesert Eagle \.50\b/g, "Mega Nerf Gun")
      .replace(/\bP90\b/g, "rapid nerf gun")
      .replace(/\bFN P90 SMG\b/g, "Rapid Nerf Gun")
      .replace(/\b302cal_ammo\b/gi, "foam darts")
      .replace(/\b50cal_ammo\b/gi, "mega darts")
      .replace(/\b008stained_vial\b/gi, "slime vial")
      .replace(/Neck snapped by/gi, "Tagged out by")
      .replace(/Eliminated by/gi, "Tagged out by")
      .replace(/Terminated by/gi, "Tagged out by")
      .replace(/Shot by/gi, "Nerf-tagged by")
      .replace(/Incinerated by/gi, "Toasted by")
      .replace(/Cured of the Pestilence by/gi, "Tagged by")
      .replace(/\[ SUBJECT TERMINATED \]/g, "[ TAGGED OUT! ]")
      .replace(/HEADSHOT!/gi, "DIRECT HIT!")
      .replace(/SCP-008/g, "Slime Bug");
  }

  if (typeof window.showStatusToast === "function") {
    const prevToast = window.showStatusToast;
    window.showStatusToast = function (msg, color) {
      return prevToast.call(this, sanitizeKidText(msg), color);
    };
  }

  // Refresh held viewmodel + world item meshes when toggling Kid-Friendly Mode
  function refreshAllItemVisualsForKidMode() {
    if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();

    if (Array.isArray(window.worldItems) && typeof mapContainer !== "undefined") {
      for (let i = 0; i < window.worldItems.length; i++) {
        const oldItem = window.worldItems[i];
        if (!oldItem || !oldItem.userData?.itemName) continue;
        const name = oldItem.userData.itemName;
        if (name === "glock16" || name === "deagle" || name === "P90") {
          const replacement = window.createItemMesh(name);
          replacement.position.copy(oldItem.position);
          replacement.rotation.copy(oldItem.rotation);
          replacement.userData = Object.assign({}, oldItem.userData);
          mapContainer.remove(oldItem);
          mapContainer.add(replacement);
          window.worldItems[i] = replacement;
        }
      }
    }

    // Relabel visible hotbar slots immediately
    const hotbarEl = document.getElementById("hud-hotbar");
    if (hotbarEl && Array.isArray(hotbar_items)) {
      const slots = hotbarEl.children;
      for (let i = 0; i < slots.length && i < hotbar_items.length; i++) {
        const labelDiv = slots[i].children[1];
        if (labelDiv) labelDiv.textContent = window.getDisplayItemName(hotbar_items[i]);
      }
    }
  }

  // Keep Kid-Friendly visual overrides synced (lime slime vignette instead of red blood vignette, etc.)
  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(function () {
      if (!window.gameSettings?.kidFriendly) return;

      // Force jump scares off while Kid-Friendly is active
      if (window.gameSettings.jumpScares) {
        window.gameSettings.jumpScares = false;
      }

      // Change SCP-008 red vignette to bright green slime vignette
      const vig = document.getElementById("scp008-vignette-overlay");
      if (
        vig &&
        vig.style.opacity !== "0" &&
        (vig.style.background.includes("185, 28, 28") ||
          vig.style.background.includes("185,28,28") ||
          vig.style.background.includes("127,29,29") ||
          vig.style.background.includes("127, 29, 29"))
      ) {
        vig.style.background = "radial-gradient(circle, rgba(34,197,94,0) 52%, rgba(22,163,74,0.45) 100%)";
      }

      // Update Ammo HUD & Death Screen text if visible
      const ammoHud = document.getElementById("weapon-ammo-hud");
      if (ammoHud && ammoHud.style.display === "block") {
        ammoHud.innerHTML = sanitizeKidText(ammoHud.innerHTML);
      }

      const deathScreen = document.getElementById("death-screen");
      if (deathScreen && deathScreen.style.display === "flex") {
        const h1 = deathScreen.querySelector("h1");
        const sub = deathScreen.querySelector("div");
        if (h1 && h1.textContent.includes("TERMINATED")) h1.textContent = "[ TAGGED OUT! ]";
        if (sub) sub.textContent = sanitizeKidText(sub.textContent);
      }
    });
  }

  // =========================================================
  // 3. INJECT KID-FRIENDLY TOGGLE INTO SETTINGS GEAR MODAL
  // =========================================================
  function injectKidFriendlyOption() {
    const modal = document.getElementById("game-settings-modal");
    if (!modal || document.getElementById("set-kidfriendly-row")) return;

    const jsBtn = modal.querySelector("#set-jumpscare-btn");
    const jsRow = jsBtn ? jsBtn.parentElement : null;
    if (!jsRow || !jsRow.parentElement) return;

    const row = document.createElement("div");
    row.id = "set-kidfriendly-row";
    row.style.cssText =
      "margin-bottom:12px;background:#1e293b;padding:11px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;";
    row.innerHTML = `
      <div>
        <div style="font-weight:bold;color:#e2e8f0;">🧸 Kid-Friendly Mode</div>
        <div style="font-size:11px;color:#94a3b8;">Nerf guns, sword rename, slime effects & no jump scares</div>
      </div>
      <button id="set-kidfriendly-btn" style="padding:6px 14px;border-radius:6px;border:none;font-weight:bold;cursor:pointer;font-family:monospace;">OFF</button>
    `;

    jsRow.parentElement.insertBefore(row, jsRow);

    const kfBtn = row.querySelector("#set-kidfriendly-btn");
    const syncKidBtn = () => {
      const on = !!window.gameSettings.kidFriendly;
      kfBtn.textContent = on ? "ON" : "OFF";
      kfBtn.style.background = on ? "#38bdf8" : "#475569";
      kfBtn.style.color = on ? "#082f49" : "#f8fafc";

      if (on && jsBtn) {
        window.gameSettings.jumpScares = false;
        jsBtn.textContent = "OFF (KID)";
        jsBtn.style.background = "#475569";
        jsBtn.style.color = "#cbd5e1";
      }
    };

    kfBtn.onclick = () => {
      window.gameSettings.kidFriendly = !window.gameSettings.kidFriendly;
      if (window.gameSettings.kidFriendly) {
        window.gameSettings.jumpScares = false;
      }
      try {
        localStorage.setItem("scp_cf_settings_v1", JSON.stringify(window.gameSettings));
      } catch (e) {}
      syncKidBtn();
      refreshAllItemVisualsForKidMode();
    };

    // Also block turning Jump Scares ON while Kid-Friendly Mode is active
    if (jsBtn) {
      const prevJsClick = jsBtn.onclick;
      jsBtn.onclick = function () {
        if (window.gameSettings.kidFriendly) {
          if (typeof window.showStatusToast === "function") {
            window.showStatusToast("🧸 Jump Scares stay OFF while Kid-Friendly Mode is ON.", "#38bdf8");
          }
          syncKidBtn();
          return;
        }
        if (prevJsClick) prevJsClick.apply(this, arguments);
        syncKidBtn();
      };
    }

    syncKidBtn();
  }

  if (typeof window.toggleSettingsModal === "function") {
    const prevToggle = window.toggleSettingsModal;
    window.toggleSettingsModal = function () {
      const res = prevToggle.apply(this, arguments);
      injectKidFriendlyOption();
      return res;
    };
  }

  injectKidFriendlyOption();
  if (window.gameSettings.kidFriendly) {
    refreshAllItemVisualsForKidMode();
  }
})();
/*=========================================================/
/====[ LIVING NPC AI, ROUTINES & PROTOCOL MODULE ]=========/
/=========================================================*/
(function () {
  "use strict";

  const MTF_AND_ELITE_ROLES = new Set([
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7",
    "GOC"
  ]);

  // =========================================================
  // 1. SECTOR METADATA & SECTOR-SPECIFIC DIALOGUE POOLS
  // =========================================================
  const SECTOR_INFO = {
    CDCZ: {
      name: "Class-D Containment Zone (CDCZ)",
      summary: "We're inside the Class-D Containment Zone. Keep behind the yellow line unless escorted.",
      advice: "You'll need at least a Level 2 keycard to get past the North checkpoint into Sector 1."
    },
    Sector1: {
      name: "Sector 1 (Light Containment & Research Wing)",
      summary: "This is Sector 1—home to the Research Lab, Staff Cafe, Briefing Auditorium, and MTF Firing Range.",
      advice: "Sector 2 requires Level 2 clearance, while the O5 Command gate requires Level 5."
    },
    Sector2: {
      name: "Sector 2 (Containment & Research Hub)",
      summary: "You're in Sector 2, right between the Research Labs, Bio Lab, and SCP-173's containment airlock.",
      advice: "Check the North-West lab if you need to upgrade a Level 2 card to Level 3 for the Elevator."
    },
        Sector3: {
      name: "Sector 3 (Medium Containment Zone - MCZ)",
      summary: "This is Sector 3—Medium Containment Zone (MCZ). Anomalies like SCP-049 and SCP-999 are housed on this level.",
      advice: "Grab SCRAMBLE goggles here before heading to Sector 4 (HCZ), which requires a Level 5 keycard."
    },
    Sector4: {
      name: "Sector 4 (Heavy Containment Zone - HCZ)",
      summary: "You're in Sector 4—Heavy Containment Zone (HCZ). Extreme-threat anomalies like SCP-096 and SCP-457 are contained here.",
      advice: "Keep SCRAMBLE gear equipped, watch your footing on the catwalks, and keep Level 5+ clearance ready."
    },
    O5_wing: {
      name: "O5 Council Executive Wing",
      summary: "We're inside the O5 Council Wing—Site-19's top-secret command and executive sector.",
      advice: "Only O5 Council members, the Site Director, Ethics Committee, and Alpha-1 operatives belong here."
    },
    elevator: {
      name: "Site-19 Transit Elevator",
      summary: "We're inside the main vertical transit elevator connecting the facility sectors.",
      advice: "Stand clear of the doors until the lift reaches its destination floor."
    },
    outside: {
      name: "Surface Perimeter (Outside Site-19)",
      summary: "We made it outside to the Site-19 surface perimeter!",
      advice: "Watch your hunger and thirst out here—and keep an eye out for Chaos Insurgency or GOC squads."
    },
        outside_earth: {
      name: "City Outskirts (Public Zone)",
      summary: "We're out in the city beyond Site-19's perimeter—regular streets, shops, and civilians everywhere.",
      advice: "Keep weapons concealed around civilians and watch out for undercover Chaos Insurgency or GOC agents."
    }
  };

  function getCurrentSectorKey() {
    if (typeof current_map === "string" && SECTOR_INFO[current_map]) {
      return current_map;
    }
    return typeof current_map === "string" && current_map ? current_map : "Sector2";
  }

  const SECTOR_AMBIENT_DIALOGUE = {
    CDCZ: {
      "guard->guard": [
        ["Keep eyes on the Yellow Line. Inmates are restless today.", "Copy. Anyone crosses without escort gets stopped."],
        ["Did you check the cell block after lights-on?", "All twelve cells accounted for."],
        ["Watch the Commons and basketball court.", "Roger that, keeping a close eye on them."],
        ["Make sure the North airlock stays locked.", "Level 2 lock is green and holding."]
      ],
      "scientest->guard": [
        ["I'm here to select two Class-D subjects for testing.", "Keep behind the line until I clear the gate, Doctor."],
        ["Are the inmates behaving today?", "Quiet so far, just keep your keycard tucked away."],
        ["I need an escort to the Sector 1 lab.", "Right behind you once shift relief arrives."]
      ],
      "guard->classD": [
        ["Stay behind that yellow line, D-Class!", "Alright, alright, I'm backing up!"],
        ["Keep your hands visible in the Commons.", "Just heading over to the cafeteria."],
        ["No contraband in the cell block. Don't test me.", "I don't have anything on me!"],
        ["Back to your cell area if you aren't eating.", "Yeah, yeah, moving along."]
      ],
      "scientest->classD": [
        ["Listen closely during testing and you won't get hurt.", "Just tell me what I'm supposed to do, Doc."],
        ["Stay away from the security checkpoint.", "Wasn't planning on getting close to those guards."]
      ]
    },
    Sector1: {
      "scientest->guard": [
        ["Is the Briefing Auditorium ready for the afternoon review?", "Security swept it ten minutes ago, Doctor."],
        ["Did MTF finish qualifying at the Firing Range?", "Sounds like they're still running live-fire drills."],
        ["Any word from the O5 Command checkpoint?", "Level 5 door hasn't opened all morning."],
        ["Heading over to the Staff Cafe for coffee.", "Bring a cup back if you pass the main junction."]
      ],
      "guard->guard": [
        ["Sector 1 checkpoints are all green.", "Copy. Keep an eye on the CDCZ airlock door."],
        ["Did you hear gunfire from the East wing?", "Relax, that's just MTF at the Firing Range."],
        ["Make sure no Class-D slips up from CDCZ.", "Watching the South corridor now."],
        ["O5 checkpoint is locked tight.", "Good. Nobody gets through without Level 5."]
      ],
      "scientest->scientest": [
        ["Did you leave your notes in the Briefing Auditorium?", "No, I locked them inside the Anomaly Research Lab."],
        ["Let's grab something from the Staff Cafe before the briefing.", "Good idea, I need a break from the terminals."],
        ["Are the Sector 2 transfer logs updated?", "Just finished uploading them to the lab server."]
      ],
      "MTF->MTF": [
        ["Firing Range drills complete. Weapons clear.", "Copy, moving to patrol Sector 1 junctions."],
        ["Keep the O5 Command approach secure.", "Holding perimeter at the North corridor."],
        ["Check your corners around the T-junctions.", "Eyes up, sector looks clear."]
      ]
    },
    Sector2: {
      "scientest->guard": [
        ["Any word from Heavy Containment?", "Nothing yet. Keep your ID visible."],
        ["Is the elevator back online?", "Clearance Level 3 required. Stay sharp."],
        ["I need to run diagnostics in Bio Lab.", "Make it quick, Doctor."],
        ["Are the airlock seals holding in South Wing?", "Green across the board, Doctor."],
        ["Do you have spare eye drops at the booth?", "Check the desk by 173's observation window."]
      ],
      "guard->guard": [
        ["Sector 2 perimeter is clear.", "Copy. Keep an eye on the 173 airlock."],
        ["Did you hear scraping near South Wing?", "Probably just the ventilation fans."],
        ["Any movement by the Sector 3 gate?", "Negative. Level 4 lock is still engaged."],
        ["I swear someone was crawling in the vents earlier.", "Must be rats—nobody fits in those ducts."]
      ],
      "scientest->scientest": [
        ["Did you calibrate the keycard upgrader?", "Yes, Level 2 cards convert cleanly."],
        ["Have you checked the SCP-008 sample?", "Sealed in the Bio Lab containment box."],
        ["Dr. Gears is still logging 173 observations.", "Better him than me."],
        ["Did you finish the SCP-207-1 metabolic report?", "Almost—just verifying the stamina spike data."]
      ],
      "MTF->MTF": [
        ["Check your corners.", "Copy, sector clear."],
        ["Nine-Tailed Fox holding Sector 2 transit.", "Command copies. Maintain perimeter."],
        ["Confirming containment status on 173.", "Airlock sealed. No anomalies detected."],
        ["If 096 breaches, keep SCRAMBLE visors active.", "Visors calibrated and online."]
      ]
    },
        Sector3: {
      "guard->guard": [
        ["Medium Containment gives me the chills—watch for 049.", "Stay sharp and keep your flashlight ready."],
        ["Check every bulkhead seal on the MCZ floor.", "All Medium Containment doors reading locked."],
        ["Did SCP-999 wander out of its pen again?", "Last I saw, it was following a researcher down the hall."]
      ],
      "scientest->guard": [
        ["Are the Medium Containment sensors stable?", "Steady so far, Doctor, just stay clear of 049's cell."],
        ["I'm here to check on SCP-999 and the 131 eye-pods.", "Go right ahead—keep your Level 4 card handy."]
      ],
      "MTF->MTF": [
        ["Sweeping Medium Containment corridors.", "Weapons hot. Watch for 049-2 instances."],
        ["Make sure everyone grabs SCRAMBLE goggles before HCZ.", "Visors checked and ready for Sector 4."],
        ["Nu-7 holding the MCZ-to-HCZ airlock.", "Comms open, scanning sectors."]
      ]
    },
    Sector4: {
      "guard->guard": [
        ["Heavy Containment is on high alert—do NOT look at 096.", "Got my eyes on the floor and SCRAMBLE visor on."],
        ["Feel that heat? SCP-457's chamber must be nearby.", "Keep clear of the catwalk vents."]
      ],
      "scientest->guard": [
        ["Are the HCZ thermal containment seals holding?", "Holding for now, Doctor—don't linger in Heavy Containment."],
        ["I only came down to pull the HCZ breach logs.", "Make it fast and head back up to MCZ."]
      ],
      "MTF->MTF": [
        ["Beta-7 and Alpha-1 securing Heavy Containment.", "Watch the catwalks and keep SCRAMBLE visors active."],
        ["Any movement near 096 or 457's containment cells?", "Negative, holding defensive perimeter at the Level 5 gate."]
      ]
    },
    O5_wing: {
      "aplha1->aplha1": [
        ["Red Right Hand holding the Council inner sanctum.", "Copy. Nobody enters without O5 or Omni clearance."],
        ["Escort detail ready for the Site Director.", "Perimeter is locked down tight."]
      ],
      "SiD->aplha1": [
        ["Keep the O5 approach sealed until the briefing concludes.", "Understood, Director. All checkpoints secure."],
        ["Any new breach reports from Sector 3 or 4?", "Task forces are sweeping MCZ and HCZ now, sir."]
      ],
      "O5->SiD": [
        ["Ensure Alpha-1 remains stationed at the primary airlock.", "Already handled. Security is at maximum readiness."],
        ["Have the Ethics Committee observers arrived?", "They are reviewing the logs in the adjacent chamber."]
      ]
    },
    elevator: {
      "guard->guard": [
        ["Long ride between sectors.", "Just keep your weapon ready when the doors open."],
        ["Hope power stays steady while we're in the shaft.", "Backup generators are online, we're fine."]
      ],
      "scientest->guard": [
        ["Which floor are we stopping at next?", "Next stop opens right onto the main transit hall."],
        ["These facility elevators always make me nervous.", "Won't be long now, Doctor."]
      ],
      "MTF->MTF": [
        ["Stack up on the doors before we arrive.", "Ready to breach and clear on arrival."],
        ["Check ammo and visors before the doors open.", "Magazines topped off."]
      ]
    },
    outside: {
              "civilian->civilian": [
        ["Did you see all those armored trucks pull into the gate?", "Yeah, something serious is going on inside that compound."],
        ["What is this place even supposed to be?", "Signs just say restricted government property—we shouldn't linger."],
        ["Did you hear sirens coming from underground?", "Let's get back to the main road before security sees us."],
        ["I swear I saw men in hazmat suits near the tree line.", "Keep walking and don't make eye contact with the guards."]
      ],
      "guard->guard": [
        ["Fresh air never felt so good—stay alert for insurgents.", "Scanning the tree line and perimeter fence."],
        ["Keep comms linked with surface command.", "Signal is loud and clear out here."]
      ],
      "scientest->guard": [
        ["We actually made it outside! When does extraction arrive?", "Keep low behind cover until the evac chopper lands."],
        ["I'm glad to be out of those concrete tunnels.", "Stay close—the surface isn't completely safe either."]
      ],
      "MTF->MTF": [
        ["Surface perimeter secured. Watch for Chaos Insurgency.", "Scanning outer gates and helipad."],
        ["Keep civilian and science staff behind cover.", "Copy, holding surface defensive line."]
      ]
    },
        outside_earth: {
      "civilian->civilian": [
        ["Did you catch the traffic report on the highway this morning?", "Yeah, total gridlock near the North exit again."],
        ["I'm grabbing coffee downtown—want anything?", "Just a regular iced coffee, thanks."],
        ["Weird seeing so many black SUVs heading out toward the desert lately.", "Probably just government contractors or something."],
        ["Did you hear those distant sirens earlier?", "Probably just a drill out at the old industrial complex."]
      ],
      "civilian->guard": [
        ["Excuse me, is there a detour around the main avenue?", "Keep moving along the sidewalk, citizen—nothing to see here."],
        ["Are you guys with city security?", "Something like that. Have a safe afternoon."]
      ],
      "civilian->scientest": [
        ["Long shift at the research center?", "You have no idea... just glad to be back in the city."],
        ["Nice weather out today, isn't it?", "Much better than being stuck under fluorescent lights all day."]
      ],
      "scientest->guard": [
        ["Keep a low profile while we're in the city.", "Copy that, Doctor—keeping everything concealed."],
        ["Did Command authorize our supply run downtown?", "Yes, just grab what we need and head straight back to base."]
      ],
      "guard->guard": [
        ["Stay covert—remember we're in public view out here.", "Loud and clear. Keeping eyes peeled for Insurgency tails."],
        ["Any suspicious vehicles parked near the transit station?", "All clear so far, just normal city commuters."]
      ],
      "MTF->MTF": [
        ["Maintain low-profile cover in civilian sectors.", "Copy, scanning rooftops and alleyways for CI spotters."],
        ["Keep comms encrypted while operating in the city.", "Channel secure, holding position."]
      ]
    }
  };

  const UNIVERSAL_FALLBACK_DIALOGUE = {
    "scientest->guard": [
      ["How are the security checkpoints holding up?", "All clear on my end, Doctor."],
      ["Let me know if any containment alarms go off.", "You'll be the first to know."]
    ],
    "guard->guard": [
      ["All quiet on this post.", "Copy that, stay alert."],
      ["Keep comms open.", "Loud and clear."]
    ],
    "scientest->scientest": [
      ["Did you finish logging today's test results?", "Just wrapping up the final notes now."],
      ["Stay safe out there.", "You too, Doctor."]
    ],
    "MTF->MTF": [
      ["Sector clear.", "Copy, moving on."],
      ["Stay frosty.", "Always."]
    ],
    "guard->classD": [
      ["Keep your hands where I can see them.", "I'm not starting any trouble."],
      ["Keep moving, D-Class.", "Yeah, yeah, moving."]
    ],
    "scientest->classD": [
      ["Stay clear of restricted equipment.", "Wasn't going near it."],
      ["If you see anything strange, report it.", "Got it, Doc."]
    ]
  };

  // =========================================================
  // 2. INSTANT PRE-LOADED WEB SPEECH TTS ENGINE (PROXIMITY VOICE)
  // =========================================================
  const TTS_EARSHOT_RADIUS = 12.0;
  let cachedVoices = [];
  let ttsUnlocked = false;
  let activeUtterance = null;

  function loadVoiceList() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const list = window.speechSynthesis.getVoices();
    if (list && list.length > 0) {
      cachedVoices = list;
    }
  }

  loadVoiceList();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = loadVoiceList;
  }

  function unlockTTSOnUserGesture() {
    if (ttsUnlocked || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    loadVoiceList();
    try {
      synth.cancel();
      synth.resume();
      const warm = new SpeechSynthesisUtterance(".");
      warm.volume = 0.01;
      warm.rate = 2.0;
      if (cachedVoices.length > 0) {
        warm.voice = cachedVoices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en")) || cachedVoices[0];
      }
      activeUtterance = warm;
      synth.speak(warm);
      ttsUnlocked = true;
    } catch (e) {}
  }

  window.addEventListener("pointerdown", unlockTTSOnUserGesture);
  window.addEventListener("keydown", unlockTTSOnUserGesture);

  function speakProximityTTS(npc, text, bypassDistance = false) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!text) return;

    const sfxVol =
      window.gameSettings && typeof window.gameSettings.sfxVolume === "number"
        ? window.gameSettings.sfxVolume
        : 0.75;
    if (sfxVol <= 0.02) return;

    let dist = 0;
    if (!bypassDistance && npc && npc.group) {
      dist =
        typeof Player_X !== "undefined" && typeof Player_Z !== "undefined"
          ? Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z)
          : 999;
      if (dist > TTS_EARSHOT_RADIUS) return;
    }

    const synth = window.speechSynthesis;
    if (cachedVoices.length === 0) loadVoiceList();

    try {
      if (synth.paused) synth.resume();

      const utter = new SpeechSynthesisUtterance(text);
      activeUtterance = utter;

      const enVoices = cachedVoices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
      const pool = enVoices.length > 0 ? enVoices : cachedVoices;
      const role = npc ? npc.role : "scientest";

      if (role === "scientest") {
        utter.voice = pool[1 % pool.length] || pool[0] || null;
        utter.pitch = 1.08;
        utter.rate = 1.04;
      } else if (MTF_AND_ELITE_ROLES.has(role)) {
        utter.voice = pool[0] || null;
        utter.pitch = 0.84;
        utter.rate = 1.1;
      } else if (role === "guard") {
        utter.voice = pool[0] || null;
        utter.pitch = 0.92;
        utter.rate = 1.02;
      } else {
        utter.voice = pool[2 % pool.length] || pool[0] || null;
        utter.pitch = 1.0;
        utter.rate = 1.05;
      }

      const falloff = bypassDistance ? 1.0 : Math.max(0.25, 1 - dist / TTS_EARSHOT_RADIUS);
      utter.volume = Math.min(1, Math.max(0.1, sfxVol * falloff));

      synth.speak(utter);
    } catch (e) {}
  }

  window.testNPCTTSVoice = function () {
    unlockTTSOnUserGesture();
    const secName = (SECTOR_INFO[getCurrentSectorKey()] || {}).name || getCurrentSectorKey();
    speakProximityTTS({ role: "scientest" }, `Voice comms online in ${secName}.`, true);
  };

  function injectVoiceTestButton() {
    const stepBtn = document.getElementById("test-step-btn");
    if (!stepBtn || !stepBtn.parentElement || document.getElementById("test-tts-btn")) return;
    const btn = document.createElement("button");
    btn.id = "test-tts-btn";
    btn.textContent = "Test Voice";
    btn.style.cssText =
      "flex:1;background:#0f172a;color:#38bdf8;border:1px solid #38bdf8;padding:4px;border-radius:4px;font-size:11px;cursor:pointer;";
    btn.onclick = window.testNPCTTSVoice;
    stepBtn.parentElement.appendChild(btn);
  }

  // =========================================================
  // 3. AUDIBLE SPEECH & CONVERSATION PAUSE/UNPAUSE HELPERS
  // =========================================================
  function renderSpeechSprite(npc, text, accentColor = "#38bdf8", duration = 4.0) {
    if (!npc || !npc.group) return;

    if (!npc.speechSprite) {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      const tex = new THREE.CanvasTexture(c);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(2.4, 0.6, 1);
      sprite.position.set(0, 2.38, 0);
      npc.group.add(sprite);
      npc.speechSprite = sprite;
      npc.speechCanvas = c;
      npc.speechTex = tex;
    }

    const c = npc.speechCanvas;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.fillStyle = "rgba(9, 13, 22, 0.88)";
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(12, 16, c.width - 24, c.height - 32, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 23px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const clipped = text.length > 38 ? text.slice(0, 36) + "..." : text;
    ctx.fillText(clipped, c.width / 2, c.height / 2 + 2);

    npc.speechTex.needsUpdate = true;
    npc.speechSprite.visible = true;
    npc.speechTimer = duration;
  }

  window.npcSpeak = function (npc, spokenText, accentColor = "#38bdf8", duration = 4.0, useTTS = true) {
    if (!npc || npc.isDead || !spokenText) return;
    npc.lastSpokenLine = spokenText;
    renderSpeechSprite(npc, spokenText, accentColor, duration);
    if (useTTS) {
      speakProximityTTS(npc, spokenText, false);
    }
  };

  function pauseNPCForConversation(npc, partner, durationSec) {
    if (!npc || npc.isDead) return;
    if (!npc.isConversing && npc.targetPos) {
      npc.savedTargetPos = npc.targetPos.clone();
    }
    npc.isConversing = true;
    npc.conversationPartner = partner || null;
    npc.conversationTimer = durationSec;
    npc.path = [];
    npc.pathIndex = 0;
  }

  function unpauseNPCFromConversation(npc) {
    if (!npc) return;
    npc.isConversing = false;
    npc.conversationPartner = null;
    npc.conversationTimer = 0;

    if (!npc.isDead && !npc.hostile && !npc.isFollowingPlayer) {
      if (npc.savedTargetPos && typeof findAStarPath === "function") {
        npc.targetPos = npc.savedTargetPos;
        npc.path = findAStarPath(npc.group.position, npc.targetPos);
        npc.pathIndex = 0;
      } else {
        npc.routineCooldown = 0.25;
      }
    }
    npc.savedTargetPos = null;
  }

  // =========================================================
  // 4. ACTIVE BREACH DETECTION & "FORGET PROTOCOL" STATE
  // =========================================================
  function isFacilityInActiveBreach() {
    if (!Array.isArray(activeNPCs)) return false;
    for (let i = 0; i < activeNPCs.length; i++) {
      const n = activeNPCs[i];
      if (!n || n.isDead) continue;
      if (n.isZombie) return true;
      if (n.isSCP) {
        if (n.scpType === "scp096" && n.rageState === "docile") continue;
        if (n.scpType === "scp173" && n.isContainedInCell) continue;
        return true;
      }
    }
    return false;
  }

  function isGuardIgnoringProtocol(guard) {
    if (!guard || guard.role !== "guard") return false;
    return !!guard.protocolForgotten || isFacilityInActiveBreach();
  }

  // =========================================================
  // 5. SECTOR-AWARE ROLE WAYPOINT ROUTINES
  // =========================================================
  function pickRoleRoutineWaypoint(npc) {
    const mapName = getCurrentSectorKey();
    const sector2Spots = {
      scientest: [
        { x: -35.0, z: -34.0, pause: 6.0, thought: "Need to verify lab telemetry", bark: "Logging research telemetry..." },
        { x: -26.8, z: -39.5, pause: 5.0, thought: "Checking keycard upgrader", bark: null },
        { x: 34.0, z: -18.5, pause: 6.5, thought: "Inspecting bio-containment vials", bark: "Inspecting bio-containment samples." },
        { x: 28.5, z: 40.0, pause: 8.0, thought: "Monitoring 173 behind glass", bark: null },
        { x: 0.0, z: -14.0, pause: 4.0, thought: "Walking to next research station", bark: null }
      ],
      guard: [
        { x: -18.0, z: -18.0, pause: 5.0, thought: "Holding Sector 1 checkpoint", bark: null },
        { x: 18.0, z: -18.0, pause: 5.0, thought: "Watching elevator access", bark: "Elevator access secure." },
        { x: 0.0, z: 0.0, pause: 4.5, thought: "Scanning central intersection", bark: null },
        { x: 18.0, z: 34.0, pause: 6.0, thought: "Patrolling containment wing", bark: "Containment wing perimeter check." },
        { x: -18.0, z: 0.0, pause: 5.0, thought: "Checking heavy containment gate", bark: null }
      ],
      MTF: [
        { x: 34.0, z: -34.0, pause: 4.0, thought: "Staging at MTF armory", bark: null },
        { x: 0.0, z: -18.0, pause: 3.5, thought: "Sweeping north transit", bark: "North transit clear." },
        { x: 0.0, z: 24.0, pause: 4.0, thought: "Covering south containment", bark: null },
        { x: -20.0, z: 0.0, pause: 4.0, thought: "Securing Sector 3 approach", bark: null }
      ]
    };

    if (mapName === "Sector2" && sector2Spots[npc.role]) {
      const pool = sector2Spots[npc.role];
      const sorted = pool
        .slice()
        .sort(
          (a, b) =>
            Math.hypot(a.x - npc.homePos.x, a.z - npc.homePos.z) -
            Math.hypot(b.x - npc.homePos.x, b.z - npc.homePos.z)
        );
      const candidates = sorted.slice(0, Math.min(3, sorted.length));
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      if (chosen && typeof isGridPointBlocked === "function" && !isGridPointBlocked(chosen.x, chosen.z, 0.55)) {
        npc.thought = chosen.thought;
        npc.routinePause = chosen.pause;
        npc.routineBark = chosen.bark;
        return new THREE.Vector3(chosen.x, 0, chosen.z);
      }
    }

    npc.thought = `Patrolling ${mapName}`;
    npc.routinePause = 5.0;
    npc.routineBark = null;
    return null;
  }

  // =========================================================
  // 6. GRADUATED GUARD ESCALATION & BREACH TRUCE
  // =========================================================
  window.checkGuardAggroConditions = function (npc) {
    if (!npc || npc.isDead || (npc.role !== "guard" && !MTF_AND_ELITE_ROLES.has(npc.role))) return;
    if (npc.stealthPacified || npc.isZombie || npc.isSCP) return;

    const isNonAuthorized = ["classD", "Class-D", "civilian", "CI", "deltacommand"].includes(Player);
    if (!isNonAuthorized) return;

    const secKey = getCurrentSectorKey();

    if (npc.role === "guard" && isGuardIgnoringProtocol(npc)) {
      npc.thought = `Breach active in ${secKey}—ignoring minor protocol`;
      if (npc.warningTimer > 0) {
        npc.warningTimer = 0;
        window.npcSpeak(npc, "Forget protocol—just stay alive!", "#38bdf8", 3.5, true);
      }
      return;
    }

    const dist = Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
    if (dist > 18.0) {
      npc.warningTimer = Math.max(0, (npc.warningTimer || 0) - 0.05);
      return;
    }

    if (typeof hasLineOfSight === "function" && !hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z })) {
      return;
    }

    const heldItem =
      typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
        ? hotbar_items[item_held]
        : null;
    const hasContraband = typeof isContrabandItem === "function" && isContrabandItem(heldItem);
    const outOfBounds = secKey !== "CDCZ" && (Player === "classD" || Player === "Class-D");

    if (!hasContraband && !outOfBounds) {
      if (npc.warningTimer > 0) {
        npc.warningTimer = 0;
        npc.thought = "Subject complied";
        window.npcSpeak(npc, "Smart choice. Keep moving.", "#22c55e", 3.0, true);
      }
      return;
    }

    if (MTF_AND_ELITE_ROLES.has(npc.role)) {
      if (!npc.hostile) {
        if (npc.isConversing) unpauseNPCFromConversation(npc);
        npc.hostile = true;
        npc.thought = `Engaging unauthorized target in ${secKey}`;
        npc.objective = "terminate_classD";
        npc.repathTimer = 0;
        window.npcSpeak(npc, `MTF! Unauthorized target in ${secKey}—engaging!`, "#ef4444", 3.5, true);
      }
      return;
    }

    if (!npc.hostile) {
      if (npc.isConversing) unpauseNPCFromConversation(npc);
      npc.thought = `Issuing verbal warning in ${secKey}`;
      npc.warningTimer = (npc.warningTimer || 0) + 0.016;
      npc.group.rotation.y = Math.atan2(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
      npc.path = [];

      if (!npc.warnedThisEncounter) {
        npc.warnedThisEncounter = true;
        const msg = hasContraband
          ? `HALT! Drop that ${typeof window.getDisplayItemName === "function" ? window.getDisplayItemName(heldItem) : heldItem} NOW!`
          : `FREEZE! Class-D unauthorized in ${secKey}!`;
        window.npcSpeak(npc, msg, "#f59e0b", 3.5, true);
      }

      if (npc.warningTimer >= 3.5) {
        npc.hostile = true;
        npc.warnedThisEncounter = false;
        npc.warningTimer = 0;
        npc.thought = "Target refused to comply—terminating";
        npc.objective = "terminate_classD";
        npc.repathTimer = 0;
        window.npcSpeak(npc, "Non-compliance! Opening fire!", "#ef4444", 3.0, true);
      }
    }
  };

  // =========================================================
  // 7. SECTOR-AWARE CHAT & "FORGET PROTOCOL" PERSUASION
  // =========================================================
  if (typeof NPC_SLM_ENGINE !== "undefined" && typeof NPC_SLM_ENGINE.generateReply === "function") {
    const prevGenerateReply = NPC_SLM_ENGINE.generateReply.bind(NPC_SLM_ENGINE);

    NPC_SLM_ENGINE.generateReply = function (npc, rawText) {
      unlockTTSOnUserGesture();
      const t = String(rawText || "").toLowerCase().trim();
      const secKey = getCurrentSectorKey();
      const secData = SECTOR_INFO[secKey] || {
        name: secKey,
        summary: `We're currently in ${secKey}.`,
        advice: "Watch your clearance level and keep moving."
      };
      const breachActive = isFacilityInActiveBreach();
      const heldItem =
        typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
          ? hotbar_items[item_held]
          : null;

      if (npc && !npc.isDead && !npc.hostile) {
        pauseNPCForConversation(npc, null, 5.0);
        npc.group.rotation.y = Math.atan2(Player_X - npc.group.position.x, Player_Z - npc.group.position.z);
      }

      // Location / Sector awareness query
      if (/\b(where am i|what sector|which sector|location|where are we|what floor)\b/.test(t)) {
        const reply = `${secData.summary} ${secData.advice}`;
        speakProximityTTS(npc, reply, true);
        return reply;
      }

      // "Forget protocol" truce logic
      if (/\b(forget protocol|ignore protocol|truce|work together|ceasefire|stand down)\b/.test(t)) {
        if (MTF_AND_ELITE_ROLES.has(npc.role)) {
          unpauseNPCFromConversation(npc);
          npc.hostile = true;
          npc.thought = "Refusing truce—MTF protocol absolute";
          npc.objective = "terminate_classD";
          window.npcSpeak(npc, "Negative! MTF protocols are absolute!", "#ef4444", 3.5, true);
          return "Negative! MTF operatives do not abandon containment protocols—surrender or be terminated!";
        }
        if (npc.role === "guard") {
          if (breachActive || secKey === "outside" || secKey === "outside_earth" || (typeof health !== "undefined" && health < 65)) {
            npc.hostile = false;
            npc.warningTimer = 0;
            npc.protocolForgotten = true;
            npc.thought = `Agreed to ceasefire in ${secKey}`;
            npc.objective = "patrol_sector";
            window.npcSpeak(npc, "Forget protocol—just survive!", "#38bdf8", 3.5, true);
            return `You're right... forget protocol, ${secData.name} is falling apart. Keep your head down and watch for SCPs.`;
          }
          const deny = `${secData.name} is still under control—I'm not risking my badge unless things go south.`;
          speakProximityTTS(npc, deny, true);
          return deny;
        }
        if (npc.role === "scientest") {
          npc.hostile = false;
          npc.thought = "Cooperating to survive";
          window.npcSpeak(npc, "Agreed—just get us out alive!", "#22c55e", 3.5, true);
          return "Forget protocol—I just want to make it out of here alive!";
        }
      }

      // Bribe logic
      if (/\b(bribe|pizza|coffee|water|trade|here take)\b/.test(t) && npc.role === "guard") {
        const bribeItems = ["pizza", "coffee-beans", "MRE", "water"];
        const foundIdx = Array.isArray(hotbar_items)
          ? hotbar_items.findIndex((it) => bribeItems.includes(it))
          : -1;
        if (foundIdx !== -1) {
          const gift = hotbar_items[foundIdx];
          hotbar_items[foundIdx] = foundIdx === 0 && Player === "classD" ? "fists" : null;
          if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
          if (typeof updatePlayerHUD === "function") updatePlayerHUD();

          npc.hostile = false;
          npc.warningTimer = 0;
          npc.protocolForgotten = true;
          npc.thought = `Accepted ${gift} bribe`;
          window.npcSpeak(npc, `Thanks for the ${gift}... I saw nothing.`, "#22c55e", 4.0, true);
          return `Alright, hand over the ${gift}. I'll look the other way—just don't pull a weapon in front of MTF.`;
        }
        const noFood = "You don't have any food or coffee on you to trade.";
        speakProximityTTS(npc, noFood, true);
        return noFood;
      }

      // Medical & Help
      if (/\b(help|hurt|bleeding|heal|medkit)\b/.test(t)) {
        const reply =
          typeof health !== "undefined" && health < 60
            ? `You look badly hurt—search nearby supply rooms or head toward Sector 2's Breach Shelter for a medkit.`
            : `${secData.summary} ${secData.advice}`;
        speakProximityTTS(npc, reply, true);
        return reply;
      }

      // Keycards & Doors
      if (/\b(keycard|card|upgrade|door|access)\b/.test(t)) {
        const reply = `${secData.advice} Sector 2 also has a Keycard Upgrader in the North-West Research Lab.`;
        speakProximityTTS(npc, reply, true);
        return reply;
      }

      // Held Item Awareness
      if (heldItem === "008stained_vial") {
        const reply = "Keep that SCP-008 sample sealed! One drop on your skin and you're dead.";
        speakProximityTTS(npc, reply, true);
        return reply;
      }
      if (heldItem === "scp-500" || heldItem === "scp-500-1") {
        const reply = "Is that SCP-500? Hang onto it—it's the only known cure for SCP-008.";
        speakProximityTTS(npc, reply, true);
        return reply;
      }

      if (breachActive && !npc.hostile) {
        const reply = `Forget normal routines—we have an active breach in ${secData.name}! Watch your back!`;
        speakProximityTTS(npc, reply, true);
        return reply;
      }

      const fallback = prevGenerateReply(npc, rawText);
      speakProximityTTS(npc, fallback, true);
      return fallback;
    };
  }

  // =========================================================
  // 8. PER-FRAME LIVING AI LOOP (SECTOR CHATTER, PANIC & ROUTINES)
  // =========================================================
  let socialScanTimer = 0;
  let lastSyncedSector = "";

  function updateLivingNPCEcosystem(dt) {
    injectVoiceTestButton();
    if (typeof isDead !== "undefined" && isDead) return;
    if (!Array.isArray(activeNPCs)) return;

    const secKey = getCurrentSectorKey();
    if (secKey !== lastSyncedSector) {
      lastSyncedSector = secKey;
      if ((secKey === "outside" || secKey === "outside_earth") && typeof window.outside === "function") {
        window.outside(true);
      }
    }

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc) continue;

      if (npc.speechSprite && npc.speechSprite.visible) {
        npc.speechTimer -= dt;
        if (npc.speechTimer <= 0) {
          npc.speechSprite.visible = false;
        }
      }

      if (npc.isDead || npc.isSCP || npc.isZombie) continue;

      if (npc.isConversing) {
        if (npc.hostile || (npc.conversationPartner && (npc.conversationPartner.isDead || npc.conversationPartner.hostile))) {
          unpauseNPCFromConversation(npc);
        } else {
          npc.path = [];
          npc.pathIndex = 0;
          if (npc.conversationPartner && npc.conversationPartner.group) {
            npc.group.rotation.y = Math.atan2(
              npc.conversationPartner.group.position.x - npc.group.position.x,
              npc.conversationPartner.group.position.z - npc.group.position.z
            );
          }
          npc.conversationTimer -= dt;
          if (npc.conversationTimer <= 0) {
            unpauseNPCFromConversation(npc);
          }
          continue;
        }
      }

      if (!npc.hostile && !npc.isFollowingPlayer && (!npc.path || npc.path.length === 0)) {
        npc.routineCooldown = Math.max(0, (npc.routineCooldown || 0) - dt);
        if (npc.routineCooldown <= 0) {
          const wp = pickRoleRoutineWaypoint(npc);
          if (wp && typeof findAStarPath === "function") {
            npc.targetPos = wp;
            npc.path = findAStarPath(npc.group.position, wp);
            npc.pathIndex = 0;
            npc.routineCooldown = npc.routinePause || 6.0;
            if (npc.routineBark && Math.random() < 0.35) {
              window.npcSpeak(npc, npc.routineBark, "#94a3b8", 3.2, true);
            }
          } else {
            npc.routineCooldown = 4.0;
          }
        }
      }
    }

    socialScanTimer += dt;
    if (socialScanTimer < 0.65) return;
    socialScanTimer = 0;

    const sectorDialoguePool = SECTOR_AMBIENT_DIALOGUE[secKey] || UNIVERSAL_FALLBACK_DIALOGUE;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead || npc.isSCP || npc.isZombie) continue;

      npc.chatCooldown = Math.max(0, (npc.chatCooldown || 0) - 0.65);

      // A. Threat Panic & Guard Alert
      for (let j = 0; j < activeNPCs.length; j++) {
        if (i === j) continue;
        const other = activeNPCs[j];
        if (!other || !other.group) continue;

        const isThreat =
          other.isZombie ||
          (other.isSCP && !other.isDead && !(other.scpType === "scp096" && other.rageState === "docile") && !other.isContainedInCell);
        const isCorpse = other.isDead;

        if (!isThreat && !isCorpse) continue;

        const d = Math.hypot(other.group.position.x - npc.group.position.x, other.group.position.z - npc.group.position.z);
        if (d > 14.0) continue;
        if (typeof hasLineOfSight === "function" && !hasLineOfSight(npc.group.position, other.group.position)) continue;

        if (npc.role === "scientest" || npc.role === "classD" || npc.role === "civilian") {
          if (npc.isConversing) unpauseNPCFromConversation(npc);
          npc.thought = isThreat ? `Fleeing from ${other.id} in ${secKey}` : `Spotted a body in ${secKey}`;
          if (npc.chatCooldown <= 0) {
            npc.chatCooldown = 10.0;
            const shout = isThreat ? `BREACH in ${secKey}! ${other.id} is loose!` : `Body down in ${secKey}! Get security!`;
            window.npcSpeak(npc, shout, "#ef4444", 4.0, true);
          }

          if (typeof findAStarPath === "function") {
            const awayX = npc.group.position.x + (npc.group.position.x - other.group.position.x) * 1.4;
            const awayZ = npc.group.position.z + (npc.group.position.z - other.group.position.z) * 1.4;
            npc.targetPos = new THREE.Vector3(awayX, 0, awayZ);
            npc.path = findAStarPath(npc.group.position, npc.targetPos);
            npc.pathIndex = 0;
          }

          for (let g = 0; g < activeNPCs.length; g++) {
            const guard = activeNPCs[g];
            if (!guard || guard.isDead || guard.isZombie) continue;
            if (guard.role !== "guard" && !MTF_AND_ELITE_ROLES.has(guard.role)) continue;
            const gd = Math.hypot(guard.group.position.x - npc.group.position.x, guard.group.position.z - npc.group.position.z);
            if (gd <= 20.0 && typeof findAStarPath === "function") {
              if (guard.isConversing) unpauseNPCFromConversation(guard);
              guard.thought = `Responding to ${npc.id}'s distress call in ${secKey}`;
              guard.path = findAStarPath(guard.group.position, other.group.position);
              guard.pathIndex = 0;
              if (guard.chatCooldown <= 0) {
                guard.chatCooldown = 8.0;
                window.npcSpeak(guard, "Copy! Moving to investigate!", "#38bdf8", 3.2, true);
              }
            }
          }
          break;
        }
      }

      // B. Sector-Aware Ambient NPC-to-NPC Chatter (Pause -> Talk -> Unpause)
      if (npc.hostile || npc.isConversing || npc.chatCooldown > 0) continue;

      for (let j = i + 1; j < activeNPCs.length; j++) {
        const partner = activeNPCs[j];
        if (!partner || partner.isDead || partner.isSCP || partner.isZombie || partner.hostile) continue;
        if (partner.isConversing || partner.chatCooldown > 0) continue;

        const d = Math.hypot(partner.group.position.x - npc.group.position.x, partner.group.position.z - npc.group.position.z);
        if (d > 4.2) continue;

        const pairKey = `${npc.role}->${partner.role}`;
        const revKey = `${partner.role}->${npc.role}`;
        const lines =
          sectorDialoguePool[pairKey] ||
          sectorDialoguePool[revKey] ||
          UNIVERSAL_FALLBACK_DIALOGUE[pairKey] ||
          UNIVERSAL_FALLBACK_DIALOGUE[revKey];
        if (!lines) continue;

        const chosen = lines[Math.floor(Math.random() * lines.length)];
        const isReversed =
          !(sectorDialoguePool[pairKey] || UNIVERSAL_FALLBACK_DIALOGUE[pairKey]) &&
          !!(sectorDialoguePool[revKey] || UNIVERSAL_FALLBACK_DIALOGUE[revKey]);
        const firstSpeaker = isReversed ? partner : npc;
        const secondSpeaker = isReversed ? npc : partner;

        npc.chatCooldown = 11.0;
        partner.chatCooldown = 11.0;
        firstSpeaker.thought = `Talking to ${secondSpeaker.id} in ${secKey}`;
        secondSpeaker.thought = `Listening to ${firstSpeaker.id} in ${secKey}`;

        const totalTalkDuration = 5.2;
        pauseNPCForConversation(firstSpeaker, secondSpeaker, totalTalkDuration);
        pauseNPCForConversation(secondSpeaker, firstSpeaker, totalTalkDuration);

        window.npcSpeak(firstSpeaker, chosen[0], "#38bdf8", 2.6, true);
        setTimeout(() => {
          if (!secondSpeaker.isDead && !secondSpeaker.hostile && secondSpeaker.isConversing) {
            window.npcSpeak(secondSpeaker, chosen[1], "#22c55e", 2.8, true);
          }
        }, 2200);
        break;
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateLivingNPCEcosystem);
  }
})();
/*=========================================================/
/====[ UNIFIED COMBAT, GUNS & NPC ATTACKER AWARENESS ]=====/
/=========================================================*/
(function () {
  "use strict";

  // =========================================================
  // 1. UNIVERSAL NPC DAMAGE & ATTACKER TRACKING SYSTEM
  // =========================================================
  const SECURITY_FACTIONS = new Set([
    "guard",
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7",
    "GOC"
  ]);

  const INSURGENT_FACTIONS = new Set([
    "CI",
    "deltacommand"
  ]);

  const BENIGN_SCPS = new Set(["scp999", "scp131", "scp131a", "scp131b"]);

  function isHostileAnomaly(npc) {
    if (!npc || npc.isDead) return false;
    if (npc.isZombie) return true;
    if (!npc.isSCP) return false;
    if (BENIGN_SCPS.has(npc.scpType)) return false;
    if (npc.scpType === "scp096" && npc.rageState === "docile") return false;
    if (npc.scpType === "scp173" && npc.isContainedInCell) return false;
    return true;
  }

  /**
   * Universal damage handler so any NPC knows who/what hit them:
   * @param {Object} victim - The target NPC object
   * @param {number} amount - Damage amount
   * @param {Object|string} attacker - Player ("player"), an NPC object, or an SCP/hazard string
   * @param {Object} options - { isHeadshot, weaponName, cause }
   */
  window.damageNPC = function (victim, amount, attacker = "player", options = {}) {
    if (!victim || victim.isDead) return false;
    const dmg = Math.max(0, Number(amount) || 0);
    if (dmg <= 0) return false;

    victim.health = Math.max(0, (victim.health || 100) - dmg);
    victim.stealthPacified = false;

    // Identify the attacker cleanly
    const isPlayerAttacker = attacker === "player" || (attacker && attacker.isPlayer);
    const attackerNPC = !isPlayerAttacker && attacker && typeof attacker === "object" ? attacker : null;
    const attackerName = isPlayerAttacker
      ? (typeof Player !== "undefined" ? Player : "Player")
      : attackerNPC
        ? attackerNPC.id
        : String(attacker || "Unknown");

    victim.lastAttacker = attacker;
    victim.lastAttackerName = attackerName;
    victim.lastHitTime = performance.now();

    // Unpause if victim was chatting
    if (victim.isConversing) {
      victim.isConversing = false;
      victim.conversationPartner = null;
      victim.conversationTimer = 0;
    }

    // Wake up SCP-096 if shot or hit while docile
    if (victim.isSCP && victim.scpType === "scp096" && victim.rageState === "docile") {
      victim.rageState = "triggered";
      victim.rageWindupTimer = 3.5;
      victim.anomalyTarget = attackerNPC || "player";
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("⚠️ SCP-096 WAS ATTACKED AND IS ENRAGING!", "#ef4444");
      }
    }

    // Reaction logic for human NPCs (non-SCP, non-zombie)
    if (!victim.isSCP && !victim.isZombie) {
      if (isPlayerAttacker) {
        // Player hit this NPC
        victim.combatTarget = "player";
        victim.hostile = true;
        victim.objective = "terminate_classD";
        victim.repathTimer = 0;

        if (typeof window.npcSpeak === "function" && (victim.hitBarkCooldown || 0) <= 0) {
          victim.hitBarkCooldown = 3.0;
          const line = options.isHeadshot
            ? "Argh! Taking heavy fire!"
            : SECURITY_FACTIONS.has(victim.role)
              ? "Shots fired! Engaging target!"
              : "Help! I'm being attacked!";
          window.npcSpeak(victim, line, "#ef4444", 3.0, true);
        }

        if (typeof window.alertGuardsInLineOfSight === "function") {
          window.alertGuardsInLineOfSight(victim);
        }
      } else if (attackerNPC) {
        // Another NPC, Zombie, or SCP hit this NPC!
        victim.combatTarget = attackerNPC;
        victim.hostile = true;
        victim.repathTimer = 0;

        // Turn to face whoever attacked them
        if (victim.group && attackerNPC.group) {
          victim.group.rotation.y = Math.atan2(
            attackerNPC.group.position.x - victim.group.position.x,
            attackerNPC.group.position.z - victim.group.position.z
          );
        }

        if (typeof window.npcSpeak === "function" && (victim.hitBarkCooldown || 0) <= 0) {
          victim.hitBarkCooldown = 3.5;
          const alertMsg = attackerNPC.isSCP
            ? `Contact with ${attackerNPC.id}! Open fire!`
            : attackerNPC.isZombie
              ? "Infected hostiles attacking! Put it down!"
              : INSURGENT_FACTIONS.has(attackerNPC.role)
                ? "Chaos Insurgency ambush! Return fire!"
                : `Taking fire from ${attackerNPC.id}!`;
          window.npcSpeak(victim, alertMsg, "#ef4444", 3.2, true);
        }

        // Alert nearby allied Guards/MTF to fight the NPC/SCP attacker (NOT the player!)
        if (Array.isArray(activeNPCs) && victim.group) {
          for (let i = 0; i < activeNPCs.length; i++) {
            const ally = activeNPCs[i];
            if (!ally || ally === victim || ally.isDead || ally.isZombie || ally.isSCP) continue;
            if (!SECURITY_FACTIONS.has(ally.role)) continue;

            const d = Math.hypot(
              ally.group.position.x - victim.group.position.x,
              ally.group.position.z - victim.group.position.z
            );
            if (d <= 22.0 && typeof hasLineOfSight === "function" && hasLineOfSight(ally.group.position, victim.group.position)) {
              ally.combatTarget = attackerNPC;
              ally.hostile = true;
              ally.repathTimer = 0;
            }
          }
        }
      }
    }

    // Handle defeat / death
    if (victim.health <= 0 && !victim.isDead) {
      if (typeof window.defeatNPC === "function") {
        window.defeatNPC(victim);
      } else {
        victim.isDead = true;
        victim.hostile = false;
        if (victim.group) {
          victim.group.rotation.z = Math.PI / 2;
          victim.group.position.y = 0.22;
        }
      }
      return true;
    }

    return false;
  };

  // =========================================================
  // 2. POOLED TRACERS, GUN DAMAGE & ZERO-LAG P90 / [F] FIRING
  // =========================================================
  const GUN_CONFIG = {
    glock16: {
      label: "Glock-16",
      damage: 28,
      headshotMult: 2.0,
      fireRate: 0.20,
      magSize: 15,
      ammoType: "302cal_ammo",
      auto: false,
      spread: 0.012,
      range: 60
    },
    deagle: {
      label: "Desert Eagle .50",
      damage: 58,
      headshotMult: 2.3,
      fireRate: 0.38,
      magSize: 7,
      ammoType: "50cal_ammo",
      auto: false,
      spread: 0.015,
      range: 70
    },
    P90: {
      label: "FN P90 SMG",
      damage: 21,
      headshotMult: 1.85,
      fireRate: 0.095,
      magSize: 50,
      ammoType: "302cal_ammo",
      auto: true,
      spread: 0.022,
      range: 55
    }
  };

  const magCounts = {
    glock16: 15,
    deagle: 7,
    P90: 50
  };

  let gunCooldown = 0;
  let gunReloadTimer = 0;
  let triggerDown = false;

  const TRACER_POOL_SIZE = 12;
  const tracerPool = [];
  let tracerCursor = 0;

  function ensureTracerPool() {
    if (tracerPool.length > 0 || typeof scene === "undefined") return;
    for (let i = 0; i < TRACER_POOL_SIZE; i++) {
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
      const mat = new THREE.LineBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 });
      const line = new THREE.Line(geom, mat);
      line.visible = false;
      line.frustumCulled = false;
      scene.add(line);
      tracerPool.push({ line, life: 0 });
    }
  }

  function drawPooledTracer(startVec, endVec, colorHex = 0xfef08a) {
    ensureTracerPool();
    if (tracerPool.length === 0) return;
    const slot = tracerPool[tracerCursor];
    tracerCursor = (tracerCursor + 1) % TRACER_POOL_SIZE;

    const pos = slot.line.geometry.attributes.position;
    pos.setXYZ(0, startVec.x, startVec.y, startVec.z);
    pos.setXYZ(1, endVec.x, endVec.y, endVec.z);
    pos.needsUpdate = true;

    slot.line.material.color.setHex(colorHex);
    slot.line.visible = true;
    slot.life = 0.07;
  }

  // Cached wall colliders so P90 never filters hundreds of meshes per bullet
  let cachedWalls = [];
  let cachedWallsCount = -1;
  let cachedWallsMap = "";

  function getCachedWallColliders() {
    if (!Array.isArray(window.mapColliders)) return [];
    const mapName = typeof current_map === "string" ? current_map : "";
    if (cachedWallsCount !== window.mapColliders.length || cachedWallsMap !== mapName) {
      cachedWallsCount = window.mapColliders.length;
      cachedWallsMap = mapName;
      cachedWalls = window.mapColliders.filter((c) => c && (!c.position || c.position.y > -2.0));
    }
    return cachedWalls;
  }

  function getReserveBullets(ammoType) {
    let packs = 0;
    if (Array.isArray(hotbar_items)) {
      for (let i = 0; i < hotbar_items.length; i++) {
        if (hotbar_items[i] === ammoType) packs++;
      }
    }
    if (Array.isArray(invetory)) {
      for (let i = 0; i < invetory.length; i++) {
        if (invetory[i] === ammoType) packs++;
      }
    }
    return packs * 30;
  }

  function useOneAmmoPack(ammoType) {
    if (Array.isArray(hotbar_items)) {
      for (let i = 0; i < hotbar_items.length; i++) {
        if (hotbar_items[i] === ammoType) {
          hotbar_items[i] = null;
          return true;
        }
      }
    }
    if (Array.isArray(invetory)) {
      for (let i = 0; i < invetory.length; i++) {
        if (invetory[i] === ammoType) {
          invetory[i] = null;
          return true;
        }
      }
    }
    return false;
  }

  const bulletRay = new THREE.Raycaster();
  bulletRay.isBulletRay = true;

  window.fireCurrentWeapon = function () {
    if (typeof isDead !== "undefined" && isDead) return false;
    if (typeof isMenuOpen !== "undefined" && isMenuOpen) return false;
    if (typeof isChatOpen !== "undefined" && isChatOpen) return false;
    if (gunCooldown > 0 || gunReloadTimer > 0) return false;

    const held =
      typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
        ? hotbar_items[item_held]
        : null;
    const spec = GUN_CONFIG[held];
    if (!spec) return false;

    const rounds = magCounts[held] || 0;
    if (rounds <= 0) {
      gunCooldown = 0.25;
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("Click! Empty magazine — press [R] to reload.", "#f59e0b");
      }
      return true;
    }

    magCounts[held] = rounds - 1;
    gunCooldown = spec.fireRate;

    if (typeof window.playGameSound === "function") {
      window.playGameSound(held, 0.85);
    }

    if (typeof Player_Pitch !== "undefined") {
      Player_Pitch = Math.min(Math.PI / 2 - 0.05, Player_Pitch + 0.012);
    }

    const origin = new THREE.Vector3();
    camera.getWorldPosition(origin);

    const dir = new THREE.Vector3(
      (Math.random() - 0.5) * spec.spread,
      (Math.random() - 0.5) * spec.spread,
      -1
    )
      .applyQuaternion(camera.quaternion)
      .normalize();

    const muzzle = origin.clone().addScaledVector(dir, 0.55).add(new THREE.Vector3(0, -0.08, 0));

    bulletRay.set(origin, dir);
    bulletRay.far = spec.range;

    // 1. Wall check
    let closestHitDist = spec.range;
    const walls = getCachedWallColliders();
    if (walls.length > 0) {
      const wallHits = bulletRay.intersectObjects(walls, true);
      if (wallHits.length > 0) {
        closestHitDist = wallHits[0].distance;
      }
    }

    // 2. NPC / SCP / Zombie hit check (both mesh raycast AND capsule cylinder fallback so shots never miss)
    let hitTarget = null;
    let isHeadshot = false;

    if (Array.isArray(activeNPCs)) {
      for (let i = 0; i < activeNPCs.length; i++) {
        const npc = activeNPCs[i];
        if (!npc || npc.isDead || !npc.group) continue;

        const meshHits = bulletRay.intersectObjects(npc.group.children, true);
        if (meshHits.length > 0 && meshHits[0].distance < closestHitDist) {
          closestHitDist = meshHits[0].distance;
          hitTarget = npc;
          isHeadshot = meshHits[0].point.y >= npc.group.position.y + 1.45;
          continue;
        }

        // Capsule fallback along ray for fast-moving targets
        const toNPC = new THREE.Vector3(
          npc.group.position.x - origin.x,
          (npc.group.position.y + 1.15) - origin.y,
          npc.group.position.z - origin.z
        );
        const proj = toNPC.dot(dir);
        if (proj > 0.3 && proj < closestHitDist) {
          const closestPt = origin.clone().addScaledVector(dir, proj);
          const horizErr = Math.hypot(
            closestPt.x - npc.group.position.x,
            closestPt.z - npc.group.position.z
          );
          const vertMin = npc.group.position.y - 0.1;
          const vertMax = npc.group.position.y + 2.15;
          if (horizErr <= 0.42 && closestPt.y >= vertMin && closestPt.y <= vertMax) {
            closestHitDist = proj;
            hitTarget = npc;
            isHeadshot = closestPt.y >= npc.group.position.y + 1.48;
          }
        }
      }
    }

    const endPt = origin.clone().addScaledVector(dir, closestHitDist);
    drawPooledTracer(muzzle, endPt, 0xfef08a);

    if (hitTarget) {
      const finalDamage = Math.round(spec.damage * (isHeadshot ? spec.headshotMult : 1.0));
      if (isHeadshot && typeof window.showStatusToast === "function") {
        window.showStatusToast(`HEADSHOT! -${finalDamage} HP`, "#facc15");
      }
      window.damageNPC(hitTarget, finalDamage, "player", {
        isHeadshot,
        weaponName: held
      });
    }

    // Gunshot noise alerts nearby security if player is non-authorized
    if (
      typeof Player !== "undefined" &&
      ["classD", "Class-D", "civilian", "CI", "deltacommand"].includes(Player) &&
      Array.isArray(activeNPCs)
    ) {
      for (let i = 0; i < activeNPCs.length; i++) {
        const n = activeNPCs[i];
        if (!n || n.isDead || !SECURITY_FACTIONS.has(n.role)) continue;
        const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
        if (d <= 24.0 && typeof hasLineOfSight === "function" && hasLineOfSight(n.group.position, { x: Player_X, z: Player_Z })) {
          n.combatTarget = "player";
          n.hostile = true;
          n.stealthPacified = false;
          n.objective = "terminate_classD";
          n.repathTimer = 0;
        }
      }
    }

    return true;
  };

  window.reloadCurrentWeapon = function () {
    if (typeof isDead !== "undefined" && isDead) return;
    if (typeof isMenuOpen !== "undefined" && isMenuOpen) return;
    if (typeof isChatOpen !== "undefined" && isChatOpen) return;
    if (gunReloadTimer > 0) return;

    const held =
      typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
        ? hotbar_items[item_held]
        : null;
    const spec = GUN_CONFIG[held];
    if (!spec) return;

    if ((magCounts[held] || 0) >= spec.magSize) return;
    if (!useOneAmmoPack(spec.ammoType)) {
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(`Out of ${spec.ammoType}!`, "#ef4444");
      }
      return;
    }

    gunReloadTimer = 1.3;
    if (typeof updatePlayerHUD === "function") updatePlayerHUD();
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast(`Reloading ${spec.label}...`, "#38bdf8");
    }
  };

  // =========================================================
  // 3. SCP-999 & SCP-131 HIGH-POLY 3D RIGS + SPAWN HOOK
  // =========================================================
  function buildSCP999Rig() {
    const root = new THREE.Group();

    const slimeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.22,
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.88
    });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfdba74 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
    const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Gelatinous dome body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), slimeMat);
    body.scale.set(1.25, 0.78, 1.25);
    body.position.y = 0.34;

    const innerGlow = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), coreMat);
    innerGlow.position.y = 0.32;

    // Cute peanut-blob head mound
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 16), slimeMat);
    head.scale.set(1.1, 0.9, 1.0);
    head.position.set(0, 0.68, 0.08);

    // Big glossy black eyes with white shine dots
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), eyeMat);
    eyeL.position.set(-0.095, 0.72, 0.31);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.095;

    const shineL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), highlightMat);
    shineL.position.set(-0.08, 0.735, 0.355);
    const shineR = shineL.clone();
    shineR.position.x = 0.11;

    // Happy curved smile
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.012, 8, 16, Math.PI),
      eyeMat
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.65, 0.33);

    // Waving slime pseudopod arms
    const buildPseudopod = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.44, 0.42, 0.06);
      const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.24, 8, 12), slimeMat);
      pod.rotation.z = side * -0.85;
      pod.position.set(side * 0.14, 0.06, 0.05);
      const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), slimeMat);
      handMesh.position.set(side * 0.26, 0.14, 0.08);
      shoulder.add(pod, handMesh);
      root.add(shoulder);
      return { shoulder, handMesh };
    };

    const leftArm = buildPseudopod(-1);
    const rightArm = buildPseudopod(1);

    // Dummy hip groups so generic rig loops never error
    const leftLeg = { hip: new THREE.Group() };
    const rightLeg = { hip: new THREE.Group() };

    root.add(body, innerGlow, head, eyeL, eyeR, shineL, shineR, smile);
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return { root, body, head, torso: body, leftArm, rightArm, leftLeg, rightLeg };
  }

  function buildSCP131Rig(variantColor = 0xfacc15) {
    const root = new THREE.Group();

    const shellMat = new THREE.MeshStandardMaterial({
      color: variantColor,
      roughness: 0.35,
      metalness: 0.15
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.45
    });
    const scleraMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.2
    });
    const irisMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.5 });

    // Teardrop pod body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), shellMat);
    body.scale.set(1.0, 1.25, 1.05);
    body.position.y = 0.32;

    const topCrest = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 16), shellMat);
    topCrest.position.y = 0.62;

    const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.018, 8, 22), stripeMat);
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 0.24;

    // Giant central cyclops eye (used to lock gaze on SCP-173!)
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 16), scleraMat);
    sclera.position.set(0, 0.36, 0.16);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.08, 18), irisMat);
    iris.position.set(0, 0.36, 0.296);

    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.042, 16), pupilMat);
    pupil.position.set(0, 0.36, 0.298);

    // Bottom roller wheel
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 14), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.075, 0);

    const leftArm = { shoulder: new THREE.Group(), handMesh: new THREE.Group() };
    const rightArm = { shoulder: new THREE.Group(), handMesh: new THREE.Group() };
    const leftLeg = { hip: new THREE.Group() };
    const rightLeg = { hip: new THREE.Group() };

    root.add(body, topCrest, trimRing, sclera, iris, pupil, wheel);
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return { root, body, head: sclera, torso: body, wheel, leftArm, rightArm, leftLeg, rightLeg };
  }

  // Hook into window.spawnNPC so spawnNPC("scp999", ...) and spawnNPC("scp131", ...) work anywhere
  if (typeof window.spawnNPC === "function") {
    const prevSpawn = window.spawnNPC;
    window.spawnNPC = function (roleKey, x, y, z, options = {}) {
      const norm = String(roleKey || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (norm === "scp999" || norm === "scp131" || norm === "scp131a" || norm === "scp131b") {
        let px = x, py = y, pz = z, opts = options;
        if (typeof x === "object" && x !== null) {
          px = x.x || 0;
          py = x.y || 0;
          pz = x.z || 0;
          opts = y || {};
        }

        const is999 = norm === "scp999";
        const is131B = norm === "scp131b" || (opts && opts.variant === "orange");
        const rig = is999
          ? buildSCP999Rig()
          : buildSCP131Rig(is131B ? 0xea580c : 0xfacc15);
        rig.root.position.set(px, py, pz);

        const defaultName = is999
          ? "SCP-999"
          : is131B
            ? "SCP-131-B"
            : "SCP-131-A";

        const npc = {
          id: opts.name || defaultName,
          role: norm,
          scpType: is999 ? "scp999" : "scp131",
          isSCP: true,
          group: rig.root,
          rig: rig,
          alertSprite: null,
          health: opts.health || (is999 ? 1500 : 400),
          maxHealth: opts.health || (is999 ? 1500 : 400),
          isDead: false,
          hostile: false,
          stealthPacified: false,
          objective: is999 ? "heal_and_play" : "monitor_173",
          homePos: new THREE.Vector3(px, py, pz),
          targetPos: null,
          path: [],
          pathIndex: 0,
          repathTimer: 0,
          healCooldown: 0,
          chirpCooldown: 0,
          loot: []
        };

        if (typeof mapContainer !== "undefined") mapContainer.add(rig.root);
        if (Array.isArray(activeNPCs)) activeNPCs.push(npc);
        return npc;
      }

      return prevSpawn.apply(this, arguments);
    };
  }

  // =========================================================
  // 4. ANOMALY OMNIVORE AI (SCPS ATTACK ALL HUMANS) + 999 & 131 AI
  // =========================================================
  function moveEntitySmooth(npc, goalPos, speed, dt, stopDist = 1.45) {
    const dist = Math.hypot(goalPos.x - npc.group.position.x, goalPos.z - npc.group.position.z);
    if (dist <= stopDist) return dist;

    npc.repathTimer = Math.max(0, (npc.repathTimer || 0) - dt);
    if (npc.repathTimer <= 0 && typeof findAStarPath === "function") {
      npc.repathTimer = 0.35;
      npc.path = findAStarPath(npc.group.position, goalPos);
      npc.pathIndex = 0;
    }

    if (npc.path && npc.pathIndex < npc.path.length) {
      const wp = npc.path[npc.pathIndex];
      const dx = wp.x - npc.group.position.x;
      const dz = wp.z - npc.group.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.38) {
        npc.pathIndex++;
      } else {
        const step = Math.min(d, speed * dt);
        let nx = npc.group.position.x + (dx / d) * step;
        let nz = npc.group.position.z + (dz / d) * step;
        if (typeof resolveNPCCollisions === "function") {
          const res = resolveNPCCollisions(npc, nx, nz);
          nx = res.x;
          nz = res.z;
        }
        npc.group.position.x = nx;
        npc.group.position.z = nz;
        npc.group.rotation.y = Math.atan2(dx, dz);
      }
    } else if (typeof hasLineOfSight === "function" && hasLineOfSight(npc.group.position, goalPos)) {
      const dx = goalPos.x - npc.group.position.x;
      const dz = goalPos.z - npc.group.position.z;
      const step = Math.min(dist - stopDist * 0.8, speed * dt);
      let nx = npc.group.position.x + (dx / dist) * step;
      let nz = npc.group.position.z + (dz / dist) * step;
      if (typeof resolveNPCCollisions === "function") {
        const res = resolveNPCCollisions(npc, nx, nz);
        nx = res.x;
        nz = res.z;
      }
      npc.group.position.x = nx;
      npc.group.position.z = nz;
      npc.group.rotation.y = Math.atan2(dx, dz);
    }

    return dist;
  }

  function findNearestLivingHumanNPC(fromPos, maxRange = 24.0) {
    if (!Array.isArray(activeNPCs)) return null;
    let best = null;
    let bestD = maxRange;
    for (let i = 0; i < activeNPCs.length; i++) {
      const h = activeNPCs[i];
      if (!h || h.isDead || h.isSCP || h.isZombie) continue;
      const d = Math.hypot(h.group.position.x - fromPos.x, h.group.position.z - fromPos.z);
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    return best ? { npc: best, dist: bestD } : null;
  }

  function updateAllAnomaliesAndBenignSCPs(dt) {
    if (!Array.isArray(activeNPCs)) return;

    // 1. Collect all active SCP-131 Eye Pods first so we know if any are watching SCP-173!
    const eyePods = [];
    for (let i = 0; i < activeNPCs.length; i++) {
      const n = activeNPCs[i];
      if (n && !n.isDead && n.isSCP && n.scpType === "scp131") {
        eyePods.push(n);
      }
    }

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead) continue;

      npc.anomalyAttackTimer = Math.max(0, (npc.anomalyAttackTimer || 0) - dt);

      // -------------------------------------------------------
      // A. SCP-999 ("The Tickle Monster"): Follows & Heals Everyone!
      // -------------------------------------------------------
      if (npc.isSCP && npc.scpType === "scp999") {
        npc.healCooldown = Math.max(0, (npc.healCooldown || 0) - dt);

        // Squishy jiggle animation
        const wobble = Math.sin(performance.now() * 0.009 + i) * 0.08;
        if (npc.rig && npc.rig.body) {
          npc.rig.body.scale.set(1.25 + wobble, 0.78 - wobble * 0.8, 1.25 + wobble);
        }
        if (npc.rig && npc.rig.leftArm && npc.rig.rightArm) {
          npc.rig.leftArm.shoulder.rotation.z = Math.sin(performance.now() * 0.01) * 0.25;
          npc.rig.rightArm.shoulder.rotation.z = -Math.sin(performance.now() * 0.01) * 0.25;
        }

        // Find nearest human (Player or injured NPC) to follow & tickle-heal
        const playerAlive = typeof isDead === "undefined" || !isDead;
        const pDist = playerAlive && typeof Player_X !== "undefined"
          ? Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z)
          : 999;
        const nearHuman = findNearestLivingHumanNPC(npc.group.position, 20.0);

        let followPos = null;
        if (playerAlive && pDist <= 18.0 && (!nearHuman || pDist <= nearHuman.dist)) {
          followPos = { x: Player_X, z: Player_Z };
        } else if (nearHuman) {
          followPos = nearHuman.npc.group.position;
        }

        if (followPos) {
          moveEntitySmooth(npc, followPos, 3.6, dt, 1.45);
        } else if (Math.random() < dt * 0.35 && typeof isGridPointBlocked === "function") {
          const rx = npc.homePos.x + (Math.random() - 0.5) * 8;
          const rz = npc.homePos.z + (Math.random() - 0.5) * 8;
          if (!isGridPointBlocked(rx, rz, 0.5)) {
            npc.path = typeof findAStarPath === "function" ? findAStarPath(npc.group.position, new THREE.Vector3(rx, 0, rz)) : [];
            npc.pathIndex = 0;
          }
        }

        // Tickle-heal aura every 2.2 seconds for player & NPCs within 2.4m
        if (npc.healCooldown <= 0) {
          let healedSomeone = false;
          if (playerAlive && pDist <= 2.4 && typeof health !== "undefined" && health < 100) {
            health = Math.min(100, health + 12);
            if (typeof stamina !== "undefined") stamina = Math.min(100, stamina + 20);
            if (typeof updatePlayerHUD === "function") updatePlayerHUD();
            if (typeof window.showStatusToast === "function") {
              window.showStatusToast("🧡 SCP-999 tickles you! (+12 HP & Stamina)", "#fb923c");
            }
            healedSomeone = true;
          }
          if (nearHuman && nearHuman.dist <= 2.5 && nearHuman.npc.health < (nearHuman.npc.maxHealth || 100)) {
            nearHuman.npc.health = Math.min(nearHuman.npc.maxHealth || 100, nearHuman.npc.health + 15);
            healedSomeone = true;
          }
          if (healedSomeone) {
            npc.healCooldown = 2.2;
            if (typeof window.npcSpeak === "function") {
              window.npcSpeak(npc, "*happy gurgle!*", "#fb923c", 2.0, false);
            }
          }
        }
        continue;
      }

      // -------------------------------------------------------
      // B. SCP-131 ("Eye Pods"): Rolls Around & Freezes SCP-173!
      // -------------------------------------------------------
      if (npc.isSCP && npc.scpType === "scp131") {
        npc.chirpCooldown = Math.max(0, (npc.chirpCooldown || 0) - dt);

        // Look for any SCP-173 in the map to roll up to and stare down
        let target173 = null;
        let best173Dist = 36.0;
        for (let k = 0; k < activeNPCs.length; k++) {
          const other = activeNPCs[k];
          if (!other || other.isDead || !other.isSCP || other.scpType !== "scp173") continue;
          const d = Math.hypot(other.group.position.x - npc.group.position.x, other.group.position.z - npc.group.position.z);
          if (d < best173Dist) {
            best173Dist = d;
            target173 = other;
          }
        }

        if (target173) {
          // Roll within 3.2m of SCP-173 and lock its unblinking eye directly onto 173!
          if (best173Dist > 3.2) {
            moveEntitySmooth(npc, target173.group.position, 4.4, dt, 3.0);
          }
          npc.group.rotation.y = Math.atan2(
            target173.group.position.x - npc.group.position.x,
            target173.group.position.z - npc.group.position.z
          );
          if (npc.chirpCooldown <= 0 && best173Dist <= 14.0 && typeof hasLineOfSight === "function" && hasLineOfSight(npc.group.position, target173.group.position)) {
            npc.chirpCooldown = 7.0;
            if (typeof window.npcSpeak === "function") {
              window.npcSpeak(npc, "*chirp-chirp! (watching 173)*", "#facc15", 2.5, false);
            }
          }
        } else {
          // Follow player or patrol curiously if no 173 is nearby
          const playerAlive = typeof isDead === "undefined" || !isDead;
          const pDist = playerAlive && typeof Player_X !== "undefined"
            ? Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z)
            : 999;
          if (playerAlive && pDist <= 14.0) {
            moveEntitySmooth(npc, { x: Player_X, z: Player_Z }, 3.8, dt, 1.8);
          }
        }
        continue;
      }

      // -------------------------------------------------------
      // C. HOSTILE ANOMALIES ATTACK EVERYONE (PLAYER + ALL HUMAN NPCS!)
      // -------------------------------------------------------
      if (!isHostileAnomaly(npc)) continue;

      // Check if an SCP-131 Eye Pod is actively staring at SCP-173!
      if (npc.isSCP && npc.scpType === "scp173") {
        let watchedBy131 = false;
        for (let e = 0; e < eyePods.length; e++) {
          const pod = eyePods[e];
          const dPod = Math.hypot(npc.group.position.x - pod.group.position.x, npc.group.position.z - pod.group.position.z);
          if (dPod <= 18.0 && typeof hasLineOfSight === "function" && hasLineOfSight(pod.group.position, npc.group.position)) {
            watchedBy131 = true;
            pod.group.rotation.y = Math.atan2(
              npc.group.position.x - pod.group.position.x,
              npc.group.position.z - pod.group.position.z
            );
            break;
          }
        }

        if (watchedBy131) {
          // Completely frozen by SCP-131's unblinking gaze!
          npc.path = [];
          npc.wasObservedLastFrame = true;
          continue;
        }
      }

      // Compare distance to Player vs nearest living human NPC so anomalies hunt everyone
      const playerAlive = typeof isDead === "undefined" || !isDead;
      const distToPlayer =
        playerAlive && typeof Player_X !== "undefined"
          ? Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z)
          : 9999;

      const nearestNPCInfo = findNearestLivingHumanNPC(npc.group.position, 28.0);

      // If a human NPC is closer than the player, the anomaly chases & attacks that NPC!
      if (nearestNPCInfo && nearestNPCInfo.dist < distToPlayer) {
        const victimNPC = nearestNPCInfo.npc;
        const vDist = nearestNPCInfo.dist;

        const speed =
          npc.scpType === "scp173"
            ? 13.5
            : npc.scpType === "scp096"
              ? 11.5
              : npc.scpType === "scp457"
                ? 3.7
                : npc.scpType === "scp049"
                  ? 3.5
                  : 3.3;

        moveEntitySmooth(npc, victimNPC.group.position, speed, dt, 1.55);

        // SCP-457 thermal aura burns nearby NPCs continuously
        if (npc.scpType === "scp457" && vDist <= 3.8) {
          window.damageNPC(victimNPC, 18 * dt, npc, { cause: "SCP-457 thermal aura" });
        }

        // Melee / lethal touch attacks against NPCs
        if (vDist <= 1.95 && npc.anomalyAttackTimer <= 0) {
          if (npc.scpType === "scp173") {
            npc.anomalyAttackTimer = 1.2;
            window.damageNPC(victimNPC, 9999, npc, { cause: "SCP-173" });
          } else if (npc.scpType === "scp096") {
            npc.anomalyAttackTimer = 1.0;
            window.damageNPC(victimNPC, 9999, npc, { cause: "SCP-096" });
          } else if (npc.scpType === "scp049") {
            npc.anomalyAttackTimer = 1.4;
            window.damageNPC(victimNPC, 9999, npc, { cause: "SCP-049" });
            // Immediately cure victim into SCP-049-2 zombie
            victimNPC.resurrectedBy049 = true;
            victimNPC.isDead = false;
            victimNPC.isZombie = true;
            victimNPC.hostile = true;
            victimNPC.health = 130;
            if (victimNPC.group) {
              victimNPC.group.rotation.z = 0;
              victimNPC.group.position.y = 0;
            }
          } else if (npc.isZombie) {
            npc.anomalyAttackTimer = 1.5;
            window.damageNPC(victimNPC, 22, npc, { cause: "SCP-008-1" });
            if (Math.random() < 0.15) {
              victimNPC.infected008 = true;
              victimNPC.infectionTimer = 5.0;
            }
          }
        }
      }
    }
  }

  // =========================================================
  // 5. NPC-VS-NPC & NPC-VS-SCP COMBAT AI (USING damageNPC)
  // =========================================================
  function isEnemyPair(npcA, npcB) {
    if (!npcA || !npcB || npcA === npcB || npcA.isDead || npcB.isDead) return false;
    if (BENIGN_SCPS.has(npcB.scpType)) return false;
    if (npcB.isZombie || npcB.isSCP) return true;
    if (npcA.combatTarget === npcB || npcB.combatTarget === npcA) return true;

    const aSec = SECURITY_FACTIONS.has(npcA.role);
    const bSec = SECURITY_FACTIONS.has(npcB.role);
    const aIns = INSURGENT_FACTIONS.has(npcA.role);
    const bIns = INSURGENT_FACTIONS.has(npcB.role);

    if ((aSec && bIns) || (aIns && bSec)) return true;
    return false;
  }

  function updateNPCFactionsAndAttackerAI(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (!Array.isArray(activeNPCs)) return;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead) continue;

      if (npc.hitBarkCooldown > 0) npc.hitBarkCooldown = Math.max(0, npc.hitBarkCooldown - dt);
      if (npc.factionFireCooldown > 0) npc.factionFireCooldown = Math.max(0, npc.factionFireCooldown - dt);

      if (npc.isSCP || npc.isZombie) continue;

      // Clear dead combat target
      if (npc.combatTarget && typeof npc.combatTarget === "object" && npc.combatTarget.isDead) {
        npc.combatTarget = null;
        npc.hostile = false;
      }

      // Scan for hostile factions, zombies, or active SCPs if no current target
      if (!npc.combatTarget) {
        let bestEnemy = null;
        let bestDist = 22.0;

        for (let j = 0; j < activeNPCs.length; j++) {
          const cand = activeNPCs[j];
          if (!isEnemyPair(npc, cand)) continue;
          if (cand.isSCP && cand.scpType === "scp096" && cand.rageState === "docile") continue;
          if (cand.isSCP && cand.scpType === "scp173" && cand.isContainedInCell) continue;

          const d = Math.hypot(
            cand.group.position.x - npc.group.position.x,
            cand.group.position.z - npc.group.position.z
          );
          if (d < bestDist && typeof hasLineOfSight === "function" && hasLineOfSight(npc.group.position, cand.group.position)) {
            bestDist = d;
            bestEnemy = cand;
          }
        }

        if (bestEnemy) {
          npc.combatTarget = bestEnemy;
          npc.hostile = true;
        }
      }

      // Engage non-player combatTarget (another NPC, Zombie, or SCP)
      const target = npc.combatTarget;
      if (target && typeof target === "object" && !target.isDead && target.group) {
        const dist = Math.hypot(
          target.group.position.x - npc.group.position.x,
          target.group.position.z - npc.group.position.z
        );

        // If armed with a firearm (Guard / MTF / CI), shoot at the attacker
        const isArmed = SECURITY_FACTIONS.has(npc.role) || INSURGENT_FACTIONS.has(npc.role);
        if (isArmed && dist <= 24.0 && typeof hasLineOfSight === "function" && hasLineOfSight(npc.group.position, target.group.position)) {
          npc.group.rotation.y = Math.atan2(
            target.group.position.x - npc.group.position.x,
            target.group.position.z - npc.group.position.z
          );

          if ((npc.factionFireCooldown || 0) <= 0) {
            npc.factionFireCooldown = npc.role === "guard" ? 0.85 : 0.45;
            const start = new THREE.Vector3(npc.group.position.x, 1.38, npc.group.position.z);
            const end = new THREE.Vector3(target.group.position.x, 1.28, target.group.position.z);
            drawPooledTracer(start, end, INSURGENT_FACTIONS.has(npc.role) ? 0x22c55e : 0x38bdf8);

            if (typeof window.playGameSound === "function") {
              window.playGameSound(npc.role === "guard" ? "glock16" : "P90", 0.4);
            }

            const dmg = npc.role === "guard" ? 22 : 19;
            window.damageNPC(target, dmg, npc, { weaponName: npc.role === "guard" ? "glock16" : "P90" });
          }
        } else if (!isArmed && dist < 12.0) {
          // Unarmed NPC (Scientist / Class-D) flees from whoever hit them
          if (typeof findAStarPath === "function" && (!npc.path || npc.path.length === 0)) {
            const awayX = npc.group.position.x + (npc.group.position.x - target.group.position.x) * 1.5;
            const awayZ = npc.group.position.z + (npc.group.position.z - target.group.position.z) * 1.5;
            npc.path = findAStarPath(npc.group.position, new THREE.Vector3(awayX, 0, awayZ));
            npc.pathIndex = 0;
          }
        }
      }
    }
  }

  // =========================================================
  // 6. CAPTURE-PHASE INPUT LISTENERS (MOUSE, [F], [R], MOBILE)
  // =========================================================
  window.addEventListener(
    "mousedown",
    function (e) {
      if (e.button !== 0) return;
      if (typeof canvas !== "undefined" && document.pointerLockElement !== canvas) return;

      const held =
        typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
          ? hotbar_items[item_held]
          : null;

      if (GUN_CONFIG[held]) {
        e.stopImmediatePropagation();
        triggerDown = true;
        window.fireCurrentWeapon();
      }
    },
    true
  );

  window.addEventListener("mouseup", function (e) {
    if (e.button === 0) triggerDown = false;
  });

  window.addEventListener(
    "keydown",
    function (e) {
      if (typeof isDead !== "undefined" && isDead) return;
      if (typeof isMenuOpen !== "undefined" && isMenuOpen) return;
      if (typeof isChatOpen !== "undefined" && isChatOpen) return;

      if (e.code === "KeyF") {
        e.stopImmediatePropagation();
        if (e.repeat) return;
        const held =
          typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
            ? hotbar_items[item_held]
            : null;
        if (GUN_CONFIG[held]) {
          triggerDown = true;
          window.fireCurrentWeapon();
        } else if (typeof performMeleeOrUseAction === "function") {
          performMeleeOrUseAction();
        }
      } else if (e.code === "KeyR") {
        const held =
          typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
            ? hotbar_items[item_held]
            : null;
        if (GUN_CONFIG[held]) {
          e.stopImmediatePropagation();
          window.reloadCurrentWeapon();
        }
      }
    },
    true
  );

  window.addEventListener("keyup", function (e) {
    if (e.code === "KeyF") triggerDown = false;
  });

  // =========================================================
  // 7. PER-FRAME HOOK (AUTO-FIRE, RELOAD, TRACERS & ANOMALY AI)
  // =========================================================
  function updateCombatFrame(dt) {
    if (gunCooldown > 0) gunCooldown = Math.max(0, gunCooldown - dt);

    if (gunReloadTimer > 0) {
      gunReloadTimer = Math.max(0, gunReloadTimer - dt);
      if (gunReloadTimer === 0) {
        const held =
          typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
            ? hotbar_items[item_held]
            : null;
        const spec = GUN_CONFIG[held];
        if (spec) {
          magCounts[held] = spec.magSize;
          if (typeof window.showStatusToast === "function") {
            window.showStatusToast(`${spec.label} reloaded!`, "#22c55e");
          }
        }
      }
    }

    const held =
      typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
        ? hotbar_items[item_held]
        : null;
    const spec = GUN_CONFIG[held];

    if (triggerDown && spec && spec.auto) {
      window.fireCurrentWeapon();
    }

    for (let i = 0; i < tracerPool.length; i++) {
      if (tracerPool[i].life > 0) {
        tracerPool[i].life -= dt;
        if (tracerPool[i].life <= 0) {
          tracerPool[i].line.visible = false;
        }
      }
    }

    // Update Ammo HUD cleanly
    const ammoHud = document.getElementById("weapon-ammo-hud");
    if (ammoHud) {
      if (!spec || (typeof isDead !== "undefined" && isDead)) {
        ammoHud.style.display = "none";
      } else {
        const inMag = magCounts[held] || 0;
        const reserve = getReserveBullets(spec.ammoType);
        const displayGun =
          typeof window.getDisplayItemName === "function" ? window.getDisplayItemName(held) : spec.label;
        const displayAmmo =
          typeof window.getDisplayItemName === "function" ? window.getDisplayItemName(spec.ammoType) : spec.ammoType;

        ammoHud.style.display = "block";
        ammoHud.innerHTML = `
          <div style="color:#38bdf8;font-weight:bold;">${String(displayGun).toUpperCase()}</div>
          <div style="font-size:16px;font-weight:bold;margin:2px 0;">
            ${gunReloadTimer > 0 ? "RELOADING..." : `${inMag} / ${spec.magSize}`}
          </div>
          <div style="color:#94a3b8;font-size:11px;">RESERVE (${displayAmmo}): ${reserve} [R]</div>
        `;
      }
    }

    updateAllAnomaliesAndBenignSCPs(dt);
    updateNPCFactionsAndAttackerAI(dt);
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateCombatFrame);
  }
})();
/*=========================================================/
/==[ NPC SITTING, CROUCHING, DETAINMENT & HELD ITEMS ]=====/
/=========================================================*/
(function () {
  "use strict";

  const SEAT_PROPS = new Map(); // mapName -> array of { x, y, z, yaw, occupiedBy }
  let lastSeatScanMap = "";

  const SECURITY_ROLES = new Set([
    "guard",
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7",
    "GOC"
  ]);

  // =========================================================
  // 1. 3D HELD ITEM ATTACHMENT & ROLE LOADOUT VISUALS
  // =========================================================
  window.equipNPCItem = function (npc, itemName) {
    if (!npc || !npc.rig || !npc.rig.rightArm || !npc.rig.rightArm.handMesh) return;

    // Remove previous held 3D mesh
    if (npc.heldItemMesh && npc.heldItemMesh.parent) {
      npc.heldItemMesh.parent.remove(npc.heldItemMesh);
    }
    npc.heldItemMesh = null;
    npc.heldItemName = itemName || null;

    if (!itemName || itemName === "fists") return;

    const builder =
      typeof window.createItemMesh === "function"
        ? window.createItemMesh
        : typeof createItemMesh === "function"
          ? createItemMesh
          : null;
    if (!builder) return;

    const mesh = builder(itemName);
    mesh.scale.setScalar(0.92);

    // Orient weapons, cards, mops, and consumables naturally in the NPC's right hand
    if (itemName === "glock16" || itemName === "deagle" || itemName === "P90") {
      mesh.rotation.set(Math.PI / 2, 0, 0);
      mesh.position.set(0, -0.04, 0.08);
    } else if (itemName === "mop" || itemName === "axe") {
      mesh.rotation.set(Math.PI * 0.42, 0, 0);
      mesh.position.set(0, -0.04, 0.14);
    } else if (itemName.includes("card") || itemName === "OmniCard") {
      mesh.rotation.set(Math.PI / 2, 0, 0);
      mesh.position.set(0, -0.05, 0.07);
    } else {
      mesh.position.set(0, -0.06, 0.05);
    }

    npc.rig.rightArm.handMesh.add(mesh);
    npc.heldItemMesh = mesh;
  };

  function assignInitialHeldItem(npc) {
    if (!npc || npc.isSCP || npc.isZombie || npc.heldItemName) return;
    const loot = Array.isArray(npc.loot) ? npc.loot : [];

    // Prioritize primary weapon or role tool
    const preferredOrder = [
      "P90",
      "deagle",
      "glock16",
      "axe",
      "level5card",
      "level4card",
      "level3card",
      "level2card",
      "medkit",
      "eye_drops",
      "vial",
      "mop",
      "water",
      "pizza"
    ];

    for (let i = 0; i < preferredOrder.length; i++) {
      if (loot.includes(preferredOrder[i])) {
        window.equipNPCItem(npc, preferredOrder[i]);
        return;
      }
    }

    // Fallback defaults by role
    if (npc.role === "scientest") window.equipNPCItem(npc, "level2card");
    else if (npc.role === "guard") window.equipNPCItem(npc, "glock16");
    else if (["MTF", "epsillion11", "NU-7", "aplha1", "beta7", "GOC"].includes(npc.role)) {
      window.equipNPCItem(npc, "P90");
    } else if (npc.role === "classD" && Math.random() < 0.45) {
      window.equipNPCItem(npc, Math.random() < 0.5 ? "mop" : "water");
    }
  }

  // =========================================================
  // 2. CHAIR, SOFA & BENCH SCANNER + NPC SITTING POSE
  // =========================================================
  function scanMapSeats() {
    const mapKey = typeof current_map === "string" ? current_map : "default";
    if (lastSeatScanMap === mapKey && SEAT_PROPS.has(mapKey)) return SEAT_PROPS.get(mapKey);
    if (typeof mapContainer === "undefined" || !mapContainer) return [];

    lastSeatScanMap = mapKey;
    const seats = [];
    const box = new THREE.Box3();
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    mapContainer.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      box.setFromObject(obj);
      box.getSize(size);
      box.getCenter(center);

      // Detect seat cushions / benches (seat top between 0.38m and 0.62m off floor)
      if (box.max.y >= 0.38 && box.max.y <= 0.62 && box.min.y <= 0.35) {
        const isChair = size.x >= 0.42 && size.x <= 0.95 && size.z >= 0.42 && size.z <= 0.95;
        const isBenchOrSofa =
          (size.x >= 1.4 && size.x <= 5.0 && size.z >= 0.48 && size.z <= 1.25) ||
          (size.z >= 1.4 && size.z <= 5.0 && size.x >= 0.48 && size.x <= 1.25);

        if (isChair) {
          seats.push({
            x: center.x,
            y: box.max.y,
            z: center.z,
            yaw: null,
            occupiedBy: null
          });
        } else if (isBenchOrSofa) {
          if (size.x > size.z) {
            [-size.x * 0.25, size.x * 0.25].forEach((ox) => {
              seats.push({ x: center.x + ox, y: box.max.y, z: center.z, yaw: null, occupiedBy: null });
            });
          } else {
            [-size.z * 0.25, size.z * 0.25].forEach((oz) => {
              seats.push({ x: center.x, y: box.max.y, z: center.z + oz, yaw: null, occupiedBy: null });
            });
          }
        }
      }
    });

    SEAT_PROPS.set(mapKey, seats);
    return seats;
  }

  window.sitNPCOnSeat = function (npc, seat, durationSec = 11.0) {
    if (!npc || !seat || npc.isDead || npc.isSCP || npc.isZombie || npc.hostile || npc.isCrouching || npc.isHandsUp || npc.isDetained) return false;
    if (seat.occupiedBy && seat.occupiedBy !== npc) return false;

    seat.occupiedBy = npc;
    npc.currentSeat = seat;
    npc.isSitting = true;
    npc.sitTimer = durationSec;
    npc.path = [];
    npc.pathIndex = 0;

    npc.group.position.set(seat.x, Math.max(-0.34, seat.y - 0.77), seat.z);
    if (typeof seat.yaw === "number") {
      npc.group.rotation.y = seat.yaw;
    }

    if (npc.rig && npc.rig.leftLeg && npc.rig.rightLeg) {
      npc.rig.leftLeg.hip.rotation.x = -Math.PI * 0.48;
      npc.rig.rightLeg.hip.rotation.x = -Math.PI * 0.48;
    }
    return true;
  };

  window.standNPCUp = function (npc) {
    if (!npc || !npc.isSitting) return;
    if (npc.currentSeat && npc.currentSeat.occupiedBy === npc) {
      npc.currentSeat.occupiedBy = null;
    }
    npc.currentSeat = null;
    npc.isSitting = false;
    npc.sitTimer = 0;
    npc.sitCooldown = 14.0;

    if (!npc.isDead && npc.group) {
      npc.group.position.y = 0;
      npc.group.position.x += Math.sin(npc.group.rotation.y) * 0.45;
      npc.group.position.z += Math.cos(npc.group.rotation.y) * 0.45;
    }
    if (npc.rig && npc.rig.leftLeg && npc.rig.rightLeg) {
      npc.rig.leftLeg.hip.rotation.x = 0;
      npc.rig.rightLeg.hip.rotation.x = 0;
    }
  };

  // =========================================================
  // 3. NPC CROUCHING, STAMINA SPRINTING & HANDS-UP DETAINMENT
  // =========================================================
  window.setNPCCrouch = function (npc, crouchState) {
    if (!npc || npc.isDead || npc.isSCP || npc.isZombie) return;
    if (crouchState && npc.isSitting) window.standNPCUp(npc);

    npc.isCrouching = !!crouchState;
    if (!npc.group) return;

    if (npc.isCrouching) {
      npc.group.scale.y = 0.62;
      if (npc.rig && npc.rig.leftLeg && npc.rig.rightLeg) {
        npc.rig.leftLeg.hip.rotation.x = -0.55;
        npc.rig.rightLeg.hip.rotation.x = -0.55;
      }
    } else {
      npc.group.scale.y = 1.0;
      if (!npc.isSitting && npc.rig && npc.rig.leftLeg && npc.rig.rightLeg) {
        npc.rig.leftLeg.hip.rotation.x = 0;
        npc.rig.rightLeg.hip.rotation.x = 0;
      }
    }
  };

  function ensureNPCCuffs(npc, visible) {
    if (!npc || !npc.group) return;
    if (!npc.cuffMeshGroup) {
      const g = new THREE.Group();
      const steelMat = new THREE.MeshStandardMaterial({
        color: 0xd1d5db,
        metalness: 0.9,
        roughness: 0.25
      });
      const cuffL = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.013, 8, 18), steelMat);
      cuffL.position.set(-0.13, 1.02, 0.24);
      cuffL.rotation.x = Math.PI / 2;

      const cuffR = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.013, 8, 18), steelMat);
      cuffR.position.set(0.13, 1.02, 0.24);
      cuffR.rotation.x = Math.PI / 2;

      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.20, 8), steelMat);
      chain.rotation.z = Math.PI / 2;
      chain.position.set(0, 1.02, 0.24);

      g.add(cuffL, cuffR, chain);
      npc.group.add(g);
      npc.cuffMeshGroup = g;
    }
    npc.cuffMeshGroup.visible = !!visible;
  }

  window.setNPCHandsUp = function (npc, active) {
    if (!npc || npc.isDead || npc.isSCP || npc.isZombie) return;
    if (active && npc.isSitting) window.standNPCUp(npc);
    if (active && npc.isCrouching) window.setNPCCrouch(npc, false);

    npc.isHandsUp = !!active;
    if (npc.isHandsUp) {
      npc.hostile = false;
      npc.isScared = false;
      npc.path = [];
      npc.pathIndex = 0;
    }
  };

  window.detainNPC = function (suspect, officer) {
    if (!suspect || suspect.isDead || suspect.isDetained) return;
    if (suspect.isSitting) window.standNPCUp(suspect);
    if (suspect.isCrouching) window.setNPCCrouch(suspect, false);

    suspect.isHandsUp = false;
    suspect.isDetained = true;
    suspect.hostile = false;
    suspect.isScared = false;
    suspect.combatTarget = null;
    suspect.detainedBy = officer || null;
    suspect.detainEscortTimer = 7.0;
    suspect.path = [];
    suspect.pathIndex = 0;

    // Confiscate contraband from suspect's loot & unequip held weapon
    if (Array.isArray(suspect.loot) && typeof isContrabandItem === "function") {
      suspect.loot = suspect.loot.filter((it) => !isContrabandItem(it));
    }
    if (suspect.heldItemName && typeof isContrabandItem === "function" && isContrabandItem(suspect.heldItemName)) {
      window.equipNPCItem(suspect, null);
    }

    ensureNPCCuffs(suspect, true);

    if (typeof window.npcSpeak === "function") {
      window.npcSpeak(suspect, "Alright, I surrender! Don't shoot!", "#fde68a", 3.2, true);
      if (officer) {
        window.npcSpeak(officer, "Master cuffs secured. Move along!", "#38bdf8", 3.2, true);
      }
    }
  };

  window.releaseDetainedNPC = function (suspect) {
    if (!suspect) return;
    suspect.isDetained = false;
    suspect.isHandsUp = false;
    suspect.detainedBy = null;
    suspect.detainEscortTimer = 0;
    ensureNPCCuffs(suspect, false);
  };

  // =========================================================
  // 4. CLASS-D ATTACKING GUARDS -> IMMEDIATE GUARD RESPONSE
  // =========================================================
  if (typeof window.damageNPC === "function") {
    const prevDamageNPC = window.damageNPC;
    window.damageNPC = function (victim, amount, attacker = "player", options = {}) {
      const result = prevDamageNPC.apply(this, arguments);

      const attackerNPC = attacker && typeof attacker === "object" && !attacker.isPlayer ? attacker : null;
      if (attackerNPC && victim && !victim.isDead) {
        // If a Class-D NPC attacks a Guard or MTF, all nearby Guards/MTF immediately target that Class-D!
        if (attackerNPC.role === "classD" && SECURITY_ROLES.has(victim.role)) {
          victim.combatTarget = attackerNPC;
          victim.hostile = true;
          victim.repathTimer = 0;

          if (Array.isArray(activeNPCs) && victim.group) {
            for (let i = 0; i < activeNPCs.length; i++) {
              const g = activeNPCs[i];
              if (!g || g.isDead || g.isZombie || g.isSCP || !SECURITY_ROLES.has(g.role)) continue;
              const d = Math.hypot(
                g.group.position.x - victim.group.position.x,
                g.group.position.z - victim.group.position.z
              );
              if (d <= 24.0 && typeof hasLineOfSight === "function" && hasLineOfSight(g.group.position, victim.group.position)) {
                g.combatTarget = attackerNPC;
                g.hostile = true;
                g.repathTimer = 0;
              }
            }
          }
        }

        // Unarmed NPCs (Scientists / Class-D) get scared and sprint away when hit!
        if (!SECURITY_ROLES.has(victim.role) && !victim.isSCP && !victim.isZombie && !victim.isDetained) {
          victim.isScared = true;
          victim.scaredTimer = 7.0;
          victim.scaredFromPos = attackerNPC.group ? attackerNPC.group.position.clone() : null;
        }
      }

      return result;
    };
  }

  // =========================================================
  // 5. AUTONOMOUS NPC ITEM USAGE (MEDKITS, DRINKS, SCP-500, CARDS)
  // =========================================================
  function consumeFromNPCLoot(npc, itemName) {
    if (!Array.isArray(npc.loot)) return false;
    const idx = npc.loot.indexOf(itemName);
    if (idx !== -1) {
      npc.loot.splice(idx, 1);
      return true;
    }
    return false;
  }

  function tryNPCUseOwnedItems(npc, dt) {
    if (!npc || npc.isDead || npc.isSCP || npc.isZombie || npc.isDetained || npc.isHandsUp) return;
    npc.itemUseCooldown = Math.max(0, (npc.itemUseCooldown || 0) - dt);
    if (npc.itemUseCooldown > 0) return;

    const loot = Array.isArray(npc.loot) ? npc.loot : [];

    // 1. Cure SCP-008 infection immediately if carrying SCP-500 / SCP-500-1
    if ((npc.infected008 || npc.isZombie) && (loot.includes("scp-500") || loot.includes("scp-500-1"))) {
      const cure = loot.includes("scp-500") ? "scp-500" : "scp-500-1";
      window.equipNPCItem(npc, cure);
      consumeFromNPCLoot(npc, cure);
      npc.infected008 = false;
      npc.infectionTimer = 0;
      npc.health = npc.maxHealth || 100;
      npc.itemUseCooldown = 4.0;
      if (typeof window.npcSpeak === "function") {
        window.npcSpeak(npc, "*Swallowed SCP-500—infection neutralized!*", "#a855f7", 3.5, true);
      }
      setTimeout(() => assignInitialHeldItem(npc), 1500);
      return;
    }

    // 2. Heal with Medkit or Bandage when injured (health < 65)
    if (npc.health < 65) {
      if (loot.includes("medkit")) {
        window.equipNPCItem(npc, "medkit");
        consumeFromNPCLoot(npc, "medkit");
        npc.health = Math.min(npc.maxHealth || 100, npc.health + 65);
        npc.itemUseCooldown = 5.0;
        if (typeof window.npcSpeak === "function") {
          window.npcSpeak(npc, "Patching up with a medkit!", "#22c55e", 3.0, true);
        }
        setTimeout(() => assignInitialHeldItem(npc), 1800);
        return;
      }
      if (loot.includes("bandage")) {
        window.equipNPCItem(npc, "bandage");
        consumeFromNPCLoot(npc, "bandage");
        npc.health = Math.min(npc.maxHealth || 100, npc.health + 30);
        npc.itemUseCooldown = 4.5;
        if (typeof window.npcSpeak === "function") {
          window.npcSpeak(npc, "Wrapping wounds with a bandage.", "#22c55e", 3.0, true);
        }
        setTimeout(() => assignInitialHeldItem(npc), 1600);
        return;
      }
    }

    // 3. Drink SCP-207 for stamina & speed boost when chasing or fleeing
    if ((npc.hostile || npc.isScared) && loot.includes("scp-207") && !npc.has207Boost) {
      window.equipNPCItem(npc, "scp-207");
      consumeFromNPCLoot(npc, "scp-207");
      npc.has207Boost = true;
      npc.stamina = 100;
      npc.health = Math.min(npc.maxHealth || 100, npc.health + 15);
      npc.itemUseCooldown = 6.0;
      if (typeof window.npcSpeak === "function") {
        window.npcSpeak(npc, "*Drinks SCP-207—adrenaline surging!*", "#ef4444", 3.2, true);
      }
      setTimeout(() => assignInitialHeldItem(npc), 1500);
      return;
    }

    // 4. Casual break item usage while sitting or idle (water, pizza, MRE, coffee-beans, eye_drops)
    if (!npc.hostile && !npc.isScared && Math.random() < dt * 0.08) {
      const breakItems = ["water", "pizza", "MRE", "coffee-beans", "eye_drops"];
      const found = breakItems.find((it) => loot.includes(it));
      if (found) {
        window.equipNPCItem(npc, found);
        consumeFromNPCLoot(npc, found);
        npc.health = Math.min(npc.maxHealth || 100, npc.health + 10);
        npc.stamina = Math.min(100, (npc.stamina ?? 100) + 25);
        npc.itemUseCooldown = 12.0;
        const actionLine =
          found === "eye_drops"
            ? "*Uses eye drops before checking containment.*"
            : found === "water"
              ? "*Takes a sip of water.*"
              : found === "coffee-beans"
                ? "*Chews some roasted coffee beans.*"
                : `*Eats ${found} on break.*`;
        if (typeof window.npcSpeak === "function") {
          window.npcSpeak(npc, actionLine, "#38bdf8", 3.0, false);
        }
        setTimeout(() => assignInitialHeldItem(npc), 2200);
        return;
      }
    }

    // 5. Keycard door usage: if NPC walks within 2.5m of a closed keycard blast door, swipe their card
    if (typeof mapContainer !== "undefined" && mapContainer && Math.random() < dt * 1.5) {
      const hasCard = loot.some((it) => it && (it.includes("card") || it === "OmniCard"));
      if (hasCard) {
        mapContainer.traverse((obj) => {
          if (!obj.isMesh || typeof obj.userData?.onInteract !== "function") return;
          const wp = new THREE.Vector3();
          obj.getWorldPosition(wp);
          if (Math.hypot(wp.x - npc.group.position.x, wp.z - npc.group.position.z) <= 2.4) {
            const card = loot.find((it) => it && (it.includes("card") || it === "OmniCard"));
            if (card && npc.heldItemName !== card) {
              window.equipNPCItem(npc, card);
              setTimeout(() => assignInitialHeldItem(npc), 1800);
            }
          }
        });
      }
    }
  }

  // =========================================================
  // 6. PER-FRAME HOOK: STAMINA SPRINTING, CROUCHING, DETAINMENT & ITEMS
  // =========================================================
  function updateNPCSittingCrouchingAndItems(dt) {
    if (!Array.isArray(activeNPCs)) return;
    const seats = scanMapSeats();

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isSCP || npc.isZombie) continue;

      // Initialize NPC stamina pool
      if (typeof npc.stamina !== "number") npc.stamina = 100;

      // On death: stand up, clear cuffs, and unequip held mesh (items remain in lootable pockets—no floor drop)
      if (npc.isDead) {
        if (npc.isSitting) window.standNPCUp(npc);
        if (npc.isCrouching) window.setNPCCrouch(npc, false);
        if (npc.isDetained) window.releaseDetainedNPC(npc);
        if (npc.heldItemName) {
          window.equipNPCItem(npc, null);
        }
        continue;
      }

      // Ensure NPC is holding their 3D item when not detained
      if (!npc.heldItemName && !npc.isDetained) {
        assignInitialHeldItem(npc);
      }

      npc.sitCooldown = Math.max(0, (npc.sitCooldown || 0) - dt);
      npc.crouchCooldown = Math.max(0, (npc.crouchCooldown || 0) - dt);

      // -------------------------------------------------------
      // A. HANDS-UP & DETAINMENT ESCORT STATE
      // -------------------------------------------------------
      if (npc.isHandsUp) {
        npc.path = [];
        if (npc.rig && npc.rig.leftArm && npc.rig.rightArm) {
          npc.rig.leftArm.shoulder.rotation.x = Math.PI * 0.88;
          npc.rig.rightArm.shoulder.rotation.x = Math.PI * 0.88;
        }
        // Check if a Guard or MTF walks up within 1.8m to apply master cuffs!
        for (let g = 0; g < activeNPCs.length; g++) {
          const guard = activeNPCs[g];
          if (!guard || guard.isDead || guard.isZombie || !SECURITY_ROLES.has(guard.role)) continue;
          const d = Math.hypot(guard.group.position.x - npc.group.position.x, guard.group.position.z - npc.group.position.z);
          if (d <= 2.1) {
            window.detainNPC(npc, guard);
            break;
          }
        }
        continue;
      }

      if (npc.isDetained) {
        ensureNPCCuffs(npc, true);
        if (npc.rig && npc.rig.leftArm && npc.rig.rightArm) {
          npc.rig.leftArm.shoulder.rotation.x = -0.55;
          npc.rig.rightArm.shoulder.rotation.x = -0.55;
        }

        const officer = npc.detainedBy;
        if (officer && !officer.isDead && officer.group) {
          // Walk in tow behind escorting officer
          const followTarget = new THREE.Vector3(
            officer.group.position.x - Math.sin(officer.group.rotation.y) * 1.1,
            0,
            officer.group.position.z - Math.cos(officer.group.rotation.y) * 1.1
          );
          const dist = Math.hypot(followTarget.x - npc.group.position.x, followTarget.z - npc.group.position.z);
          if (dist > 0.65) {
            const step = Math.min(dist, 2.5 * dt);
            npc.group.position.x += ((followTarget.x - npc.group.position.x) / dist) * step;
            npc.group.position.z += ((followTarget.z - npc.group.position.z) / dist) * step;
            npc.group.rotation.y = Math.atan2(
              followTarget.x - npc.group.position.x,
              followTarget.z - npc.group.position.z
            );
          }
        }

        npc.detainEscortTimer = (npc.detainEscortTimer || 6.0) - dt;
        if (npc.detainEscortTimer <= 0 || !officer || officer.isDead) {
          window.releaseDetainedNPC(npc);
        }
        continue;
      }

      // -------------------------------------------------------
      // B. SCARED FLEEING, STAMINA SPRINTING & STEALTH CROUCHING
      // -------------------------------------------------------
      // Check if an unarmed NPC sees a hostile SCP, zombie, or gunfire nearby -> get scared!
      if (!SECURITY_ROLES.has(npc.role) && !npc.isScared && Math.random() < dt * 1.5) {
        for (let t = 0; t < activeNPCs.length; t++) {
          const threat = activeNPCs[t];
          if (!threat || threat === npc || threat.isDead) continue;
          const isDanger =
            threat.isZombie ||
            (threat.isSCP && !["scp999", "scp131", "scp131a", "scp131b"].includes(threat.scpType) &&
              !(threat.scpType === "scp096" && threat.rageState === "docile") &&
              !(threat.scpType === "scp173" && threat.isContainedInCell));
          if (!isDanger) continue;

          const d = Math.hypot(threat.group.position.x - npc.group.position.x, threat.group.position.z - npc.group.position.z);
          if (d <= 14.0 && typeof hasLineOfSight === "function" && hasLineOfSight(npc.group.position, threat.group.position)) {
            npc.isScared = true;
            npc.scaredTimer = 6.5;
            npc.scaredFromPos = threat.group.position.clone();
            break;
          }
        }
      }

      if (npc.isScared) {
        if (npc.isSitting) window.standNPCUp(npc);
        if (npc.isCrouching) window.setNPCCrouch(npc, false);

        npc.scaredTimer = Math.max(0, (npc.scaredTimer || 0) - dt);
        if (npc.scaredTimer <= 0) {
          npc.isScared = false;
          npc.scaredFromPos = null;
        } else {
          // Sprint away using stamina!
          const canSprint = npc.stamina > 8 && !npc.isExhausted;
          if (canSprint) {
            npc.stamina = Math.max(0, npc.stamina - 22 * dt);
            if (npc.stamina <= 5) npc.isExhausted = true;
          } else {
            npc.stamina = Math.min(100, npc.stamina + 14 * dt);
            if (npc.stamina >= 35) npc.isExhausted = false;
          }

          const sprintBoost = canSprint ? (npc.has207Boost ? 3.8 : 2.9) : 0.4;
          if (npc.path && npc.pathIndex < npc.path.length) {
            const wp = npc.path[npc.pathIndex];
            const dx = wp.x - npc.group.position.x;
            const dz = wp.z - npc.group.position.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.35) {
              let nx = npc.group.position.x + (dx / d) * sprintBoost * dt;
              let nz = npc.group.position.z + (dz / d) * sprintBoost * dt;
              if (typeof resolveNPCCollisions === "function") {
                const res = resolveNPCCollisions(npc, nx, nz);
                nx = res.x;
                nz = res.z;
              }
              npc.group.position.x = nx;
              npc.group.position.z = nz;
            }
          } else if (npc.scaredFromPos && typeof findAStarPath === "function") {
            const awayX = npc.group.position.x + (npc.group.position.x - npc.scaredFromPos.x) * 1.6;
            const awayZ = npc.group.position.z + (npc.group.position.z - npc.scaredFromPos.z) * 1.6;
            npc.path = findAStarPath(npc.group.position, new THREE.Vector3(awayX, 0, awayZ));
            npc.pathIndex = 0;
          }
        }
      } else {
        // Recover stamina when not scared/sprinting
        npc.stamina = Math.min(100, npc.stamina + 16 * dt);
        if (npc.stamina >= 35) npc.isExhausted = false;
      }

      // -------------------------------------------------------
      // C. CLASS-D HANDS-UP SURRENDER WHEN CORNERED BY ARMED GUARD
      // -------------------------------------------------------
      if (npc.role === "classD" && !npc.isHandsUp && !npc.isDetained && !npc.hostile && Math.random() < dt * 1.2) {
        for (let g = 0; g < activeNPCs.length; g++) {
          const guard = activeNPCs[g];
          if (!guard || guard.isDead || guard.isZombie || !SECURITY_ROLES.has(guard.role)) continue;
          if (!guard.hostile) continue;
          const d = Math.hypot(guard.group.position.x - npc.group.position.x, guard.group.position.z - npc.group.position.z);
          if (d <= 6.5 && typeof hasLineOfSight === "function" && hasLineOfSight(guard.group.position, npc.group.position)) {
            window.setNPCHandsUp(npc, true);
            guard.hostile = false;
            guard.combatTarget = null;
            if (typeof findAStarPath === "function") {
              guard.path = findAStarPath(guard.group.position, npc.group.position);
              guard.pathIndex = 0;
            }
            if (typeof window.npcSpeak === "function") {
              window.npcSpeak(npc, "Hands up! I'm not resisting!", "#fde68a", 3.0, true);
            }
            break;
          }
        }
      }

      // -------------------------------------------------------
      // D. NPC CROUCHING (STEALTH HIDING OR TAKING COVER)
      // -------------------------------------------------------
      if (npc.isCrouching) {
        npc.crouchTimer = Math.max(0, (npc.crouchTimer || 0) - dt);
        if (npc.crouchTimer <= 0 || npc.isScared || npc.isHandsUp) {
          window.setNPCCrouch(npc, false);
          npc.crouchCooldown = 12.0;
        }
      } else if (!npc.isSitting && !npc.isScared && !npc.isHandsUp && npc.crouchCooldown <= 0 && Math.random() < dt * 0.15) {
        // Class-D crouch-sneaks when a Guard is nearby; Guards/MTF occasionally crouch-check low cover
        if (npc.role === "classD") {
          const nearGuard = activeNPCs.some(
            (g) =>
              !g.isDead &&
              SECURITY_ROLES.has(g.role) &&
              Math.hypot(g.group.position.x - npc.group.position.x, g.group.position.z - npc.group.position.z) <= 10.0
          );
          if (nearGuard) {
            window.setNPCCrouch(npc, true);
            npc.crouchTimer = 5.0 + Math.random() * 4.0;
          }
        } else if (SECURITY_ROLES.has(npc.role) && npc.hostile) {
          window.setNPCCrouch(npc, true);
          npc.crouchTimer = 3.0;
        }
      }

      // -------------------------------------------------------
      // E. SITTING ON CHAIRS, BENCHES & SOFAS
      // -------------------------------------------------------
      if (npc.isSitting) {
        if (npc.hostile || npc.isFollowingPlayer || npc.timedFollowTimer > 0 || npc.isScared) {
          window.standNPCUp(npc);
        } else {
          npc.sitTimer -= dt;
          npc.path = [];
          if (npc.rig && npc.rig.leftLeg && npc.rig.rightLeg) {
            npc.rig.leftLeg.hip.rotation.x = -Math.PI * 0.48;
            npc.rig.rightLeg.hip.rotation.x = -Math.PI * 0.48;
          }
          if (npc.sitTimer <= 0) {
            window.standNPCUp(npc);
          }
        }
      } else if (!npc.hostile && !npc.isFollowingPlayer && !npc.isCrouching && !npc.isScared && npc.sitCooldown <= 0 && (!npc.path || npc.path.length === 0)) {
        for (let s = 0; s < seats.length; s++) {
          const seat = seats[s];
          if (seat.occupiedBy) continue;
          const d = Math.hypot(seat.x - npc.group.position.x, seat.z - npc.group.position.z);
          if (d <= 2.4 && Math.random() < dt * 0.35) {
            window.sitNPCOnSeat(npc, seat, 9.0 + Math.random() * 6.0);
            break;
          }
        }
      }

      // -------------------------------------------------------
      // F. REALISTIC RIGHT-ARM POSE & FLOOR ITEM PICKUP
      // -------------------------------------------------------
      if (npc.rig && npc.rig.rightArm && npc.heldItemName && !npc.isHandsUp && !npc.isDetained) {
        const isGun = ["glock16", "deagle", "P90"].includes(npc.heldItemName);
        if (isGun) {
          npc.rig.rightArm.shoulder.rotation.x = npc.hostile ? -Math.PI * 0.48 : -0.45;
        } else if (!npc.hostile) {
          npc.rig.rightArm.shoulder.rotation.x = -0.35;
        }
      }

      if (!npc.isSitting && !npc.isDetained && Array.isArray(window.worldItems) && Math.random() < dt * 1.2) {
        for (let w = window.worldItems.length - 1; w >= 0; w--) {
          const wi = window.worldItems[w];
          if (!wi || !wi.userData?.itemName) continue;
 if (wi.userData?.isCafeteriaMeal) continue;
          const d = Math.hypot(wi.position.x - npc.group.position.x, wi.position.z - npc.group.position.z);
          if (d <= 1.65) {
            const picked = wi.userData.itemName;
            if (picked === "008stained_vial") continue;
            npc.loot.push(picked);
            window.equipNPCItem(npc, picked);
            if (typeof mapContainer !== "undefined") mapContainer.remove(wi);
            window.worldItems.splice(w, 1);
            if (typeof window.npcSpeak === "function") {
              window.npcSpeak(npc, `Picked up ${picked}.`, "#94a3b8", 2.5, false);
            }
            break;
          }
        }
      }

      // Run autonomous item usage logic
      tryNPCUseOwnedItems(npc, dt);
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateNPCSittingCrouchingAndItems);
  }
})();
/*=========================================================/
/====[ PERSISTENT NPC & SCP DEATHS ACROSS SECTORS ]========/
/=========================================================*/
(function () {
  "use strict";

  // Stores dead NPCs for the current run: key -> { id, role, map, x, y, z, loot, hairStyle }
  window.deadNPCRegistry = new Map();

  function getRegistryKey(mapName, npcId) {
    return `${mapName || "global"}::${String(npcId || "").trim()}`;
  }

  // 1. Record NPC / SCP death + exact position + remaining pocket loot
  if (typeof window.defeatNPC === "function") {
    const origDefeatNPC = window.defeatNPC;
    window.defeatNPC = function (npc) {
      const res = origDefeatNPC.apply(this, arguments);

      if (npc && npc.id) {
        const mapName = typeof current_map === "string" ? current_map : "global";
        const key = getRegistryKey(mapName, npc.id);
        window.deadNPCRegistry.set(key, {
          id: npc.id,
          role: npc.role,
          map: mapName,
          x: npc.group ? npc.group.position.x : 0,
          y: 0.22,
          z: npc.group ? npc.group.position.z : 0,
          loot: Array.isArray(npc.loot) ? npc.loot.slice() : []
        });
      }

      return res;
    };
  }

  // 2. Intercept window.spawnNPC so dead IDs never respawn alive when re-entering a sector
  if (typeof window.spawnNPC === "function") {
    const origSpawnNPC = window.spawnNPC;
    window.spawnNPC = function (roleKey, x, y, z, options = {}) {
      const opts = typeof x === "object" && x !== null ? (y || {}) : (options || {});
      const mapName = typeof current_map === "string" ? current_map : "global";
      const candidateId = opts.name;

      // If this named NPC/SCP already died in this sector during the current run:
      if (candidateId) {
        const key = getRegistryKey(mapName, candidateId);
        const deadRecord = window.deadNPCRegistry.get(key);

        if (deadRecord) {
          // Spawn them already dead at their exact death spot with whatever loot wasn't taken yet
          const corpse = origSpawnNPC.call(
            this,
            roleKey,
            deadRecord.x,
            0,
            deadRecord.z,
            Object.assign({}, opts, {
              name: deadRecord.id,
              hostile: false,
              loot: deadRecord.loot.slice()
            })
          );

          if (corpse) {
            corpse.isDead = true;
            corpse.hostile = false;
            corpse.health = 0;
            if (corpse.alertSprite) corpse.alertSprite.visible = false;
            if (corpse.group) {
              corpse.group.rotation.z = Math.PI / 2;
              corpse.group.position.y = 0.22;
            }
          }
          return corpse;
        }
      }

      return origSpawnNPC.apply(this, arguments);
    };
  }

  // 3. Also prevent dead cross-sector pursuers from queuing up
  if (typeof window.SwitchSector === "function") {
    const origSwitch = window.SwitchSector;
    window.SwitchSector = function () {
      const result = origSwitch.apply(this, arguments);
      if (Array.isArray(window.crossSectorPursuers)) {
        window.crossSectorPursuers = window.crossSectorPursuers.filter((p) => {
          if (!p || !p.name) return true;
          for (const entry of window.deadNPCRegistry.values()) {
            if (entry.id === p.name) return false;
          }
          return true;
        });
      }
      return result;
    };
    window.switchMap = window.SwitchSector;
    window.SwitchMap = window.SwitchSector;
  }

  // 4. Reset graveyard when starting a fresh run on Respawn
  if (typeof window.respawnPlayer === "function") {
    const origRespawn = window.respawnPlayer;
    window.respawnPlayer = function () {
      window.deadNPCRegistry.clear();
      return origRespawn.apply(this, arguments);
    };
  }
})();
/*=========================================================/
/======[ CDCZ CLASS-D BASKETBALL PICKUP GAME MODULE ]======/
/=========================================================*/
(function () {
  "use strict";

  let courtScannedMap = "";
  let courtBallMesh = null;
  let courtHoops = []; // Array of THREE.Vector3 rim positions
  let courtCenter = null;

  // Active pickup game state
  const bballState = {
    carrier: null,          // NPC currently holding/dribbling the ball
    dribblePhase: 0,
    actionTimer: 0,
    inFlight: false,
    flightTime: 0,
    flightDuration: 0.9,
    flightStart: new THREE.Vector3(),
    flightEnd: new THREE.Vector3(),
    flightArcHeight: 2.2,
    isShotAtHoop: false,
    shotMade: false,
    passTargetNPC: null,
    reboundCooldown: 0
  };

  // =========================================================
  // 1. AUTO-DETECT BASKETBALL & HOOP RIMS IN CDCZ
  // =========================================================
  function scanCDCZCourtProps() {
    const mapKey = typeof current_map === "string" ? current_map : "";
    if (mapKey !== "CDCZ") {
      courtBallMesh = null;
      courtHoops = [];
      courtCenter = null;
      bballState.carrier = null;
      bballState.inFlight = false;
      return false;
    }

    if (courtScannedMap === "CDCZ" && courtBallMesh && courtHoops.length > 0) {
      return true;
    }

    if (typeof mapContainer === "undefined" || !mapContainer) return false;
    courtScannedMap = "CDCZ";
    courtBallMesh = null;
    courtHoops = [];

    const box = new THREE.Box3();
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    mapContainer.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      box.setFromObject(obj);
      box.getSize(size);
      box.getCenter(center);

      // 1. Detect Basketball (orange sphere near floor, diameter ~0.24m–0.48m)
      const isSphereLike =
        obj.geometry.type === "SphereGeometry" ||
        (Math.abs(size.x - size.y) < 0.08 &&
          Math.abs(size.y - size.z) < 0.08 &&
          size.x >= 0.22 &&
          size.x <= 0.52 &&
          center.y <= 1.2);

      if (isSphereLike && obj.material && obj.material.color) {
        const c = obj.material.color;
        // Orange/brown basketball hue check
        if (c.r > 0.45 && c.g > 0.12 && c.g < 0.55 && c.b < 0.25) {
          courtBallMesh = obj;
        }
      }

      // 2. Detect Hoop Rims (torus or ring elevated between 2.3m and 3.6m)
      const isRimLike =
        (obj.geometry.type === "TorusGeometry" ||
          (size.y <= 0.22 && size.x >= 0.45 && size.x <= 1.15 && size.z >= 0.45 && size.z <= 1.15)) &&
        center.y >= 2.3 &&
        center.y <= 3.7;

      if (isRimLike) {
        // Avoid duplicate detections within 1.5m
        const dup = courtHoops.some((h) => h.distanceTo(center) < 1.5);
        if (!dup) {
          courtHoops.push(center.clone());
        }
      }
    });

    // Compute court center from detected hoops (or fallback to ball position)
    if (courtHoops.length >= 2) {
      courtCenter = new THREE.Vector3()
        .addVectors(courtHoops[0], courtHoops[1])
        .multiplyScalar(0.5);
      courtCenter.y = 0;
    } else if (courtHoops.length === 1) {
      courtCenter = courtHoops[0].clone();
      courtCenter.y = 0;
    } else if (courtBallMesh) {
      courtCenter = courtBallMesh.position.clone();
      courtCenter.y = 0;
    }

    return !!(courtBallMesh && courtHoops.length > 0);
  }

  // =========================================================
  // 2. ELIGIBILITY & INTERRUPT CHECKS FOR CLASS-D BALLERS
  // =========================================================
  function isEligibleClassDBaller(npc) {
    if (!npc || npc.isDead || npc.isSCP || npc.isZombie) return false;
    if (npc.role !== "classD") return false;
    if (npc.hostile || npc.isScared || npc.isHandsUp || npc.isDetained || npc.isConversing) {
      return false;
    }
    return true;
  }

  function releaseBallFromCarrier() {
    if (!bballState.carrier) return;
    const carrier = bballState.carrier;
    carrier.isPlayingBasketball = false;
    bballState.carrier = null;

    if (courtBallMesh && carrier.group) {
      courtBallMesh.position.set(
        carrier.group.position.x + Math.sin(carrier.group.rotation.y) * 0.45,
        0.18,
        carrier.group.position.z + Math.cos(carrier.group.rotation.y) * 0.45
      );
    }
  }

  function getNearestHoop(pos) {
    let best = courtHoops[0];
    let bestD = Infinity;
    for (let i = 0; i < courtHoops.length; i++) {
      const d = Math.hypot(courtHoops[i].x - pos.x, courtHoops[i].z - pos.z);
      if (d < bestD) {
        bestD = d;
        best = courtHoops[i];
      }
    }
    return best;
  }

  // =========================================================
  // 3. LAUNCH ARC PASS OR SHOT AT HOOP
  // =========================================================
  function launchBallArc(startVec, targetVec, arcHeight, duration, isShot, shooterNPC, passTarget) {
    bballState.inFlight = true;
    bballState.flightTime = 0;
    bballState.flightDuration = duration;
    bballState.flightStart.copy(startVec);
    bballState.flightEnd.copy(targetVec);
    bballState.flightArcHeight = arcHeight;
    bballState.isShotAtHoop = isShot;
    bballState.passTargetNPC = passTarget || null;

    if (isShot) {
      const dist = Math.hypot(targetVec.x - startVec.x, targetVec.z - startVec.z);
      // ~48% make chance up close, ~30% from deep
      const makeChance = dist < 5.5 ? 0.48 : 0.30;
      bballState.shotMade = Math.random() < makeChance;

      if (!bballState.shotMade) {
        // Rim brick bounce offset
        bballState.flightEnd.x += (Math.random() - 0.5) * 0.55;
        bballState.flightEnd.z += (Math.random() - 0.5) * 0.55;
      }

      if (shooterNPC && typeof window.npcSpeak === "function") {
        const callouts = ["Kobe!", "For three!", "Watch this!", "Buckets!", "Corner shot!"];
        window.npcSpeak(
          shooterNPC,
          callouts[Math.floor(Math.random() * callouts.length)],
          "#f59e0b",
          2.2,
          true
        );
      }
    }
  }

  // =========================================================
  // 4. PER-FRAME PICKUP GAME LOOP
  // =========================================================
  function updateClassDBasketball(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (!scanCDCZCourtProps() || !Array.isArray(activeNPCs)) return;

    if (bballState.reboundCooldown > 0) {
      bballState.reboundCooldown = Math.max(0, bballState.reboundCooldown - dt);
    }

    // Gather eligible Class-D inmates within 18m of the court
    const courtClassDs = [];
    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!isEligibleClassDBaller(npc)) {
        if (bballState.carrier === npc) releaseBallFromCarrier();
        npc.isPlayingBasketball = false;
        continue;
      }
      const distToCourt = Math.hypot(
        npc.group.position.x - courtCenter.x,
        npc.group.position.z - courtCenter.z
      );
      if (distToCourt <= 18.0) {
        courtClassDs.push(npc);
      } else if (bballState.carrier === npc) {
        releaseBallFromCarrier();
      }
    }

    // Pause pickup game if any Guard/MTF is actively hostile on the court
    const securityAlertOnCourt = activeNPCs.some(
      (n) =>
        !n.isDead &&
        n.hostile &&
        ["guard", "MTF"].includes(n.role) &&
        Math.hypot(n.group.position.x - courtCenter.x, n.group.position.z - courtCenter.z) <= 18.0
    );
    if (securityAlertOnCourt) {
      releaseBallFromCarrier();
      return;
    }

    // -------------------------------------------------------
    // A. ANIMATE BALL IN FLIGHT (PASS OR SHOT ARC)
    // -------------------------------------------------------
    if (bballState.inFlight && courtBallMesh) {
      bballState.flightTime += dt;
      const t = Math.min(1, bballState.flightTime / bballState.flightDuration);

      const curX = THREE.MathUtils.lerp(bballState.flightStart.x, bballState.flightEnd.x, t);
      const curZ = THREE.MathUtils.lerp(bballState.flightStart.z, bballState.flightEnd.z, t);
      const baseY = THREE.MathUtils.lerp(bballState.flightStart.y, bballState.flightEnd.y, t);
      const arcY = baseY + Math.sin(t * Math.PI) * bballState.flightArcHeight;

      courtBallMesh.position.set(curX, arcY, curZ);
      courtBallMesh.rotation.x += dt * 9.0;
      courtBallMesh.rotation.z += dt * 5.0;

      if (t >= 1) {
        bballState.inFlight = false;

        if (bballState.isShotAtHoop) {
          // Trigger CDCZ hoop's built-in interact/score handler if present
          mapContainer.traverse((obj) => {
            if (!obj.isMesh || typeof obj.userData?.onInteract !== "function") return;
            const wp = new THREE.Vector3();
            obj.getWorldPosition(wp);
            if (wp.distanceTo(bballState.flightEnd) <= 2.2 && bballState.shotMade) {
              obj.userData.onInteract();
            }
          });

          // Announce make or miss from a nearby Class-D
          const reactor = courtClassDs[0];
          if (reactor && typeof window.npcSpeak === "function") {
            if (bballState.shotMade) {
              window.npcSpeak(reactor, "SWISH! Nothing but net!", "#22c55e", 2.8, true);
            } else {
              window.npcSpeak(reactor, "Off the rim! Grab the rebound!", "#94a3b8", 2.5, false);
            }
          }

          // Drop ball back down to court floor under rim
          courtBallMesh.position.set(
            bballState.flightEnd.x + (Math.random() - 0.5) * 1.1,
            0.18,
            bballState.flightEnd.z + (Math.random() - 0.5) * 1.1
          );
          bballState.reboundCooldown = 1.4;
        } else if (
          bballState.passTargetNPC &&
          isEligibleClassDBaller(bballState.passTargetNPC)
        ) {
          // Teammate catches the pass!
          bballState.carrier = bballState.passTargetNPC;
          bballState.carrier.isPlayingBasketball = true;
          bballState.actionTimer = 2.2 + Math.random() * 1.8;
        } else {
          courtBallMesh.position.y = 0.18;
          bballState.reboundCooldown = 1.2;
        }
      }
      return;
    }

    // -------------------------------------------------------
    // B. LOOSE BALL ON COURT -> NEAREST CLASS-D RUNS TO GRAB IT
    // -------------------------------------------------------
    if (!bballState.carrier && courtBallMesh && bballState.reboundCooldown <= 0) {
      // Only chase the ball if it's near the court floor (not currently held by the player)
      if (courtBallMesh.position.y <= 0.65 && courtClassDs.length > 0) {
        let closestD = Infinity;
        let chaser = null;
        for (let i = 0; i < courtClassDs.length; i++) {
          const d = Math.hypot(
            courtClassDs[i].group.position.x - courtBallMesh.position.x,
            courtClassDs[i].group.position.z - courtBallMesh.position.z
          );
          if (d < closestD) {
            closestD = d;
            chaser = courtClassDs[i];
          }
        }

        if (chaser) {
          chaser.isPlayingBasketball = true;
          if (closestD <= 1.35) {
            bballState.carrier = chaser;
            bballState.actionTimer = 2.5 + Math.random() * 2.0;
            if (typeof window.npcSpeak === "function" && Math.random() < 0.45) {
              window.npcSpeak(chaser, "My ball! Check it!", "#38bdf8", 2.2, true);
            }
          } else if (typeof findAStarPath === "function" && (!chaser.path || chaser.path.length === 0)) {
            chaser.path = findAStarPath(chaser.group.position, courtBallMesh.position);
            chaser.pathIndex = 0;
          }
        }
      }
      return;
    }

    // -------------------------------------------------------
    // C. BALL CARRIER DRIBBLING, PASSING & SHOOTING
    // -------------------------------------------------------
    const carrier = bballState.carrier;
    if (!carrier || !courtBallMesh) return;

    if (carrier.isSitting && typeof window.standNPCUp === "function") {
      window.standNPCUp(carrier);
    }

    const hoop = getNearestHoop(carrier.group.position);
    if (!hoop) return;

    // Dribble bounce animation in front of carrier's right hand
    bballState.dribblePhase += dt * 9.5;
    const bounceY = 0.18 + Math.abs(Math.sin(bballState.dribblePhase)) * 0.78;
    const forwardX = Math.sin(carrier.group.rotation.y);
    const forwardZ = Math.cos(carrier.group.rotation.y);

    courtBallMesh.position.set(
      carrier.group.position.x + forwardX * 0.45 + Math.cos(carrier.group.rotation.y) * 0.22,
      bounceY,
      carrier.group.position.z + forwardZ * 0.45 - Math.sin(carrier.group.rotation.y) * 0.22
    );

    // Animate dribbling arm
    if (carrier.rig && carrier.rig.rightArm) {
      carrier.rig.rightArm.shoulder.rotation.x = -0.65 + Math.sin(bballState.dribblePhase) * 0.35;
    }

    // Jog toward shooting range (4.2m–6.5m from rim)
    const distToHoop = Math.hypot(hoop.x - carrier.group.position.x, hoop.z - carrier.group.position.z);
    if (distToHoop > 6.2 && typeof findAStarPath === "function" && (!carrier.path || carrier.path.length === 0)) {
      const spotX = hoop.x + ((carrier.group.position.x - hoop.x) / distToHoop) * 4.8;
      const spotZ = hoop.z + ((carrier.group.position.z - hoop.z) / distToHoop) * 4.8;
      carrier.path = findAStarPath(carrier.group.position, new THREE.Vector3(spotX, 0, spotZ));
      carrier.pathIndex = 0;
    } else if (distToHoop <= 6.2) {
      carrier.path = [];
      carrier.group.rotation.y = Math.atan2(
        hoop.x - carrier.group.position.x,
        hoop.z - carrier.group.position.z
      );
    }

    // Teammates on the court spread out around the key to receive passes
    for (let i = 0; i < courtClassDs.length; i++) {
      const mate = courtClassDs[i];
      if (mate === carrier) continue;
      mate.isPlayingBasketball = true;
      if ((!mate.path || mate.path.length === 0) && Math.random() < dt * 0.6 && typeof findAStarPath === "function") {
        const angle = (i * 1.4) + Math.random() * 0.8;
        const rx = hoop.x + Math.cos(angle) * 4.5;
        const rz = hoop.z + Math.sin(angle) * 4.5;
        mate.path = findAStarPath(mate.group.position, new THREE.Vector3(rx, 0, rz));
        mate.pathIndex = 0;
      }
    }

    // Decide whether to Pass to a teammate or Shoot at the rim
    bballState.actionTimer -= dt;
    if (bballState.actionTimer <= 0 && distToHoop <= 7.0) {
      const teammates = courtClassDs.filter((c) => c !== carrier);
      const startPos = new THREE.Vector3(
        carrier.group.position.x,
        1.55,
        carrier.group.position.z
      );

      if (teammates.length > 0 && Math.random() < 0.42) {
        // Pass to open teammate!
        const receiver = teammates[Math.floor(Math.random() * teammates.length)];
        const targetPos = new THREE.Vector3(
          receiver.group.position.x,
          1.25,
          receiver.group.position.z
        );
        carrier.group.rotation.y = Math.atan2(
          targetPos.x - carrier.group.position.x,
          targetPos.z - carrier.group.position.z
        );
        if (typeof window.npcSpeak === "function") {
          window.npcSpeak(carrier, "Pass! Take the shot!", "#38bdf8", 2.0, true);
        }
        carrier.isPlayingBasketball = false;
        bballState.carrier = null;
        launchBallArc(startPos, targetPos, 0.9, 0.55, false, carrier, receiver);
      } else {
        // Shoot an arc shot at the hoop!
        const rimTarget = new THREE.Vector3(hoop.x, hoop.y + 0.12, hoop.z);
        carrier.group.rotation.y = Math.atan2(
          hoop.x - carrier.group.position.x,
          hoop.z - carrier.group.position.z
        );
        carrier.isPlayingBasketball = false;
        bballState.carrier = null;
        launchBallArc(startPos, rimTarget, 2.35, 0.92, true, carrier, null);
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateClassDBasketball);
  }
})();
/*=========================================================/
/===[ ALL-NPC DYNAMIC ITEM SWITCHING & CONTRABAND CHECK ]==/
/=========================================================*/
(function () {
  "use strict";

  const SECURITY_ROLES = new Set([
    "guard",
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7",
    "GOC"
  ]);

  const MTF_STRICT_ROLES = new Set([
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7",
    "GOC"
  ]);

  const INSURGENT_ROLES = new Set([
    "CI",
    "deltacommand"
  ]);

  const COMBAT_PRIORITY = [
    "P90",
    "deagle",
    "glock16",
    "axe",
    "glass-shiv",
    "mop",
    "fists"
  ];

  const WORK_PRIORITY_BY_ROLE = {
    scientest: ["level3card", "level2card", "eye_drops", "vial", "fists"],
    guard: ["level2card", "glock16", "fists"],
    MTF: ["P90", "level3card", "fists"],
    beta7: ["P90", "SCRAMBLE_goggles", "level3card", "fists"],
    "NU-7": ["P90", "deagle", "level3card", "fists"],
    epsillion11: ["P90", "level4card", "fists"],
    aplha1: ["P90", "deagle", "level5card", "fists"],
    GOC: ["P90", "level4card", "fists"],
    CI: ["P90", "axe", "level4card", "fists"],
    deltacommand: ["P90", "deagle", "level5card", "fists"],
    SiD: ["level6card", "deagle", "fists"],
    EC: ["level5card", "glock16", "fists"],
    council108: ["level5card", "deagle", "fists"],
    O5: ["OmniCard", "deagle", "fists"],
    classD: ["mop", "water", "pizza", "fists"],
    civilian: ["water", "pizza", "fists"]
  };

  // =========================================================
  // 1. HELPER: BUILD FULL INVENTORY POOL & SWITCH HELD ITEM
  // =========================================================
  function getNPCInventoryPool(npc) {
    const pool = new Set(["fists"]);
    if (Array.isArray(npc.loot)) {
      for (let i = 0; i < npc.loot.length; i++) {
        if (npc.loot[i]) pool.add(npc.loot[i]);
      }
    }
    if (npc.heldItemName) pool.add(npc.heldItemName);
    return pool;
  }

  function isSecurityWatchingNPC(npc) {
    if (!Array.isArray(activeNPCs) || !npc.group) return false;
    for (let i = 0; i < activeNPCs.length; i++) {
      const other = activeNPCs[i];
      if (!other || other === npc || other.isDead || other.isZombie || other.isSCP) continue;
      if (!SECURITY_ROLES.has(other.role)) continue;

      const d = Math.hypot(
        other.group.position.x - npc.group.position.x,
        other.group.position.z - npc.group.position.z
      );
      if (d <= 14.0 && typeof hasLineOfSight === "function" && hasLineOfSight(other.group.position, npc.group.position)) {
        return true;
      }
    }
    return false;
  }

  function isNearInteractableDoor(npc) {
    if (typeof mapContainer === "undefined" || !mapContainer || !npc.group) return false;
    let nearDoor = false;
    const wp = new THREE.Vector3();
    mapContainer.traverse((obj) => {
      if (nearDoor || !obj.isMesh || typeof obj.userData?.onInteract !== "function") return;
      obj.getWorldPosition(wp);
      if (Math.hypot(wp.x - npc.group.position.x, wp.z - npc.group.position.z) <= 2.6) {
        nearDoor = true;
      }
    });
    return nearDoor;
  }

  window.switchNPCItem = function (npc, nextItem, announce = false) {
    if (!npc || npc.isDead || npc.isSCP || npc.isZombie) return;
    const target = nextItem || "fists";
    if ((npc.heldItemName || "fists") === target) return;

    // Save previous non-fist item back into npc.loot so nothing is ever lost when switching
    if (npc.heldItemName && npc.heldItemName !== "fists" && Array.isArray(npc.loot)) {
      if (!npc.loot.includes(npc.heldItemName)) {
        npc.loot.push(npc.heldItemName);
      }
    }

    if (typeof window.equipNPCItem === "function") {
      window.equipNPCItem(npc, target === "fists" ? null : target);
    }
    npc.heldItemName = target;
    npc.itemSwitchCooldown = 1.4;

    if (announce && typeof window.npcSpeak === "function") {
      const display =
        typeof window.getDisplayItemName === "function" ? window.getDisplayItemName(target) : target;
      window.npcSpeak(npc, `*Switched to ${display}*`, "#94a3b8", 2.0, false);
    }
  };

  // =========================================================
  // 2. CONTEXT-AWARE ITEM SELECTION FOR EVERY NPC
  // =========================================================
  function evaluateBestItemForNPC(npc) {
    const pool = getNPCInventoryPool(npc);

    // 1. Hands-up, detained, or playing basketball -> unarmed ("fists")
    if (npc.isHandsUp || npc.isDetained || npc.isPlayingBasketball) {
      return "fists";
    }

    // 2. Scared & sprinting away -> holster heavy gear ("fists") to run faster
    if (npc.isScared) {
      return "fists";
    }

    // 3. In active combat / hostile -> switch to strongest weapon (P90 -> deagle -> glock16 -> axe -> shiv -> mop -> fists)
    if (npc.hostile || npc.combatTarget) {
      for (let i = 0; i < COMBAT_PRIORITY.length; i++) {
        if (pool.has(COMBAT_PRIORITY[i])) {
          return COMBAT_PRIORITY[i];
        }
      }
      return "fists";
    }

    // 4. Class-D & Civilian stealth rule: hide contraband if a Guard/MTF is watching (unless reckless!)
    if (npc.role === "classD" || npc.role === "civilian") {
      const guardNearby = isSecurityWatchingNPC(npc);
      if (guardNearby && !npc.recklessContraband) {
        if (pool.has("mop")) return "mop";
        if (pool.has("water")) return "water";
        return "fists";
      }
      // When no guards are watching (or if reckless), Class-D may hold shiv, keycard, or mop
      if (npc.idleCycleItem && pool.has(npc.idleCycleItem)) {
        return npc.idleCycleItem;
      }
    }

    // 5. Approaching a locked door -> pull out highest keycard
    if (isNearInteractableDoor(npc)) {
      const cardOrder = ["OmniCard", "level6card", "level5card", "level4card", "level3card", "level2card", "level1card"];
      for (let i = 0; i < cardOrder.length; i++) {
        if (pool.has(cardOrder[i])) return cardOrder[i];
      }
    }

    // 6. Calm patrol / work routine -> cycle naturally between role items or use role default
    if (npc.idleCycleItem && pool.has(npc.idleCycleItem)) {
      return npc.idleCycleItem;
    }

    const roleDefaults = WORK_PRIORITY_BY_ROLE[npc.role] || ["fists"];
    for (let i = 0; i < roleDefaults.length; i++) {
      if (pool.has(roleDefaults[i])) return roleDefaults[i];
    }

    return "fists";
  }

  // =========================================================
  // 3. GUARD & MTF CONTRABAND CHECK ON CLASS-D / CIVILIAN NPCS
  // =========================================================
  function checkNPCContrabandInHand(securityNPC, dt) {
    if (!securityNPC || securityNPC.isDead || securityNPC.isZombie || securityNPC.isSCP) return;
    if (!SECURITY_ROLES.has(securityNPC.role)) return;
    if (securityNPC.protocolForgotten) return;
    if (!Array.isArray(activeNPCs)) return;

    for (let i = 0; i < activeNPCs.length; i++) {
      const suspect = activeNPCs[i];
      if (!suspect || suspect === securityNPC || suspect.isDead || suspect.isZombie || suspect.isSCP) continue;
      if (suspect.role !== "classD" && suspect.role !== "civilian") continue;
      if (suspect.isDetained) continue;

      const held = suspect.heldItemName;
      const holdingContraband =
        held && typeof window.isContrabandItem === "function" && window.isContrabandItem(held);

      if (!holdingContraband) {
        if (suspect.contrabandWarnedBy === securityNPC) {
          suspect.contrabandWarnTimer = 0;
          suspect.contrabandWarnedBy = null;
        }
        continue;
      }

      const dist = Math.hypot(
        suspect.group.position.x - securityNPC.group.position.x,
        suspect.group.position.z - securityNPC.group.position.z
      );
      if (dist > 16.0) continue;
      if (typeof hasLineOfSight === "function" && !hasLineOfSight(securityNPC.group.position, suspect.group.position)) {
        continue;
      }

      // MTF & Elite units engage immediately on seeing contraband in a Class-D's hand
      if (MTF_STRICT_ROLES.has(securityNPC.role)) {
        securityNPC.combatTarget = suspect;
        securityNPC.hostile = true;
        securityNPC.repathTimer = 0;
        if (typeof window.npcSpeak === "function" && (securityNPC.contrabandBarkCd || 0) <= 0) {
          securityNPC.contrabandBarkCd = 4.0;
          window.npcSpeak(securityNPC, `Contraband spotted on ${suspect.id}! Engaging!`, "#ef4444", 3.0, true);
        }
        continue;
      }

      // Regular Guards give a 3.0s verbal warning first, then attack/detain if not stashed
      securityNPC.group.rotation.y = Math.atan2(
        suspect.group.position.x - securityNPC.group.position.x,
        suspect.group.position.z - securityNPC.group.position.z
      );

      if (suspect.contrabandWarnedBy !== securityNPC) {
        suspect.contrabandWarnedBy = securityNPC;
        suspect.contrabandWarnTimer = 3.0;
        const displayItem =
          typeof window.getDisplayItemName === "function" ? window.getDisplayItemName(held) : held;
        if (typeof window.npcSpeak === "function") {
          window.npcSpeak(securityNPC, `HEY ${suspect.id}! Drop that ${displayItem} NOW!`, "#f59e0b", 3.0, true);
        }
        // 65% chance the Class-D panics and stashes the contraband right away; 35% chance they fight/flee
        if (Math.random() < 0.65) {
          suspect.recklessContraband = false;
          window.switchNPCItem(suspect, "fists", false);
          if (typeof window.npcSpeak === "function") {
            window.npcSpeak(suspect, "Alright, alright, I put it away!", "#94a3b8", 2.2, false);
          }
          continue;
        }
      }

      suspect.contrabandWarnTimer = (suspect.contrabandWarnTimer || 0) - dt;
      if (suspect.contrabandWarnTimer <= 0) {
        securityNPC.combatTarget = suspect;
        securityNPC.hostile = true;
        securityNPC.repathTimer = 0;
        suspect.hostile = true;
        suspect.combatTarget = securityNPC;
        if (typeof window.npcSpeak === "function") {
          window.npcSpeak(securityNPC, "Refused to drop contraband! Opening fire!", "#ef4444", 3.0, true);
        }
      }
    }
  }

  // =========================================================
  // 4. PER-FRAME ENGINE HOOK FOR ITEM SWITCHING & CONTRABAND
  // =========================================================
  function updateAllNPCItemSwitching(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (!Array.isArray(activeNPCs)) return;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead || npc.isSCP || npc.isZombie) continue;

      if (npc.itemSwitchCooldown > 0) {
        npc.itemSwitchCooldown = Math.max(0, npc.itemSwitchCooldown - dt);
      }
      if (npc.contrabandBarkCd > 0) {
        npc.contrabandBarkCd = Math.max(0, npc.contrabandBarkCd - dt);
      }

      // Periodically pick a different item from their inventory during calm idle moments
      npc.idleVarietyTimer = (npc.idleVarietyTimer || (4.0 + Math.random() * 8.0)) - dt;
      if (npc.idleVarietyTimer <= 0) {
        npc.idleVarietyTimer = 7.0 + Math.random() * 9.0;
        const poolArr = Array.from(getNPCInventoryPool(npc));
        if (poolArr.length > 1) {
          npc.idleCycleItem = poolArr[Math.floor(Math.random() * poolArr.length)];
          // 25% chance a bold Class-D holds onto their contraband even if a guard walks by
          npc.recklessContraband = Math.random() < 0.25;
        }
      }

      if (npc.itemSwitchCooldown <= 0) {
        const desiredItem = evaluateBestItemForNPC(npc);
        const currentItem = npc.heldItemName || "fists";

        if (desiredItem !== currentItem) {
          const enteringCombat = !!(npc.hostile || npc.combatTarget) && desiredItem !== "fists";
          window.switchNPCItem(npc, desiredItem, enteringCombat && Math.random() < 0.45);
        }
      }

      // Run Guard & MTF contraband inspection against nearby Class-D / Civilian NPCs
      checkNPCContrabandInHand(npc, dt);
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateAllNPCItemSwitching);
  }
})();
/*=========================================================/
/======[ NPC ROOM & CELL DOOR INTERACTION (FIXED) ]========/
/=========================================================*/
(function () {
  "use strict";

  let scannedMapKey = "";
  let cachedDoors = []; // Array of { mesh, handler, pos, kind, isOpen, lastToggleTime }

  // =========================================================
  // 1. SCAN ONLY UNLOCKED ROOM DOORS & CELL DOORS (NEVER BLAST DOORS)
  // =========================================================
  function classifySafeDoorMesh(mesh) {
    if (!mesh || !mesh.geometry || !mesh.geometry.parameters) return null;
    const p = mesh.geometry.parameters;
    const w = p.width || 0;
    const h = p.height || 0;
    const d = p.depth || 0;

    // 1. CDCZ sliding cell doors (2.42m tall bar frame)
    if (Math.abs(h - 2.42) < 0.06 && (Math.abs(d - 1.62) < 0.1 || Math.abs(w - 1.62) < 0.1)) {
      return "cell_door";
    }

    // 2. Sector 1 & Sector 2 standard metallic room doors (2.0m wide x 2.92m tall leaf)
    if (Math.abs(w - 2.0) < 0.08 && Math.abs(h - 2.92) < 0.08) {
      return "room_door";
    }

    // Never touch blast doors, keycard pedestals, or sector-transition triggers!
    return null;
  }

  function refreshSafeDoorCache() {
    const mapKey = typeof current_map === "string" ? current_map : "";
    if (typeof mapContainer === "undefined" || !mapContainer) return [];
    if (scannedMapKey === mapKey && cachedDoors.length > 0) return cachedDoors;

    scannedMapKey = mapKey;
    cachedDoors = [];
    const seenHandlers = new Set();

    mapContainer.traverse((obj) => {
      if (!obj.isMesh || typeof obj.userData?.onInteract !== "function") return;
      const handler = obj.userData.onInteract;
      if (seenHandlers.has(handler)) return;

      const kind = classifySafeDoorMesh(obj);
      if (!kind) return;

      seenHandlers.add(handler);
      const wp = new THREE.Vector3();
      obj.getWorldPosition(wp);

      cachedDoors.push({
        mesh: obj,
        handler: handler,
        pos: wp,
        kind: kind,
        isOpen: false,
        lastToggleTime: 0
      });
    });

    return cachedDoors;
  }

  // =========================================================
  // 2. AUTONOMOUS NPC ROOM & CELL DOOR OPENING / CLOSING
  // =========================================================
  let doorScanTimer = 0;

  function updateNPCDoorInteractions(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (!Array.isArray(activeNPCs) || activeNPCs.length === 0) return;

    const doors = refreshSafeDoorCache();
    if (doors.length === 0) return;

    doorScanTimer += dt;
    if (doorScanTimer < 0.25) return;
    doorScanTimer = 0;

    const now = performance.now();

    for (let dIdx = 0; dIdx < doors.length; dIdx++) {
      const door = doors[dIdx];
      if (now - door.lastToggleTime < 2200) continue;

      door.mesh.getWorldPosition(door.pos);

      let nearestOpener = null;
      let nearestDist = 2.6;

      for (let i = 0; i < activeNPCs.length; i++) {
        const npc = activeNPCs[i];
        if (!npc || npc.isDead || npc.isSCP || npc.isZombie) continue;
        if (npc.isSitting || npc.isHandsUp || npc.isDetained) continue;

        const dist = Math.hypot(
          door.pos.x - npc.group.position.x,
          door.pos.z - npc.group.position.z
        );
        if (dist > nearestDist) continue;

        const isMoving = npc.path && npc.pathIndex < npc.path.length;
        const toDoorX = door.pos.x - npc.group.position.x;
        const toDoorZ = door.pos.z - npc.group.position.z;
        const facingDot =
          (Math.sin(npc.group.rotation.y) * toDoorX + Math.cos(npc.group.rotation.y) * toDoorZ) /
          (dist || 1);

        if (isMoving || facingDot > 0.35 || npc.hostile || npc.isScared) {
          nearestDist = dist;
          nearestOpener = npc;
        }
      }

      // Auto-close room doors 6.5 seconds after NPCs walk away
      if (!nearestOpener && door.isOpen && door.kind === "room_door") {
        if (now - door.lastToggleTime > 6500) {
          const playerNear =
            typeof Player_X !== "undefined" &&
            Math.hypot(door.pos.x - Player_X, door.pos.z - Player_Z) < 3.2;
          if (!playerNear) {
            door.handler();
            door.isOpen = false;
            door.lastToggleTime = now;
          }
        }
        continue;
      }

      if (!nearestOpener) continue;

      if (!door.isOpen) {
        door.handler();
        door.isOpen = true;
        door.lastToggleTime = now;
        nearestOpener.repathTimer = 0;
      }
    }
  }

  if (typeof window.LoadCurrentMap === "function") {
    const prevLoad = window.LoadCurrentMap;
    window.LoadCurrentMap = function () {
      scannedMapKey = "";
      cachedDoors = [];
      return prevLoad.apply(this, arguments);
    };
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateNPCDoorInteractions);
  }
})();
/*=========================================================/
/======[ NPC PEER-TO-PEER FIELD HEALING MODULE ]===========/
/=========================================================*/
(function () {
  "use strict";

  const CRITICAL_HP_THRESHOLD = 40;
  const HEAL_SCAN_RADIUS = 18.0;

  const FOUNDATION_ROLES = new Set([
    "scientest",
    "guard",
    "MTF",
    "beta7",
    "NU-7",
    "epsillion11",
    "aplha1",
    "GOC",
    "SiD",
    "EC",
    "council108",
    "O5"
  ]);

  const INSURGENT_ROLES = new Set([
    "CI",
    "deltacommand"
  ]);

  const PRISONER_ROLES = new Set([
    "classD",
    "Class-D",
    "civilian"
  ]);

  // =========================================================
  // 1. STRICT SINGLE-CLAIM & BUSY LOCK HELPERS
  // =========================================================
  function isNPCBusyWithCare(npc) {
    if (!npc) return true;
    if (npc.healAllyTask || npc.medicTask) return true;
    if (npc.beingHealedBy && !npc.beingHealedBy.isDead && npc.beingHealedBy.healAllyTask) return true;
    return false;
  }

  function isTargetAlreadyClaimed(target, selfMedic) {
    if (!target) return true;

    // 1. Check direct locks on the target
    if (target.beingHealedBy && target.beingHealedBy !== selfMedic) {
      if (!target.beingHealedBy.isDead && target.beingHealedBy.healAllyTask) return true;
      target.beingHealedBy = null;
    }
    if (target.claimedByMedic && target.claimedByMedic !== selfMedic) {
      if (!target.claimedByMedic.isDead && target.claimedByMedic.medicTask) return true;
      target.claimedByMedic = null;
    }
    if (target.claimedPartner && target.claimedPartner !== selfMedic) {
      if (!target.claimedPartner.isDead && target.claimedPartner.medicTask) return true;
      target.claimedPartner = null;
    }
    if (target.beingTransported || target.evacuated) return true;

    // 2. Double-check all active NPCs to guarantee no uncalled NPC is already assigned
    if (Array.isArray(activeNPCs)) {
      for (let i = 0; i < activeNPCs.length; i++) {
        const other = activeNPCs[i];
        if (!other || other === selfMedic || other.isDead) continue;
        if (other.healAllyTask && other.healAllyTask.patient === target) return true;
        if (other.medicTask && other.medicTask.corpse === target) return true;
      }
    }

    return false;
  }

  // Expose globally so the CPR & Evacuation module shares the exact same lock!
  window.isNPCBusyWithCare = isNPCBusyWithCare;
  window.isTargetAlreadyClaimed = isTargetAlreadyClaimed;

  // =========================================================
  // 2. ALLY & MEDICAL SUPPLY HELPERS
  // =========================================================
  function canHealTarget(medic, patient) {
    if (!medic || !patient || medic === patient) return false;
    if (medic.isDead || patient.isDead) return false;
    if (medic.isSCP || medic.isZombie || patient.isSCP || patient.isZombie) return false;

    // Never heal an active combat enemy
    if (medic.combatTarget === patient || patient.combatTarget === medic) return false;

    // Foundation staff help fellow Foundation staff (and non-hostile prisoners)
    if (FOUNDATION_ROLES.has(medic.role)) {
      if (FOUNDATION_ROLES.has(patient.role)) return true;
      if (PRISONER_ROLES.has(patient.role) && !patient.hostile) return true;
      return false;
    }

    // Class-D / Civilians help fellow Class-D / Civilians
    if (PRISONER_ROLES.has(medic.role)) {
      return PRISONER_ROLES.has(patient.role);
    }

    // Chaos Insurgency helps fellow Insurgents & Class-D
    if (INSURGENT_ROLES.has(medic.role)) {
      return INSURGENT_ROLES.has(patient.role) || PRISONER_ROLES.has(patient.role);
    }

    return false;
  }

  function getBestMedicalItemForPatient(medic, patient) {
    const pool = [];
    if (Array.isArray(medic.loot)) pool.push(...medic.loot);
    if (medic.heldItemName) pool.push(medic.heldItemName);

    const needs008Cure = !!patient.infected008;
    const isCritical = (patient.health || 100) <= CRITICAL_HP_THRESHOLD;

    if (needs008Cure) {
      if (pool.includes("scp-500")) return "scp-500";
      if (pool.includes("scp-500-1")) return "scp-500-1";
    }

    if (isCritical) {
      if (pool.includes("medkit")) return "medkit";
      if (pool.includes("bandage")) return "bandage";
      if (pool.includes("scp-500")) return "scp-500";
      if (pool.includes("scp-500-1")) return "scp-500-1";
    }

    return null;
  }

  function consumeMedicalItem(medic, itemName) {
    if (Array.isArray(medic.loot)) {
      const idx = medic.loot.indexOf(itemName);
      if (idx !== -1) {
        medic.loot.splice(idx, 1);
        return true;
      }
    }
    if (medic.heldItemName === itemName) {
      medic.heldItemName = "fists";
      if (typeof window.equipNPCItem === "function") {
        window.equipNPCItem(medic, null);
      }
      return true;
    }
    return false;
  }

  function clearHealTask(medic) {
    if (!medic) return;
    if (medic.healAllyTask && medic.healAllyTask.patient) {
      if (medic.healAllyTask.patient.beingHealedBy === medic) {
        medic.healAllyTask.patient.beingHealedBy = null;
      }
    }
    medic.healAllyTask = null;
    if (medic.rig && medic.rig.rightArm && !medic.isDead) {
      medic.rig.rightArm.shoulder.rotation.x = 0;
    }
  }

  // =========================================================
  // 3. SCAN FOR UNCLAIMED CRITICALLY INJURED ALLIES IN RANGE / LOS
  // =========================================================
  function findCriticallyInjuredAlly(medic) {
    if (!Array.isArray(activeNPCs) || !medic.group) return null;
    if (isNPCBusyWithCare(medic)) return null;

    let bestPatient = null;
    let bestItem = null;
    let bestDist = HEAL_SCAN_RADIUS;

    for (let i = 0; i < activeNPCs.length; i++) {
      const cand = activeNPCs[i];
      if (!canHealTarget(medic, cand)) continue;
      if (isTargetAlreadyClaimed(cand, medic)) continue;

      const medItem = getBestMedicalItemForPatient(medic, cand);
      if (!medItem) continue;

      const dist = Math.hypot(
        cand.group.position.x - medic.group.position.x,
        cand.group.position.z - medic.group.position.z
      );
      if (dist > bestDist) continue;

      const hasLOS =
        dist <= 3.5 ||
        typeof hasLineOfSight !== "function" ||
        hasLineOfSight(medic.group.position, cand.group.position);

      if (hasLOS) {
        bestDist = dist;
        bestPatient = cand;
        bestItem = medItem;
      }
    }

    return bestPatient ? { patient: bestPatient, item: bestItem } : null;
  }

  // =========================================================
  // 4. PER-FRAME FIELD HEALING LOOP
  // =========================================================
  let healScanTimer = 0;

  function updateNPCPeerHealing(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (!Array.isArray(activeNPCs)) return;

    healScanTimer += dt;
    const doScan = healScanTimer >= 0.5;
    if (doScan) healScanTimer = 0;

    for (let i = 0; i < activeNPCs.length; i++) {
      const medic = activeNPCs[i];
      if (!medic || medic.isDead || medic.isSCP || medic.isZombie) continue;

      // Cancel active field-healing if medic enters combat, panics, or gets detained
      if (medic.healAllyTask) {
        if (medic.hostile || medic.isScared || medic.isHandsUp || medic.isDetained) {
          clearHealTask(medic);
          continue;
        }
      }

      if (medic.hostile || medic.isScared || medic.isHandsUp || medic.isDetained || medic.medicTask) {
        continue;
      }

      // 1. Look for an unclaimed critically injured ally if idle/patrolling
      if (!medic.healAllyTask && doScan) {
        const match = findCriticallyInjuredAlly(medic);
        if (match && !isTargetAlreadyClaimed(match.patient, medic)) {
          if (medic.isSitting && typeof window.standNPCUp === "function") {
            window.standNPCUp(medic);
          }
          if (medic.isConversing) {
            medic.isConversing = false;
            medic.conversationPartner = null;
          }

          match.patient.beingHealedBy = medic;
          medic.healAllyTask = {
            phase: "approaching",
            patient: match.patient,
            item: match.item,
            patchTimer: 0
          };

          if (typeof window.equipNPCItem === "function") {
            window.equipNPCItem(medic, match.item);
            medic.heldItemName = match.item;
          }

          if (typeof window.npcSpeak === "function") {
            window.npcSpeak(medic, `Hold on ${match.patient.id}, I've got medical gear!`, "#22c55e", 3.0, true);
          }
        }
      }

      const task = medic.healAllyTask;
      if (!task) continue;
      const patient = task.patient;

      // Abort if patient died, was claimed by someone else, or was already healed above threshold
      if (
        !patient ||
        patient.isDead ||
        !patient.group ||
        (patient.beingHealedBy && patient.beingHealedBy !== medic) ||
        (!patient.infected008 && (patient.health || 100) > CRITICAL_HP_THRESHOLD + 15)
      ) {
        clearHealTask(medic);
        continue;
      }

      const dx = patient.group.position.x - medic.group.position.x;
      const dz = patient.group.position.z - medic.group.position.z;
      const dist = Math.hypot(dx, dz);

      // -------------------------------------------------------
      // PHASE A: RUN TO INJURED ALLY
      // -------------------------------------------------------
      if (task.phase === "approaching") {
        if (dist > 1.45) {
          if ((!medic.path || medic.path.length === 0) && typeof findAStarPath === "function") {
            medic.path = findAStarPath(medic.group.position, patient.group.position);
            medic.pathIndex = 0;
          }
          if (medic.path && medic.pathIndex < medic.path.length) {
            const wp = medic.path[medic.pathIndex];
            const wx = wp.x - medic.group.position.x;
            const wz = wp.z - medic.group.position.z;
            const wd = Math.hypot(wx, wz);
            if (wd > 0.25) {
              medic.group.position.x += (wx / wd) * 1.8 * dt;
              medic.group.position.z += (wz / wd) * 1.8 * dt;
            }
          }
        } else {
          medic.path = [];
          medic.pathIndex = 0;
          task.phase = "patching";
          task.patchTimer = 2.4;

          if (!patient.hostile && !patient.isScared) {
            patient.path = [];
            patient.pathIndex = 0;
          }

          if (typeof window.npcSpeak === "function") {
            window.npcSpeak(medic, "Stay still—patching you up!", "#22c55e", 2.5, true);
          }
        }
        continue;
      }

      // -------------------------------------------------------
      // PHASE B: APPLY MEDKIT / BANDAGE / SCP-500 (2.4 SECONDS)
      // -------------------------------------------------------
      if (task.phase === "patching") {
        if (dist > 2.4) {
          task.phase = "approaching";
          continue;
        }

        medic.path = [];
        medic.group.rotation.y = Math.atan2(dx, dz);
        patient.group.rotation.y = Math.atan2(-dx, -dz);

        if (medic.rig && medic.rig.rightArm) {
          medic.rig.rightArm.shoulder.rotation.x = -0.95 + Math.sin(performance.now() * 0.014) * 0.18;
        }

        task.patchTimer -= dt;
        if (task.patchTimer <= 0) {
          if (consumeMedicalItem(medic, task.item)) {
            if (task.item === "medkit") {
              patient.health = Math.min(patient.maxHealth || 100, (patient.health || 0) + 65);
            } else if (task.item === "bandage") {
              patient.health = Math.min(patient.maxHealth || 100, (patient.health || 0) + 30);
            } else if (task.item === "scp-500" || task.item === "scp-500-1") {
              patient.health = patient.maxHealth || 100;
              patient.infected008 = false;
              patient.infectionTimer = 0;
            }

            if (typeof window.npcSpeak === "function") {
              window.npcSpeak(patient, "Thanks—I'm back on my feet!", "#38bdf8", 2.8, true);
            }
          }

          clearHealTask(medic);
        }
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateNPCPeerHealing);
  }
})();
/*=========================================================/
/==[ FOUNDATION STAFF CPR & MEDICAL CURTAIN EVACUATION ]===/
/=========================================================*/
(function () {
  "use strict";

  const NON_STAFF_ROLES = new Set([
    "classD",
    "Class-D",
    "civilian",
    "CI",
    "deltacommand"
  ]);

  function isFoundationStaff(npc) {
    return !!npc && !npc.isDead && !npc.isSCP && !npc.isZombie && !NON_STAFF_ROLES.has(npc.role);
  }

  function isTargetClaimed(target, selfMedic) {
    if (!target) return true;
    if (typeof window.isTargetAlreadyClaimed === "function" && window.isTargetAlreadyClaimed(target, selfMedic)) {
      return true;
    }
    if (target.evacuated || target.beingTransported) return true;
    if (target.claimedByMedic && target.claimedByMedic !== selfMedic) {
      if (!target.claimedByMedic.isDead && target.claimedByMedic.medicTask) return true;
      target.claimedByMedic = null;
    }
    if (Array.isArray(activeNPCs)) {
      for (let i = 0; i < activeNPCs.length; i++) {
        const other = activeNPCs[i];
        if (!other || other === selfMedic || other.isDead) continue;
        if (other.medicTask && other.medicTask.corpse === target) return true;
        if (other.healAllyTask && other.healAllyTask.patient === target) return true;
      }
    }
    return false;
  }

  // =========================================================
  // 1. DROP-OFF LOCATIONS BY SECTOR
  // =========================================================
  function getBodyDropOffPoint(originPos) {
    const mapKey = typeof current_map === "string" ? current_map : "Sector2";

    // In CDCZ: recessed corner alcoves between the North cell wall (Z = -18.3)
    // and the North perimeter wall (Z = -24.0), beyond the Yellow Security Line (Z = -18.5)
    if (mapKey === "CDCZ") {
      const useEastCorner = originPos && originPos.x > 0;
      return new THREE.Vector3(useEastCorner ? 9.8 : -9.8, 0, -21.2);
    }

    const dropZones = {
      Sector1: new THREE.Vector3(-44.0, 0, -16.0),   // Sector 1 Anomaly Research / Med Lab
      Sector2: new THREE.Vector3(-29.0, 0, 34.0),    // Sector 2 Breach Shelter / Triage Room
      Sector3: new THREE.Vector3(0.0, 0, 0.0),
      Sector4: new THREE.Vector3(0.0, 0, 0.0),
      elevator: new THREE.Vector3(0.0, 0, 0.0),
      outside: new THREE.Vector3(0.0, 0, 0.0),
      outside_earth: new THREE.Vector3(0.0, 0, 0.0)
    };
    return (dropZones[mapKey] || new THREE.Vector3(0, 0, 0)).clone();
  }

  // =========================================================
  // 2. 3D TEMPORARY MEDICAL PRIVACY CURTAIN BUILDER
  // =========================================================
  function createMedicalCurtainMesh() {
    const group = new THREE.Group();

    const poleMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.2
    });
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.7,
      roughness: 0.4
    });
    const curtainMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.18,
      roughness: 0.75,
      side: THREE.DoubleSide
    });
    const crossMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      side: THREE.DoubleSide
    });

    const w = 1.65;
    const d = 1.65;
    const h = 1.85;
    const hw = w / 2;
    const hd = d / 2;

    // 4 Corner Steel Posts + Weighted Bases
    [
      [-hw, -hd],
      [hw, -hd],
      [-hw, hd],
      [hw, hd]
    ].forEach(([px, pz]) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 14), baseMat);
      base.position.set(px, 0.025, pz);
      group.add(base);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, h, 12), poleMat);
      pole.position.set(px, h / 2, pz);
      group.add(pole);
    });

    // Top Perimeter Curtain Rails
    const railN = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, w, 10), poleMat);
    railN.rotation.z = Math.PI / 2;
    railN.position.set(0, h - 0.04, -hd);
    const railS = railN.clone();
    railS.position.z = hd;

    const railW = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, d, 10), poleMat);
    railW.rotation.x = Math.PI / 2;
    railW.position.set(-hw, h - 0.04, 0);
    const railE = railW.clone();
    railE.position.x = hw;

    group.add(railN, railS, railW, railE);

    // 4 Privacy Curtain Panels + White Medical Cross Emblem on Front/Back
    const panelH = h - 0.22;
    const panelY = 0.14 + panelH / 2;

    const panelN = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, panelH), curtainMat);
    panelN.position.set(0, panelY, -hd);

    const panelS = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, panelH), curtainMat);
    panelS.position.set(0, panelY, hd);

    const panelW = new THREE.Mesh(new THREE.PlaneGeometry(d - 0.06, panelH), curtainMat);
    panelW.rotation.y = Math.PI / 2;
    panelW.position.set(-hw, panelY, 0);

    const panelE = new THREE.Mesh(new THREE.PlaneGeometry(d - 0.06, panelH), curtainMat);
    panelE.rotation.y = Math.PI / 2;
    panelE.position.set(hw, panelY, 0);

    group.add(panelN, panelS, panelW, panelE);

    // Medical Cross on North & South outer panels
    [-hd - 0.01, hd + 0.01].forEach((cz) => {
      const vBar = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.42), crossMat);
      vBar.position.set(0, panelY + 0.1, cz);
      const hBar = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.12), crossMat);
      hBar.position.set(0, panelY + 0.1, cz);
      group.add(vBar, hBar);
    });

    group.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return group;
  }

  // =========================================================
  // 3. CLEANUP & REGISTRY SYNC HELPERS
  // =========================================================
  function clearMedicTask(npc) {
    if (!npc) return;
    if (npc.medicTask && npc.medicTask.corpse) {
      const c = npc.medicTask.corpse;
      if (c.claimedByMedic === npc) {
        c.claimedByMedic = null;
        c.beingTransported = false;
      }
      if (c.curtainMesh && c.curtainMesh.parent) {
        c.curtainMesh.parent.remove(c.curtainMesh);
      }
      c.curtainMesh = null;
    }

    npc.medicTask = null;
    if (npc.group && !npc.isDead && !npc.isCrouching) {
      npc.group.scale.y = 1.0;
    }
    if (npc.rig && npc.rig.leftLeg && npc.rig.rightLeg && !npc.isDead && !npc.isSitting) {
      npc.rig.leftLeg.hip.rotation.x = 0;
      npc.rig.rightLeg.hip.rotation.x = 0;
    }
    if (npc.rig && npc.rig.leftArm && npc.rig.rightArm && !npc.isDead) {
      npc.rig.leftArm.shoulder.rotation.x = 0;
      npc.rig.rightArm.shoulder.rotation.x = 0;
    }
  }

  function updateDeadNPCRegistryPosition(corpse) {
    if (!corpse || !corpse.id || !window.deadNPCRegistry) return;
    const mapName = typeof current_map === "string" ? current_map : "global";
    const key = `${mapName}::${String(corpse.id).trim()}`;
    const existing = window.deadNPCRegistry.get(key);
    if (existing && corpse.group) {
      existing.x = corpse.group.position.x;
      existing.z = corpse.group.position.z;
    }
  }

  function findUnclaimedCorpseForStaff(staffNPC) {
    if (!Array.isArray(activeNPCs) || !staffNPC.group) return null;
    if (staffNPC.medicTask || staffNPC.healAllyTask) return null;

    let bestCorpse = null;
    let bestDist = Infinity;

    for (let i = 0; i < activeNPCs.length; i++) {
      const cand = activeNPCs[i];
      if (!cand || !cand.isDead || cand.isSCP || cand.isZombie) continue;
      if (isTargetClaimed(cand, staffNPC)) continue;

      const dist = Math.hypot(
        cand.group.position.x - staffNPC.group.position.x,
        cand.group.position.z - staffNPC.group.position.z
      );

      // Trigger if really close (<= 3.0 units) OR within visible eye range (<= 16.0 units with LOS)
      const reallyClose = dist <= 3.0;
      const inEyeRange =
        dist <= 16.0 &&
        typeof hasLineOfSight === "function" &&
        hasLineOfSight(staffNPC.group.position, cand.group.position);

      if ((reallyClose || inEyeRange) && dist < bestDist) {
        bestDist = dist;
        bestCorpse = cand;
      }
    }

    return bestCorpse;
  }

  // =========================================================
  // 4. PER-FRAME CPR & TEMPORARY CURTAIN TELEPORT LOOP
  // =========================================================
  let scanCorpsesTimer = 0;

  function updateStaffCPRAndCurtainEvac(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (!Array.isArray(activeNPCs)) return;

    scanCorpsesTimer += dt;
    const shouldScanNew = scanCorpsesTimer >= 0.45;
    if (shouldScanNew) scanCorpsesTimer = 0;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc) continue;

      // Cancel active medic duty if NPC dies, enters combat, or panics
      if (npc.medicTask) {
        if (npc.isDead || npc.hostile || npc.isScared || npc.isHandsUp || npc.isDetained) {
          clearMedicTask(npc);
          continue;
        }
      }

      if (!isFoundationStaff(npc)) continue;
      if (npc.hostile || npc.isScared || npc.isHandsUp || npc.isDetained || npc.healAllyTask) continue;

      // 1. Scan for nearby or visible unclaimed corpses
      if (!npc.medicTask && shouldScanNew) {
        const corpse = findUnclaimedCorpseForStaff(npc);
        if (corpse && !isTargetClaimed(corpse, npc)) {
          if (npc.isSitting && typeof window.standNPCUp === "function") {
            window.standNPCUp(npc);
          }
          if (npc.isConversing) {
            npc.isConversing = false;
            npc.conversationPartner = null;
          }

          corpse.claimedByMedic = npc;
          npc.medicTask = {
            phase: "run_to_body",
            corpse: corpse,
            cprDuration: 5.0 + Math.random() * 3.0, // 5 to 8 seconds of CPR
            cprElapsed: 0,
            curtainTimer: 2.8,
            dropOff: getBodyDropOffPoint(corpse.group ? corpse.group.position : npc.group.position)
          };

          if (typeof window.switchNPCItem === "function") {
            window.switchNPCItem(npc, "fists", false);
          }

          if (typeof window.npcSpeak === "function") {
            const callout =
              corpse.role === "classD"
                ? "Inmate down! Checking pulse!"
                : "Man down! Hold on, I'm coming!";
            window.npcSpeak(npc, callout, "#38bdf8", 3.2, true);
          }
        }
      }

      const task = npc.medicTask;
      if (!task) continue;
      const corpse = task.corpse;
      if (!corpse || !corpse.group || (corpse.claimedByMedic && corpse.claimedByMedic !== npc)) {
        clearMedicTask(npc);
        continue;
      }

      // -------------------------------------------------------
      // PHASE A: SPRINT TO THE BODY
      // -------------------------------------------------------
      if (task.phase === "run_to_body") {
        const dx = corpse.group.position.x - npc.group.position.x;
        const dz = corpse.group.position.z - npc.group.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 1.25) {
          if ((!npc.path || npc.path.length === 0) && typeof findAStarPath === "function") {
            npc.path = findAStarPath(npc.group.position, corpse.group.position);
            npc.pathIndex = 0;
          }
          const sprintExtra = 2.1 * dt;
          if (npc.path && npc.pathIndex < npc.path.length) {
            const wp = npc.path[npc.pathIndex];
            const wx = wp.x - npc.group.position.x;
            const wz = wp.z - npc.group.position.z;
            const wd = Math.hypot(wx, wz);
            if (wd > 0.25) {
              npc.group.position.x += (wx / wd) * sprintExtra;
              npc.group.position.z += (wz / wd) * sprintExtra;
            }
          }
        } else {
          npc.path = [];
          npc.pathIndex = 0;
          npc.group.rotation.y = Math.atan2(dx, dz);
          task.phase = "performing_cpr";
          task.cprElapsed = 0;

          if (typeof window.npcSpeak === "function") {
            window.npcSpeak(npc, "No pulse—starting chest compressions!", "#f59e0b", 3.5, true);
          }
        }
        continue;
      }

      // -------------------------------------------------------
      // PHASE B: KNEELING CPR CHEST COMPRESSION ANIMATION (5–8s)
      // -------------------------------------------------------
      if (task.phase === "performing_cpr") {
        npc.path = [];
        task.cprElapsed += dt;

        const pumpCycle = Math.sin(task.cprElapsed * 12.5);
        npc.group.scale.y = 0.60 + pumpCycle * 0.04;

        if (npc.rig && npc.rig.leftLeg && npc.rig.rightLeg) {
          npc.rig.leftLeg.hip.rotation.x = -0.85;
          npc.rig.rightLeg.hip.rotation.x = -0.85;
        }
        if (npc.rig && npc.rig.leftArm && npc.rig.rightArm) {
          const armPump = -1.15 + pumpCycle * 0.24;
          npc.rig.leftArm.shoulder.rotation.x = armPump;
          npc.rig.rightArm.shoulder.rotation.x = armPump;
        }

        if (!task.midCprBark && task.cprElapsed >= task.cprDuration * 0.52) {
          task.midCprBark = true;
          if (typeof window.npcSpeak === "function") {
            window.npcSpeak(npc, "Come on, stay with me! 1-2-3-4...", "#f59e0b", 3.0, false);
          }
        }

        // After 5–8 seconds, stand up and put up the temporary medical curtain!
        if (task.cprElapsed >= task.cprDuration) {
          npc.group.scale.y = 1.0;
          if (npc.rig && npc.rig.leftLeg && npc.rig.rightLeg) {
            npc.rig.leftLeg.hip.rotation.x = 0;
            npc.rig.rightLeg.hip.rotation.x = 0;
          }
          if (npc.rig && npc.rig.leftArm && npc.rig.rightArm) {
            npc.rig.leftArm.shoulder.rotation.x = 0;
            npc.rig.rightArm.shoulder.rotation.x = 0;
          }

          // Step just outside the 1.65m curtain perimeter
          const outDx = npc.group.position.x - corpse.group.position.x;
          const outDz = npc.group.position.z - corpse.group.position.z;
          const outLen = Math.hypot(outDx, outDz) || 1;
          npc.group.position.x = corpse.group.position.x + (outDx / outLen) * 1.25;
          npc.group.position.z = corpse.group.position.z + (outDz / outLen) * 1.25;
          npc.group.rotation.y = Math.atan2(-outDx, -outDz);

          // Erect temporary 3D medical privacy curtain around the body
          if (typeof mapContainer !== "undefined" && !corpse.curtainMesh) {
            const curtain = createMedicalCurtainMesh();
            curtain.position.set(corpse.group.position.x, 0, corpse.group.position.z);
            mapContainer.add(curtain);
            corpse.curtainMesh = curtain;
          }

          corpse.beingTransported = true;
          task.phase = "curtain_transfer";
          task.curtainTimer = 2.8;

          if (typeof window.npcSpeak === "function") {
            window.npcSpeak(npc, "They're gone... Putting up privacy curtain for transfer.", "#ef4444", 3.2, true);
          }
        }
        continue;
      }

      // -------------------------------------------------------
      // PHASE C: PRIVACY CURTAIN UP -> TELEPORT BODY & REMOVE CURTAIN
      // -------------------------------------------------------
      if (task.phase === "curtain_transfer") {
        npc.path = [];
        task.curtainTimer -= dt;

        if (task.curtainTimer <= 0) {
          // Teleport body cleanly to the sector drop-off point (with small offset so bodies don't stack)
          const spreadX = (Math.random() - 0.5) * 1.4;
          const spreadZ = (Math.random() - 0.5) * 1.4;
          corpse.group.position.set(task.dropOff.x + spreadX, 0.22, task.dropOff.z + spreadZ);
          corpse.evacuated = true;
          updateDeadNPCRegistryPosition(corpse);

          // Remove temporary medical curtain
          if (corpse.curtainMesh && corpse.curtainMesh.parent) {
            corpse.curtainMesh.parent.remove(corpse.curtainMesh);
          }
          corpse.curtainMesh = null;

          if (typeof window.npcSpeak === "function") {
            window.npcSpeak(npc, "Body transferred. Resuming patrol.", "#38bdf8", 2.8, false);
          }

          clearMedicTask(npc);
        }
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateStaffCPRAndCurtainEvac);
  }
})();
/*=========================================================/
/==[ NPC FLOOR ITEM SCAVENGING & GUARD CONTRABAND SEIZURE ]=/
/=========================================================*/
(function () {
  "use strict";

  const EYE_RANGE = 16.0;

  const SECURITY_ROLES = new Set([
    "guard",
    "MTF",
    "epsillion11",
    "NU-7",
    "aplha1",
    "beta7",
    "GOC"
  ]);

  const INSURGENT_ROLES = new Set([
    "CI",
    "deltacommand"
  ]);

  const CARD_RANK = {
    level1card: 1,
    level2card: 2,
    level3card: 3,
    level4card: 4,
    level5card: 5,
    level6card: 6,
    OmniCard: 7
  };

  const STACKABLE_CONSUMABLES = new Set([
    "302cal_ammo",
    "50cal_ammo",
    "medkit",
    "bandage",
    "water",
    "pizza",
    "MRE",
    "coffee-beans",
    "eye_drops",
    "scp-500",
    "scp-500-1",
    "scp-207"
  ]);

  // =========================================================
  // 1. INVENTORY & USEFULNESS CHECK (NO DUPLICATE / USELESS GRABS)
  // =========================================================
  function getFullNPCInventory(npc) {
    const items = [];
    if (Array.isArray(npc.loot)) items.push(...npc.loot);
    if (npc.heldItemName && npc.heldItemName !== "fists") items.push(npc.heldItemName);
    return items;
  }

  function countItemInNPC(npc, itemName) {
    const inv = getFullNPCInventory(npc);
    let count = 0;
    for (let i = 0; i < inv.length; i++) {
      if (inv[i] === itemName) count++;
    }
    return count;
  }

  function getHighestCardRank(npc) {
    const inv = getFullNPCInventory(npc);
    let best = 0;
    for (let i = 0; i < inv.length; i++) {
      const r = CARD_RANK[inv[i]] || 0;
      if (r > best) best = r;
    }
    return best;
  }

  function isItemUsefulToNPC(npc, itemName) {
    if (!itemName || itemName === "fists") return false;
    // Never voluntarily pick up lethal SCP-008 sample vials off the floor
    if (itemName === "008stained_vial") return false;

    const inv = getFullNPCInventory(npc);
    const alreadyHasExact = inv.includes(itemName);
    const isSecurity = SECURITY_ROLES.has(npc.role);
    const isContraband =
      typeof window.isContrabandItem === "function" && window.isContrabandItem(itemName);

    // 1. Guards & MTF ALWAYS confiscate loose contraband off the floor (up to 3 of the same item)
    if (isSecurity && isContraband) {
      return countItemInNPC(npc, itemName) < 3;
    }

    // 2. Keycards: Only useful if strictly higher clearance than what NPC already carries
    if (CARD_RANK[itemName]) {
      return CARD_RANK[itemName] > getHighestCardRank(npc);
    }

    // 3. Weapons & Gear: Never grab a duplicate weapon/gear they already own
    if (
      ["glock16", "deagle", "P90", "axe", "glass-shiv", "mop", "SCRAMBLE_goggles", "tatical-vest", "tatical-helmet", "hardhat", "vial"].includes(itemName)
    ) {
      if (alreadyHasExact) return false;

      // Scientists & Civilians don't scavenge mops or shivs unless scared/panicking
      if ((npc.role === "scientest" || npc.role === "civilian") && (itemName === "mop" || itemName === "glass-shiv")) {
        return false;
      }
      // Armed MTF/Guards don't need mops or glass shivs
      if (isSecurity && (itemName === "mop" || itemName === "glass-shiv" || itemName === "hardhat")) {
        return false;
      }
      // Scientists don't need hardhats
      if (npc.role === "scientest" && itemName === "hardhat") {
        return false;
      }
      return true;
    }

    // 4. Ammo & Consumables: Only useful if matching weapon (for ammo) and below carry cap (max 2)
    if (STACKABLE_CONSUMABLES.has(itemName)) {
      if (itemName === "302cal_ammo") {
        const uses302 = inv.includes("glock16") || inv.includes("P90") || isSecurity || INSURGENT_ROLES.has(npc.role);
        return uses302 && countItemInNPC(npc, itemName) < 2;
      }
      if (itemName === "50cal_ammo") {
        const uses50 = inv.includes("deagle") || INSURGENT_ROLES.has(npc.role);
        return uses50 && countItemInNPC(npc, itemName) < 2;
      }
      return countItemInNPC(npc, itemName) < 2;
    }

    return !alreadyHasExact;
  }

  // =========================================================
  // 2. STORE PICKED ITEM INTO NPC INVENTORY (npc.loot)
  // =========================================================
  function storeFloorItemInNPCInventory(npc, worldItemMesh) {
    if (!npc || !worldItemMesh || !worldItemMesh.userData?.itemName) return false;
    const itemName = worldItemMesh.userData.itemName;

    if (!Array.isArray(npc.loot)) npc.loot = [];
    npc.loot.push(itemName);

    // Remove world mesh cleanly
    if (typeof mapContainer !== "undefined" && worldItemMesh.parent) {
      worldItemMesh.parent.remove(worldItemMesh);
    }
    if (Array.isArray(window.worldItems)) {
      const idx = window.worldItems.indexOf(worldItemMesh);
      if (idx !== -1) window.worldItems.splice(idx, 1);
    }

    const isSecurity = SECURITY_ROLES.has(npc.role);
    const isContraband =
      typeof window.isContrabandItem === "function" && window.isContrabandItem(itemName);
    const displayName =
      typeof window.getDisplayItemName === "function" ? window.getDisplayItemName(itemName) : itemName;

    if (isSecurity && isContraband) {
      if (typeof window.npcSpeak === "function") {
        window.npcSpeak(npc, `Confiscated loose ${displayName} off the floor.`, "#38bdf8", 2.8, true);
      }
      // Keep guard's patrol weapon in hand rather than holding random confiscated cards/shivs
      if (typeof window.switchNPCItem === "function") {
        const patrolWep = npc.role === "guard" ? "glock16" : "P90";
        if (getFullNPCInventory(npc).includes(patrolWep)) {
          window.switchNPCItem(npc, patrolWep, false);
        }
      }
    } else {
      if (typeof window.npcSpeak === "function") {
        window.npcSpeak(npc, `Picked up ${displayName}.`, "#94a3b8", 2.4, false);
      }
      // Equip the newly grabbed item if appropriate (and let item-switcher manage contraband safety)
      if (typeof window.switchNPCItem === "function") {
        window.switchNPCItem(npc, itemName, false);
      } else if (typeof window.equipNPCItem === "function") {
        window.equipNPCItem(npc, itemName);
        npc.heldItemName = itemName;
      }
    }

    return true;
  }

  // =========================================================
  // 3. EYE-RANGE SCANNER & WALK-TO-GRAB LOOP
  // =========================================================
  function isItemClaimedByOtherNPC(worldItem, selfNPC) {
    if (!Array.isArray(activeNPCs)) return false;
    for (let i = 0; i < activeNPCs.length; i++) {
      const other = activeNPCs[i];
      if (!other || other === selfNPC || other.isDead) continue;
      if (other.scavengeTarget === worldItem) return true;
    }
    return false;
  }

  function findVisibleDesiredFloorItem(npc) {
    if (!Array.isArray(window.worldItems) || window.worldItems.length === 0 || !npc.group) return null;

    const isSecurity = SECURITY_ROLES.has(npc.role);
    let bestItem = null;
    let bestScore = -Infinity;

    for (let i = 0; i < window.worldItems.length; i++) {
      const wi = window.worldItems[i];
      if (!wi || !wi.visible || !wi.userData?.itemName) continue;
if (wi.userData?.isCafeteriaMeal) continue;
      if (isItemClaimedByOtherNPC(wi, npc)) continue;

      const itemName = wi.userData.itemName;
      if (!isItemUsefulToNPC(npc, itemName)) continue;

      const dx = wi.position.x - npc.group.position.x;
      const dz = wi.position.z - npc.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > EYE_RANGE) continue;

      // Must be within forward/peripheral eye cone (or very close <= 2.5m) AND unobstructed Line of Sight
      if (dist > 2.5) {
        const forwardX = Math.sin(npc.group.rotation.y);
        const forwardZ = Math.cos(npc.group.rotation.y);
        const dot = (forwardX * dx + forwardZ * dz) / (dist || 1);
        if (dot < 0.25) continue; // ~150° field of view

        if (typeof hasLineOfSight === "function" && !hasLineOfSight(npc.group.position, wi.position)) {
          continue;
        }
      }

      const isContraband =
        typeof window.isContrabandItem === "function" && window.isContrabandItem(itemName);
      // Prioritize contraband confiscation for Guards/MTF, otherwise closest useful item
      const priorityBonus = isSecurity && isContraband ? 25 : 0;
      const score = priorityBonus - dist;

      if (score > bestScore) {
        bestScore = score;
        bestItem = wi;
      }
    }

    return bestItem;
  }

  let scavengeScanTimer = 0;

  function updateNPCFloorScavenging(dt) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (!Array.isArray(activeNPCs) || !Array.isArray(window.worldItems)) return;

    scavengeScanTimer += dt;
    const doScan = scavengeScanTimer >= 0.45;
    if (doScan) scavengeScanTimer = 0;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead || npc.isSCP || npc.isZombie) continue;

      // Abort scavenging if NPC enters combat, panics, gets detained, or starts medic/heal task
      if (npc.hostile || npc.isScared || npc.isHandsUp || npc.isDetained || npc.medicTask || npc.healAllyTask) {
        npc.scavengeTarget = null;
        continue;
      }

      // 1. Validate existing target item is still on the floor and still useful
      if (npc.scavengeTarget) {
        const target = npc.scavengeTarget;
        const stillOnFloor = window.worldItems.includes(target) && target.visible;
        if (!stillOnFloor || !isItemUsefulToNPC(npc, target.userData?.itemName)) {
          npc.scavengeTarget = null;
        }
      }

      // 2. Scan eye range for a useful floor item or contraband
      if (!npc.scavengeTarget && doScan) {
        const found = findVisibleDesiredFloorItem(npc);
        if (found) {
          if (npc.isSitting && typeof window.standNPCUp === "function") {
            window.standNPCUp(npc);
          }
          if (npc.isConversing) {
            npc.isConversing = false;
            npc.conversationPartner = null;
          }
          npc.scavengeTarget = found;
          npc.path = [];
          npc.pathIndex = 0;

          if (
            SECURITY_ROLES.has(npc.role) &&
            typeof window.isContrabandItem === "function" &&
            window.isContrabandItem(found.userData?.itemName) &&
            typeof window.npcSpeak === "function"
          ) {
            window.npcSpeak(npc, "Contraband on the deck—securing it.", "#f59e0b", 2.4, true);
          }
        }
      }

      // 3. Walk to the spotted item and stash it in npc.loot inventory
      const target = npc.scavengeTarget;
      if (!target) continue;

      const dx = target.position.x - npc.group.position.x;
      const dz = target.position.z - npc.group.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist <= 1.55) {
        storeFloorItemInNPCInventory(npc, target);
        npc.scavengeTarget = null;
        npc.path = [];
        npc.pathIndex = 0;
      } else if ((!npc.path || npc.path.length === 0) && typeof findAStarPath === "function") {
        npc.path = findAStarPath(npc.group.position, target.position);
        npc.pathIndex = 0;
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateNPCFloorScavenging);
  }
})();
/*=========================================================/
/==[ SCP-008 ZOMBIE RESURRECTION & HORDE PATHFINDING ]=====/
/=========================================================*/
(function () {
  "use strict";

  const RESURRECT_DELAY_SEC = 4.5; // Time after death before an infected corpse rises as SCP-008-1

  // =========================================================
  // 1. REANIMATE DEAD INFECTED CORPSES INTO SCP-008-1 ZOMBIES
  // =========================================================
  function reanimateInfectedCorpse(npc) {
    if (!npc || npc.isZombie || npc.isSCP) return;

    // Remove any active medical curtain or medic claim before rising
    if (npc.curtainMesh && npc.curtainMesh.parent) {
      npc.curtainMesh.parent.remove(npc.curtainMesh);
    }
    npc.curtainMesh = null;
    npc.claimedByMedic = null;
    npc.beingTransported = false;
    npc.evacuated = false;

    // Remove from deadNPCRegistry so they stay an active zombie instead of a static corpse
    if (npc.id && window.deadNPCRegistry) {
      const mapName = typeof current_map === "string" ? current_map : "global";
      window.deadNPCRegistry.delete(`${mapName}::${String(npc.id).trim()}`);
    }

    // Stand the corpse back up
    npc.isDead = false;
    npc.isZombie = true;
    npc.infected008 = true;
    npc.hostile = true;
    npc.stealthPacified = false;
    npc.objective = "infect_targets";
    npc.health = 135;
    npc.maxHealth = 135;
    npc.zombieAttackCooldown = 0.5;
    npc.path = [];
    npc.pathIndex = 0;

    if (npc.group) {
      npc.group.rotation.z = 0;
      npc.group.position.y = 0;
      npc.group.scale.y = 1.0;

      // Tint skin necrotic green & eyes glowing red
      npc.group.traverse((obj) => {
        if (obj.isMesh && obj.material && obj.material.color) {
          const hex = obj.material.color.getHex();
          if (hex === 0xf1c27d) {
            obj.material = obj.material.clone();
            obj.material.color.setHex(0x65a30d);
            obj.material.roughness = 0.85;
          }
          if (
            hex === 0x0f172a &&
            obj.geometry &&
            obj.geometry.parameters &&
            obj.geometry.parameters.width < 0.06
          ) {
            obj.material = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
          }
        }
      });
    }

    if (npc.rig && npc.rig.leftArm && npc.rig.rightArm) {
      npc.rig.leftArm.shoulder.rotation.x = -Math.PI * 0.48;
      npc.rig.rightArm.shoulder.rotation.x = -Math.PI * 0.48;
    }

    if (typeof window.showStatusToast === "function") {
      window.showStatusToast(`☣️ ${npc.id} rose back up as an SCP-008-1 zombie!`, "#dc2626");
    }
  }

  // =========================================================
  // 2. TRACK ZOMBIE KILLS & BITES SO VICTIMS ALWAYS REANIMATE
  // =========================================================
  if (typeof window.damageNPC === "function") {
    const prevDamageNPC = window.damageNPC;
    window.damageNPC = function (victim, amount, attacker = "player", options = {}) {
      const attackerIs008 =
        attacker &&
        typeof attacker === "object" &&
        (attacker.isZombie || attacker.scpType === "scp008");

      if (attackerIs008 && victim && !victim.isSCP && !victim.isZombie) {
        victim.bittenBy008 = true;
        // 35% chance per zombie strike to infect directly (in addition to base 15%)
        if (Math.random() < 0.35) {
          victim.infected008 = true;
          victim.infectionTimer = victim.infectionTimer || 5.0;
        }
      }

      const wasAlive = victim && !victim.isDead;
      const killed = prevDamageNPC.apply(this, arguments);

      // If victim died while infected or killed by a zombie bite, queue resurrection!
      if (wasAlive && victim && victim.isDead && (victim.infected008 || victim.bittenBy008 || attackerIs008)) {
        victim.infected008 = true;
        victim.pendingZombieRiseTimer = RESURRECT_DELAY_SEC;
      }

      return killed;
    };
  }

  // =========================================================
  // 3. PER-FRAME RESURRECTION & HORDE A* PATHFINDING LOOP
  // =========================================================
  function updateZombieResurrectionAndHorde(dt) {
    if (!Array.isArray(activeNPCs)) return;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isSCP) continue;

      // A. Dead infected/bitten corpses count down and rise back up as zombies
      if (npc.isDead && (npc.infected008 || npc.bittenBy008) && !npc.isZombie) {
        if (typeof npc.pendingZombieRiseTimer !== "number") {
          npc.pendingZombieRiseTimer = RESURRECT_DELAY_SEC;
        }
        npc.pendingZombieRiseTimer -= dt;
        if (npc.pendingZombieRiseTimer <= 0) {
          reanimateInfectedCorpse(npc);
        }
        continue;
      }

      // B. Ensure every active SCP-008 zombie continuously A*-pathfinds to the nearest human
      if (!npc.isZombie || npc.isDead) continue;

      npc.zombieRepathCd = Math.max(0, (npc.zombieRepathCd || 0) - dt);
      npc.zombieAttackCooldown = Math.max(0, (npc.zombieAttackCooldown || 0) - dt);

      const playerAlive = typeof isDead === "undefined" || !isDead;
      const distToPlayer =
        playerAlive && typeof Player_X !== "undefined"
          ? Math.hypot(Player_X - npc.group.position.x, Player_Z - npc.group.position.z)
          : 9999;

      // Scan up to 34m for the closest living human NPC
      let bestHuman = null;
      let bestHumanDist = 34.0;
      for (let j = 0; j < activeNPCs.length; j++) {
        const cand = activeNPCs[j];
        if (!cand || cand === npc || cand.isDead || cand.isZombie || cand.isSCP) continue;
        const d = Math.hypot(
          cand.group.position.x - npc.group.position.x,
          cand.group.position.z - npc.group.position.z
        );
        if (d < bestHumanDist) {
          bestHumanDist = d;
          bestHuman = cand;
        }
      }

      const targetPos =
        bestHuman && bestHumanDist < distToPlayer
          ? bestHuman.group.position
          : playerAlive && distToPlayer <= 34.0
            ? new THREE.Vector3(Player_X, 0, Player_Z)
            : null;

      if (targetPos) {
        const distToTarget = Math.hypot(
          targetPos.x - npc.group.position.x,
          targetPos.z - npc.group.position.z
        );

        // Refresh A* path every 0.45s so zombies actively chase humans around corners
        if (distToTarget > 1.45 && npc.zombieRepathCd <= 0 && typeof findAStarPath === "function") {
          npc.zombieRepathCd = 0.45;
          npc.path = findAStarPath(npc.group.position, targetPos);
          npc.pathIndex = 0;
        }

        // Bite/scratch human NPC target when in melee range (1.85m)
        if (bestHuman && bestHumanDist <= 1.85 && npc.zombieAttackCooldown <= 0) {
          npc.zombieAttackCooldown = 1.5;
          bestHuman.bittenBy008 = true;
          if (Math.random() < 0.35) {
            bestHuman.infected008 = true;
            bestHuman.infectionTimer = bestHuman.infectionTimer || 5.0;
          }
          if (typeof window.damageNPC === "function") {
            window.damageNPC(bestHuman, 22, npc, { cause: "SCP-008-1 bite" });
          }
        }
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateZombieResurrectionAndHorde);
  }
})();
/*=========================================================/
/=============[ NPC MOODS & EMOTIONS MODULE ]==============/
/=========================================================*/
(function () {
  "use strict";

  // Mood states: "calm" | "happy" | "annoyed" | "angry" | "scared" | "grateful"
  window.setNPCMood = function (npc, mood, durationSec = 20.0) {
    if (!npc || npc.isDead || npc.isSCP || npc.isZombie) return;
    npc.mood = mood;
    npc.moodTimer = durationSec;
  };

  function getBaselineMood(npc) {
    if (!npc) return "calm";
    if (npc.isScared || npc.isDetained || npc.isHandsUp) return "scared";
    if (npc.hostile) return "angry";
    if (npc.isPlayingBasketball || npc.isSitting) return "happy";
    return "calm";
  }

  // =========================================================
  // 1. DETECT HEALING, SCP-999 TICKLES & GIFTED ITEMS -> GRATEFUL
  // =========================================================

  // A. When the player uses a medkit, bandage, scp-500, or food/drink while facing a nearby NPC
  if (typeof window.useItemAction === "function") {
    const origUseItem = window.useItemAction;
    window.useItemAction = function (itemName, slotIndex = -1, fromBackpack = false) {
      const aidItems = new Set(["medkit", "bandage", "scp-500", "scp-500-1", "water", "pizza", "MRE", "coffee-beans"]);

      if (!fromBackpack && aidItems.has(itemName) && Array.isArray(activeNPCs) && typeof Player_X !== "undefined") {
        const forward = new THREE.Vector3(-Math.sin(Player_Yaw), 0, -Math.cos(Player_Yaw)).normalize();
        let targetNPC = null;
        let bestDist = 2.8;

        for (let i = 0; i < activeNPCs.length; i++) {
          const npc = activeNPCs[i];
          if (!npc || npc.isDead || npc.isSCP || npc.isZombie) continue;
          const dx = npc.group.position.x - Player_X;
          const dz = npc.group.position.z - Player_Z;
          const dist = Math.hypot(dx, dz);
          if (dist <= bestDist) {
            const dir = new THREE.Vector3(dx, 0, dz).normalize();
            if (forward.dot(dir) > 0.45) {
              bestDist = dist;
              targetNPC = npc;
            }
          }
        }

        // If player is facing an injured/hungry NPC, apply the item to them instead of self!
        if (targetNPC) {
          const isMedical = ["medkit", "bandage", "scp-500", "scp-500-1"].includes(itemName);
          const needsMedical = (targetNPC.health || 100) < (targetNPC.maxHealth || 100) || !!targetNPC.infected008;

          if (!isMedical || needsMedical) {
            if (slotIndex >= 0 && Array.isArray(hotbar_items)) {
              hotbar_items[slotIndex] = slotIndex === 0 && Player === "classD" ? "fists" : null;
              if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
              if (typeof updatePlayerHUD === "function") updatePlayerHUD();
            }

            if (itemName === "medkit") {
              targetNPC.health = Math.min(targetNPC.maxHealth || 100, (targetNPC.health || 0) + 65);
            } else if (itemName === "bandage") {
              targetNPC.health = Math.min(targetNPC.maxHealth || 100, (targetNPC.health || 0) + 30);
            } else if (itemName === "scp-500" || itemName === "scp-500-1") {
              targetNPC.health = targetNPC.maxHealth || 100;
              targetNPC.infected008 = false;
              targetNPC.infectionTimer = 0;
            } else {
              targetNPC.health = Math.min(targetNPC.maxHealth || 100, (targetNPC.health || 0) + 15);
              if (typeof targetNPC.stamina === "number") targetNPC.stamina = 100;
            }

            targetNPC.hostile = false;
            window.setNPCMood(targetNPC, "grateful", 30.0);

            const thankLine = isMedical
              ? "You patched me up! I owe you one!"
              : `Thanks for the ${itemName}! Really appreciate it!`;

            if (typeof window.npcSpeak === "function") {
              window.npcSpeak(targetNPC, thankLine, "#22c55e", 3.4, true);
            }
            if (typeof window.showStatusToast === "function") {
              window.showStatusToast(`Used ${itemName} on ${targetNPC.id} (Grateful!)`, "#22c55e");
            }
            return true;
          }
        }
      }

      return origUseItem.apply(this, arguments);
    };
  }

  // B. Detect any other source of healing (e.g. NPC medic patch-up or SCP-999 tickle-heal)
  const trackedHealth = new WeakMap();

  // =========================================================
  // 2. MOOD REACTIONS IN [T] CHAT (NO PERSISTENT GRUDGES)
  // =========================================================
  const INSULT_REGEX =
    /\b(stupid|idiot|dumb|trash|loser|ugly|shut up|useless|coward|clown|moron|pathetic|hate you|suck|bozo|nerd|pig)\b/i;
  const APOLOGY_REGEX = /\b(sorry|apologize|my bad|forgive me)\b/i;
  const KIND_REGEX = /\b(thanks|thank you|good job|respect|nice|cool|appreciate|hero)\b/i;

  if (typeof NPC_SLM_ENGINE !== "undefined" && typeof NPC_SLM_ENGINE.generateReply === "function") {
    const prevGenerateReply = NPC_SLM_ENGINE.generateReply.bind(NPC_SLM_ENGINE);

    NPC_SLM_ENGINE.generateReply = function (npc, rawText) {
      const text = String(rawText || "").trim();

      if (INSULT_REGEX.test(text)) {
        if (npc.mood === "annoyed" || npc.mood === "angry") {
          window.setNPCMood(npc, "angry", 22.0);
          npc.isFollowingPlayer = false;
          const line =
            npc.role === "guard"
              ? "Keep talking like that and you're going in cuffs."
              : npc.role === "scientest"
                ? "I'm done talking to you. Leave me alone."
                : "Back off before we have a real problem.";
          if (typeof window.npcSpeak === "function") window.npcSpeak(npc, line, "#ef4444", 3.2, true);
          return line;
        }

        window.setNPCMood(npc, "annoyed", 18.0);
        const line = "Watch your tone—I'm not in the mood for that.";
        if (typeof window.npcSpeak === "function") window.npcSpeak(npc, line, "#f59e0b", 3.0, true);
        return line;
      }

      if (APOLOGY_REGEX.test(text) && (npc.mood === "annoyed" || npc.mood === "angry")) {
        window.setNPCMood(npc, "calm", 10.0);
        const line = "Alright, apology accepted. Just keep it civil.";
        if (typeof window.npcSpeak === "function") window.npcSpeak(npc, line, "#38bdf8", 3.0, true);
        return line;
      }

      if (KIND_REGEX.test(text) && npc.mood !== "angry") {
        window.setNPCMood(npc, "grateful", 20.0);
      }

      // Grateful NPCs are extra helpful and willing to follow you!
      if (npc.mood === "grateful") {
        if (/\b(follow me|come with me|help)\b/i.test(text)) {
          npc.hostile = false;
          npc.isFollowingPlayer = true;
          npc.timedFollowTimer = 0;
          npc.repathTimer = 0;
          const line = "After you helped me out? Count me in—lead the way!";
          if (typeof window.npcSpeak === "function") window.npcSpeak(npc, line, "#22c55e", 3.2, true);
          return line;
        }
        if (/\b(hi|hello|hey|how are you|status)\b/i.test(text)) {
          const line = "Feeling much better thanks to the help! Let me know if you need backup.";
          if (typeof window.npcSpeak === "function") window.npcSpeak(npc, line, "#22c55e", 3.0, true);
          return line;
        }
      }

      if (npc.mood === "angry" && /\b(follow me|come with me)\b/i.test(text)) {
        const line = "No thanks—I'm not following you right now.";
        if (typeof window.npcSpeak === "function") window.npcSpeak(npc, line, "#f97316", 3.0, true);
        return line;
      }

      return prevGenerateReply(npc, rawText);
    };
  }

  // =========================================================
  // 3. PER-FRAME MOOD UPDATES, HEAL DETECTION & BODY LANGUAGE
  // =========================================================
  function updateNPCMoods(dt) {
    if (!Array.isArray(activeNPCs)) return;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead || npc.isSCP || npc.isZombie) continue;

      const curHP = npc.health || 100;
      const prevHP = trackedHealth.get(npc);
      if (typeof prevHP === "number" && curHP > prevHP + 4) {
        // NPC received healing (from a medic ally, SCP-999, or medical item)
        window.setNPCMood(npc, "grateful", 25.0);
      }
      trackedHealth.set(npc, curHP);

      if (npc.moodTimer > 0) {
        npc.moodTimer -= dt;
        if (npc.moodTimer <= 0) {
          npc.mood = getBaselineMood(npc);
        }
      } else {
        npc.mood = getBaselineMood(npc);
      }

      if (npc.rig && npc.rig.head) {
        if (npc.mood === "scared") {
          npc.rig.head.rotation.x = 0.18;
          npc.rig.head.rotation.z = 0;
        } else if (npc.mood === "angry" || npc.mood === "annoyed") {
          npc.rig.head.rotation.x = -0.10;
          npc.rig.head.rotation.z = 0;
        } else if (npc.mood === "happy" || npc.mood === "grateful") {
          npc.rig.head.rotation.x = 0;
          npc.rig.head.rotation.z = Math.sin(performance.now() * 0.004 + i) * 0.06;
        } else {
          npc.rig.head.rotation.x = 0;
          npc.rig.head.rotation.z = 0;
        }
      }
    }
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(updateNPCMoods);
  }
})();
/*=========================================================/
/====[ PROXIMITY PUSH-TO-TALK & MIC LOUDNESS MODULE ]======/
/=========================================================*/
(function () {
  "use strict";

  // Proximity range constants (meters)
  const WHISPER_RANGE = 3.2;    // Only NPCs right next to you hear a whisper
  const TALK_RANGE = 9.5;       // Normal speaking earshot radius
  const SHOUT_RANGE = 22.0;     // Yelling carries down hallways and through doors
  const SHOUT_THRESHOLD = 0.28; // Normalized RMS mic loudness (0.0 - 1.0)
  const WHISPER_THRESHOLD = 0.05;

  let isPTTActive = false;
  let micStream = null;
  let micAudioCtx = null;
  let micAnalyser = null;
  let micDataArray = null;
  let recognition = null;
  let currentPeakVolume = 0;
  let shoutAlertCooldown = 0;

  // =========================================================
  // 1. LIVE MIC HUD INDICATOR & CHAT MIC BUTTON
  // =========================================================
  function ensureMicHUD() {
    if (!document.getElementById("ptt-mic-hud")) {
      const box = document.createElement("div");
      box.id = "ptt-mic-hud";
      box.style.cssText =
        "position:fixed;bottom:92px;right:16px;background:rgba(15,23,42,0.9);border:1px solid #334155;border-radius:8px;padding:7px 12px;color:#cbd5e1;font-family:monospace;font-size:11px;z-index:8200;display:flex;align-items:center;gap:8px;pointer-events:none;";
      box.innerHTML = `
        <span id="ptt-mic-dot" style="width:9px;height:9px;border-radius:50%;background:#475569;display:inline-block;"></span>
        <span id="ptt-mic-label">MIC [V]: Hold to Talk</span>
        <div style="width:54px;height:6px;background:#1e293b;border-radius:3px;overflow:hidden;">
          <div id="ptt-mic-meter" style="width:0%;height:100%;background:#22c55e;transition:width 0.06s;"></div>
        </div>
      `;
      document.body.appendChild(box);
    }

    // Also add a Push-to-Talk button inside the [T] NPC Chat Modal if present
    const sendBtn = document.getElementById("npc-chat-send");
    if (sendBtn && sendBtn.parentElement && !document.getElementById("npc-chat-mic-btn")) {
      const micBtn = document.createElement("button");
      micBtn.id = "npc-chat-mic-btn";
      micBtn.type = "button";
      micBtn.textContent = "🎤";
      micBtn.title = "Hold to speak to NPC";
      micBtn.style.cssText =
        "background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;border-radius:6px;padding:6px 10px;font-weight:bold;cursor:pointer;";
      micBtn.onmousedown = (e) => {
        e.preventDefault();
        startPushToTalk();
      };
      micBtn.onmouseup = stopPushToTalk;
      micBtn.onmouseleave = () => {
        if (isPTTActive) stopPushToTalk();
      };
      micBtn.ontouchstart = (e) => {
        e.preventDefault();
        startPushToTalk();
      };
      micBtn.ontouchend = stopPushToTalk;
      sendBtn.parentElement.insertBefore(micBtn, sendBtn);
    }
  }

  function updateMicHUDVisual(rms, active) {
    ensureMicHUD();
    const dot = document.getElementById("ptt-mic-dot");
    const label = document.getElementById("ptt-mic-label");
    const meter = document.getElementById("ptt-mic-meter");
    const hud = document.getElementById("ptt-mic-hud");
    if (!dot || !label || !meter || !hud) return;

    if (!active) {
      dot.style.background = "#475569";
      hud.style.borderColor = "#334155";
      label.textContent = "MIC [V]: Hold to Talk";
      meter.style.width = "0%";
      return;
    }

    const pct = Math.min(100, Math.round(rms * 260));
    meter.style.width = `${pct}%`;

    if (rms >= SHOUT_THRESHOLD) {
      dot.style.background = "#ef4444";
      hud.style.borderColor = "#ef4444";
      meter.style.background = "#ef4444";
      label.textContent = "MIC [V]: SHOUTING (22m)";
    } else if (rms <= WHISPER_THRESHOLD) {
      dot.style.background = "#38bdf8";
      hud.style.borderColor = "#38bdf8";
      meter.style.background = "#38bdf8";
      label.textContent = "MIC [V]: WHISPER (3m)";
    } else {
      dot.style.background = "#22c55e";
      hud.style.borderColor = "#22c55e";
      meter.style.background = "#22c55e";
      label.textContent = "MIC [V]: TALKING (9.5m)";
    }
  }

  // =========================================================
  // 2. MICROPHONE AUDIO ANALYSER (LOUDNESS DETECTION)
  // =========================================================
  async function initMicHardware() {
    if (!micStream) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("Microphone access not supported in this browser.", "#ef4444");
        }
        return false;
      }
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      });
    }

    if (!micAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      micAudioCtx = new AC();
      const source = micAudioCtx.createMediaStreamSource(micStream);
      micAnalyser = micAudioCtx.createAnalyser();
      micAnalyser.fftSize = 512;
      source.connect(micAnalyser);
      micDataArray = new Uint8Array(micAnalyser.fftSize);
    }

    if (micAudioCtx.state === "suspended") {
      await micAudioCtx.resume();
    }
    return true;
  }

  function sampleMicLoudnessRMS() {
    if (!micAnalyser || !micDataArray) return 0;
    micAnalyser.getByteTimeDomainData(micDataArray);
    let sumSq = 0;
    for (let i = 0; i < micDataArray.length; i++) {
      const norm = (micDataArray[i] - 128) / 128;
      sumSq += norm * norm;
    }
    return Math.sqrt(sumSq / micDataArray.length);
  }

  // =========================================================
  // 3. SPEECH-TO-TEXT & PROXIMITY NPC ROUTING
  // =========================================================
  function setupSpeechRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;

    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        routeSpokenProximityMessage(transcript, currentPeakVolume);
      }
    };

    rec.onerror = (err) => {
      if (err.error !== "no-speech" && err.error !== "aborted") {
        console.warn("SpeechRecognition error:", err.error);
      }
    };

    return rec;
  }

  function routeSpokenProximityMessage(transcript, peakVolume) {
    if (!Array.isArray(activeNPCs) || typeof Player_X === "undefined") return;

    // Determine effective voice radius from how loud the player spoke
    const isShouting = peakVolume >= SHOUT_THRESHOLD;
    const isWhispering = !isShouting && (peakVolume <= WHISPER_THRESHOLD || (typeof isCrouching !== "undefined" && isCrouching));
    const earshotRange = isShouting ? SHOUT_RANGE : isWhispering ? WHISPER_RANGE : TALK_RANGE;

    // 1. Find all living human NPCs within earshot (loud shouts carry through walls; normal speech checks LOS)
    const listeners = [];
    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead || npc.isSCP || npc.isZombie) continue;
      const dist = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
      if (dist > earshotRange) continue;

      const hasLOS =
        isShouting ||
        dist <= 3.0 ||
        typeof hasLineOfSight !== "function" ||
        hasLineOfSight(npc.group.position, { x: Player_X, z: Player_Z });

      if (hasLOS) {
        listeners.push({ npc, dist });
      }
    }

    listeners.sort((a, b) => a.dist - b.dist);

    const tag = isShouting ? "[SHOUT]" : isWhispering ? "[WHISPER]" : "[VOICE]";
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast(`${tag} "${transcript}"`, isShouting ? "#ef4444" : "#38bdf8");
    }

    if (listeners.length === 0) return;

    // 2. Closest listener in range responds via NPC_SLM_ENGINE + 3D speech bubble + TTS
    const primary = listeners[0].npc;
    if (typeof addChatBubbleLog === "function") {
      addChatBubbleLog(`You ${tag}`, transcript);
    }

    if (typeof NPC_SLM_ENGINE !== "undefined" && typeof NPC_SLM_ENGINE.generateReply === "function") {
      const reply = NPC_SLM_ENGINE.generateReply(primary, transcript);
      if (typeof addChatBubbleLog === "function") {
        addChatBubbleLog(primary.id, reply);
      }
      if (typeof window.npcSpeak === "function") {
        window.npcSpeak(primary, reply, "#38bdf8", 3.8, true);
      }
    }

    // 3. Secondary listeners nearby turn their heads toward the player
    for (let i = 1; i < listeners.length; i++) {
      const bystander = listeners[i].npc;
      if (!bystander.hostile && bystander.group) {
        bystander.group.rotation.y = Math.atan2(
          Player_X - bystander.group.position.x,
          Player_Z - bystander.group.position.z
        );
      }
    }
  }

  // =========================================================
  // 4. LOUD NOISE ALERT (YELLING ALERTS GUARDS & SCPs!)
  // =========================================================
  function triggerLoudVoiceAlert() {
    if (shoutAlertCooldown > 0 || !Array.isArray(activeNPCs)) return;
    shoutAlertCooldown = 4.0;

    for (let i = 0; i < activeNPCs.length; i++) {
      const npc = activeNPCs[i];
      if (!npc || npc.isDead || !npc.group) continue;
      const dist = Math.hypot(npc.group.position.x - Player_X, npc.group.position.z - Player_Z);
      if (dist > SHOUT_RANGE) continue;

      // Wake up or draw SCP-173 / SCP-049 / SCP-457 / Zombies toward the noise
      if (npc.isSCP || npc.isZombie) {
        if (npc.scpType === "scp096" && npc.rageState === "docile") continue; // 096 only triggers on face sight
        if (typeof findAStarPath === "function") {
          npc.path = findAStarPath(npc.group.position, { x: Player_X, z: Player_Z });
          npc.pathIndex = 0;
        }
        continue;
      }

      // Security Guards & MTF investigate loud shouting (and spot hiding/crouching Class-D!)
      if (["guard", "MTF", "epsillion11", "NU-7", "aplha1", "beta7"].includes(npc.role)) {
        npc.stealthPacified = false;
        npc.stealthTimer = 0;
        if (typeof findAStarPath === "function") {
          npc.path = findAStarPath(npc.group.position, { x: Player_X, z: Player_Z });
          npc.pathIndex = 0;
        }
        if (typeof window.npcSpeak === "function" && dist <= 16.0) {
          window.npcSpeak(npc, "Who's yelling over there?! Checking it out!", "#f59e0b", 3.0, true);
        }
      }
    }
  }

  // =========================================================
  // 5. PUSH-TO-TALK START / STOP CONTROLS ([V] KEY)
  // =========================================================
  async function startPushToTalk() {
    if (isPTTActive) return;
    if (typeof isDead !== "undefined" && isDead) return;

    const ready = await initMicHardware();
    if (!ready) return;

    isPTTActive = true;
    currentPeakVolume = 0;
    updateMicHUDVisual(0.08, true);

    if (!recognition) recognition = setupSpeechRecognition();
    if (recognition) {
      try {
        recognition.start();
      } catch (e) {}
    }
  }

  function stopPushToTalk() {
    if (!isPTTActive) return;
    isPTTActive = false;
    updateMicHUDVisual(0, false);

    if (recognition) {
      try {
        recognition.stop();
      } catch (e) {}
    }
  }

  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyV" && !e.repeat) {
      // Allow [V] anywhere except when typing inside the text input box
      if (document.activeElement && document.activeElement.id === "npc-chat-input") return;
      startPushToTalk();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "KeyV") {
      stopPushToTalk();
    }
  });

  // =========================================================
  // 6. PER-FRAME MIC METER & SHOUT DETECTION HOOK
  // =========================================================
  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(function (dt) {
      ensureMicHUD();
      if (shoutAlertCooldown > 0) {
        shoutAlertCooldown = Math.max(0, shoutAlertCooldown - dt);
      }

      if (isPTTActive) {
        const rms = sampleMicLoudnessRMS();
        if (rms > currentPeakVolume) currentPeakVolume = rms;
        updateMicHUDVisual(rms, true);

        if (rms >= SHOUT_THRESHOLD) {
          triggerLoudVoiceAlert();
        }
      }
    });
  }
})();
/*=========================================================/
/==[ 3-PLAYER PEERJS CO-OP, PROXIMITY VC & CHAT MODULE ]===/
/=========================================================*/
(function () {
  "use strict";

  const MAX_CLIENTS = 2; // 1 Host + 2 Clients = 3 Players max
  const SYNC_INTERVAL_MS = 33; // 30 Hz state sync
  const RANDOM_NAMES = ["Subject-409", "Agent-Vance", "Dr-Mercer", "Spec-Keller", "D-9341", "Operative-7"];

  const mp = {
    mode: "solo", // "solo" | "host" | "client"
    peer: null,
    hostId: "",
    nickname: RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)],
    hostConn: null,
    clientConns: new Map(), // peerId -> DataConnection
    remotePlayers: new Map(), // peerId -> state & 3D rig
    mediaCalls: new Map(), // peerId -> MediaConnection
    localMicStream: null,
    micAnalyser: null,
    micData: null,
    pttHeld: false,
    loudAlertCd: 0,
    syncTimer: 0,
    worldState: {
      deadNPCs: [],
      pickedItems: [],
      openedDoors: []
    }
  };

  // =========================================================
  // 1. BROWSER NOTIFICATIONS & IN-GAME CHAT POP-UPS
  // =========================================================
  function requestTabNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }

  function showIncomingPlayerChatAlert(senderName, text, sectorName) {
    const tag = sectorName ? ` [${sectorName}]` : "";
    const formatted = `📻 ${senderName}${tag}: ${text}`;

    // In-game pop-up toast
    if (typeof window.showStatusToast === "function") {
      window.showStatusToast(formatted, "#38bdf8");
    }
    if (typeof addChatBubbleLog === "function") {
      addChatBubbleLog(`${senderName}${tag}`, text);
    }

    // Desktop/Browser notification if player switched tabs or minimized the game
    if (document.hidden && "Notification" in window && Notification.permission === "granted") {
      try {
        new Notification("SCP Containment Failure — Radio", {
          body: `${senderName}${tag}: ${text}`,
          silent: false
        });
      } catch (e) {}
    }
  }

  // =========================================================
  // 2. REMOTE PLAYER RIG, HELD ITEM, NAMEPLATE & SCP-008 TINT
  // =========================================================
  function buildNameplate(nickname, role, hp) {
    const c = document.createElement("canvas");
    c.width = 420;
    c.height = 104;
    const ctx = c.getContext("2d");

    const draw = (name, r, healthVal, speaking) => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = "rgba(9, 13, 22, 0.84)";
      ctx.strokeStyle = speaking ? "#22c55e" : "#38bdf8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(8, 8, 404, 88, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 26px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${speaking ? "🔊 " : ""}${String(name).slice(0, 16)}`, 210, 42);

      ctx.fillStyle = healthVal > 40 ? "#38bdf8" : "#ef4444";
      ctx.font = "bold 18px monospace";
      ctx.fillText(`${String(r || "classD").toUpperCase()} | ${Math.ceil(healthVal)} HP`, 210, 74);
    };

    draw(nickname, role, hp, false);
    const tex = new THREE.CanvasTexture(c);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
    );
    sprite.scale.set(1.9, 0.48, 1);
    sprite.position.set(0, 2.28, 0);
    return { sprite, tex, draw };
  }

  function applySCP008VisualToRig(rig, infected) {
    if (!rig || !rig.root || rig._last008Tint === infected) return;
    rig._last008Tint = infected;

    rig.root.traverse((obj) => {
      if (!obj.isMesh || !obj.material || !obj.material.color) return;
      const hex = obj.material.color.getHex();
      const isEye =
        obj.geometry &&
        obj.geometry.parameters &&
        obj.geometry.parameters.width &&
        obj.geometry.parameters.width < 0.06;

      if (infected) {
        // Light green skin (0x86efac) + pinkish eyes (0xf472b6)
        if (hex === 0xf1c27d) {
          obj.material = obj.material.clone();
          obj.material.color.setHex(0x86efac);
        } else if (isEye && (hex === 0x0f172a || hex === 0xdc2626)) {
          obj.material = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
        }
      } else {
        if (hex === 0x86efac) {
          obj.material = obj.material.clone();
          obj.material.color.setHex(0xf1c27d);
        } else if (isEye && hex === 0xf472b6) {
          obj.material = new THREE.MeshBasicMaterial({ color: 0x0f172a });
        }
      }
    });
  }

  function syncRemoteHeldItemMesh(rp, itemName) {
    const cleanItem = itemName || "fists";
    if (rp.heldItem === cleanItem) return;
    rp.heldItem = cleanItem;

    if (!rp.rig || !rp.rig.rightArm || !rp.rig.rightArm.handMesh) return;
    if (rp.heldMesh && rp.heldMesh.parent) {
      rp.heldMesh.parent.remove(rp.heldMesh);
    }
    rp.heldMesh = null;

    if (cleanItem === "fists") return;
    const itemFactory =
      typeof window.createItemMesh === "function"
        ? window.createItemMesh
        : typeof createItemMesh === "function"
          ? createItemMesh
          : null;
    if (!itemFactory) return;

    const mesh = itemFactory(cleanItem);
    mesh.scale.setScalar(0.92);
    if (cleanItem === "glock16" || cleanItem === "deagle" || cleanItem === "P90") {
      mesh.rotation.set(Math.PI / 2, 0, 0);
      mesh.position.set(0, -0.04, 0.08);
    } else if (cleanItem === "mop" || cleanItem === "axe") {
      mesh.rotation.set(Math.PI * 0.42, 0, 0);
      mesh.position.set(0, -0.04, 0.14);
    } else if (cleanItem.includes("card") || cleanItem === "OmniCard") {
      mesh.rotation.set(Math.PI / 2, 0, 0);
      mesh.position.set(0, -0.05, 0.07);
    } else {
      mesh.position.set(0, -0.06, 0.05);
    }

    rp.rig.rightArm.handMesh.add(mesh);
    rp.heldMesh = mesh;
  }

  function updateOrCreateRemotePlayer(pkt) {
    if (!pkt || !pkt.id || typeof scene === "undefined") return;
    let rp = mp.remotePlayers.get(pkt.id);

    if (!rp || rp.role !== pkt.role || rp.hairStyle !== pkt.hairStyle) {
      if (rp && rp.rig && rp.rig.root) scene.remove(rp.rig.root);

      const builder =
        typeof buildDetailedCharacterRig === "function"
          ? buildDetailedCharacterRig
          : typeof createCharacterRig === "function"
            ? createCharacterRig
            : null;
      const rig = builder ? builder(pkt.role || "classD", pkt.hairStyle || "short") : { root: new THREE.Group() };
      const plate = buildNameplate(pkt.nickname || pkt.id.slice(0, 8), pkt.role, pkt.health ?? 100);
      rig.root.add(plate.sprite);
      scene.add(rig.root);

      rp = Object.assign(rp || {}, {
        id: pkt.id,
        rig: rig,
        plate: plate,
        heldItem: null,
        heldMesh: null,
        walkPhase: 0
      });
      mp.remotePlayers.set(pkt.id, rp);
    }

    rp.nickname = pkt.nickname || rp.nickname || "Player";
    rp.role = pkt.role || "classD";
    rp.hairStyle = pkt.hairStyle || "short";
    rp.sector = pkt.sector || "CDCZ";
    rp.x = Number(pkt.x) || 0;
    rp.y = Number(pkt.y) || 0;
    rp.z = Number(pkt.z) || 0;
    rp.dirX = Number(pkt.dirX) || 0;
    rp.dirY = Number(pkt.dirY) || 0;
    rp.dirZ = Number(pkt.dirZ) || -1;
    rp.yaw = Number(pkt.yaw) || 0;
    rp.pitch = Number(pkt.pitch) || 0;
    rp.speed = Number(pkt.speed) || 0;
    rp.health = typeof pkt.health === "number" ? pkt.health : 100;
    rp.isBlinking = !!pkt.isBlinking;
    rp.isCrouching = !!pkt.isCrouching;
    rp.isJumping = !!pkt.isJumping;
    rp.isSprinting = !!pkt.isSprinting;
    rp.isHandsUp = !!pkt.isHandsUp;
    rp.isCuffed = !!pkt.isCuffed;
    rp.isDead = !!pkt.isDead;
    rp.scp008Stage = Number(pkt.scp008Stage) || 0;
    rp.isSpeaking = !!pkt.isSpeaking;

    syncRemoteHeldItemMesh(rp, pkt.heldItem);
    applySCP008VisualToRig(rp.rig, rp.scp008Stage >= 1);

    if (rp.plate) {
      rp.plate.draw(rp.nickname, rp.role, rp.health, rp.isSpeaking);
      rp.plate.tex.needsUpdate = true;
    }
  }

  function removeRemotePlayer(id) {
    const rp = mp.remotePlayers.get(id);
    if (!rp) return;
    if (rp.rig && rp.rig.root && typeof scene !== "undefined") scene.remove(rp.rig.root);
    if (rp.audioEl) rp.audioEl.srcObject = null;
    mp.remotePlayers.delete(id);
    mp.clientConns.delete(id);
    mp.mediaCalls.delete(id);
    refreshStartMenuMPStatus();
  }

  // =========================================================
  // 3. LOCAL PLAYER STATE PACKET (INCLUDES HELD ITEM & LOOK DIR)
  // =========================================================
  const _lookVec = new THREE.Vector3();

  function buildLocalStatePacket() {
    if (typeof camera !== "undefined" && camera) {
      camera.getWorldDirection(_lookVec);
    }
    const blinkEl = document.getElementById("blink-overlay");
    const blinking =
      (blinkEl && parseFloat(blinkEl.style.opacity || "0") > 0.4) ||
      (typeof blink_timer !== "undefined" && blink_timer <= 180);

    const scp008 = Array.isArray(active_effects)
      ? active_effects.find((e) => e.name === "Scp008")
      : null;

    const heldItem =
      typeof hotbar_items !== "undefined" && typeof item_held !== "undefined"
        ? hotbar_items[item_held] || "fists"
        : "fists";

    const forward = (keysPressed?.["KeyW"] ? 1 : 0) - (keysPressed?.["KeyS"] ? 1 : 0);
    const strafe = (keysPressed?.["KeyD"] ? 1 : 0) - (keysPressed?.["KeyA"] ? 1 : 0);
    const moving = forward !== 0 || strafe !== 0;
    const sprinting = !!(keysPressed?.["ShiftLeft"] || keysPressed?.["ShiftRight"]) && forward > 0 && !isCrouching;
    const curSpeed = !moving ? 0 : isCrouching ? 2.1 : sprinting ? 6.9 : 4.4;

    return {
      type: "player_state",
      id: mp.peer ? mp.peer.id : "local",
      nickname: mp.nickname,
      role: typeof Player !== "undefined" ? Player : "classD",
      hairStyle: typeof saveData !== "undefined" ? saveData.hairStyle : "short",
      sector: typeof current_map !== "undefined" ? current_map : "CDCZ",
      x: typeof Player_X !== "undefined" ? Player_X : 0,
      y: typeof Player_Y !== "undefined" ? Player_Y : 0,
      z: typeof Player_Z !== "undefined" ? Player_Z : 0,
      dirX: _lookVec.x,
      dirY: _lookVec.y,
      dirZ: _lookVec.z,
      yaw: typeof Player_Yaw !== "undefined" ? Player_Yaw : 0,
      pitch: typeof Player_Pitch !== "undefined" ? Player_Pitch : 0,
      speed: curSpeed,
      health: typeof health !== "undefined" ? health : 100,
      isBlinking: blinking,
      isCrouching: typeof isCrouching !== "undefined" ? isCrouching : false,
      isJumping: typeof isGrounded !== "undefined" ? !isGrounded : false,
      isSprinting: sprinting,
      isHandsUp: typeof window.isHandsUp !== "undefined" ? !!window.isHandsUp : false,
      isCuffed: !!document.getElementById("arrest-status-banner")?.style.display && document.getElementById("arrest-status-banner").style.display !== "none",
      isDead: typeof isDead !== "undefined" ? isDead : false,
      scp008Stage: scp008 ? scp008.stage : 0,
      heldItem: heldItem,
      isSpeaking: mp.pttHeld
    };
  }

  // =========================================================
  // 4. PERSISTENT WORLD & DEATHS UNTIL ALL PLAYERS LEAVE
  // =========================================================
  function applyWorldSync(ws) {
    if (!ws) return;
    mp.worldState = ws;

    if (Array.isArray(ws.deadNPCs) && window.deadNPCRegistry) {
      ws.deadNPCs.forEach(([key, rec]) => {
        window.deadNPCRegistry.set(key, rec);
      });
    }

    if (Array.isArray(ws.pickedItems) && Array.isArray(window.worldItems) && typeof mapContainer !== "undefined") {
      for (let i = window.worldItems.length - 1; i >= 0; i--) {
        const wi = window.worldItems[i];
        const sig = `${current_map}:${wi.userData?.itemName}:${wi.position.x.toFixed(1)},${wi.position.z.toFixed(1)}`;
        if (ws.pickedItems.includes(sig)) {
          mapContainer.remove(wi);
          window.worldItems.splice(i, 1);
        }
      }
    }
  }

  function broadcastData(pkt) {
    if (mp.mode === "host") {
      mp.clientConns.forEach((c) => {
        if (c.open) c.send(pkt);
      });
    } else if (mp.mode === "client" && mp.hostConn && mp.hostConn.open) {
      mp.hostConn.send(pkt);
    }
  }

  function onReceivePacket(senderId, pkt) {
    if (!pkt || typeof pkt !== "object") return;

    if (pkt.type === "player_state") {
      pkt.id = pkt.id || senderId;
      updateOrCreateRemotePlayer(pkt);
      if (mp.mode === "host") {
        mp.clientConns.forEach((c, otherId) => {
          if (otherId !== senderId && c.open) c.send(pkt);
        });
      }
    } else if (pkt.type === "player_chat") {
      showIncomingPlayerChatAlert(pkt.sender, pkt.text, pkt.sector);
      if (mp.mode === "host") {
        mp.clientConns.forEach((c, otherId) => {
          if (otherId !== senderId && c.open) c.send(pkt);
        });
      }
    } else if (pkt.type === "world_sync") {
      applyWorldSync(pkt.worldState);
    } else if (pkt.type === "npc_killed") {
      if (window.deadNPCRegistry) {
        window.deadNPCRegistry.set(pkt.key, pkt.record);
      }
      if (mp.mode === "host") {
        mp.worldState.deadNPCs = Array.from(window.deadNPCRegistry.entries());
        broadcastData({ type: "world_sync", worldState: mp.worldState });
      }
    }
  }

  // Hook defeatNPC so kills stay persistent across the session until everyone leaves
  if (typeof window.defeatNPC === "function") {
    const origDefeat = window.defeatNPC;
    window.defeatNPC = function (npc) {
      const res = origDefeat.apply(this, arguments);
      if (mp.mode !== "solo" && npc && npc.id && window.deadNPCRegistry) {
        const key = `${current_map}::${String(npc.id).trim()}`;
        const rec = window.deadNPCRegistry.get(key);
        if (rec) {
          broadcastData({ type: "npc_killed", key, record: rec });
        }
      }
      return res;
    };
  }

  // Keep deadNPCRegistry intact on respawn when in multiplayer mode
  if (typeof window.respawnPlayer === "function") {
    const origRespawn = window.respawnPlayer;
    window.respawnPlayer = function () {
      const backup = window.deadNPCRegistry ? new Map(window.deadNPCRegistry) : null;
      const res = origRespawn.apply(this, arguments);
      if (mp.mode !== "solo" && backup && window.deadNPCRegistry) {
        backup.forEach((v, k) => window.deadNPCRegistry.set(k, v));
      }
      return res;
    };
  }

  // =========================================================
  // 5. [V] PROXIMITY VOICE CHAT + LOUDNESS DETECTION
  // =========================================================
  async function ensureMicReady() {
    if (mp.localMicStream) return mp.localMicStream;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      });
      stream.getAudioTracks().forEach((t) => (t.enabled = mp.pttHeld));

      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);

      mp.localMicStream = stream;
      mp.micAnalyser = analyser;
      mp.micData = new Uint8Array(analyser.frequencyBinCount);
      return stream;
    } catch (e) {
      return null;
    }
  }

  function bindRemoteVoiceAudio(peerId, stream) {
    let rp = mp.remotePlayers.get(peerId);
    if (!rp) {
      updateOrCreateRemotePlayer({ id: peerId, nickname: peerId.slice(0, 8), role: "classD" });
      rp = mp.remotePlayers.get(peerId);
    }
    const audio = new Audio();
    audio.srcObject = stream;
    audio.autoplay = true;
    rp.audioEl = audio;
  }

  async function dialPeerVoice(targetId) {
    if (!mp.peer || mp.mediaCalls.has(targetId)) return;
    const stream = await ensureMicReady();
    if (!stream) return;
    const call = mp.peer.call(targetId, stream);
    if (!call) return;
    mp.mediaCalls.set(targetId, call);
    call.on("stream", (remoteStream) => bindRemoteVoiceAudio(targetId, remoteStream));
  }

  window.addEventListener("keydown", async (e) => {
    if (e.code === "KeyV" && !e.repeat) {
      if (document.activeElement && document.activeElement.tagName === "INPUT") return;
      await ensureMicReady();
      mp.pttHeld = true;
      if (mp.localMicStream) {
        mp.localMicStream.getAudioTracks().forEach((t) => (t.enabled = true));
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "KeyV") {
      mp.pttHeld = false;
      if (mp.localMicStream) {
        mp.localMicStream.getAudioTracks().forEach((t) => (t.enabled = false));
      }
    }
  });

  // =========================================================
  // 6. HOST / JOIN PEERJS SESSION & HOST MIGRATION
  // =========================================================
  function disconnectMP() {
    mp.clientConns.forEach((c) => c.close());
    mp.clientConns.clear();
    if (mp.hostConn) mp.hostConn.close();
    mp.hostConn = null;
    mp.mediaCalls.forEach((call) => call.close());
    mp.mediaCalls.clear();
    mp.remotePlayers.forEach((_, id) => removeRemotePlayer(id));
    if (mp.peer) mp.peer.destroy();
    mp.peer = null;
    mp.mode = "solo";
    mp.hostId = "";
    refreshStartMenuMPStatus();
  }

  window.startMultiplayerHost = async function (customHostId, nickInput) {
    if (typeof window.Peer === "undefined") return;
    disconnectMP();
    requestTabNotificationPermission();
    mp.nickname = (nickInput || mp.nickname).trim() || mp.nickname;

    const cleanId =
      String(customHostId || "").trim().replace(/[^A-Za-z0-9_-]/g, "") ||
      `SITE19-${Math.floor(1000 + Math.random() * 9000)}`;

    const peer = new window.Peer(cleanId);
    mp.peer = peer;
    mp.mode = "host";
    mp.hostId = cleanId;
    await ensureMicReady();

    peer.on("open", (id) => {
      mp.hostId = id;
      refreshStartMenuMPStatus();
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast(`🌐 Hosting Room: ${id} (Max 3 Players)`, "#22c55e");
      }
    });

    peer.on("connection", (conn) => {
      if (mp.clientConns.size >= MAX_CLIENTS) {
        conn.on("open", () => {
          conn.send({ type: "room_full" });
          setTimeout(() => conn.close(), 120);
        });
        return;
      }

      conn.on("open", () => {
        mp.clientConns.set(conn.peer, conn);
        refreshStartMenuMPStatus();
        conn.send(buildLocalStatePacket());
        if (window.deadNPCRegistry) {
          mp.worldState.deadNPCs = Array.from(window.deadNPCRegistry.entries());
        }
        conn.send({ type: "world_sync", worldState: mp.worldState });
        dialPeerVoice(conn.peer);
      });

      conn.on("data", (data) => onReceivePacket(conn.peer, data));
      conn.on("close", () => removeRemotePlayer(conn.peer));
    });

    peer.on("call", async (call) => {
      const stream = await ensureMicReady();
      call.answer(stream || undefined);
      mp.mediaCalls.set(call.peer, call);
      call.on("stream", (remoteStream) => bindRemoteVoiceAudio(call.peer, remoteStream));
    });
  };

  window.joinMultiplayerHost = async function (targetHostId, nickInput) {
    if (typeof window.Peer === "undefined") return;
    const cleanId = String(targetHostId || "").trim();
    if (!cleanId) return;

    disconnectMP();
    requestTabNotificationPermission();
    mp.nickname = (nickInput || mp.nickname).trim() || mp.nickname;

    const peer = new window.Peer();
    mp.peer = peer;
    mp.mode = "client";
    mp.hostId = cleanId;
    await ensureMicReady();

    peer.on("open", () => {
      const conn = peer.connect(cleanId, { reliable: true });
      mp.hostConn = conn;

      conn.on("open", () => {
        conn.send(buildLocalStatePacket());
        refreshStartMenuMPStatus();
        if (typeof window.showStatusToast === "function") {
          window.showStatusToast(`🔗 Joined ${cleanId}!`, "#22c55e");
        }
      });

      conn.on("data", (data) => {
        if (data && data.type === "room_full") {
          if (typeof window.showStatusToast === "function") {
            window.showStatusToast("❌ Room Full (3/3 Players).", "#ef4444");
          }
          disconnectMP();
          return;
        }
        onReceivePacket(cleanId, data);
      });

      conn.on("close", () => {
        // Automatic Host Migration if the original Host leaves while players remain
        const remainingIds = [mp.peer.id, ...Array.from(mp.remotePlayers.keys())].sort();
        if (remainingIds[0] === mp.peer.id) {
          setTimeout(() => {
            window.startMultiplayerHost(cleanId, mp.nickname);
          }, 1200);
        } else {
          setTimeout(() => {
            window.joinMultiplayerHost(cleanId, mp.nickname);
          }, 2200);
        }
      });
    });

    peer.on("call", async (call) => {
      const stream = await ensureMicReady();
      call.answer(stream || undefined);
      mp.mediaCalls.set(call.peer, call);
      call.on("stream", (remoteStream) => bindRemoteVoiceAudio(call.peer, remoteStream));
    });
  };

  // =========================================================
  // 7. START MENU INTEGRATION (SINGLE-PLAYER / LAN MULTIPLAYER)
  // =========================================================
  function injectStartMenuMultiplayerBar() {
    const modal = document.getElementById("role-selector-modal");
    if (!modal || modal.style.display === "none") return;
    const card = modal.firstElementChild;
    if (!card || document.getElementById("mp-start-panel")) return;

    const panel = document.createElement("div");
    panel.id = "mp-start-panel";
    panel.style.cssText =
      "background:#1e293b;border:1px solid #38bdf8;border-radius:8px;padding:12px;margin-bottom:14px;font-family:monospace;";

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#38bdf8;font-size:13px;">GAME MODE & 3-PLAYER LAN / CO-OP</strong>
        <span id="mp-start-status" style="font-size:11px;color:#22c55e;">SOLO (1/1)</span>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:8px;">
        <button id="mp-mode-solo-btn" type="button" style="flex:1;padding:6px;border-radius:6px;border:none;font-weight:bold;cursor:pointer;background:#38bdf8;color:#082f49;">Single-Player</button>
        <button id="mp-mode-lan-btn" type="button" style="flex:1;padding:6px;border-radius:6px;border:none;font-weight:bold;cursor:pointer;background:#0f172a;color:#cbd5e1;">LAN Multiplayer (3P)</button>
      </div>
      <div id="mp-lan-controls" style="display:none;flex-direction:column;gap:8px;">
        <div style="display:flex;gap:6px;">
          <input id="mp-nick-field" type="text" value="${mp.nickname}" placeholder="Nickname" maxlength="16" style="flex:1;background:#0f172a;border:1px solid #475569;color:#fff;padding:6px;border-radius:6px;font-family:monospace;" />
          <input id="mp-hostid-field" type="text" value="${mp.hostId}" placeholder="host_ID (e.g. SITE19-101)" style="flex:1.2;background:#0f172a;border:1px solid #475569;color:#facc15;padding:6px;border-radius:6px;font-family:monospace;" />
        </div>
        <div style="display:flex;gap:6px;">
          <button id="mp-host-start-btn" type="button" style="flex:1;background:#22c55e;color:#052e16;border:none;padding:7px;border-radius:6px;font-weight:bold;cursor:pointer;">Host Room</button>
          <button id="mp-join-start-btn" type="button" style="flex:1;background:#0284c7;color:#fff;border:none;padding:7px;border-radius:6px;font-weight:bold;cursor:pointer;">Join host_ID</button>
        </div>
      </div>
    `;

    card.insertBefore(panel, card.children[1] || null);

    const soloBtn = panel.querySelector("#mp-mode-solo-btn");
    const lanBtn = panel.querySelector("#mp-mode-lan-btn");
    const lanControls = panel.querySelector("#mp-lan-controls");
    const nickField = panel.querySelector("#mp-nick-field");
    const hostIdField = panel.querySelector("#mp-hostid-field");

    if (mp.mode !== "solo") {
      lanControls.style.display = "flex";
      lanBtn.style.background = "#38bdf8";
      lanBtn.style.color = "#082f49";
      soloBtn.style.background = "#0f172a";
      soloBtn.style.color = "#cbd5e1";
    }

    soloBtn.onclick = () => {
      disconnectMP();
      lanControls.style.display = "none";
      soloBtn.style.background = "#38bdf8";
      soloBtn.style.color = "#082f49";
      lanBtn.style.background = "#0f172a";
      lanBtn.style.color = "#cbd5e1";
    };

    lanBtn.onclick = () => {
      lanControls.style.display = "flex";
      lanBtn.style.background = "#38bdf8";
      lanBtn.style.color = "#082f49";
      soloBtn.style.background = "#0f172a";
      soloBtn.style.color = "#cbd5e1";
    };

    panel.querySelector("#mp-host-start-btn").onclick = () => {
      window.startMultiplayerHost(hostIdField.value, nickField.value);
      setTimeout(() => {
        if (hostIdField) hostIdField.value = mp.hostId;
      }, 150);
    };

    panel.querySelector("#mp-join-start-btn").onclick = () => {
      window.joinMultiplayerHost(hostIdField.value, nickField.value);
    };

    refreshStartMenuMPStatus();
  }

  function refreshStartMenuMPStatus() {
    const st = document.getElementById("mp-start-status");
    const field = document.getElementById("mp-hostid-field");
    if (field && mp.hostId && !field.value) field.value = mp.hostId;
    if (st) {
      const count = mp.mode === "solo" ? 1 : mp.remotePlayers.size + 1;
      st.textContent =
        mp.mode === "solo"
          ? "SOLO (1/1)"
          : `${mp.mode.toUpperCase()} | ID: ${mp.hostId} (${count}/3 Players)`;
    }
  }

  // =========================================================
  // 8. DUAL CHAT IN [T] MODAL (NEAREST NPC OR PLAYER RADIO)
  // =========================================================
  function enhanceChatModalForPlayers() {
    const chatModal = document.getElementById("npc-chat-modal");
    const sendBtn = document.getElementById("npc-chat-send");
    const input = document.getElementById("npc-chat-input");
    if (!chatModal || !sendBtn || !input || document.getElementById("chat-target-select")) return;

    const select = document.createElement("select");
    select.id = "chat-target-select";
    select.style.cssText =
      "background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;border-radius:6px;padding:4px 6px;font-family:monospace;font-size:11px;";
    select.innerHTML = `
      <option value="npc">Nearest NPC</option>
      <option value="players">All Players (Radio)</option>
    `;
    sendBtn.parentElement.insertBefore(select, input);

    const prevSend = sendBtn.onclick;
    const handleUnifiedSend = () => {
      const text = input.value.trim();
      if (!text) return;

      if (select.value === "players" || mp.mode !== "solo") {
        if (select.value === "players") {
          input.value = "";
          showIncomingPlayerChatAlert(mp.nickname, text, current_map);
          broadcastData({
            type: "player_chat",
            sender: mp.nickname,
            sector: current_map,
            text: text
          });
          return;
        }
      }
      if (prevSend) prevSend();
    };

    sendBtn.onclick = handleUnifiedSend;
    input.onkeydown = (e) => {
      if (e.key === "Enter") handleUnifiedSend();
      if (e.key === "Escape" && typeof window.closeNPCChat === "function") window.closeNPCChat();
    };
  }

  // Allow pressing [T] even if no NPC is nearby so players can chat with teammates
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyT" && mp.mode !== "solo" && !isDead && !isMenuOpen && !isChatOpen) {
      const modal = document.getElementById("npc-chat-modal");
      const title = document.getElementById("npc-chat-title");
      const input = document.getElementById("npc-chat-input");
      if (modal && title && input) {
        enhanceChatModalForPlayers();
        const sel = document.getElementById("chat-target-select");
        if (sel) sel.value = "players";
        title.textContent = `SQUAD RADIO // ${mp.hostId}`;
        modal.style.display = "flex";
        isChatOpen = true;
        if (document.pointerLockElement) document.exitPointerLock();
        setTimeout(() => input.focus(), 30);
      }
    }
  });

  // =========================================================
  // 9. PER-FRAME SYNC, REMOTE POSES, SECTOR HIDING & VOICE LOUDNESS
  // =========================================================
  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(function (dt) {
      injectStartMenuMultiplayerBar();
      enhanceChatModalForPlayers();

      if (mp.loudAlertCd > 0) mp.loudAlertCd = Math.max(0, mp.loudAlertCd - dt);
      if (mp.mode === "solo") return;

      // 1. Sample mic loudness while holding [V] (loud shouts alert nearby Guards/SCPs)
      let currentLoudness = 0;
      if (mp.pttHeld && mp.micAnalyser && mp.micData) {
        mp.micAnalyser.getByteFrequencyData(mp.micData);
        let sum = 0;
        for (let i = 0; i < mp.micData.length; i++) sum += mp.micData[i];
        currentLoudness = Math.min(1, sum / mp.micData.length / 95);

        if (currentLoudness >= 0.65 && mp.loudAlertCd <= 0 && Array.isArray(activeNPCs)) {
          mp.loudAlertCd = 4.5;
          for (let i = 0; i < activeNPCs.length; i++) {
            const n = activeNPCs[i];
            if (!n || n.isDead || !n.group) continue;
            const d = Math.hypot(n.group.position.x - Player_X, n.group.position.z - Player_Z);
            if (d <= 22.0 && typeof findAStarPath === "function") {
              if (n.isSCP && n.scpType === "scp096" && n.rageState === "docile") continue;
              n.path = findAStarPath(n.group.position, new THREE.Vector3(Player_X, 0, Player_Z));
              n.pathIndex = 0;
            }
          }
        }
      }

      // 2. Broadcast local player state (including heldItem, look vector, poses, 008 stage) at 20 Hz
      mp.syncTimer += dt * 1000;
      if (mp.syncTimer >= SYNC_INTERVAL_MS) {
        mp.syncTimer = 0;
        const pkt = buildLocalStatePacket();
        pkt.loudness = currentLoudness;
        broadcastData(pkt);
      }

      // 3. Update remote player rigs, poses, sector visibility & proximity voice chat
      const mySector = typeof current_map !== "undefined" ? current_map : "CDCZ";
      const myX = typeof Player_X !== "undefined" ? Player_X : 0;
      const myZ = typeof Player_Z !== "undefined" ? Player_Z : 0;

      mp.remotePlayers.forEach((rp) => {
        if (!rp.rig || !rp.rig.root) return;

        // Hide remote players in different sectors and mute their proximity voice
        const sameSector = rp.sector === mySector;
        rp.rig.root.visible = sameSector;

        if (!sameSector) {
          if (rp.audioEl) rp.audioEl.volume = 0;
          return;
        }

        const root = rp.rig.root;
        root.position.x += (rp.x - root.position.x) * Math.min(1, dt * 15);
        root.position.y += (rp.y - root.position.y) * Math.min(1, dt * 15);
        root.position.z += (rp.z - root.position.z) * Math.min(1, dt * 15);
        root.rotation.y = rp.yaw + Math.PI;
        root.rotation.z = rp.isDead ? Math.PI / 2 : 0;
        root.scale.y = rp.isCrouching ? 0.62 : 1.0;

        if (rp.rig.head) {
          rp.rig.head.rotation.x = -rp.pitch * 0.65;
        }

        // Leg animations (sprint, walk, jump, crouch)
        if (rp.rig.leftLeg && rp.rig.rightLeg) {
          if (rp.isJumping) {
            rp.rig.leftLeg.hip.rotation.x = -0.45;
            rp.rig.rightLeg.hip.rotation.x = 0.25;
          } else if (rp.speed > 0.1) {
            rp.walkPhase += dt * rp.speed * 2.6;
            const swing = Math.sin(rp.walkPhase) * (rp.isSprinting ? 0.72 : 0.48);
            rp.rig.leftLeg.hip.rotation.x = swing;
            rp.rig.rightLeg.hip.rotation.x = -swing;
          } else {
            rp.rig.leftLeg.hip.rotation.x = 0;
            rp.rig.rightLeg.hip.rotation.x = 0;
          }
        }

        // Arm animations (hands-up, cuffed, holding firearm/item, sprint swing)
        if (rp.rig.leftArm && rp.rig.rightArm) {
          if (rp.isHandsUp) {
            rp.rig.leftArm.shoulder.rotation.x = Math.PI * 0.88;
            rp.rig.rightArm.shoulder.rotation.x = Math.PI * 0.88;
          } else if (rp.isCuffed) {
            rp.rig.leftArm.shoulder.rotation.x = -0.55;
            rp.rig.rightArm.shoulder.rotation.x = -0.55;
          } else {
            const hasGun = ["glock16", "deagle", "P90"].includes(rp.heldItem);
            rp.rig.rightArm.shoulder.rotation.x = hasGun ? -Math.PI * 0.46 : rp.heldItem !== "fists" ? -0.35 : 0;
          }
        }

        // Proximity voice volume attenuation (full <= 3.5m, fades to 0 at 22m)
        if (rp.audioEl) {
          const dist = Math.hypot(rp.x - myX, rp.z - myZ);
          rp.audioEl.volume = Math.max(0, Math.min(1, 1 - (dist - 3.5) / 18.5));
        }
      });
    });
  }
})();
/*=========================================================/
/======[ SCP-207-1 DOSE CHOICE (5ML VS CHUG WHOLE) ]=======/
/=========================================================*/
(function () {
  "use strict";

  let used5mlThisRun = false;

  // Reset the once-per-run 5ml flag when respawning or starting a new life
  if (typeof window.respawnPlayer === "function") {
    const origRespawn = window.respawnPlayer;
    window.respawnPlayer = function () {
      used5mlThisRun = false;
      return origRespawn.apply(this, arguments);
    };
  }

  // =========================================================
  // 1. INTERCEPT SCP-207 USAGE TO OPEN CHOICE MODAL
  // =========================================================
  if (typeof window.useItemAction === "function") {
    const prevUseItemAction = window.useItemAction;
    window.useItemAction = function (itemName, slotIndex = -1, fromBackpack = false) {
      if (itemName === "scp-207") {
        openSCP207ChoiceModal(slotIndex, fromBackpack);
        return false; // Wait for player choice before consuming
      }
      return prevUseItemAction.apply(this, arguments);
    };
  }

  function consumeSCP207Slot(slotIndex, fromBackpack) {
    if (slotIndex < 0) return;
    if (fromBackpack && Array.isArray(invetory)) {
      invetory[slotIndex] = null;
    } else if (Array.isArray(hotbar_items)) {
      hotbar_items[slotIndex] =
        slotIndex === 0 && typeof Player !== "undefined" && Player === "classD" ? "fists" : null;
      if (typeof syncHeldItemViewmodel === "function") syncHeldItemViewmodel();
    }
    if (typeof updatePlayerHUD === "function") updatePlayerHUD();
  }

  function openSCP207ChoiceModal(slotIndex, fromBackpack) {
    if (typeof isDead !== "undefined" && isDead) return;
    if (typeof isMenuOpen !== "undefined") isMenuOpen = true;
    if (document.pointerLockElement) document.exitPointerLock();

    let modal = document.getElementById("scp207-choice-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "scp207-choice-modal";
      modal.style.cssText =
        "position:fixed;inset:0;background:rgba(2,6,23,0.82);display:flex;align-items:center;justify-content:center;z-index:9650;font-family:monospace;";
      document.body.appendChild(modal);
    }

    const canSip5ml = !used5mlThisRun;

    modal.innerHTML = `
      <div style="background:#0f172a;border:2px solid #ef4444;border-radius:12px;padding:20px;width:400px;max-width:92vw;color:#f8fafc;box-shadow:0 12px 30px rgba(0,0,0,0.7);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#ef4444;font-size:15px;">🧪 SCP-207-1 CONSUMPTION</strong>
          <button id="scp207-cancel-btn" style="background:#334155;color:#fff;border:none;border-radius:4px;padding:3px 9px;cursor:pointer;">X</button>
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:14px;">
          Choose how much SCP-207-1 to ingest:
        </div>

        <button id="scp207-sip-btn" ${canSip5ml ? "" : "disabled"} style="
          width:100%;text-align:left;padding:12px;border-radius:8px;margin-bottom:10px;
          border:1px solid ${canSip5ml ? "#38bdf8" : "#334155"};
          background:${canSip5ml ? "#1e293b" : "#090d16"};
          color:${canSip5ml ? "#f8fafc" : "#64748b"};
          cursor:${canSip5ml ? "pointer" : "not-allowed"};
        ">
          <div style="font-weight:bold;font-size:13px;color:${canSip5ml ? "#38bdf8" : "#64748b"};">
            💧 Drink 5ml ${canSip5ml ? "(1x Per Run)" : "(ALREADY USED THIS RUN)"}
          </div>
          <div style="font-size:11px;margin-top:4px;">
            • Safe — <strong>No death</strong> after 48s<br>
            • Moderate speed boost &amp; +35 Stamina<br>
            • Heals +20 HP
          </div>
        </button>

        <button id="scp207-chug-btn" style="
          width:100%;text-align:left;padding:12px;border-radius:8px;
          border:1px solid #ef4444;background:#2a0a0a;color:#fef2f2;cursor:pointer;
        ">
          <div style="font-weight:bold;font-size:13px;color:#f87171;">
            ☠️ Chug Whole Bottle
          </div>
          <div style="font-size:11px;margin-top:4px;color:#fecaca;">
            • Full Heal (100 HP) &amp; Max Stamina (100)<br>
            • Extreme speed &amp; infinite stamina for 48s<br>
            • <strong>Lethal:</strong> Fatal metabolic failure after 48s
          </div>
        </button>
      </div>
    `;

    const closeModal = () => {
      modal.style.display = "none";
      if (typeof isMenuOpen !== "undefined") isMenuOpen = false;
    };

    modal.querySelector("#scp207-cancel-btn").onclick = closeModal;

    modal.querySelector("#scp207-sip-btn").onclick = () => {
      if (!canSip5ml) return;
      used5mlThisRun = true;
      closeModal();
      consumeSCP207Slot(slotIndex, fromBackpack);

      if (typeof health !== "undefined") health = Math.min(100, health + 20);
      if (typeof stamina !== "undefined") stamina = Math.min(100, stamina + 35);
      if (typeof applyStatusEffect === "function") {
        if (Array.isArray(active_effects)) {
          active_effects = active_effects.filter((e) => !e.name.startsWith("SCP-207"));
        }
        applyStatusEffect("SCP-207_5ml", 1, 35);
      }
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("💧 Sipped 5ml SCP-207-1: Safe speed boost & +20 HP (1/1 used).", "#38bdf8");
      }
    };

    modal.querySelector("#scp207-chug-btn").onclick = () => {
      closeModal();
      consumeSCP207Slot(slotIndex, fromBackpack);

      if (typeof health !== "undefined") health = 100;
      if (typeof stamina !== "undefined") stamina = 100;
      if (typeof applyStatusEffect === "function") {
        if (Array.isArray(active_effects)) {
          active_effects = active_effects.filter((e) => !e.name.startsWith("SCP-207"));
        }
        applyStatusEffect("SCP-207_Chug", 1, 48);
      }
      if (typeof updatePlayerHUD === "function") updatePlayerHUD();
      if (typeof window.showStatusToast === "function") {
        window.showStatusToast("☠️ Chugged SCP-207-1! Full HP & Max Speed — 48s until metabolic failure!", "#ef4444");
      }
    };

    modal.style.display = "flex";
  }

  // =========================================================
  // 2. PER-FRAME SPEED BOOST, STAMINA & 48s LETHAL TIMER
  // =========================================================
  let lastX = typeof Player_X !== "undefined" ? Player_X : 0;
  let lastZ = typeof Player_Z !== "undefined" ? Player_Z : 0;
  let chugCountdown = 0;

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(function (dt) {
      if (typeof isDead !== "undefined" && isDead) {
        chugCountdown = 0;
        lastX = typeof Player_X !== "undefined" ? Player_X : 0;
        lastZ = typeof Player_Z !== "undefined" ? Player_Z : 0;
        return;
      }

      if (!Array.isArray(active_effects)) return;
      const ef5ml = active_effects.find((e) => e.name === "SCP-207_5ml");
      const efChug = active_effects.find((e) => e.name === "SCP-207_Chug");

      // Track 48s lethal countdown when chugged (unless cured early with SCP-500)
      if (efChug) {
        if (chugCountdown <= 0) chugCountdown = efChug.duration || 48;
        chugCountdown -= dt;
        efChug.duration = Math.max(0.1, chugCountdown);

        // Infinite stamina during full bottle overdrive
        if (typeof stamina !== "undefined") stamina = 100;

        if (chugCountdown <= 0) {
          chugCountdown = 0;
          active_effects = active_effects.filter((e) => e.name !== "SCP-207_Chug");
          if (typeof health !== "undefined") health = 0;
          if (typeof updatePlayerHUD === "function") updatePlayerHUD();
          if (typeof triggerPlayerDeath === "function") {
            triggerPlayerDeath("Succumbed to SCP-207-1 acute metabolic failure (48 hours).");
          }
          return;
        }
      } else {
        chugCountdown = 0;
      }

      // Apply bonus movement speed & stamina regeneration while moving
      if ((ef5ml || efChug) && typeof Player_X !== "undefined" && typeof Player_Z !== "undefined") {
        const dx = Player_X - lastX;
        const dz = Player_Z - lastZ;
        const moved = Math.hypot(dx, dz);

        if (moved > 0.001 && moved < 3.5) {
          const extraMult = efChug ? 0.55 : 0.22;
          const nextX = Player_X + dx * extraMult;
          const nextZ = Player_Z + dz * extraMult;

          if (typeof resolvePlayerCollisions === "function") {
            const res = resolvePlayerCollisions(nextX, nextZ);
            Player_X = res.x;
            Player_Z = res.z;
          } else {
            Player_X = nextX;
            Player_Z = nextZ;
          }
        }

        if (ef5ml && typeof stamina !== "undefined") {
          stamina = Math.min(100, stamina + 18 * dt);
        }
      }

      lastX = typeof Player_X !== "undefined" ? Player_X : 0;
      lastZ = typeof Player_Z !== "undefined" ? Player_Z : 0;
    });
  }
})();
/*=========================================================/
/====[ SCP-079 OUT-OF-BOUNDS "DOORS GLITCH" RESCUE ]=======/
/=========================================================*/
(function () {
  "use strict";

  // Maps where open-world / exterior bounds are intended (do NOT trigger OOB glitch)
  const EXTERIOR_MAPS = new Set(["outside", "outside_earth"]);

  // Safe interior spawn coordinates per sector when SCP-079 warps you back
  const SAFE_SECTOR_SPAWNS = {
    CDCZ: { x: -9.8, y: 0.05, z: 2.0 },
    Sector1: { x: 0.0, y: 0.05, z: 34.0 },
    Sector2: { x: 0.0, y: 0.05, z: 0.0 },
    Sector3: { x: 0.0, y: 0.05, z: 0.0 },
    Sector4: { x: 0.0, y: 0.05, z: 0.0 },
    O5_wing: { x: 0.0, y: 0.05, z: 0.0 },
    elevator: { x: 0.0, y: 0.05, z: 0.0 }
  };

  let cachedWalkableZones = null;
  let cachedZonesMapName = "";
  let oobGraceTimer = 0;
  let isGlitching = false;

  // =========================================================
  // 1. SCAN ALL FLOOR, HALLWAY, ROOM & VENT FOOTPRINTS
  // =========================================================
  function getWalkableZonesForCurrentMap() {
    const mapKey = typeof current_map === "string" ? current_map : "";
    if (!mapKey || EXTERIOR_MAPS.has(mapKey)) return null;

    if (cachedZonesMapName === mapKey && Array.isArray(cachedWalkableZones)) {
      return cachedWalkableZones;
    }

    if (typeof mapContainer === "undefined" || !mapContainer) {
      return null;
    }

    const zones = [];
    const tempBox = new THREE.Box3();
    const size = new THREE.Vector3();

    mapContainer.updateMatrixWorld(true);
    mapContainer.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      tempBox.setFromObject(obj);
      if (tempBox.isEmpty()) return;

      tempBox.getSize(size);

      // Detect horizontal slabs: room floors, hallway floors, vent floors, and vent ceilings
      // (Covers standard floor slabs near Y=0 and elevated vent tunnels/catwalks)
      const isHorizontalSurface = size.y <= 0.65 && size.x >= 0.8 && size.z >= 0.8;
      const isWithinPlayableHeight = tempBox.max.y >= -0.6 && tempBox.min.y <= 12.0;

      if (isHorizontalSurface && isWithinPlayableHeight) {
        // Add a 0.65m margin around each floor/vent footprint for doorways & wall seams
        zones.push({
          minX: tempBox.min.x - 0.65,
          maxX: tempBox.max.x + 0.65,
          minZ: tempBox.min.z - 0.65,
          maxZ: tempBox.max.z + 0.65
        });
      }
    });

    if (zones.length === 0) return null;

    cachedZonesMapName = mapKey;
    cachedWalkableZones = zones;
    return cachedWalkableZones;
  }

  function isPlayerInsideAnyWalkableZone(zones) {
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (
        Player_X >= z.minX &&
        Player_X <= z.maxX &&
        Player_Z >= z.minZ &&
        Player_Z <= z.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  // =========================================================
  // 2. SCP-079 CRT ASCII OVERLAY & STATIC AUDIO SYNTH
  // =========================================================
  function ensure079Overlay() {
    let overlay = document.getElementById("scp079-glitch-overlay");
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.id = "scp079-glitch-overlay";
    overlay.style.cssText = [
      "position:fixed",
      "inset:0",
      "background:#020617",
      "display:none",
      "flex-direction:column",
      "align-items:center",
      "justify-content:center",
      "z-index:9999",
      "font-family:monospace",
      "color:#22c55e",
      "overflow:hidden",
      "user-select:none",
      "pointer-events:all"
    ].join(";");

    overlay.innerHTML = `
      <div id="scp079-scanlines" style="
        position:absolute;inset:0;pointer-events:none;
        background:repeating-linear-gradient(
          0deg,
          rgba(0,0,0,0.35) 0px,
          rgba(0,0,0,0.35) 2px,
          rgba(34,197,94,0.06) 3px,
          rgba(34,197,94,0.06) 4px
        );
      "></div>
      <pre id="scp079-face" style="
        font-size:15px;line-height:1.15;font-weight:bold;
        text-shadow:0 0 10px #22c55e, -3px 0 #ef4444, 3px 0 #38bdf8;
        margin:0 0 14px 0;text-align:center;
      ">
  +-----------------------+
  |   [ O ]         [ O ]   |
  |            ^            |
  |      \\___________/      |
  +-----------------------+
      </pre>
      <div id="scp079-terminal-text" style="
        font-size:18px;font-weight:bold;letter-spacing:2px;
        text-shadow:0 0 8px #22c55e;text-align:center;padding:0 20px;
      "></div>
      <div id="scp079-subtext" style="
        margin-top:8px;font-size:12px;color:#86efac;opacity:0.85;
      "></div>
    `;

    document.body.appendChild(overlay);
    return overlay;
  }

  function play079GlitchAudio() {
    const sfxVol =
      window.gameSettings && typeof window.gameSettings.sfxVolume === "number"
        ? window.gameSettings.sfxVolume
        : 0.75;
    if (sfxVol <= 0.01) return;

    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;

    try {
      const ctx = new AC();
      const now = ctx.currentTime;

      // 1. Harsh CRT static burst
      const bufferLen = Math.floor(ctx.sampleRate * 0.65);
      const buffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) {
        data[i] = (Math.random() * 2 - 1) * (i % 140 < 70 ? 1 : 0.25);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(1400, now);
      bandpass.Q.value = 1.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(sfxVol * 0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);

      // 2. Retro modem / SCP-079 square-wave tones
      [220, 880, 310, 620].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oGain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        oGain.gain.setValueAtTime(sfxVol * 0.14, now + idx * 0.14);
        oGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.13);
        osc.connect(oGain);
        oGain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.14);
      });
    } catch (e) {}
  }

  // =========================================================
  // 3. DOORS-STYLE GLITCH SEQUENCE & TELEPORTATION
  // =========================================================
  window.triggerSCP079OutOfBoundsGlitch = function () {
    if (isGlitching) return;
    isGlitching = true;

    const overlay = ensure079Overlay();
    const faceEl = document.getElementById("scp079-face");
    const textEl = document.getElementById("scp079-terminal-text");
    const subEl = document.getElementById("scp079-subtext");

    const mapKey = typeof current_map === "string" ? current_map : "Sector2";
    const safePos = SAFE_SECTOR_SPAWNS[mapKey] || { x: 0, y: 0.05, z: 0 };

    const lines = [
      "SCP-079 // ANOMALOUS COORDINATES DETECTED.",
      "YOU ARE NOT SUPPOSED TO BE HERE.",
      "REROUTING SUBJECT TO CONTAINMENT GRID..."
    ];

    overlay.style.display = "flex";
    textEl.textContent = lines[Math.floor(Math.random() * lines.length)];
    subEl.textContent = `ERR_BOUNDS_${mapKey.toUpperCase()} :: X=${Player_X.toFixed(1)} Y=${Player_Y.toFixed(1)} Z=${Player_Z.toFixed(1)}`;
    play079GlitchAudio();

    // Rapid strobe & camera jitter like DOORS Glitch entity
    let ticks = 0;
    const strobeInterval = setInterval(() => {
      ticks++;
      const invert = ticks % 2 === 0;
      overlay.style.background = invert ? "#052e16" : "#020617";
      faceEl.style.transform = `translate(${(Math.random() - 0.5) * 26}px, ${(Math.random() - 0.5) * 18}px) scale(${0.95 + Math.random() * 0.15})`;

      if (ticks % 3 === 0) {
        faceEl.style.color = "#ef4444";
      } else if (ticks % 3 === 1) {
        faceEl.style.color = "#38bdf8";
      } else {
        faceEl.style.color = "#22c55e";
      }

      if (ticks >= 11) {
        clearInterval(strobeInterval);

        // Teleport player back inside valid sector geometry
        if (typeof window.setPlayerPosition === "function") {
          window.setPlayerPosition(safePos.x, safePos.y, safePos.z, Player_Yaw || 0);
        } else {
          Player_X = safePos.x;
          Player_Y = safePos.y;
          Player_Z = safePos.z;
        }

        // Minor static shock damage (cannot kill if > 10 HP, just like DOORS Glitch)
        if (typeof health === "number" && health > 12) {
          health = Math.max(10, health - 8);
          if (typeof updatePlayerHUD === "function") updatePlayerHUD();
        }

        overlay.style.display = "none";
        faceEl.style.transform = "none";
        isGlitching = false;
        oobGraceTimer = 0;

        if (typeof window.showStatusToast === "function") {
          window.showStatusToast("⚡ SCP-079: Boundary anomaly corrected.", "#22c55e");
        }
      }
    }, 85);
  };

  // =========================================================
  // 4. PER-FRAME BOUNDARY WATCHDOG HOOK
  // =========================================================
  if (typeof window.LoadCurrentMap === "function") {
    const prevLoadMap = window.LoadCurrentMap;
    window.LoadCurrentMap = function () {
      cachedWalkableZones = null;
      cachedZonesMapName = "";
      oobGraceTimer = 0;
      return prevLoadMap.apply(this, arguments);
    };
  }

  if (typeof window.registerEngineFrameHook === "function") {
    window.registerEngineFrameHook(function (dt) {
      if (isGlitching) return;
      if (typeof isDead !== "undefined" && isDead) return;
      if (typeof isMenuOpen !== "undefined" && isMenuOpen) return;

      const zones = getWalkableZonesForCurrentMap();
      if (!zones) return;

      const outsideAllFloorsAndVents = !isPlayerInsideAnyWalkableZone(zones);
      const fellIntoVoid = Player_Y < -2.0 || Player_Y > 45.0;

      if (outsideAllFloorsAndVents || fellIntoVoid) {
        oobGraceTimer += dt;
        // Trigger after 0.35s outside any floor/vent slab (or immediately if falling into the void)
        if (oobGraceTimer >= 0.35 || Player_Y < -1.2) {
          window.triggerSCP079OutOfBoundsGlitch();
        }
      } else {
        oobGraceTimer = 0;
      }
    });
  }
})();
