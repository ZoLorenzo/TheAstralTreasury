# Puzzle Vault — The Astral Treasury

## 3D web implementation plan

### The first release should answer one question

After watching the door open and discovering Dawn, will a player voluntarily walk back into the hall to find Dusk? Build that complete journey with two consoles before investing in a larger world.

### Scope and assumptions

Use the saved design README as the product brief. The v2 prototype is documented, but its HTML has not been inspected. Start with a source audit. If the prototype is unavailable, rebuild the small hall from the layout on page 2 and revise the estimate after a playable test.

Keep the first release local, single-player and playable without an account. Deploy as a static site with a real-time Three.js world, accessible HTML puzzle panels and a shared 2D fallback. Defer accounts, additional rooms and competitive services.

### What counts as a complete first build

A new visitor can enter the 3D hall, solve either lock first, refresh and resume, walk through the open door, inspect the sky and start a different route. Use a simple room until this works on a real phone.

**Reading guide** Pages 2–5 cover space and interaction. Pages 6–9 cover puzzles, replay and art. Pages 10–13 cover architecture, performance, delivery and release tests.

## 02 / Environment · Block out the observatory

*Establish the physical route before commissioning detailed models.*

Spawn (0, 13). Grid (−6, 7), Cipher (6, 7), Echo (−6, −5), Tiles (6, −5). Pillars at X ±9 and Z −9, 1 and 10. Treasury spans 16 × 9 m behind the door at Z −15.

### World coordinates and constraints

Treat one world unit as one meter during prototyping. Use Y up, the entrance at positive Z and the player looking toward negative Z. Verify scale and direction against v2. Preserve its 22 × 30 hall, four anchors and finish plane. The spawn, pillar spacing, door width and treasury depth here are proposals.

Keep a clear central aisle from spawn to door. Route each console’s inlaid cable along the floor to its matching rim socket. Inactive sockets become dark architectural insets. Remove inactive pedestals and their collision shapes together.

**Blockout test** From every console, turn toward the vault and identify its bolt pair. Walk every route without snagging on a pillar. A player outside the opening must never trigger a win.

## 03 / Arrival · Make the title part of the world

*The opening promises a place the player can actually enter.*

*Open the vault. Bring back the stars.* Primary action **Enter the vault**. Secondary action **How to play**.

### First visit

1. Serve the title, actions and a compressed still first. Render the still from the final door camera so the live scene can replace it without a jump. Give Enter keyboard focus. Offer How to play, sound, motion and 2D mode immediately.

2. Over 1.2 seconds, send one glint from Vesper to the wheel. A click skips it. Enter opens the difficulty picker over the same composition. Default to First Light with “2 locks · Grid and Cipher.” Offer Skip introduction.

3. Begin loads the hall and restores the player camera at spawn. Gate movement until collision and input are ready. Crossfade for 350 ms or cut directly for reduced motion. Never seize the pointer until a deliberate play gesture.

4. Show one input-specific prompt. Vesper follows the left cable to Grid. Leave Cipher selectable. Keep the solve clock stopped until the first board is ready to accept or present play.

### Returning player and failures

Replace the primary action with Continue, showing level and remaining locks. Confirm before replacing a run. A Daily link previews its date and difficulty without touching Expedition. Preserve the menu during loading. On failure offer Retry and Play in 2D with the same boards.

### Transition handoff

Use a dedicated title camera while the menu is visible. On Begin, fade the menu, switch to the player camera behind the fade, then enable input. Keep the reticle hidden until control transfers. For Continue, display the last safe viewpoint instead of replaying the arrival.

**Acceptance** The first control works before 3D finishes. No mandatory movie, login, audio or pointer capture. A failed 3D load must still lead to a complete playable run.

## 04 / Movement · Make navigation feel deliberate

*A player should spend attention on the puzzles and the door.*

### Controller settings to tune in the blockout

