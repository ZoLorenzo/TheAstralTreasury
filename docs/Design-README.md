# Puzzle Vault — The Astral Treasury

*Open the vault. Bring back the stars.*

Puzzle Vault is a first-person browser puzzle game. In an underground observatory, a brass moth called **Vesper** guards the last map of the night sky. Solve the consoles in any order. Follow each burst of light along the floor and watch two steel bolts slide out of the great door. Walk into the gold room to see the path you chose written in stars.

> **Project status** · The original README describes a working v2 prototype in a single `index.html`. This is a proposed v3 design and implementation plan. Vesper, the star map, new modes, persistent runs and interface changes below are planned features. The source and playable build were unavailable for this review.

[Starting point](#starting-point) · [Opening](#opening) · [Rules](#rules) · [Replay](#replay) · [Strategy](#strategy) · [Interface](#interface) · [Engineering](#engineering) · [Release plan](#release-plan)

**First build** · Ship the two-lock Easy journey. Solving Grid first reveals **Dawn**. Solving Cipher first reveals **Dusk**. Both require the player to enter the treasury. Prove that someone who finds one ending wants to seek the other before building the remaining 30 routes.

## Starting point

| Keep from v2 | Change for v3 | Why it matters to a player |
|---|---|---|
| Walk through a physical hall to reach four puzzle families | Let the player inspect any active console and preview the route it would start | The first choice changes the ending |
| A lamp, a cable and two bolts per lock | Carry one recognizable symbol from the board to the door and into the sky | Progress stays legible even with sound or color cues disabled |
| Easy, Medium and Hard | Show exact puzzle contents and allow separate practice | A player can learn Tiles before committing to a four-lock run |
| A gold room you actually enter | Project the route onto its ceiling and keep the gold tables as the archive | Crossing the threshold reveals something personal |
| A local best time per difficulty | Keep old times as legacy records and compare new runs on equivalent boards | A favorable random board no longer masquerades as improvement |
| Procedural textures and synthesized effects | Reserve custom art for Vesper, the door and the sky | A small download can still have a recognizable identity |

### Running the existing prototype

Obtain the original `index.html` from the prototype owner. The link to the private prototype has been omitted. From a directory containing only the game files, a developer with Python 3 can serve the page locally.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). The documented build loads Three.js r128 from cdnjs and fonts from Google. It uses the Web Audio API for sound. Drag to look if mouse capture is unavailable. Expect only best times to survive a full reload in v2. This launch procedure is suggested for the supplied architecture and still needs a smoke test with the actual source.

### How to play

1. Choose a difficulty and enter the hall. Find a pedestal with a hollow diamond above it.
2. Walk up and press **E** or tap **Use**. Read its rule, try a move or leave to inspect another console.
3. Solve the puzzle. Its lamp turns gold and its cable points to two retracting bolts. Repeat for every active lock.
4. When the wheel stops and the door clears the opening, **walk through**. The recorded solve time has already stopped.
5. Read your route in the gold room. Retry those boards, choose a fresh vault or leave with your discovery saved.

| Action | Desktop | Touch |
|---|---|---|
| Move / run | WASD or arrows / hold Shift | Left-side drag / optional run toggle in v3 |
| Look | Mouse capture or drag | Right-side drag |
| Use | E, Enter or visible Use button | Tap Use |
| Operate a puzzle | Tab, arrows within a grid, Enter or Space, digits and Backspace for Cipher | Tap controls |
| Close / pause | Escape closes the top layer first. A separate browser capture release never discards progress | Close or Pause |
| Alternative navigation in v3 | Open console list, select a destination, then Use | Same controls. Choose Enter treasury after the door opens |

## Opening

### A playable title screen

The first page **is** the title screen. Show the game name, a line of copy and one clear way in before loading the full hall. Keep the title screen accessible from the menu. A direct challenge link should show its difficulty and seed immediately.

