# SOLSPAN — Aim 6 Sun-Beacons to Carve Sky-Thermal Highways: Outrun the 120s Eclipse by Solar Buggy, Foot & Glider · 2.4km Island, 3 Live Routes, 12 Quests

[![make.fun best open world game](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/ZenNM199/solspan/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/ZenNM199/solspan/reward.svg)](https://make.fun)

**ALIGN 6 SUN-BEACONS TO LIGHT THE HORIZON**

Sun roads charge your buggy. Shadow canyons cut the distance. Lit beams open sky-thermal glider highways. Outrun the 120-second Eclipse.

Explore a 2.4 km island valley in the SOL-4 solar buggy and on foot, aligning six
giant mirror towers to the central Great Heliostat Crown. Choose between sunlit
ridge roads that refill your battery and a dark canyon shortcut that halves the
distance, while golden beams of light switch on across the horizon.

- 5 biomes: Suncoast Harbor, Amber Canyon, Mirror Salt Flats, Emerald Pine Ridge, Obsidian Caldera
- 7 named landmarks, 6 alignable sun-beacons plus the Great Heliostat Crown
- 3 named shortcuts: Amber Shadow Cut, Salt-Brine Sprint, Pine Wind-Ridge
- 12 quests: 6-beacon main quest + 3 Solar Couriers + 3 Beam-Glider Trials + survey (7 landmarks, 18 relics)
- 6 NPC surveyors, live Solar Forecast, Eclipse Window, 3 atlas routes, fast travel, 3 save slots
- World Atlas and minimap baked 1:1 from the same terrain functions as the 3D world
- Keyboard and mouse, fully offline, no network requests

## Controls

- WASD / arrows: drive or walk
- Shift: route assist / sprint (solar boost in beam corridors)
- Space: jump / deploy-fold Solar Glider
- E: talk to NPC surveyors, park/board buggy, turn Mirror Dial, confirm alignment
- Mouse drag: look around, turn mirror while aiming
- M: World Atlas and Route Planner
- Tab: cycle target beacon, 1/2: choose shortcut or sun road
- R: recover from Solar Stall, J: field notes, 1/2/3: atlas routes, F: fast travel to lit beacon

## Run

Open `game/index.html` in desktop Chrome, or serve `game/` with any static server.
The entry program is `main.ts` (Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Original idea, art, sound and names; Three.js is vendored under
`game/vendor/three.min.js`.

Bounty: https://make.fun/bounty/best-open-world-game-20261224-0000