|System|Initial implementation|Acceptance test|
|---|---|---|
|Camera|Eye height 1.6 m. Vertical field of view 70°. Clamp pitch to ±80°. Start with bob and roll disabled.|Look at the highest bolt and the nearest floor cable on phone and desktop.|
|Movement|Walk 3.2 m/s, run 5 m/s. Normalize diagonal input. Use a 0.32 m collision radius and slide along walls.|No diagonal boost, tunneling or vibration against the door.|
|Controls|WASD or arrows, Shift, mouse or drag. Touch uses left stick, right drag and a separate Use action.|Two fingers can move and look. Cancelling a touch stops that axis.|
|Selection|Acquire within 2.2 m and a 35° cone. Check clear line of sight. Release beyond 2.6 m or when occluded.|No use through a pillar. Target stays stable at the edge of range.|

### A specific portrait problem

At spawn, both Easy consoles are 6 m to the side and 6 m ahead, or 45° off center. With a 70° vertical field of view, a 16:9 camera sees about 102° horizontally. A 9:16 camera sees only about 43°. The first mobile frame can hide both consoles.

Show two subtle edge symbols with distances when both targets are outside the viewport. Start the floor trails within view. Let Vesper cross into the frame before moving left. Provide a console list with a Go to action that positions the player at a validated anchor facing the chosen board.

### Movement ownership

Use a fixed simulation step with bounded substeps and swept collision against simple hall, pillar, pedestal and door colliders. Clear held inputs on blur, pause, pointer loss or modal open. A tap used to dismiss a board must never rotate the view or activate it again.

### Prompt behavior

Bind the nearest eligible console to a visible “Use · Light Grid” label. When two qualify, prefer the one closest to the reticle, then distance. A released console can show its symbol and visit history but must never accept a second solve.

**Acceptance** Complete both Easy routes with drag-only look, then touch, then keyboard-only navigation. Repeat at low frame rates and in portrait without requiring a device rotation.

## 05 / Core loop · Make a solution move steel

*The door is the main progress indicator. Keep it legible from any angle.*

0–150 ms · stamp the symbol. 150–550 ms · trace the cable. 550–900 ms · retract the bolts. At 900 ms return control unless the final opening sequence begins.

### Implement one release transaction

1. On Use, suspend walking and open the selected console. Give its dialog focus. On exit, preserve the current board, restore focus and return to the exact camera orientation.

2. Validate the move in the puzzle engine. When solved, append the console ID once, freeze that board, update the clock and checkpoint the whole run. Emit one release event carrying the run ID, console ID and release index.

3. The lamp, floor cable, rim socket, matching pair of bolts and HUD subscribe to that event. Give the two bolts slightly staggered metallic impacts. If the door is offscreen, show the matching pair in the HUD. Never rotate the player automatically.

4. After the last release, rotate the wheel, swing the door inward into a reserved clear space, then disable the blocking collider. Target 2.4 seconds for this sequence. Keep the open leaf collidable. Reduced motion snaps to the same safe state.

### Crossing and reward

Place the doorway at z = −15 with a proposed clear width of 5 m. Detect a forward segment crossing z = −16.7 inside that opening, accounting for player radius. Require all releases and a passable door. Enter treasury in 2D dispatches the equivalent validated completion action.

Write results once per run ID. Draw the constellation over the brass table, play the release notes in order and reveal the recap. Stay in the treasury dismisses the recap without restarting. Reopening results and walking back across the line award nothing.

### Spatial sound

Anchor the cable tone to the pulse and both clunks to the door. Reduce ambient hum while a board is open. Keep success legible with sound muted by pairing every impact with a visible change and a short text announcement.

**Failure test** Reload during each release stage. Reconstruct the lamp, bolts and door from saved state. A final solve must resume at a passable door even if its animation never finished.

## 06 / Puzzle engineering · Give every console a contract

*Keep gameplay deterministic and independent of frame rate, art and sound.*

|Level|Grid|Cipher|Echo|Tiles|
|---|---|---|---|---|
|Easy|3 × 3|3 distinct digits|Off|Off|
|Medium|4 × 4|4 distinct digits|6 notes · 420 ms|Off|
|Hard|5 × 5|5 digits · repeats|8 notes · 330 ms|4 × 4|

