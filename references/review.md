# Review

The tools find faults; only looking finds weakness. Do both, in this order, and again after every fix.

## 1. Let the tools look at every frame

`TL scan` draws all frames and lists single-frame jumps, flashes, stretches that stand still, and words that collide or leave the frame. Open `work/scan.jpg` and judge each jump: a planned cut is fine; a thing that pops into existence, a footage loop point or a layer that changes order is not.

## 2. Look yourself

- The whole film on one sheet, one picture per second. Does it read as one world? Is there a dull stretch?
- Each handoff at every 0.05 s. Can you point at the object that carries it? Is there a frame where nothing is in between?
- Six to ten frames at full size, taken from the fastest and the most crowded moments. Look at cut-out edges, at text near other things, at gaps of a few pixels, at pictures squeezed out of proportion, at the logo.
- The first and last second: pure black where it should be.

## 3. Judge it against the plan

Answer in writing, honestly, per question, with the time of the weakest example:

1. Sound off: can a stranger say what is special about this product?
2. Which shot is the weakest? (There always is one. Improve it.)
3. Where does the camera move instead of the object?
4. Which piece of footage is merely cropped?
5. Where does a shot begin without a cause in the one before?
6. Does anything look like the default version: cards floating, glowing grids, letters fading up, particles?
7. Do the first five seconds reach the level of the best five?
8. Is every claim on the product's page today?
9. Does it share its look with a film in the ledger?

Fix what you found before showing it. Then one more full pass, because fixes break neighbours.

## 4. As the viewer gets it

`TL pack`, then `TL play`: it opens the file without a server, plays it to the end, and counts late frames. Under 2% late on your computer is fine; if one stretch is worse, reduce the number of footage tiles on screen or their size there.

## After the final

`TL final` ends with `TL qc`. Also make sure all browser pages agree: `TL render --out work/again --step 7`, then `TL same work/seq work/again` (use `TL final --keep`, so the frames are still there). Differences mean something in `draw(t)` remembers, or a picture is drawn far below its size without `art`. Open `work/qc/sheet.jpg` and two frames at full size.
