# TheAstralTreasury

**Puzzle Vault — The Astral Treasury** is a first-person puzzle game set in a clockwork observatory. Follow Vesper, solve the consoles in any order, and step through the vault door to discover a constellation.

![The 3D observatory with four puzzle consoles](screenshots/Astral-Observatory.png)

## Play

Extract the ZIP before opening the game. Open **[Puzzle-Vault.html](Puzzle-Vault.html)** in a WebGL-capable browser such as Chrome or Edge. If you’re looking at this on GitHub, download the file first. The standalone game runs offline.

Start with **First Light**. Solve Light Grid first for Dawn or Cipher first for Dusk. Once the wheel turns, walk through the doorway or choose **Enter treasury**. Try Hard to explore all four consoles. The star map tracks 32 possible routes across three difficulty levels.

| Action | Desktop | Touch |
| --- | --- | --- |
| Walk and look | WASD or arrows, drag to look, Shift to run | Left stick and drag |
| Approach a puzzle | Click its floating label | Tap the label |
| Use a nearby console | E or Use | Tap Use |
| Skip the walk | Navigate or N | Tap Navigate |
| Close or pause | Escape | Close or Pause |

Each browser stores its own progress when local storage is available. A new expedition replaces the current run. Saved games do not travel with the ZIP. If the 3D scene cannot load, use Navigate to reach the puzzles.

## Edit

Open the extracted folder in a code editor. Start with [index.html](index.html) in the browser, edit the relevant file, save, then refresh. No build step or package installation is needed to see changes. Keep the files together.

| File | What to change |
| --- | --- |
| [index.html](index.html) | Structure of the opening screen, controls and puzzle panels |
| [style.css](style.css) | Typography, colors, layouts and responsive controls |
| [world.js](world.js) | WebGL shaders, geometry, lighting, vault door and camera projection |
| [magic.js](magic.js) | Vesper, fireflies, sparkles and constellation effects |
| [game.js](game.js) | Input, navigation, puzzle logic, progression, saves and audio |

For a first experiment, change the number of drifting motes in the loop that fills `dust` in `magic.js`. Refresh `index.html` to see it. The environment, character and effects are drawn in code. The game needs no external textures or audio files.

To update the standalone game after editing, run the following command from this folder with Node.js installed.

```sh
node tools/build-offline.cjs
```

This replaces `Puzzle-Vault.html` with a copy assembled from the editable files. To check whether the two editions agree without writing a file, run `node tools/build-offline.cjs --check`.

## Send changes back

Anyone with the ZIP can change their own copy. Return the edited project folder as a new ZIP, with a short note listing the changes. Local edits do not update the private GitHub repository.

## Project history and visual references

- [Original prototype description](docs/PUZZLE3DREADME.md)
- [Expanded game design](docs/Design-README.md)
- [Implementation plan in Markdown](docs/Puzzle-Vault-Implementation-Plan.md) and [illustrated PDF](docs/Puzzle-Vault-Implementation-Plan.pdf)
- [Mobile opening](screenshots/Opening-Mobile.png), [Light Grid](screenshots/Light-Grid.png) and [treasury reveal](screenshots/Treasury.png)

The historical plans include ideas for later releases. The playable build uses native WebGL and Canvas, with synthesized Web Audio. It includes First Light, Easy, Medium, Hard, Daily Vault and same-vault retries. Standalone Practice, Lens and Keeper’s Gambit remain proposals.
