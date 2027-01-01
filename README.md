# README.md

# Site-19: SCP Containment Breach 3D
A 3D SCP roleplay, stealth, and survival game set inside **Site-19** with **Single-Player**, **3-Player LAN / Co-Op Multiplayer**, and full **PC** and **Mobile** support. Choose a Foundation or insurgent role, navigate high-security sectors, manage contraband and security clearance, survive containment breaches, and earn XP to unlock higher-tier roles.
---
## 🎮 How to Play1. **Choose Your Game Mode & Role**
   - Press **`M`** (or use the deployment screen on launch) to choose between **Single-Player** and **LAN Multiplayer (3P)**.
   - Pick your role—starting as **Class-D** or **Civilian** at Level 1—and click **Deploy**.
   - Left-click the 3D viewport on PC to lock your mouse look.
2. **Survive & Advance Through Sectors**
   - **As Class-D:** You wake up inside **Cell D-01** of the **Class-D Containment Zone (CDCZ)** with `Wet_Eyes` active (extending your blink timer). Roam the Commons, Cafeteria, and Basketball Court, find or loot a **Level 2+ Keycard**, and unlock the North blast door to breach into **Sector 1**.
   - **As Civilian:** Deploy with **Expanded Pack** survival mode active (managing Hunger and Thirst alongside standard vitals).
   - **As Foundation Staff / Security / MTF:** Patrol the facility, maintain order in CDCZ and Sector 1, subdue or arrest unruly Class-D personnel, and contain SCP breaches.
3. **Earn XP & Unlock New Roles**
   Every **100 XP = +1 Level**, saving automatically between runs:

   | Action | XP Reward |
   | :--- | :---: |
   | Defeat Hostile Guards / MTF | `+35 XP` |
   | Defeat Other NPCs | `+15 XP` |
   | Score a Basket on the CDCZ Court | `+10 XP` |
   | Survive in Site-19 (per 60 seconds) | `+3 XP` |
4. **Use the Post-Run Item Rift**
   - In-between runs (on the Role Selector or Death screen), open the **Item Rift** to stash **1 item (up to 4 points)** and carry it into your next deployment.
---
## 🌐 3-Player LAN / Co-Op Multiplayer & Proximity Voice Chat
| Feature | How It Works |
| :--- | :--- |
| **Host / Join via `host_ID`** | In the deployment menu (`[M]`), switch to **LAN Multiplayer (3P)**, enter a nickname and `host_ID` (such as `SITE19-101`), and click **Host Room** (up to **3 players** total) or **Join host_ID**. |
| **Persistent World & Host Migration** | Eliminated NPCs, SCPs, and world changes stay persistent across individual player deaths and respawns (`[R]`) until all players disconnect. If the original Host leaves while teammates are still playing, another player automatically takes over hosting. |
| **Sector Isolation & Visual Sync** | Players see each other's 3D character rigs, held items, crouch/jump/sprint/hands-up/cuffed poses, and floating health/nameplates when in the same sector. Players in different sectors are hidden and muted. |
| **Push-to-Talk (`[V]`) Proximity VC** | Hold **`[V]`** to talk with nearby teammates (fades out over `22m` and mutes across different sectors). Speaking loudly into your mic also alerts nearby Guards and active SCPs. |
| **Squad Radio & Notifications (`[T]`)** | Switch the `[T]` chat target between **Nearest NPC** and **All Players (Radio)** to message teammates across the facility, triggering an in-game pop-up or a browser notification if they are tabbed away. |
---
## 🕹️ Controls & Multi-Platform Support
Switch anytime between **PC** and **MOBILE** touch controls using the top-right corner bar.