| Moment | What appears | What the player can do |
|---|---|---|
| First paint | Ivory title at left, a closed astronomical vault at right, Vesper poised beside the wheel. “Open the vault. Bring back the stars.” | **Enter the vault**, How to play, Sound, Settings. All controls work immediately |
| First 1.2 seconds | A gold glint travels from Vesper’s chest to the wheel. The star turns a few degrees and rests | Skip implicitly by selecting any control. Use a still image for reduced motion |
| Enter | The wordmark gives way to difficulty choices in the same scene. Easy is selected for a first visit | **Begin · 2 locks**, change level, or open Practice. No login |
| Load | Keep the door visible while the scene initializes. Show real load progress only when measurable | If loading fails, offer **Retry** and **Play in 2D** |
| Arrival | Two cables run from the door to the nearest consoles. Vesper lands beside the Grid | Follow it or choose Cipher. Prompt only for the current input method |
| Return visit | “Medium · 2 of 3 released · Echo remains” replaces the tagline when a valid run exists | **Continue** restores that exact run. **New vault** asks before replacing progress |

**First-minute design target.** Let a new player make one meaningful move within 30 seconds and see a bolt release within 60. These are playtest goals, never countdowns. On slow connections, separate loading time from hesitation.

### First Light · a hand-authored Easy run

Use a fixed, replayable orientation run before random Easy boards. Offer **Skip introduction**. Keep orientation records separate.

1. Vesper lands at the northwest corner. The grid has lit cells **1, 2, 4, 6, 8, 9**, numbered left to right, top to bottom. Copy reads “Turn off every light. A press flips the tile and its neighbors above, below, left and right.”
2. Focus or hover outlines the affected cells. On touch, use a separate **Preview** toggle so the first tap normally commits. Pressing 1 extinguishes 1, 2 and 4. Pressing 9 clears the rest. The reverse order also works.
3. A wrong turn is recoverable. **Undo** restores the last board, and **Hint** can suggest a move for the *current* board. Avoid scripting the corners once the player has deviated.
4. When the second bolt clears, the door gains a small four-point star. Vesper says “One lock left. Follow the hollow diamond.” If Cipher came first, swap the destination. Never force a camera turn.
5. The introductory Cipher uses **427**. Its optional worked example uses a different secret, **315**, and guess **351**, giving one exact and two misplaced. Explain that pegs are totals. Let the player enter guesses immediately.
6. The ceiling draws an arrow from the first symbol to the second. Grid first discovers **Dawn**. Cipher first discovers **Dusk**. The result invites the missing route by name.

## Rules

Use the existing level configuration as the initial tuning baseline. The original active puzzle list follows a fixed order. In v3 that order determines which consoles exist, while actual completion order belongs to the player.

| Difficulty | Locks / bolts | Light Grid | Cipher | Echo | Tiles |
|---|---:|---|---|---|---|
| Easy | 2 / 4 | 3 × 3 | 3 distinct digits | — | — |
| Medium | 3 / 6 | 4 × 4 | 4 distinct digits | 6 notes, 420 ms each | — |
| Hard | 4 / 8 | 5 × 5 | 5 digits, repeats allowed | 8 notes, 330 ms each | 4 × 4, 140 legal shuffle steps as a starting point |

Keep the original names **Light Grid**, **Cipher Keypad**, **Echo Chimes** and **Tumbler Tiles** in instructions. Use Grid, Cipher, Echo and Tiles when space is tight.

<details>
<summary>Original v2 level settings for migration</summary>

```js
const LV = {
  easy:   {n:2, pip:1, lights:3, code:3, rep:false, seq:4, speed:520, slide:3, shuf:20},
  medium: {n:3, pip:2, lights:4, code:4, rep:false, seq:6, speed:420, slide:3, shuf:60},
  hard:   {n:4, pip:3, lights:5, code:5, rep:true,  seq:8, speed:330, slide:4, shuf:140}
}
```

`n` selects the first active families in Grid, Cipher, Echo, Tiles order. `pip` is the difficulty indicator. `lights` and `slide` are board widths. `code` and `rep` set code length and repetition. `seq` and `speed` set the final prefix length and milliseconds per note. `shuf` counts legal shuffle moves. Values for inactive families are dormant.

</details>

### Puzzle contracts

**Light Grid · spatial reasoning**

- Toggle a tile and its orthogonal neighbors. Corners change three cells, edges four and interiors five. A second press on the same cell reverses the first.
- Generate with legal presses from darkness. Reject the already-dark board. For a hint, model each legal press as a column of binary toggles and solve for the current lit cells using elimination modulo two. Check solutions before displaying them.
- For tuning, compare the shortest solution among the solutions found by enumerating the free variables at these board sizes. Track solution length and human completion time separately. A larger board alone does not guarantee a harder experience.

