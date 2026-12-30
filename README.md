# Site-19: SCP Containment Breach 3D
A 3D SCP roleplay, stealth, and survival game set inside **Site-19** with full **PC**, **Mobile**, **Gamepad/Controller**, and **VR** support. Choose a Foundation or insurgent role, navigate high-security sectors, manage contraband and security clearance, survive containment breaches, and earn XP to unlock higher-tier roles.
---
## 🎮 How to Play1. **Choose Your Role & Deploy**
   Press **`M`** (or use the deployment screen on launch) to pick your role—starting as **Class-D** or **Civilian** at Level 1—and click **Deploy**. Left-click the 3D viewport on PC to lock your mouse look.
2. **Survive & Advance Through Sectors**
   * **As Class-D:** You wake up inside **Cell D-01** of the **Class-D Containment Zone (CDCZ)** with `Wet_Eyes` active (extending your blink timer). Roam the Commons, Cafeteria, and Basketball Court, find or loot a **Level 2+ Keycard**, and unlock the North blast door to breach into **Sector 1**.
   * **As Civilian:** Deploy with **Expanded Pack** survival mode active (managing Hunger and Thirst alongside standard vitals).
   * **As Foundation Staff / Security / MTF:** Patrol the facility, maintain order in CDCZ and Sector 1, subdue or arrest unruly Class-D personnel, and contain SCP breaches.
3. **Earn XP & Unlock New Roles**
   Every **100 XP = +1 Level**, saving automatically between runs:
   * **Defeat Hostile Guards / MTF:** `+35 XP`
   * **Defeat Other NPCs:** `+15 XP`
   * **Score a Basket on the CDCZ Court:** `+10 XP`
   * **Survive in Site-19:** `+3 XP` every 60 seconds
4. **Use the Post-Run Item Rift**
   In-between runs (on the Role Selector or Death screen), open the **Item Rift** to stash **1 item (up to 4 points)** and carry it into your next deployment.
---
## 🕹️ Controls & Multi-Platform Support
Switch anytime between **PC**, **MOBILE**, **PAD** (Controller), and **VR** (WebXR or Stereoscopic Split-Screen) using the top-right corner bar.