### First Light · the reference run

First Light begins with cells 1, 2, 4, 6, 8 and 9 lit. Press 1 and 9 in either order. The introductory Cipher is 427.

### Production rules

Grid. Generate by legal orthogonal presses from darkness. Reject solved starts. Solve the current board by binary elimination to suggest a valid press after any deviation. Support Undo. Measure minimum presses separately from board width.

Cipher. Keep leading zeros. Validate length and repetition before counting a submission. Count exact matches, then compare remaining digit frequencies. A secret of 11223 and guess of 12111 yield one exact and two misplaced. Keep the complete history.

Echo. Present one prefix at a time on four numbered, shaped pads with distinct tones. Add a note per successful round. Ignore input during playback. A miss restarts only the current round. Cancel scheduled cues on exit and replay that prefix when resuming.

Tiles. Start with 140 legal shuffling moves, reject solved boards and avoid immediate reversals. Retain the path for recovery. Allow only adjacent slides. Use distance estimates and observed effort to tune difficulty. Shuffle length is a weak proxy.

Expose a free rule explanation first. Confirm before a solution hint reveals an actual move or digit. Clearly mark Guided before the reveal and keep the collection reward intact.

**Shared interface** Each puzzle implements generate, apply, isSolved, hint, serialize and restore. Test them without a renderer. Reset restores the same board while retaining time and prior actions.

## 07 / Progression · Let the sky remember the route

*A run earns a visible keepsake determined by choices the player made.*

### Build the archive from ordered releases

Give Grid a star, Cipher a diamond, Echo a crescent and Tiles a split square. Use the same glyphs on consoles, sockets, HUD and ceiling. Place them at fixed asymmetric points. Draw a path, mark the start, number each node and brighten the endpoint. Reversed routes must remain distinguishable in a still image.

|Set|Paths|First reward|Example of a later reward|
|---|---|---|---|
|Easy|2|Grid then Cipher earns Dawn. Reverse it for Dusk.|Discover both to unlock sunrise enamel for Vesper.|
|Medium|6|Three symbols form a playable melody.|Three distinct paths unlock a chime ornament.|
|Hard|24|Four symbols light a crown above the table.|The first Hard clear adds a title-screen crown.|

### Implementation sequence

1. Enumerate permutations of the active puzzle IDs. Key each discovery by difficulty and full release order, independent of seed. Keep a count, a first-discovery date and an optional authored title. Use literal symbol names until bespoke titles are ready.

2. Append only on a validated solve. Award the route on treasury entry. Guided clears count. Practice stays separate. Persist completion and the archive update in the same transaction.

3. Filter undiscovered routes by the released prefix and a candidate next symbol. Show the remaining count on inspection. With one of two Echo-first Medium routes collected, “Echo first · 1 path unseen” is correct.

4. In the gold room, project the path for a short reveal, then display name, ordered symbols, time and moves. Offer a single useful next action plus Stay. Keep the archive available through the title menu and a physical table.

### Make the room worth revisiting

Use the three gold tables for the Easy, Medium and Hard collections. On approach, raise the current path in miniature above the relevant table. Interacting opens the matching archive filter with undiscovered routes adjacent to the one just completed.

**First replay** After Dawn, show “Solve Cipher first to discover Dusk.” Find Dusk creates a fresh Easy seed and marks Cipher. Grid stays usable. When the set is complete, offer Practice or a fresh expedition.

## 08 / Replay systems · Give each return a purpose

*Separate novelty, learning and mastery so the results stay meaningful.*

|Mode|Player promise|Implementation boundary|
|---|---|---|
|Expedition|Explore a new vault and discover a route.|Fresh seed, one resumable slot. Default launch mode.|
|Practice|Learn any family without starting over.|Direct board entry, unlimited guidance and no collection or timed records.|
|Rehearsal|Improve on known boards.|Reuse initial states. Keep first exposure as a baseline. Compare repeats with repeats.|
|Daily Vault|Try the same challenge as a friend.|One versioned Medium seed per UTC day. Show local reset time, keep missed days and preserve in-progress dates.|