**Cipher Keypad · inference under uncertainty**

- Accept digits 0–9, including leading zeros. Store codes as strings. Disallow duplicate entries in distinct-digit modes with a clear message before submission. Invalid submissions cost no move.
- Count exact matches first. Remove those positions, then sum the lesser remaining frequency of each digit across answer and guess. Display both counts with labels and shapes. Keep the full guess history available.
- On Hard, a secret of `11223` and guess of `12111` give **1 exact, 2 misplaced**. Each secret digit can score once. A player can test several new digits or try to finish with a plausible answer. Preserve that choice.

**Echo Chimes · sequencing**

- Four stable pads, each with a number, shape and pitch. Begin at length one, replay the prefix and append one note per round. Accept input only after playback. The player sees **Listen**, then **Your turn · 2 of 6**.
- A mismatch resets only the input cursor for that round. Replay the same prefix after a short pause. Offer manual replay, slower playback and silent visual pulses. No double punishment for a motor slip.
- Cancel pending sound and light events on exit. Resuming starts the current prefix from its first note. Completed rounds persist. The mandatory inputs on a perfect Medium run total 21, versus 36 on Hard.

**Tumbler Tiles · planning**

- Slide one orthogonally adjacent tile into the blank. The win state is ascending row-major order with the gap last. Provide tap and keyboard controls for every legal slide.
- Walk from the solved board using legal moves, suppress immediate reversals and reject finished boards. Keep a reversible witness path for recovery. The shuffle count measures generation effort and can overstate difficulty.
- Start with a lower-bound estimate such as total Manhattan distance excluding the blank. Calibrate against real solve times. Use the recorded path for a guaranteed route back if a bounded hint search expires. Never promise an optimal move without proof.

### Recovery and scoring

| Request | Effect | Record treatment |
|---|---|---|
| Explain rules, show history, slow Echo, enable alternative navigation | Changes presentation or interaction | Always available. No help flag |
| Undo | Reverses one Grid press or Tile slide. No undo past a released seal | Keep the original action in totals and track undos separately |
| Hint | First explain the rule in context, then offer a specific move, digit or next note on explicit request | Only revealing new solution information marks the run **Guided** |
| Reset board | Restore its initial state on the same seed. Preserve other locks | Retain time, actions and help status |
| Leave console | Keep the exact board and return to the hall | No action cost. No forced reset |

Measure an accepted Grid press, valid submitted code, playable Echo pad press including a mismatch, or legal slide as one action. Retain the familiar total **Moves** in the recap, with a breakdown. Show **Echo mistakes** separately because long sequences require more presses even on perfect play.

For v3, start the solve clock when the first board becomes interactive, including its initial presentation for Echo. Stop at the final solve. Count time walking between consoles and contemplating boards. Pause on explicit pause, a hidden tab or suspended play, with board contents covered. Exclude forced release animations if input is blocked. Exploration before the first board and the final walk are untimed. v2 instead starts on the first puzzle move, so preserve its records separately.

Compare personal times only for the same rules version, mode, level, seed, timing settings and help class. Show the previous best **before** updating it. A first finish says “First clear.” Different seeds can share a completion count. Never present them as a precise speed comparison.

## Replay

### The star map remembers how you played

Each puzzle has a symbol on the vault wheel. **Grid** is a four-point star, **Cipher** a diamond, **Echo** a crescent and **Tiles** a split square. Give them fixed, asymmetric positions on the gold room’s ceiling. A release records one symbol. Connect them in release order using an arrow, numbered nodes and a brighter endpoint. A reversed path should be recognizable even in a static image.

The collection key is the difficulty plus the **ordered list of releases**. Walking past a pedestal, opening a board or using a hint never changes that list. A fresh seed changes the puzzles without multiplying the collection. Keep the order visible as text in the archive.

| Set | Possible routes | Example | What changes in the treasury |
|---|---:|---|---|
| Easy | 2 | Grid → Cipher · **Dawn** | A thin sunrise lights up the east arch. Dusk lights the west |
| Medium | 6 | Echo → Grid → Cipher · **The Bell** | The three stars sound in order when inspected |
| Hard | 24 | Tiles → Cipher → Echo → Grid · **The Crown** | Four facets illuminate a floating brass crown above the table |