| Key / Input | Action |
| :--- | :--- |
| **`W` `A` `S` `D`** / **Left Stick** / **Touch Joystick** | Move forward, left, backward, right |
| **Mouse Move** / **Arrow Keys** / **Right Stick** / **Touch Drag** | Look around (yaw & pitch) |
| **`Shift`** / **L3** | Sprint (drains Stamina) |
| **`Space`** / **Gamepad `A`** | Jump |
| **`C`** / **Gamepad `B`** | Toggle Crouch (lowers profile & enables stealth hiding out of Guard sight) |
| **`1` – `7`** / **Scroll Wheel** / **`LB` `RB`** / **Tap Slot** | Switch active Hotbar slot |
| **Left-Click** / **`F`** / **Gamepad `RT`** | Punch, swing melee weapon, fire gun, or use held consumable |
| **`R`** / **Gamepad `X`** | Reload equipped firearm (`glock16`, `deagle`, `P90`) |
| **`E`** / **Gamepad `Y`** | Interact (open doors/blast doors, sit on chairs/sofas, shoot basketball, pick up items, search dead bodies) |
| **`G`** / **D-Pad Down** | Drop currently held item onto the floor |
| **`I`** / **Gamepad `Select`** | Open Dual Inventory (7-Slot Hotbar + 15-Slot Backpack) |
| **`T`** | Open Comms / Chat with nearby NPC |
| **`0`** / **D-Pad Up** | Open Quick Action Menu (`Hands Up`, `Surrender`, `Chat to Closest`, `Check Inventory`) |
| **`B`** / **Gamepad `LT`** | Manual Blink (resets Blink timer) |
| **`M`** / **Gamepad `Start`** | Open Role Selector & Deployment Menu |
---
## ⚙️ Facility Settings (`⚙️` Gear Menu)
Click the **`⚙️`** icon next to the top-right platform switcher to customize audio, survival difficulty, and performance (saved automatically):
* **🔊 Sound Volume (`0%–100%`):** Controls synthesized footsteps, gunshots (`glock16`, `deagle`, `P90`), melee swings, and jump-scare audio.* **👻 Jump Scares (`ON / OFF`):** Toggles audio stingers and screen-flash jump scares during SCP-173 / SCP-096 encounters.* **🎒 Expanded Pack (`ON / OFF`):** Enables **Hunger** and **Thirst** survival drains on the HUD. Automatically activates when playing as **Civilian** or stepping outside (`window.outside()`). Once active during a run, it locks **`ON (LOCKED)`** until you die/respawn.* **📡 Simulation Distance (`10m–80m`):** Suspends and hides idle NPCs and distant world items beyond the selected radius for higher FPS while keeping active pursuers simulated.* **🖥️ Quality / Performance (`1–5`):** Scales from **1 - Potato (Shadows OFF)** and **2 - Low (Rough Static Shadows)** up to **3 - Medium**, **4 - High (Soft Throttled Shadows)**, and **5 - Ultra (2048px Real-Time Soft Shadows)**.
---
## 🔥 What Happens In-Game (Core Mechanics)### 1. Contraband, Yellow Line & Guard Aggro* **Inside CDCZ:** Facility Guards leave Class-D inmates alone as long as you stay behind the **Yellow Security Line**, keep your hands clean, and don't brandish illegal items.* **What Triggers Guards (`!` Alert):**
  * **Holding Contraband:** Equipping `glass-shiv`, keycards (`level1card`–`OmniCard`), firearms (`glock16`, `deagle`, `P90`), ammo, `axe`, `scp-207`, `scp-500`, `scp-500-1`, or `SCRAMBLE_goggles` in front of a Guard makes them immediately turn hostile (`!`). *(Safe items include `fists`, `mop`, `vial`, `008stained_vial`, food, drinks, and medical supplies.)*
  * **Crossing the Yellow Line:** Stepping past the yellow checkpoint line in CDCZ triggers the red security alarm and puts Guards on high alert.
  * **Outside CDCZ:** Once you enter **Sector 1** or beyond as a Class-D, Guards treat you as an escaped prisoner and attack on sight.
  * **Foundation Staff Privilege:** Playing as a **Scientist**, **Guard**, **MTF**, or **Command** lets you discipline or fight Class-D inmates without nearby Guards turning on you.
### 2. Stealth Escape, Hands-Up & Surrendering* **15-Second Stealth Escape:** If a Guard is chasing you, break line-of-sight around a corner and **crouch (`[C]`)** out of view for **15 seconds**. The Guard will lose track of you and return to normal patrol—unless you speak to them in chat or pull out contraband again.* **Hands-Up Stance (`[0]`):** Raising your hands convinces nearby Guards/MTF to hold their fire—**provided you freeze completely**. If you take a step or lower your hands without surrendering, security immediately opens fire.* **Surrender & Master Cuffing (`[0]` or Chat `"I surrender"`):** Surrendering causes the nearest Guard or MTF trooper to walk up to you, snap **steel master cuffs** onto your wrists, confiscate all contraband from both your hotbar and backpack, and escort you back into a **CDCZ cell**.
### 3. Active SCPs & Cross-Sector Pursuers* **SCP-173:** Freezes when directly watched by you or a living human NPC; surges rapidly when you blink (`[B]`) or break line-of-sight.* **SCP-096:** Remains docile until you look at its face without **`SCRAMBLE_goggles`**, triggering a screaming windup followed by a relentless sprint charge.* **SCP-049:** Stalks targets, eliminates on touch, and resurrects dead human NPCs as **SCP-049-2** instances.* **SCP-457:** Radiates intense thermal aura damage to anyone standing too close.* **Cross-Sector Pursuers:** If you slip through a Sector Blast Door while a Guard, MTF unit, or active SCP is chasing you, the game calculates their arrival ETA based on distance and speed and spawns them through the blast door behind you (unless the door requires a higher keycard clearance than they carry).
### 4. SCP-008 Prion Outbreak & Infection Stages* **How Infection Spreads:** Consuming a contaminated **`008stained_vial`**—or striking an NPC with one (`Left-Click` at close range) to mutate them into an **SCP-008 zombie** with a **15% infection chance per melee hit**—infects the victim with `Scp008`.* **5 Progression Stages:**
  * **Stage 1:** Mild crimson screen vignette and slow health drain.
  * **Stage 2:** Deepening red vignette + periodic symptom popups (`*flu-like symptoms*`, `*cough*`, `*feverish chills*`).
  * **Stage 3:** Security automatically flags you for **immediate termination** on sight, regardless of your role.
  * **Stages 4 & 5:** Severe **tunnel vision** closes around your screen and movement slows until you either take **`scp-500`** (Panacea) or succumb.