### Records and assistance

Start timing at the first ready board, including initial Echo playback. Stop on the last solve. Include thought and walking between consoles. Exclude explicit pause, hidden tabs and forced animations that block input. Cover the board while paused.

Count accepted presses, valid submitted guesses, Echo inputs and legal slides. Track undos and mistakes separately. A direct answer hint sets Guided. Rules, captions, visual cues and alternative navigation stay available. Compare times only across matching level, seed, mode, rules, timing settings, assistance and attempt category.

### Optional experiment after launch · Keeper’s Gambit

Vesper secretly guards one Easy seal before the player moves. Releasing a guarded seal first yields zero sparks. An unguarded Grid pays two and an unguarded Cipher pays three. Both locks still open normally. Persist the guard choice through reload and reveal it at the first release. Keep sparks cosmetic.

If the chance of guarding Grid is q, expected sparks are 2(1 − q) for Grid and 3q for Cipher. They tie at 40%. Test a visible 70% Grid bias. Cipher now pays 2.1 on average against 0.6 for Grid. Ask players why they chose. Remove the experiment if the outcome feels arbitrary.

### Daily rollout

Freeze the generator version per date. Allow a user-initiated share of the date, symbols and result with no puzzle answers. Display local records as personal achievements. Defer public standings until independent result validation exists.

**Replay measure** Among first-time finishers, count how many make a move on a second expedition that visit. Split fresh seeds from rehearsals. Check voluntary replay alongside completion and frustration.

## 09 / Design system · Build a recognizable instrument

*Repeat the same shapes and materials at the scale of an icon and a room.*

Midnight #090E22 · Lapis #1B294A · Gold #F6D184 · Aurora #57ECD5 · Amethyst #BAA4FF · Ivory #FFF4DC.

### World and character production

Model the door as a hinged leaf with independent wheel, eight retractable bolts and four sockets. Name every interactive part by puzzle and side. Deliver a low-detail version with the same pivots. Use brushed steel, lapis enamel and brass inlays. Bake soft shadows and reserve warm spill from behind the door for the last release.

Build Vesper with a separate body, keyhole chest plate and four wing pivots. Author idle, guide, hint and celebration states. Keep the moth outside hit areas. For the launcher icon retain the violet and turquoise wings and luminous eyes. At 16 px reduce to wings and keyhole. Test circle and rounded-square crops.

### Screen layouts and interaction states

|Surface|Desktop|Mobile|
|---|---|---|
|Title|Serif wordmark in the left 40%. Wheel and moth on the right.|Door above the title. Keep Enter visible on short screens.|
|Hall|Lock strip upper left, metrics upper right, prompt low center.|Move metrics into Pause. Separate Use from camera drag.|
|Console|Focused dialog up to 560 px with the world behind it.|Bottom sheet, fixed actions, full-height option for 5 × 5.|
|Result|Projection left, recap right.|Show sky above a dismissible recap. Keep Stay reachable.|

Use a serif display face and 16 px system sans for instructions. Set an 8 px spacing rhythm. Design focus, pressed, unavailable and error states. Preserve at least 44 × 44 CSS px controls. Pair color with labels, icons or shapes. Supply a motion-free version and independent audio settings.

On a dialog open, focus its heading. Keep focus inside until dismissal. Use arrow-key navigation within boards, a visible focus outline and spoken tile coordinates. In 2D, expose the same console list, door status, rewards and recap.

**Handoff** Use the Vesper icon, opening, Light Grid and Dawn concept images as references. Rebuild text, buttons and indicators as live controls. Check contrast over the brightest camera angle.

## 10 / Application architecture · Keep one trustworthy run state

*The 3D hall and the accessible route must read and write the same game.*

### Suggested module boundaries