There are **32 routes** across all levels, assuming every active lock can be solved first. Ship the two Easy names and use literal ordered names for any route without bespoke art. A new route adds a permanent engraving. An already discovered route updates the clear count without awarding duplicates. Award the same discoveries on Guided runs. Practice is excluded.

**A useful shortcut for developers.** For each possible next solve, count undiscovered routes beginning with the current prefix plus that symbol. Display this on inspection, for example “Echo first · 2 paths unseen.” On Medium, if Echo → Grid → Cipher is already known, only one unseen Echo-first path remains. Compute using permutations of at most four elements.

**A reason to come back.** On the first clear of any level, place a miniature of that door on the first gold table. Filling both Easy routes gives Vesper a sunrise wing enamel. Three distinct Medium routes unlock a playable chime ornament. A first Hard clear makes the crown available for the title screen. All rewards are cosmetic. No streaks expire, no difficulty is locked and no hints require currency.

### Feedback by time scale

| Trigger | Immediate response | What the player learns or wants to do next |
|---|---|---|
| Press a cell | Outline its footprint on focus. On activation change all affected tiles together with a soft tick | Infer the rule and predict the next press |
| Miss an Echo note | Pulse the correct shape once, preserve completed rounds, show “Round 4 · listen again” | Correct one local mistake |
| Solve a lock | 0–150 ms, stamp its symbol. 150–550 ms, send a pulse down the cable. 550–900 ms, slide two bolts with two offset clunks | Match a local success to a visible change in the goal |
| Solve the final lock | Stop the clock, spin the wheel, reveal warm light through the opening. Offer **Enter treasury** once clear | Anticipate the reveal without racing the animation |
| Cross the threshold | Play back the symbol order as a short melody and draw the path overhead. Keep the result panel dismissible | Recognize a personal result and explore the room |
| Finish or return | Offer one concrete missing path. If the set is complete, offer a fresh vault or a practice target | Start again with a plan, or leave at a natural stopping point |

If the door is offscreen, animate the matching pair of bolt marks on the HUD. Reduced motion changes them immediately and announces the count. Avoid interrupting movement with a forced cinematic.

### The result screen makes one recommendation

> **New constellation · Dawn**  
> Grid → Cipher  
> 01:42 · 8 moves · First clear  
> Solve Cipher first to discover Dusk.
>
> **Find Dusk** · Stay in the treasury

**Find Dusk** starts a fresh Easy seed with Cipher marked. The other console remains available. **Retry same vault** lives in the result details and reuses the seed. Label repeat attempts **Rehearsal** because Cipher answers and Echo sequences can be memorized. Keep the first encounter visible as a baseline and compare rehearsal records only with other rehearsals. Track whether a seed was previously exposed even after an abandoned attempt. Do not call a local first encounter a verified competitive score.

### Modes in release order

1. **Expedition** gives a fresh vault, the archive and local records. This is the default. A title-screen Continue always takes priority over promotional content.
2. **Practice** opens any single board, including Hard-only Tiles, with free explanations, repeat, reset and no clock by default. Never replace an expedition save.
3. **Daily Vault** offers one shared Medium seed per UTC date, a local reset time and an archive of missed dates. Keep the original date when resuming across midnight. Show **First attempt** or **Rehearsal** honestly. Share only a spoiler-free route card by user action, with no automatic posting.
4. **Keeper’s Gambit** is an optional tactical variant. Prototype it after the solo loop works. Keep it out of the tutorial and standard records.

## Strategy

### Solo decisions

**Information has value.** A Cipher guess can be good even when unlikely to win. In Practice, let a player expand “Why this guess?” to see how many candidates their last feedback eliminated. For three distinct digits there are 10 × 9 × 8 = 720 starting codes. A guess of 012 with zero exact and zero misplaced leaves 7 × 6 × 5 = 210. The player has learned something useful in one move. Count only candidates consistent with the whole history. Hide the actual answer.

**A limited resource creates an opportunity cost.** Test a single **Lens** in an optional Expedition modifier. The player can bind it to one console per run. Preview the effect before confirming. Grid previews the board after two hypothetical presses. Cipher shows the candidate count for the full history. Echo divides playback into pairs. Tiles previews two legal slides. The chosen tool lasts for that console. All basic explanations, direct hints and accessibility controls remain available without it. Mark Lens runs in their own record category.

