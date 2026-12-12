# Puzzle vault

A first-person 3D puzzle game in your web browser. You walk around an underground vault hall and find puzzle consoles. Each console you solve pulls back some of the bolts holding a giant round steel door shut. When every lock is open, the door swings open and you walk into the gold room behind it.

- The original hosted prototype was private. Its link has been omitted from this copy.
- **Source:** `index.html`, one file of about 660 lines with all the HTML, CSS and JavaScript
- **Status:** working prototype (version 2, "3D world")

---

## How to play

1. Open the page and choose a complexity level: **Easy**, **Medium** or **Hard**.
2. Press **Enter the vault**.
3. Walk to a console with a red lamp. A prompt shows up when you're close.
4. Press **E** (or tap **Use**) to open its puzzle, then solve it.
5. The console's lamp turns gold, its floor cable lights up and its bolts slide back on the door.
6. Once every lock is solved, the wheel spins and the door swings open.
7. Walk through the doorway into the gold room to finish. You'll see your time, your number of moves and your best time.

### Controls

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Walk | W A S D or arrow keys | Drag on the left side of the screen (a joystick appears) |
| Run | Hold Shift | — |
| Look | Click, then move the mouse (or drag) | Drag on the right side of the screen |
| Use a console | E or Enter, or the Use button | Tap Use |
| Close a puzzle | Esc or × | Tap × |
| Free the mouse pointer | Esc | — |
| Cipher keypad input | Type digits, Backspace, Enter | Tap the keypad |

---

## Complexity levels

The level you choose sets **how many locks** guard the door and **how hard each puzzle is**.

| Level | Locks | Light grid | Cipher keypad | Echo chimes | Tumbler tiles |
|---|---|---|---|---|---|
| Easy | 2 | 3×3 | 3 digits, no repeats | — | — |
| Medium | 3 | 4×4 | 4 digits, no repeats | 6 notes | — |
| Hard | 4 | 5×5 | 5 digits, repeats allowed | 8 notes, faster | 4×4, more shuffled |

All of these numbers live in the `LV` object near the top of the script, so they're easy to change.

```js
const LV={
  easy:  {n:2,pip:1,lights:3,code:3,rep:false,seq:4,speed:520,slide:3,shuf:20},
  medium:{n:3,pip:2,lights:4,code:4,rep:false,seq:6,speed:420,slide:3,shuf:60},
  hard:  {n:4,pip:3,lights:5,code:5,rep:true, seq:8,speed:330,slide:4,shuf:140}
};
```

| Key | Meaning |
|---|---|
| `n` | Number of locks (consoles). Puzzles are taken in order: lights, code, seq, slide |
| `pip` | Complexity dots shown on each puzzle (1 to 3) |
| `lights` | Size of the light grid |
| `code`, `rep` | Number of code digits, and whether a digit can repeat |
| `seq`, `speed` | Number of chime notes, and milliseconds per note |
| `slide`, `shuf` | Size of the tile grid, and how many random moves shuffle it |

---

## The four puzzles

| Puzzle | Goal | How it's generated |
|---|---|---|
| **Light grid** | Turn every light off. Each press flips that light and the ones directly next to it. | Starts from all lights off and makes random presses, so every grid can be solved. |
| **Cipher keypad** | Guess the secret code. A red peg means a right digit in the right place; a hollow peg means a right digit in the wrong place. | Random digits. There's no limit on guesses, and every guess counts as a move. |
| **Echo chimes** | Repeat a sequence of colours and tones. Each round adds one note. | Random 4-pad sequence. A wrong note replays the current round. |
| **Tumbler tiles** | Slide the numbered tiles into order, with the gap in the bottom-right corner. | Shuffled with legal moves only, so every layout can be solved. |

---

## The 3D world

Built with **Three.js r128**, loaded from cdnjs. No other libraries are used.

| Area | What's there |
|---|---|
| **Main hall** | 22 × 30 units with teal panelled walls, a tiled floor, six pillars and ceiling light strips |
| **Vault door** | A round steel door on a hinge with a spoked wheel, one lamp per lock, a brass level nameplate, and 2 bolts per lock that slide in and out |
| **Consoles** | Pedestals with a screen showing the lock number, puzzle and Sealed/Released status. Each has a lamp with its own light and a floor cable to the door. They sit at (−6, 7), (6, 7), (−6, −5) and (6, −5), filled in that order. |
| **Gold room** | A warm-lit chamber behind the door with three tables of stacked gold bars |
| **Floor markings** | A yellow and black hazard stripe in front of the door |