|Module|Owns|Key constraint|
|---|---|---|
|game / run|Commands, legal phases, timer, completion and records|Only the state transition function can release a lock or award a route.|
|puzzles / family|Seeded generation, rules, validation and hints|No dependency on the 3D engine, browser clock or DOM.|
|world / scene|Camera, meshes, target selection, collision and animation|Animate committed state. Never infer victory from a mesh angle.|
|ui / audio|Dialogs, HUD, focus, sound cues and 2D entry|Use the same commands across input methods. Cancel stale playback.|
|storage / profile|Schema migration, saves, records, archive and recovery|Keep the previous valid save. Protect unknown future versions.|

### Save and restore

Use JavaScript modules with a small build pipeline and a pinned, locally served Three.js dependency. Keep the prototype renderer during extraction if available. Separate any renderer upgrade from gameplay changes so visual regressions have an obvious cause.

Store a versioned local profile. Each run includes ID, rules and generator versions, seed, mode, phase, initial and current boards, move histories, release order, safe pose, elapsed time, help flags and exposure category. Persist the original Daily date and any optional guard.

Write one snapshot per accepted puzzle action, release, pause, exit and finish. Throttle walking position updates. Validate schema, puzzle contents, release uniqueness and pose on restore. Recover invalid placement at a safe anchor. Keep v2 vaultBest records labeled Classic. Never depend on host hot reload.

Derive a separate random stream for each puzzle from seed, level, rules and puzzle ID. Store reference outputs. Run the same fixtures on desktop and phone. Cosmetic randomness must never change a board.

### Integration order

Test commands against a plain text view first. Connect the console dialog next, then attach world animation and audio listeners. Use a run-specific event token so the previous vault cannot unlock a pedestal after a restart.

**Failure behavior** If persistence is unavailable, say “Progress is temporary on this device.” Keep playing in memory. If graphics fail, preserve the current phase and offer the equivalent 2D journey.

## 11 / Performance and delivery · Protect the first minute on mobile

*Set budgets in the first blockout and measure every time the art changes.*

### Proposed budgets for the first profiling pass

|Measure|Starting target|If the target slips|
|---|---|---|
|Title ready|Under 2.5 s on a named midrange phone at 10 Mbps, 80 ms latency, cold cache.|Load only the shell, font fallback and poster. Delay the renderer and audio.|
|Transfer|Up to 600 KB compressed before the title works. Up to 6 MB additional for first play.|Split distant props and reduce textures. Keep collision data in the first playable bundle.|
|Frame pacing|At least 30 fps on the test phone and 60 fps on desktop during a door reveal.|Cap pixel ratio first, then cut reflections, particles and dynamic shadows.|
|Responsiveness|Visible input response within 100 ms during normal puzzle play.|Separate UI updates from scene work. Move expensive hint calculations off the input path.|

### Measure the expensive moments

Record device, OS, viewport, browser, connection, quality tier and build ID. Profile a cold start, a complete route, simultaneous bolt and particle effects, and ten consecutive retries. Compare frame-time percentiles, draw calls and graphics memory against the blockout. Watch for rising listener and texture counts.

Reuse pillar geometry, batch static surfaces, pack material maps and keep a static reflection fallback. Dispose scene-owned buffers, materials, audio nodes and input handlers on teardown. Suspend drawing when hidden. Preload treasury detail only after the hall is usable.

### Release safely

Run deterministic tests, build production assets and deploy to a preview URL. Check deep links, missing assets, font fallback, load failure and save migration there. Publish hashed assets with a short-lived entry document. Keep the prior build deployable and preserve unrecognized saves on rollback.

Keep a test save from the previous production build. Load it on preview, complete a run and verify that the archive survives a reload. Rehearse returning to the previous build with a newer save present before approving the deployment.

**Release rule** If the new art misses the phone budget, ship the lower-detail scene. Preserve readable symbols, responsive input and the mechanical door sequence at every quality level.

## 12 / Production schedule · Build in playable milestones

*A planning estimate for one full-time developer with part-time art and QA support.*