Suppose a player expects the Lens to save 12 seconds on Grid. On Cipher it might save 30 seconds if they get stuck and zero otherwise. At a 50% chance of getting stuck, reserving it has an estimated value of 15 seconds. At 20%, that falls to 6. The break-even chance is 40%. These figures are hypothetical. If almost everyone binds the same console, rebalance the effect or remove the modifier.

### Keeper’s Gambit · an actual opponent

The puzzle boards themselves are solo decisions. This extra mode adds a second decision-maker whose best choice depends on yours. Vesper guards one of the two Easy seals in secret. You choose which to release first. A match awards zero sparks. An unguarded Grid yields two, an unguarded Cipher three. Either way both puzzles still work and both must be solved. Sparks affect only the result flourish.

| Your first release | Vesper guards Grid | Vesper guards Cipher |
|---|---:|---:|
| Grid | 0 | 2 |
| Cipher | 3 | 0 |

You maximize sparks while Vesper minimizes them. If Vesper always guards Cipher, choose Grid. If you always take the three-spark Cipher, Vesper can shut that strategy down.

- Let **q** be the probability Vesper guards Grid. Grid pays **2(1 − q)** on average and Cipher pays **3q**. They tie at **q = 0.4**.
- Let **p** be the probability the player opens Grid first. Guarding Grid allows **3(1 − p)** and guarding Cipher allows **2p**. They tie at **p = 0.6**. The equilibrium value is **1.2 sparks** per run.
- A permanently balanced random guardian gives the player little to read. For a more interesting teaching mode, announce **“Vesper has favored Grid lately”** and show the actual guard odds, such as 70% Grid. Here Cipher pays 2.1 in expectation and Grid 0.6. Let the player inspect the explanation after the reveal.
- Sample the guard before any console interaction, independently of the puzzle stream. Save it through pause and reload. Reveal after the first release, award once on completion and show the counterfactual. Never choose after observing the player.

Playtest whether people can explain their choice. If they describe an arbitrary loss, try a local two-player version where a friend secretly chooses the guard, or cut this mode. Keep the base game rewarding either way.

## Interface

### Art direction

Design the observatory as a precision instrument. Retain the steel wheel, two bolts per lock, six pillars and reflective floor. Give the metal lapis enamel insets, an engraved brass orbit around the door and a band of stars overhead. Cool light falls from an oculus. Warm light leaks through the opening only after the final release. Reserve bright effects for information.

| Token | Hex | Use |
|---|---|---|
| Midnight | `#090E22` | Deep scene, page background, text on bright buttons |
| Observatory | `#141D38` | Opaque sheets and menus |
| Lapis | `#1B294A` | Raised keys, unlit tiles and secondary surfaces |
| Moon ivory | `#FFF4DC` | Headings and primary text |
| Mist | `#BDCAE6` | Supporting copy, key outlines and sealed diamonds |
| Solar gold | `#F6D184` | Primary action, earned symbols, open padlock and completion |
| Aurora | `#57ECD5` | Active tile, live information, hover and focus ring |
| Amethyst | `#BAA4FF` | Vesper, route previews and optional discoveries |
| Ember | `#FF968B` | Recoverable error plus a clear written explanation |

On flat Observatory, Moon ivory is about **15.2:1**, Mist **10.1:1**, Amethyst **7.8:1**. Midnight on Solar gold is about **13.1:1**. These calculated pairs apply to solid fills. Check the rendered controls again after gradients, translucency and scene lighting. Put a dark scrim behind any HUD text. Use a dark outer stroke around the focus outline on bright objects.

**Type and spacing.** Try Cinzel for the wordmark and high-level discoveries, with Georgia as fallback. Use a humanist sans such as Atkinson Hyperlegible or system UI for controls and instructions. Use tabular numerals for the clock. Start body copy at 16 px with 1.5 line height. Set the title with `clamp(48px, 8vw, 112px)`. Use an 8 px layout rhythm, 16–24 px panel insets, 16 px sheet radii and restrained 1 px borders. Keep antique lettering off keypads.

### Vesper · character and icon

**Silhouette.** A rounded dark head, two ivory eyes, two curled gold antennae, faceted violet upper wings, turquoise lower wings and a gold chest plate cut through by a keyhole. The wings echo the vault’s radial geometry. The gold circle behind the mascot doubles as a dial.