| Key / Input | Platform | Action |
| :--- | :---: | :--- |
| **`W` `A` `S` `D`** / **Touch Joystick** | PC / Mobile | Move forward, left, backward, right |
| **Mouse Move** / **Arrow Keys** / **Touch Drag** | PC / Mobile | Look around (yaw & pitch) |
| **`Shift`** / **Full Joystick Tilt** | PC / Mobile | Sprint (drains Stamina) |
| **`Space`** / **`JUMP` Button** | PC / Mobile | Jump |
| **`C`** / **`CROUCH` Button** | PC / Mobile | Toggle Crouch (lowers profile to crawl through vents and hide out of Guard sight) |
| **`1` – `7`** / **Tap Slot** | PC / Mobile | Switch active Hotbar slot |
| **Left-Click** / **`F`** / **`USE/FIRE` Button** | PC / Mobile | Punch, swing melee weapon, fire gun, or use held consumable |
| **`R`** / **`[R]` Button** | PC / Mobile | Reload equipped firearm (`glock16`, `deagle`, `P90`) |
| **`E`** / **`[E] USE` Button** | PC / Mobile | Interact (open doors, blast doors, elevator buttons, and vent grates, sit on chairs/sofas, shoot basketball, pick up items, search dead bodies) |
| **`G`** | PC | Drop currently held item onto the floor |
| **`I`** / **`BAG` Button** | PC / Mobile | Open Dual Inventory (7-Slot Hotbar + 15-Slot Backpack) |
| **`T`** | PC | Open Comms / Chat (`Nearest NPC` or `All Players (Radio)`) |
| **`V`** (Hold) | PC | Push-to-Talk Proximity Voice Chat & Mic Loudness Detection |
| **`0`** / **`[0] ACT` Button** | PC / Mobile | Open Quick Action Menu (`Hands Up`, `Surrender`, `Chat to Closest`, `Check Inventory`) |
| **`B`** / **`BLINK` Button** | PC / Mobile | Manual Blink (resets Blink timer) |
| **`M`** | PC | Open Role Selector, Multiplayer Lobby & Deployment Menu |
---
## ⚙️ Facility Settings (`⚙️` Gear Menu)
Click the **`⚙️`** icon next to the top-right platform switcher to customize audio, gameplay options, and performance (saved automatically):

| Setting | Options / Range | Description |
| :--- | :---: | :--- |
| **🔊 Sound Volume** | `0% – 100%` | Controls footsteps, gunshots (`glock16`, `deagle`, `P90`), melee swings, jump-scare audio, and nearby NPC voices. Includes quick test buttons for footsteps, gunshots, and NPC voices. |
| **🧸 Kid-Friendly Mode** | `ON` / `OFF` | Swaps firearms for Nerf blasters, renames intense items (`sword`, `nerf gun`, `slime vial`), replaces blood effects with green slime visuals, and keeps jump scares disabled. |
| **👻 Jump Scares** | `ON` / `OFF` | Toggles audio stingers and screen-flash jump scares during SCP-173 / SCP-096 encounters. |
| **🎒 Expanded Pack** | `ON` / `OFF` | Enables **Hunger** and **Thirst** survival drains on the HUD. Automatically activates when playing as **Civilian** or stepping outside, and locks **`ON (LOCKED)`** until death/respawn. |
| **📡 Simulation Distance** | `10m – 80m` | Hides and pauses idle NPCs and distant world items beyond the selected radius for smoother performance while keeping active pursuers alert. |
| **🖥️ Quality / Performance** | `1 – 5` | Scales from **1 - Potato (Shadows OFF)** and **2 - Low (Rough Static Shadows)** up to **3 - Medium**, **4 - High (Soft Shadows)**, and **5 - Ultra (Full Quality Soft Shadows)**. |
---
## 🔥 Core Gameplay Mechanics
### 1. Contraband, Warnings & Guard Aggro- **Inside CDCZ:** Facility Guards leave Class-D inmates alone as long as you stay behind the **Yellow Security Line**, keep your hands clean, and don't brandish illegal items.
- **Graduated Guard Warnings (`!` Alert):**
  - **Holding Contraband:** Equipping `glass-shiv`, keycards (`level1card`–`OmniCard`), firearms (`glock16`, `deagle`, `P90`), ammo, `axe`, `scp-207`, `scp-500`, `scp-500-1`, or `SCRAMBLE_goggles` in front of a Guard prompts a **3.5-second verbal warning** to drop the item before they open fire. *(Safe items include `fists`, `mop`, `vial`, `008stained_vial`, food, drinks, and medical supplies.)*
  - **Crossing the Yellow Line:** Stepping past the yellow checkpoint line in CDCZ triggers the red security alarm and puts Guards on high alert.
  - **Outside CDCZ:** Once you enter **Sector 1** or beyond as a Class-D, Guards issue a freeze warning before opening fire, while **MTF operatives** engage unauthorized targets on sight.
  - **Foundation Staff Privilege:** Playing as a **Scientist**, **Guard**, **MTF**, or **Command** lets you discipline or fight Class-D inmates without nearby Guards turning on you—and lets you silently use vials or collect samples from infected targets without alerting them.
