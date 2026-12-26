# Golden Hour Hoops

A 3D basketball game in plain WebGL2 and JavaScript. No build step and no packages.

## Put it on GitHub
1. Download every file.
2. On github.com choose **New repository**, then **uploading an existing file**.
3. Drag all the files in together and commit. They all sit at the top level, with no folders.

## Deploy on Render (free static site)
1. In Render choose **New > Static Site** and connect the repository.
2. Leave **Build Command** empty. Set **Publish Directory** to `.`
3. Deploy. Every later commit redeploys.

(`render.yaml` holds the same settings if you prefer **New > Blueprint**.)

To run locally, open `index.html`, or run `python3 -m http.server` and visit http://localhost:8000.

## Controls
| Action | Touch | Keys |
|---|---|---|
| Move | drag the court | W A S D |
| Jump shot (layup if driving at the rim) | hold and release Shoot | Space |
| Dunk (near the rim) | Dunk | F |
| Crossover / legs / behind back | buttons | J / U / I |
| Hesi / snatchback / size-up | buttons | L is snatch, K is hesi, O is size-up |
| Rotate and zoom your player | drag and pinch in menus | drag and mouse wheel |

Dunking needs Driving Dunk 70 or higher.

Dribble moves: tap one and it repeats. Tap another to cancel into it. Tap the lit one to stop.

Pick one of four courts under **Courts** in the menu.

## Where things live
| File | What it does |
|---|---|
| `animation.js` | Dribble moves (`MOVES` table), shot, dunk, celebrations, footwork |
| `character.js` | Skinned body, face and body morphs, clothing and skin masking |
| `hoop.js` | Ball physics, hinged rim, net |
| `vfx.js` | Green effects, sound, shot meter |
| `game.js` | Modes, shooting rules, defender |
| `ui.js`, `main.js` | Menus, cameras, input |
| `config.js` | Attributes, badges, signatures, clothing catalog |
| `profile.js`, `save.schema.json` | Save format and validation |
| `world.js` | Sky, terrain, town, court |

## Limits
- Park is 1v1, not 3v3. MyCAREER is one challenge (21 points in 90 seconds), not a story mode.
- Characters and clothing are generated in code. There are no motion-captured or artist-made assets.
- Cloth is skinned to the skeleton, with no cloth simulation.
- Saves live in the browser; use Save / Load to move them between devices.