### 5. Inventory Weight & Backpack Management* Your **7-Slot Hotbar** has a **21-point** weight cap (`0–4 pts` per item). Press **`I`** anytime to move heavy items between your **Hotbar** (`↓Bag`) and your **15-Slot Backpack** (`Equip`), use consumables (`Use`), or drop gear (`Drop` / `[G]`).
---
## 🪪 Playable Roles
| Role | Unlock Level | Starting Loadout |
| :--- | :---: | :--- |
| **`classD`** (Class-D Personnel) | Level 1 | `fists`, `mop`, `glass-shiv` |
| **`civilian`** (Civilian) | Level 1 | `fists`, `water`, `pizza` *(starts with Expanded Pack ON)* |
| **`scientest`** (Foundation Scientist) | Level 2 | `fists`, `level2card`, `medkit`, `eye_drops` |
| **`guard`** (Facility Security Guard) | Level 3 | `fists`, `glock16`, `302cal_ammo`, `level2card`, `bandage` |
| **`MTF`** (MTF Operative) | Level 5 | `fists`, `P90`, `302cal_ammo`, `level3card`, `medkit`, `tatical-vest` |
| **`beta7`** (MTF Beta-7 Maz Hatters) | Level 7 | `fists`, `P90`, `302cal_ammo`, `level3card`, `medkit`, `SCRAMBLE_goggles` |
| **`NU-7`** (MTF Nu-7 Hammer Down) | Level 9 | `fists`, `P90`, `deagle`, `50cal_ammo`, `level3card`, `medkit`, `tatical-vest` |
| **`epsillion11`** (MTF Epsilon-11 Nine-Tailed Fox) | Level 12 | `fists`, `P90`, `302cal_ammo`, `level4card`, `medkit`, `SCRAMBLE_goggles`, `tatical-vest` |
| **`CI`** / **`deltacommand`** (Chaos Insurgency) | Level 14–18 | `fists`, `P90`, `deagle`, `level4card` / `level5card`, `axe` / `scp-500` |
| **`GOC`** / **`aplha1`** / **`SiD`** / **`EC`** / **`council108`** / **`O5`** | Level 20–35 | High-tier firearms, `level4card`–`OmniCard`, `scp-500`, `SCRAMBLE_goggles`, tactical armor |
---
## 🗺️ Facility Sectors* **Class-D Containment Zone (CDCZ):** 12-cell block, central Commons lounge, Cafeteria & Dining Hall, playable indoor Basketball Court, Yellow Security Line checkpoint, and the **Level 2+ Blast Door** to Sector 1.* **Sector 1 (Light Containment & Research Wing):** Interconnected `+`, `T`, and `L` junctions leading to the **Research Lab** (5 Scientists), **Staff Cafeteria**, **Tiered Briefing Auditorium**, **MTF Firing Range** (3 MTF troopers), **O5 Command Sector Entrance** (**Level 5+ Keycard**), and **Sector 2 Entrance** (**Level 2+ Keycard**).
