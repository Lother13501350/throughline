# Review

The tools find faults; only looking finds weakness. Do both, in this order, and again after every fix. Write what you found and what you changed into `docs/05_qc.md`: it is delivered with the film.

## 1. Let the tools look at every frame

`TL scan` draws all frames and lists single-frame jumps, flashes, stretches that stand still, and words that collide or leave the frame. Open `work/scan.jpg` and judge each jump: a planned cut is fine; a thing that pops into existence, a footage loop point or a layer that changes order is not. Words drawn on panels in strips are not in the list: check them by eye.

## 2. Look yourself

- The whole film on one sheet, one picture per second. Does it read as one world? Is there a dull stretch?
- Each handoff at every 0.05 s. Can you point at the object that carries it? Is there a frame where nothing is in between?
- Six to ten frames at full size, taken from the fastest and the most crowded moments. Look at cut-out edges, at text near other things, at gaps of a few pixels, at pictures squeezed out of proportion, at the logo.
- One frame from the middle of every shot: is there exactly one focal point, and is every word readable? Would it hold as a still?
- The first and last second: pure black where it should be.
- `TL habits` and the rules in `docs/00_brand.md`, line by line: does the film keep each of them? Name the frame that breaks one, and fix it.

## 3. Three reviews

Each of three roles judges the film on its own, in writing, with the time of the weakest example for every answer.

### Creative Director

1. Is there one complete idea, and does it come from this product's core flow?
2. Is there a strong visual memory, one image people will keep? Where?
3. Is the art direction consistent from the first frame to the last?
4. Is the visual rhythm complete: build, climax, rest, resolution?
5. Does it truly show high-level motion design, clearly different from an ordinary UI demo or stock-footage ad?
6. Is it at professional portfolio level?
7. Sound off: can a stranger say what is special about this product?
8. Which shot is the weakest? (There always is one. Improve it.)
9. Do the first five seconds reach the level of the best five?
10. Is every claim on the product's page today, and none of them listed as not confirmed or not true any more in `docs/00_brand.md`? Does it share its look with a film in the ledger?

### Motion Design Director

1. Is the motion natural, with clear timing?
2. Do elements have weight and inertia?
3. Are the transitions smooth, and the space continuous between shots?
4. Is the layout morphing natural; does each component keep its identity?
5. Is the camera precise, and does every move have a reason? Where does the camera move instead of the object?
6. Where does a shot begin without a cause in the one before?
7. Is there animation that does nothing? Is anything relying on simple scaling?
8. Which piece of footage is merely cropped?
9. Does anything look like the default version: cards floating at random, glowing grids, letters fading up, particles?

### Technical review

1. Any blurry UI, broken cards, wrong transparency, inconsistent shadows?
2. Any depth-sorting errors or wrong perspective?
3. Any misplaced text, font rendering problems, fake text?
4. Any visible dropped frames or flicker?
5. Is every sound in sync with its cause?
6. Is the logo correct, from the real file, in its true proportions, in every frame where it appears?

## 4. The logo ending

The ending passes only if all ten hold:

1. The last interface or world shot and the logo reveal are visually continuous.
2. There is no sudden cut to a logo screen.
3. The logo's geometry is never distorted.
4. The logo is the brand's real file.
5. The logo and the picture's colours belong together.
6. The logo forms exactly on the music's resolution.
7. Once formed, the logo stays long enough to be recognised.
8. No animation is left unfinished at the end.
9. The last frame is a refined brand composition.
10. With the sound off, the transition into the logo is still natural and convincing.

Fix everything you found, render the affected part again and look again, before showing it. Then one more full pass, because fixes break neighbours.

## 5. As the viewer gets it

`TL pack`, then `TL play`: it opens the file without a server, plays it to the end, and counts late frames. Under 2% late on your computer is fine; if one stretch is worse, reduce the number of footage tiles on screen or their size there.

## After the final

`TL final` ends with `TL qc`. Also make sure all browser pages agree: `TL render --out work/again --step 7`, then `TL same work/seq work/again` (use `TL final --keep`, so the frames are still there). Differences mean something in `draw(t)` remembers, or a picture is drawn far below its size without `art`. Open `work/qc/sheet.jpg` and two frames at full size. If a problem shows up now, fix it and render those frames again; a problem found is never delivered.
