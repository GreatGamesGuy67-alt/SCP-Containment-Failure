# Site-19: SCP Containment Breach 3D

A 3D SCP roleplay, stealth, and survival game set inside **Site-19**. Choose a Foundation or insurgent role, navigate high-security sectors, manage contraband and security clearance, survive containment breaches, and earn XP to unlock higher-tier roles.

---

## 🎮 How to Play

1. **Choose Your Role & Deploy:** Press **`M`** (or use the deployment screen on launch) to pick your role—starting as **Class-D** at Level 1—and click **Deploy**. Left-click the 3D viewport to lock your mouse look.
2. **Survive & Advance Through Sectors:**
   * **As Class-D:** You wake up inside **Cell D-01** of the **Class-D Containment Zone (CDCZ)** with `Wet_Eyes` active (pausing your blink timer temporarily). Roam the Commons, Cafeteria, and Basketball Court, find or loot a **Level 2+ Keycard**, and unlock the North blast door to breach into **Sector 1**.
   * **As Foundation Staff / Security / MTF:** Patrol the facility, maintain order in CDCZ and Sector 1, subdue or arrest unruly Class-D personnel, and contain SCP-008 outbreaks.
3. **Earn XP & Unlock New Roles:** Every **100 XP = +1 Level**, saving automatically between runs:
   * **Defeat Hostile Guards / MTF:** `+35 XP`
   * **Defeat Other NPCs:** `+15 XP`
   * **Score a Basket on the CDCZ Court:** `+10 XP`
   * **Survive in Site-19:** `+3 XP` every 60 seconds
4. **Use the Post-Run Item Rift:** In-between runs (on the Role Selector or Death screen), open the **Item Rift** to stash **1 item (up to 4 points)** and carry it into your next deployment.

---

## 🕹️ Controls

| Key / Input | Action |
| :--- | :--- |
| **`W` `A` `S` `D`** | Move forward, left, backward, right |
| **Mouse Move** / **Arrow Keys** | Look around (yaw & pitch) |
| **`Shift`** | Sprint (drains Stamina) |
| **`Space`** | Jump |
| **`C`** | Toggle Crouch (lowers profile & enables stealth hiding out of Guard sight) |
| **`1` – `7`** / **Scroll Wheel** | Switch active Hotbar slot |
| **Left-Click** / **`F`** | Punch, swing melee weapon, fire gun, or use held consumable |
| **`R`** | Reload equipped firearm (`glock16`, `deagle`, `P90`) |
| **`E`** | Interact (open doors/blast doors, sit on chairs/sofas, shoot basketball, pick up items, search dead bodies) |
| **`G`** | Drop currently held item onto the floor |
| **`I`** | Open Dual Inventory (7-Slot Hotbar + 15-Slot Backpack) |
| **`T`** | Open Comms / Chat with nearby NPC |
| **`0`** | Open Quick Action Menu (`Hands Up`, `Surrender`, `Chat to Closest`, `Check Inventory`) |
| **`B`** | Manual Blink (resets Blink timer) |
| **`M`** | Open Role Selector & Deployment Menu |

---

## 🔥 What Happens In-Game (Core Mechanics)

### 1. Contraband, Yellow Line & Guard Aggro
* **Inside CDCZ:** Facility Guards leave Class-D inmates alone as long as you stay behind the **Yellow Security Line**, keep your hands clean, and don't brandish illegal items.
* **What Triggers Guards (`!` Alert):**
  * **Holding Contraband:** Equipping `glass-shiv`, keycards (`level1card`–`OmniCard`), firearms (`glock16`, `deagle`, `P90`), ammo, `axe`, `scp-207`, `scp-500`, or `SCRAMBLE_goggles` in front of a Guard makes them immediately turn hostile (`!`). *(Safe items include `fists`, `mop`, `vial`, `008stained_vial`, food, drinks, and medical supplies.)*
  * **Crossing the Yellow Line:** Stepping past the yellow checkpoint line in CDCZ triggers the red security alarm and puts Guards on high alert.
  * **Outside CDCZ:** Once you enter **Sector 1** or beyond as a Class-D, Guards treat you as an escaped prisoner and attack on sight.
  * **Foundation Staff Privilege:** Playing as a **Scientist**, **Guard**, **MTF**, or **Command** lets you discipline or fight Class-D inmates without nearby Guards turning on you.