| Context | Treatment |
|---|---|
| Favicon, 16–32 px | Use the keyhole cutout and two wing shapes. Drop antennae, rim ticks and shine |
| Launcher, 192 and 512 px | Center the face and keyhole on opaque Midnight. Redraw with margin for masking. Test round, square and rounded crops |
| In the hall | Hover at shoulder height beside the suggested console, outside the reticle. Fold the wings on approach and disappear from the board’s hit area |
| Puzzle help | Land near **Hint** only after a request. Keep copy short, e.g. “The corners touch fewer lights.” Never cover a tile |
| Victory | Trace the route, then settle on the last symbol. In reduced motion appear there without travelling |
| Marketing | Use an off-center vault wheel, Vesper over one spoke and a reflected constellation. Pair it with “Which sky will you unlock?” |

Keep the provided concept images as art references. Build live HTML controls, separate wing and body layers, a static reduced-motion pose and a small monochrome mark before release. No text should be baked into the game background.

### Screens and controls

| Surface | Wide viewport | Small viewport |
|---|---|---|
| Title | Left text block about 40% wide, 7–8% inset. Wheel occupies the right half | Door above, title and primary action below on a dark gradient. Keep entry visible without waiting for animation |
| Hall | Upper left shows “1 / 3 released” plus shape sockets. Upper right holds time, moves and Pause. Center dot, bottom Use prompt | Collapse metrics into Pause. Keep use and look zones separate. Respect safe insets. Don’t require landscape |
| Console | Centered dialog up to 560 px with the door still visible. Name, goal, board, feedback, actions | Bottom sheet with a visible close button and fixed action row. Allow scrolling on short screens. Use a full-height view for 5 × 5 |
| Archive | Brass chart with discovered paths and a filter by difficulty | List with symbol sequence, route name and a replay action. Offer the same information as text |
| Result | Projection left, compact result panel right | Show the sky first with a dismissible recap beneath. Keep the next route and Stay action reachable |

**Component rules**

- Give every button resting, hover, pressed, focus, busy and unavailable states. Minimum interaction target 44 × 44 CSS px. For a 320 px viewport, a five-column board with 16 px outer margins and four 8 px gaps leaves 51.2 px per tile before extra padding. Budget all nested insets.
- A sealed console carries an outlined diamond **socket**, a puzzle glyph and “Sealed.” A solved one carries a gold check and “Released.” Keep the socket visually distinct from the Cipher glyph by placing the latter inside its own numbered medallion.
- Use real buttons and a semantic dialog. Move focus to the puzzle heading, keep navigation inside while open, and restore focus to Use on close. Give a tile an accessible name such as “Row 2, column 1, lit.” Announce releases and errors once. Avoid announcing every timer tick.
- Provide a console list and a 2D door view with the same game state and finish action. Offer motion reduction, independent effects and music volume, invert Y, sensitivity and a hidden timer. Never make sound, color recognition or precise camera control mandatory.
- If touch input cancels, page visibility changes or a puzzle opens, clear the movement vector and held keys. Disable camera input under overlays. Avoid sliding the player into the hall while entering a code.

**Sound.** Unlock audio only through a user gesture. Use four distinct synthesized pitches paired with the Echo shapes. Mute ambient effects during playback. Give each release two metallic impacts and one sustained note. On completion, play the route’s notes in solve order. Provide a visual pulse for each sound.

## Engineering

### Build on the current project

Keep the existing hall while extracting testable rules from `index.html`. Use browser JavaScript modules and plain DOM overlays for the first release. A UI framework, account service and online leaderboard are outside the first milestone.

| Existing anchor in v2 | Proposed module | Responsibility |
|---|---|---|
| `LV`, `KINDS`, `NAME`, `HOW` | `config/levels.js` | Level data, rules version, puzzle names and copy |
| `press`, `nbrs`, `gen`, `slideDone`, `codeKey`, `playSeq` | `puzzles/*.js` | Pure state transitions, generation, validation, scoring and hints per family. Move playback out of the rules |
| `setPhase`, `newGame`, `solve` | `game/run.js` | One authority for legal actions, releases, timer and completion |
| `renderPlay`, `renderHUD`, `toast`, `syncMenu` | `ui/*.js` | DOM projection, input, focus and accessibility |
| `buildDynamic`, `updateWorld`, `free`, `frame` | `world/*.js` | Render, collision, effects and fallback. Read run state without awarding progress |
| `tone`, `clunk`, `buzz` | `audio/mixer.js` | Audio context, scheduling, mute and cleanup |
| `vaultBest`, snapshot boot logic | `storage/profile.js` | Versioned save, migration, recovery and records |

