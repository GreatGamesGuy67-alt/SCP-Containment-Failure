# version log.md

# Version Log — Site-19: SCP Containment Breach 3D## v1.0Legend: `+` Added | `~` Changed / Optimized | `-` Removed
## V1.0.0
### Added (`+`)+ **Facility Settings (`⚙️` Gear Menu):** Added persistent settings modal next to the top-right controls bar (`PC | MOBILE | ⚙️`) with:
  + Master SFX Volume slider (`0%–100%`) + synthesized Web Audio footsteps, gunshots, melee swings, and jump-scare audio
  + Jump Scares toggle (`ON / OFF`) for SCP-173 and SCP-096 encounters
  + Expanded Pack toggle (`ON / OFF`, locked mid-run until death/respawn)
  + Simulation Distance slider (`10m–80m`)
  + Quality / Performance presets (`1 - Potato` to `5 - Ultra`)+ **Expanded Pack Survival Mode:** Added Hunger and Thirst HUD bars and drain mechanics (auto-activates when deploying as `civilian` or calling `window.outside()`).+ **Active SCP Entities:** Added 3D rigs, AI behaviors, and cross-sector pursuit for **SCP-173**, **SCP-096**, **SCP-049**, and **SCP-457**.+ **SCP-008 Prion Outbreak:** Added 5-stage progressive infection with screen vignette, symptom popups, Stage 3+ security termination orders, Stages 4–5 tunnel vision, and zombie mutation via `008stained_vial` or melee hits.+ **Facility Sectors & Interactive Rooms:**
  + `CDCZ.js`: 12 containment cells, central Commons lounge, Cafeteria, playable indoor Basketball Court with live scoreboard, Yellow Security Line alarm, and Level 2+ Blast Door.
  + `Sector1.js`: `+`, `T`, and `L` junctions, Anomaly Research Lab, Staff Cafe, Tiered Briefing Auditorium, MTF Firing Range, and O5 / Sector 2 airlocks.
  + `Sector2.js`: Recessed Central Security Booth, Scientist Labs & Keycard Upgrader (`Lvl 2 -> Lvl 3`), MTF Armory, Biological Sample Lab, SCP-207 Storage, Breach Shelter, SCP-173 Double-Blast-Door Airlock & Observation Booth, and crouch-only ventilation ducts.+ **Textures & Normal Maps:** Added `128×128` auto-resized tiled `wall.png`, `ceiling.png`, and transparent `glass.png` textures with procedural Sobel normal maps and framed glass windows.+ **Offline PWA Support:** Added `manifest.json`, `sw.js` Service Worker caching, and `.nojekyll` for GitHub Pages static deployment and fullscreen PC/Mobile installation.
### Changed / Optimized (`~`)~ **HUD Rendering:** Replaced per-frame HUD DOM rebuilds with dirty-checked updates so hotbar and stat bars only re-render when values change.
~ **Line-of-Sight & AI Culling:** Throttled mid-range NPC line-of-sight raycasts to 15 checks/sec and added Simulation Distance culling to suspend idle NPCs and distant world items.
~ **Shadow & GPU Management:** Added dynamic shadow map scaling (`Off`, `BasicShadowMap`, `PCFShadowMap`, `PCFSoftShadowMap`), shadow refresh throttling, and geometry cleanup on sector switches.
~ **Platform Controls:** Streamlined top-right platform switcher to **PC** and **Mobile** touch controls.
### Removed (`-`)- **Controller (`PAD`) & `VR` Modes:** Removed Gamepad API polling and WebXR/stereoscopic split-screen modes to prevent browser main-thread freezes and simplify controls for PC and Mobile players.- **Jekyll Processing:** Disabled GitHub Pages Jekyll builds via `.nojekyll` for faster static asset serving.

---

## V1.1.0
* coming soon !