### 2. Stealth Escape, Hands-Up & Surrendering
* **15-Second Stealth Escape:** If a Guard is chasing you, break line-of-sight around a corner and **crouch (`[C]`)** out of view for **15 seconds**. The Guard will lose track of you and return to normal patrol—unless you speak to them in chat or pull out contraband again.
* **Hands-Up Stance (`[0]`):** Raising your hands convinces nearby Guards/MTF to hold their fire—**provided you freeze completely**. If you take a step or lower your hands without surrendering, security immediately opens fire.
* **Surrender & Master Cuffing (`[0]` or Chat `"I surrender"`):** Surrendering causes the nearest Guard or MTF trooper to walk up to you, snap **steel master cuffs** onto your wrists, confiscate all contraband from both your hotbar and backpack, and escort you back into a **CDCZ cell**.

### 3. Cross-Sector Pursuers
* If you slip through a Sector Blast Door while a Guard, MTF unit, or SCP is actively chasing you, they don't just vanish—the game records their `(x, y, z)` coordinates, calculates how long it takes them to reach and unlock the blast door, and spawns them at the new sector entrance when their arrival timer hits zero (unless the door requires a higher keycard clearance than they carry).

### 4. SCP-008 Prion Outbreak & Infection Stages
* **How Infection Spreads:** Consuming a contaminated **`008stained_vial`**—or striking an NPC with one (`Left-Click` at close range) to mutate them into an **SCP-008 zombie** with a **15% infection chance per melee hit**—infects the victim with `Scp008`.
* **5 Progression Stages:**
  * **Stage 1:** Mild crimson screen vignette and slow health drain.
  * **Stage 2:** Deepening red vignette + periodic symptom popups (`*flu-like symptoms*`, `*cough*`, `*feverish chills*`).
  * **Stage 3:** Security automatically flags you for **immediate termination** on sight, regardless of your role.
  * **Stages 4 & 5:** Severe **tunnel vision** closes around your screen and movement slows until you either take **`scp-500`** (Panacea) or succumb.

### 5. Inventory Weight & Backpack Management
* Your **7-Slot Hotbar** has a **21-point** weight cap (`0–4 pts` per item). Press **`I`** anytime to move heavy items between your **Hotbar** (`↓Bag`) and your **15-Slot Backpack** (`Equip`), use consumables (`Use`), or drop gear (`Drop` / `[G]`).

---

## 🪪 Playable Roles

| Role | Unlock Level | Starting Loadout |
| :--- | :---: | :--- |
| **`classD`** (Class-D Personnel) | Level 1 | `fists`, `mop`, `glass-shiv` |
| **`civilian`** (Civilian) | Level 1 | `fists`, `water`, `pizza` |
| **`scientest`** (Researcher) | Level 2 | `fists`, `level2card`, `medkit`, `eye_drops` |
| **`guard`** (Facility Guard) | Level 3 | `fists`, `glock16`, `302cal_ammo`, `level2card`, `tatical-vest` |
| **`MTF`** (Mobile Task Force) | Level 6 | `fists`, `P90`, `302cal_ammo`, `level3card`, `tatical-vest`, `tatical-helmet` |
| **`epsillion11`** (Nine-Tailed Fox) | Level 10 | `fists`, `P90`, `deagle`, `302cal_ammo`, `50cal_ammo`, `level4card`, `tatical-vest`, `tatical-helmet` |
| **`NU-7`** (Hammer Down) | Level 12 | `fists`, `P90`, `302cal_ammo`, `level3card`, `tatical-vest`, `tatical-helmet` |
| **`beta7`** (Maz Hatters) | Level 14 | `fists`, `P90`, `302cal_ammo`, `level3card`, `SCRAMBLE_goggles`, `tatical-vest` |
| **`CI`** / **`deltacommand`** | Level 15–18 | `fists`, `deagle`, `50cal_ammo`, `level4card` / `OmniCard`, `tatical-vest` |
| **`aplha1`** / **`SiD`** / **`EC`** / **`GOC`** / **`council108`** / **`O5`** | Level 20–35 | High-tier firearms, `level5card` / `level6card` / `OmniCard`, tactical armor |

---

## 🗺️ Facility Sectors

* **Class-D Containment Zone (CDCZ):** 12-cell block, central Commons lounge, Cafeteria & Dining Hall, playable indoor Basketball Court, Yellow Security Line checkpoint, and the **Level 2+ Blast Door** to Sector 1.
* **Sector 1 (Light Containment & Research Wing):** Interconnected `+`, `T`, and `L` junctions leading to the **Research Lab** (5 Scientists), **Staff Cafeteria**, **Tiered Briefing Auditorium**, **MTF Firing Range** (3 MTF troopers), **O5 Command Sector Entrance** (**Level 5+ Keycard**), and **Sector 2 Entrance** (**Level 2+ Keycard**).