For the first pass preserve the 22 × 30 hall and console anchors (−6, 7), (6, 7), (−6, −5), (6, −5). Verify which axis is forward in source. Keep the documented finish boundary at z = −16.7 as a regression fixture. Require the player to be inside the doorway width with its collision fully clear. Test the threshold from both sides and at low frame rates.

### States and invariants

| State | Legal exit | Guard |
|---|---|---|
| Title / setup | Enter hall or restore | Validate saved version and required puzzle data |
| Hall | Open console, pause or enter opening sequence | Only active unsolved consoles accept puzzle input |
| Puzzle | Leave, pause or release | Validate action against the current board. Ignore stale playback and duplicate submissions |
| Releasing | Hall or opening | Commit exactly one symbol and checkpoint before animation |
| Opening | Treasury approach | All locks released. Clear collision only after the door is passable |
| Treasury approach | Result | Cross the threshold or activate the equivalent accessible entry |
| Result | Explore, replay or title | Commit discoveries and records once by run ID. Recrossing cannot grant another result |

Pause is an overlay with an explicit return state. On reload, reconstruct released bolts and lamps from the ordered list. A saved final release can resume at an open door with **Enter treasury**. A completed run returns to its recap. Never depend on a particular animation frame to write a save.

### Reproducible boards

Generate all active boards at run creation. Derive a separate deterministic random stream for each puzzle from the rules version, level, seed and puzzle ID. Use a different stream for art. Document the selected generator and store test vectors before accepting shared seeds. A player choosing Echo first must receive exactly the same Cipher as a player choosing it last.

- A Daily key can be `v3|daily|YYYY-MM-DD|medium` using UTC. Store the resolved key, generator version and initial boards. A shared link includes the version, mode, difficulty and seed only.
- Save the live board as well as its origin. Guard against invalid digits, missing tiles, impossible release lists, nonfinite numbers and incompatible schema versions. If data is newer than the loader, leave it intact and explain the problem.
- Keep local play honest about its limits. Seeds and scores in a browser are inspectable. A future ranked service would need its own rules and validation. Avoid promising cheat-proof play.

### Save contract

Start with one small versioned local profile containing settings, archive, records, exposure history and one active run per persistent mode. A single profile write can include both the completion record and the cleared run. Keep the previous valid profile as a recovery copy. Store no identity or contact details.

| Field group | Required contents |
|---|---|
| Identity | Schema and rules versions, run ID, seed, level, mode, generator version, attempt category |
| Progress | Active puzzle IDs, original and live boards, attempt history, undo data, Echo round, ordered releases, current console and phase |
| Timing | Accumulated active milliseconds, moves by puzzle, errors, undos, Guided status and timing settings |
| World | Safe position and look direction, input preferences, chosen route target |
| Optional mode state | Lens binding or hidden guard choice, revealed outcome and pending sparks |

Checkpoint accepted actions, releases, entering and leaving a console, pause, visibility loss and completion. Throttle position updates while walking. Persist elapsed time using a monotonic clock during play and accumulated milliseconds across reloads. A closed tab contributes no time.

Read legacy `vaultBest` without modifying it. Label imported results **Classic v2**. Treat `window.claude.hot` as an optional development convenience. If browser storage fails, keep the session playable and show “Progress is temporary on this device.” Never claim a save succeeded after a failed write.

### Web delivery targets

Serve the title separately from the 3D bundle. Use a static poster until the scene is ready. Pin and locally serve the renderer and fonts after checking their distribution terms. Keep the existing renderer version during extraction, then evaluate upgrades separately against a visual baseline.

Target usable title controls within 2.5 seconds on a named midrange phone and measured connection. Aim for 60 fps desktop and at least 30 fps on the test phone. Record device, browser and network profile with results. Reduce pixel ratio, reflection resolution and particles before reducing control responsiveness. Suspend rendering in a hidden tab. Offer 2D mode after graphics failure, with progress intact.

## Release plan

### Build one complete journey first