### 2. Living NPCs, Voice Comms & Protocol Truces- **Hallway Routines & Conversations:** Scientists, Guards, and MTF troopers patrol stations, pause to talk with each other when crossing paths, and speak out loud when you stand close by.- **Panic & Security Alerts:** If a Scientist or Class-D spots an active SCP, zombie, or fallen body, they shout a warning, flee, and alert nearby Guards to investigate.- **Breach Truces & Bribes:** During an active SCP or zombie breach—or if you convince them in chat (`"forget protocol"` / `"truce"`) or offer food/coffee—regular **Facility Guards** will stand down and focus on survival. **MTF units** strictly refuse truces and enforce containment protocol at all times.
### 3. Stealth Escape, Hands-Up & Surrendering- **15-Second Stealth Escape:** If a Guard is chasing you, break line-of-sight around a corner and **crouch (`[C]`)** out of view for **15 seconds**. The Guard will lose track of you and return to normal patrol—unless you speak to them in chat or pull out contraband again.- **Hands-Up Stance (`[0]`):** Raising your hands convinces nearby Guards/MTF to hold their fire—**provided you freeze completely**. If you take a step or lower your hands without surrendering, security immediately opens fire.- **Surrender & Master Cuffing (`[0]` or Chat `"I surrender"`):** Surrendering causes the nearest Guard or MTF trooper to walk up to you, snap **steel master cuffs** onto your wrists, confiscate all contraband from both your hotbar and backpack, and escort you back into a **CDCZ cell**.
### 4. Active SCPs & Cross-Sector Pursuers
| Entity | Behavior & Containment Mechanic |
| :--- | :--- |
| **SCP-173** | Freezes when directly watched by you or a living human NPC (even through observation glass); surges rapidly when you blink (`[B]`) or break line-of-sight. |
| **SCP-096** | Remains docile until you look at its face without **`SCRAMBLE_goggles`**, triggering a screaming windup followed by a relentless sprint charge. |
| **SCP-049** | Stalks targets, eliminates on touch, and resurrects dead human NPCs as **SCP-049-2** instances. |
| **SCP-457** | Radiates intense thermal aura damage to anyone standing too close. |
| **Cross-Sector Pursuers** | Guards, MTF units, or active SCPs chasing you through a Sector Blast Door will pursue you into the next sector moments later if they meet the door's clearance requirements. |
### 5. SCP-008 Prion Outbreak & Infection Stages- **How Infection Spreads:** Consuming a contaminated **`008stained_vial`**—or striking an NPC with one (`Left-Click` at close range) to mutate them into an **SCP-008 zombie** with a **15% infection chance per melee hit**—infects the victim with `Scp008`. Infected players also appear **light green with pinkish eyes** to teammates in multiplayer.

| Stage | Symptoms & Effects |
| :---: | :--- |
| **Stage 1** | Mild crimson screen vignette and slow health drain. |
| **Stage 2** | Deepening red vignette + periodic symptom popups (`*flu-like symptoms*`, `*cough*`, `*feverish chills*`). |
| **Stage 3** | Security automatically flags you for **immediate termination** on sight, regardless of your role. |
| **Stages 4 & 5** | Severe **tunnel vision** closes around your screen and movement slows until you either take **`scp-500`** (Panacea) or succumb. |
### 6. Inventory Weight & Backpack Management- Your **7-Slot Hotbar** has a **21-point** weight cap (`0–4 pts` per item).- Press **`I`** anytime to move heavy items between your **Hotbar** (`↓Bag`) and your **15-Slot Backpack** (`Equip`), use consumables (`Use`), or drop gear (`Drop` / `[G]`).

---