All textures (floor, walls, screens, nameplate, hazard stripe) are drawn in code on canvases, so the page has no image files.

**Collision:** you can't walk through walls, pillars, consoles or the open door. The doorway only lets you through once the door has fully opened. Stepping past z = −16.7 inside the vault counts as finishing.

---

## On-screen display

- **Top left:** the level name, one coloured dot per lock (red = sealed, gold = released) and the current goal.
- **Top right:** time, moves and a Menu button.
- **Centre:** a crosshair dot.
- **Bottom:** the console prompt with a Use button, and short pop-up messages such as "Lock 2 released. 1 still holds the door."
- **Start menu:** level picker, Enter/Return to the vault, New vault, and a sound on/off button.
- **Win screen:** gold bars, time, moves, best time, "Try a harder vault" and "Look around".

---

## What gets saved

| What | Where | Lasts |
|---|---|---|
| Best time for each level | Browser `localStorage`, key `vaultBest` | In this browser only |
| The game in progress (puzzles, your position, timer) | Claude's live-reload snapshot (`window.claude.hot`) | Survives page updates while the page stays open. It's lost if you reload or close the page. |

The timer starts with your first puzzle move and stops when the last lock is solved.

---

## Sound

Every sound is made in code with the Web Audio API, so there are no audio files:

- a click for each puzzle move
- one tone for each chime pad
- a buzz for a mistake
- a metal clunk when a lock releases
- a rising chord when the door opens and when you finish

You can turn sound off from the menu.

---

## Code map (`index.html`)

| Section | What it does |
|---|---|
| `<style>` | Display, overlay and puzzle styles. Light and dark themes for the panels. |
| HTML | The 3D canvas, display, prompt, joystick, and the menu, puzzle and win overlays |
| `LV`, `KINDS`, `NAME`, `HOW` | Level settings and puzzle names and instructions |
| `tone`, `clunk`, `buzz` | Sound effects |
| `press`, `nbrs`, `gen`, `slideDone` | Puzzle logic and puzzle generation |
| `renderPlay`, `codeKey`, `playSeq`, `solve` | Puzzle screen drawing, input handling and solve flow |
| `setPhase`, `renderHUD`, `toast`, `syncMenu` | Screen states: `menu`, `play`, `puzzle`, `won` |
| 3D setup | Renderer, hall, door (`pivot` → `door` → `wheel`, `boltsG`, `lampsG`), lights and gold room |
| `buildDynamic`, `updateWorld`, `drawScreen` | Builds the consoles, bolts and lamps for each game and updates their colours |
| `newGame`, `placePlayer` | Starts a fresh vault |
| `free`, input handlers | Collision, keyboard, mouse look, touch joystick |
| `frame` | The animation loop: movement, nearest console, timer, bolt slide, wheel spin, door swing, win check |
| Boot | Restores a saved snapshot or starts a Medium game |

---

## Testing so far

Tested in headless Chromium with software rendering:

- ✅ Loads with no script errors
- ✅ The hall, door, consoles and cables render
- ✅ Walking up to a console shows the prompt, and E opens the puzzle
- ✅ Solving a puzzle shows "Lock released", turns the lamp gold, closes the puzzle and shows a message
- ✅ With all locks solved, the door opens, the doorway lets you through and you can walk into the gold room
- ⚠️ Not yet tested: a complete game from start to gold room in one go, real phone touch controls, and the win screen appearing after walking in (the trigger point was moved closer to the doorway after the last check)

---

## Known limits

- Needs an internet connection to load Three.js (and the Google Fonts).
- A game in progress isn't kept after a page reload. Only best times are.
- Some embedded viewers may block mouse capture (pointer lock). Click-and-drag to look still works there.
- The puzzles are always the same four types in the same order. Only their size, speed and contents change.
- There's one room and one door. There are no hints and no undo.

## Ideas for next steps

- More rooms or floors, each with its own door and difficulty
- Hints (for example, revealing one code digit or one correct light press)
- Ambient hum, footsteps and door creak sounds
- New puzzle types: wire routing, a rotating dial combination, symbol matching
- Saving a game in progress between visits
- A mini-map or compass pointing to unsolved consoles