|Stage|Work and accountable lead|Exit criterion|
|---|---|---|
|M0 · Week 1|Engineering. Recover v2, inspect dependencies, capture baseline and isolate rules. Confirm source availability.|A reproducible build or a documented rebuild estimate. Record current win and mobile issues.|
|M1 · Weeks 2–3|Engineering + 3D. Gray hall, spawn, pillars, camera, collision, console targeting, test door and touch input.|Reach both Easy consoles, fire test releases and cross the doorway once on desktop and phone.|
|M2 · Weeks 4–5|Gameplay + UI. First Light, Cipher, working title, checkpointing, 2D route, Dawn and Dusk.|Finish both orders, reload after one lock, then choose the other route from the recap.|
|M3 · Weeks 6–7|Art + engineering. Finalize the wheel, cables, lighting, Vesper, sound, responsive panels and recovery.|Run five observed sessions on the polished two-lock build. Correct navigation and comprehension issues.|
|M4 · Weeks 8–9|Gameplay. Add Echo, Tiles, practice, hint logic, all 32 route keys and records.|All levels work silently and via keyboard. Seed, save and route tests pass.|
|M5 · Weeks 10–11|QA + engineering. Profile production build, check devices, rehearse rollback and release Expedition.|All required release checks pass. Publish and monitor failures.|
|M6 · After launch|Product + gameplay. Estimate Daily after stable seed checks. Test Gambit separately.|Two devices agree on Daily. Players understand the guard choice. Keep experiments removable.|

### Dependencies and trade-offs

M1 depends on a valid coordinate system. M2 depends on stable input and release events. Art can start during M1 after pivot approval. Bind it only after M2. Expand to M4 once players can explain the first reveal. If time runs short, release the polished two-lock journey as a preview.

### First week

Days 1–2 establish the baseline and identify code to reuse. Days 3–4 produce a repeatable door test and device profile. Day 5 locks the room dimensions, names asset owners and updates the estimate.

**Estimate limits** Weeks 1–11 assume usable source, one hall and timely art support. A rebuild, custom rigging or unavailable device testing requires a revised forecast at M0. No committed launch date is implied.

## 13 / Verification · Decide whether the vault is ready

*Run the same route on every supported path and save the observed evidence.*

### Release checklist

|Test owner|Required evidence|
|---|---|
|Gameplay|Run at least 1,000 seeds per level. Check reproducibility, valid boards, solvable Grid and Tiles, duplicate Cipher digits, cancelled Echo playback and both tutorial orders.|
|World|Test 4, 6 and 8 bolts. Attempt entry while closed, mid-swing and off-axis. Cross at low frame rate, then backtrack. One completed run must produce one award.|
|Persistence|Reload during puzzle input, release, door motion and result. Try blocked storage and damaged data. Recover without duplicate awards or loss of unrelated records.|
|Interface|Finish via keyboard, touch, drag, silent Echo, reduced motion and 2D. Check focus return, screen reader announcements, zoom, 320 px portrait and short landscape.|
|Device QA|Test desktop Chrome, Safari and Firefox plus physical iOS Safari and Android Chrome. Attach build ID, device, performance trace and defect status.|

### Observed test after M3

Invite five first-time players. Observe without coaching. Time from usable title to first accepted move and first release. Aim for four of five to move within 30 seconds and release a lock within 60. Treat these as design targets for a small trial.

Ask “What changed?” after the first release and “What would you try next?” at the recap. Record who noticed the bolts, found the doorway and chose another route without prompting. If the door is missed, fix the sightline. If the next action is unclear, preview the alternate path earlier.

### Launch decision

Block release for unsolvable boards, inaccessible required controls, progress corruption, premature wins or blocked completion. With consent, count entry, first move, release, crossing, result and next start. Avoid storing answers or raw input. Separate load failures from puzzle abandonment.

### After release

Review the first week of feedback by input method. Investigate a gap between final solves and actual treasury entries before adding content. If people complete both Easy paths, interview a few about what they hoped to find in Medium.

**First task** Create the baseline build and a repeatable test from spawn to treasury. Keep that test running as the art, sound, controls and replay systems change.