## 🪪 Playable Roles
| Role | Unlock Level | Starting Loadout |
| :--- | :---: | :--- |
| **`classD`** (Class-D Personnel) | Level 1 | `fists`, `mop`, `glass-shiv` |
| **`civilian`** (Civilian) | Level 1 | `fists`, `water`, `pizza` *(starts with Expanded Pack ON)* |
| **`scientest`** (Foundation Scientist) | Level 2 | `fists`, `level2card`, `medkit`, `eye_drops` |
| **`guard`** (Facility Security Guard) | Level 3 | `fists`, `glock16`, `302cal_ammo`, `level2card`, `bandage` |
| **`MTF`** (MTF Operative) | Level 5 | `fists`, `P90`, `302cal_ammo`, `level3card`, `medkit`, `tatical-vest` |
| **`beta7`** (MTF Beta-7 Maz Hatters) | Level 7 | `fists`, `scp-500-1`, `302cal_ammo`, `level3card`, `medkit`, `SCRAMBLE_goggles`, `008stained_vial` |
| **`NU-7`** (MTF Nu-7 Hammer Down) | Level 9 | `fists`, `P90`, `deagle`, `50cal_ammo`, `level3card`, `medkit`, `tatical-vest` |
| **`epsillion11`** (MTF Epsilon-11 Nine-Tailed Fox) | Level 12 | `fists`, `P90`, `302cal_ammo`, `level4card`, `medkit`, `SCRAMBLE_goggles`, `tatical-vest` |
| **`CI`** / **`deltacommand`** (Chaos Insurgency) | Level 14–18 | `fists`, `P90`, `deagle`, `level4card` / `level5card`, `axe` / `scp-500`, `008stained_vial` |
| **`GOC`** / **`aplha1`** / **`SiD`** / **`EC`** / **`council108`** / **`O5`** | Level 20–35 | High-tier firearms, `level4card`–`OmniCard`, `scp-500`, `SCRAMBLE_goggles`, tactical armor |
---
## 🗺️ Facility Sectors
- [x] **Class-D Containment Zone (CDCZ):** 12-cell block, central Commons lounge, Cafeteria & Dining Hall, playable indoor Basketball Court, Yellow Security Line checkpoint, and the **Level 2+ Blast Door** to Sector 1.
- [x] **Sector 1 (Light Containment & Research Wing):** Interconnected `+`, `T`, and `L` junctions leading to the **Research Lab** (5 Scientists), **Staff Cafeteria**, **Tiered Briefing Auditorium**, **MTF Firing Range** (3 MTF troopers), **O5 Command Wing Entrance** (**Level 5+ Keycard**), and **Sector 2 Entrance** (**Level 2+ Keycard**).
- [x] **Sector 2 (Containment & Research Hub):** Recessed **Central Security Booth**, **Scientist Labs** with a **Keycard Upgrader** (`Level 2 -> Level 3`), **MTF Armory**, **Biological Sample Lab** (`vial` & `008stained_vial`), **SCP-207-1 Storage**, **Breach Shelter**, **SCP-173 Double-Blast-Door Airlock & Observation Booth**, **Elevator Access** (**Level 3+ Keycard**), **Sector 3 (MCZ) Checkpoint** (**Level 4+ Keycard**), and interconnected crouch-only ventilation ducts.
- [x] **Site-19 Heavy Transit Elevator:** Interactive vertical transit lift with a floor-selector console (`[E]`) connecting **Sector 2** and **Sector 3 (MCZ)** with an animated exterior shaft.
- [ ] **Sector 3 (Medium Containment Zone - MCZ):** Medium-threat anomaly containment chambers and transit corridors.
- [ ] **Sector 4 (Heavy Containment Zone - HCZ):** High-security containment wing for heavy anomalies.
- [ ] **O5 Command Wing (`O5_wing`):** Executive Site-19 high-command offices and override terminals.
- [ ] **Surface Perimeter (`outside` / `outside_earth`):** Exterior escape gates, helipad extraction, and anomaly zones.

---

## Role Spawn Sectors

| Role | Unlock Level | Starting Sector |
| :--- | :---: | :--- |
| **Class-D Personnel** (`classD`) | Lvl 0 | `CDCZ` (Class-D Containment Zone) |
| **Civilian** (`civilian`) | Lvl 0 | `outside` (Surface Perimeter) |
| **Foundation Scientist** (`scientest`) | Lvl 2 | `Sector2` (Research Labs) |
| **Facility Security Guard** (`guard`) | Lvl 3 | `Sector1` (LCZ Security Checkpoint) |
| **MTF Operative** (`MTF`) | Lvl 5 | `Sector2` (MTF Staging & Armory) |
| **MTF Beta-7 (Maz Hatters)** (`beta7`) | Lvl 7 | `Sector3` (Medium Containment Zone) |
| **MTF Nu-7 (Hammer Down)** (`NU-7`) | Lvl 9 | `Sector4` (Heavy Containment Zone) |
| **MTF Epsilon-11 (Nine-Tailed Fox)** (`epsillion11`) | Lvl 12 | `elevator` (Site-19 Transit Lift) |
| **Chaos Insurgency** (`CI`) | Lvl 14 | `outside` (Surface Forest Breach) |
| **CI Delta Command** (`deltacommand`) | Lvl 18 | `outside` (Surface CI Forward Camp) |
| **GOC Strike Team** (`GOC`) | Lvl 20 | `outside` (Surface Drop Zone) |
| **MTF Alpha-1 (Red Right Hand)** (`aplha1`) | Lvl 24 | `O5_wing` (Executive Guard Post) |
| **Site Director** (`SiD`) | Lvl 28 | `O5_wing` (Director's Office) |
| **Ethics Committee** (`EC`) | Lvl 30 | `O5_wing` (Ethics Chamber) |
| **GOC Council of 108** (`council108`) | Lvl 32 | `outside` (GOC Command Helipad) |
| **O5 Council Member** (`O5`) | Lvl 35 | `O5_wing` (O5 Inner Sanctum) |