| Milestone | Deliverable | Exit test |
|---|---|---|
| 0 · Establish the baseline | Recover the HTML, record current behavior and reproduce the original open issues | Clear a full Easy game in one session, walk through the door and observe exactly one win. Repeat on a real phone |
| 1 · First Light | Title, two puzzles, Vesper’s static pose, labels, saved progress, Dawn and Dusk, 2D path | A new player can enter, solve, reload, finish and deliberately obtain the other ending without assistance from a developer |
| 2 · Full expedition | Medium and Hard, reliable Echo and Tiles, practice, all 32 path keys, hints and record categories | Pass the release checks below across all levels. Finish with sound off and keyboard only |
| 3 · Daily replay | Fixed generator, UTC seeds, archive, rehearsal and spoiler-free sharing | Two devices produce identical opening boards. An unfinished Daily survives midnight |
| 4 · Experiments | Lens and Keeper’s Gambit tested one at a time | Players can explain the decision and still enjoy the underlying puzzles. Remove weak variants before adding rooms |

### Release checks

The v2 README reports isolated headless Chromium checks for rendering, interaction, release and door passage. It explicitly leaves an uninterrupted full run, real phone controls and the revised win trigger unverified. Treat the following as acceptance criteria.

- [ ] **First Light** starts with cells 1, 2, 4, 6, 8 and 9 lit. Both 1 → 9 and 9 → 1 clear the board. Two presses of a cell restore any unsolved starting board if play remains active.
- [ ] **Cipher** preserves leading zeroes. `427` against `472` returns (1, 2). `11223` against `12111` returns (1, 2). A repeated submission event cannot score a solved lock twice.
- [ ] **Echo** rejects input during playback. A round-four mistake preserves rounds one to three. Closing and reopening cancels old events. Muted players can finish.
- [ ] **Tiles** never starts solved, keeps all 16 positions unique including the blank and rejects diagonal slides. Reverse the generation path to verify solvability.
- [ ] **Generation** checks at least 1,000 seeds per level for reproducibility, legal boards and no pre-solved locks. Include an independent solver or verified witness for Grid and Tiles.
- [ ] **Door** releases exactly 4, 6 or 8 bolts. Block premature entry, running against the door, off-axis crossings and duplicate completion. A reload during the last animation remains finishable.
- [ ] **Archive** enumerates 2, 6 and 24 distinct ordered paths. Reversed routes differ. Repeating a route never grants a second discovery. Results survive closing the browser.
- [ ] **Recovery** covers paused, active and completed games, malformed profiles, blocked storage, missing graphics, context loss, failed renderer load and blocked pointer lock.
- [ ] **Layout** works at 320 px portrait, a short landscape phone, tablet and desktop. Check zoom, safe areas, virtual keyboard, focus, screen reader announcements, reduced motion and touch cancellation.
- [ ] **Devices** include desktop Chrome, Safari and Firefox plus physical iOS Safari and Android Chrome. Record actual results separately. Never infer phone usability from a desktop resize.

### Learn from the first playtest

Begin with five first-time players. Watch silently until they finish or ask for help. Record counts and observations locally with permission. A small session identifies problems to investigate and cannot establish long-term retention.

| Question | Observe | If it fails |
|---|---|---|
| Can they start? | Time from usable title to first accepted move. Aim for at least four of five under 30 seconds | Reduce setup and clarify the nearest console |
| Did the room teach them? | After the first release, ask “What changed?” Listen for the cable, bolts or door | Make the connection visible before adding tutorial text |
| Does the ending land? | Count final releases that lead to a treasury entry without prompting | Improve the opening light, path and entry affordance |
| Do they have a plan for another run? | Ask “What would you try next?” Then observe optional replay starts and first moves | If players only mention speed, show the missing route earlier |
| Does returning feel safe? | Reload mid-run and ask the player to continue | Fix state restoration before building more content |

For a larger opt-in test, measure **second-run conversion** as players who make a move in another expedition during the same visit divided by players who finished their first expedition that visit. Separate new seeds from rehearsals. Track next-day return separately among first-time finishers with a full following day observable. Check completion, hint usage and reported frustration alongside replay. A rise in retries caused by lost progress is a defect.

**Definition of a successful first release.** Someone can enter on a phone, learn a rule by touching it, watch steel move because of their decision, close the browser, return to the same vault, and walk into a sky they made. They can point to one thing they would do differently next time.
