# Animation

## How a film is built

`src/page.html` loads `film.json`, the kit, `look.js` and `film.js`, and calls `draw(t)` for any time `t`. The preview, the stills, the checks and the final all draw through the same code, so what you approve is what is delivered.

**The one hard rule: `draw(t)` depends on `t` and nothing else.** No `Math.random()`, no `Date`, no counters kept between frames. Frames are made out of order by several browser pages; anything that remembers the frame before will flicker in the final. Use `rnd(i)` for randomness. Caches are fine if they always hold the same thing.

`film.json`: `dur` is the length, `bpm` and `offset` the beat grid, `scripts` the order of code files (split `film.js` into several when it passes 300 lines), `fonts` (`{name, file, weight}`, files in `assets/`), `images` (name -> file, then `IM.name`), `shots` (`[label, start, name]`, the buttons under the preview), `cuts` (times of hard cuts).

The kit (`src/kit.js`, read it once, it is short):

- time: `rp(t,a,b)` 0-1, `E.*` easing, `spr` spring, `ring` wobble after a hit, `keys`, `onBeat(n)`, `pulse(t)`;
- points: `smooth`, `part` (draw a line up to a fraction), `along` (point and angle on a path), `outline` (SVG path to points), `even`, `morph`;
- drawing: `at`, `inside` (clip), `fade`, `fill`, `rect`, `circ`, `path`, `art` (use it for every picture drawn smaller than its file);
- type: `type(text, x, y, size, {align, color, fn})`; `fn` moves each letter;
- footage: `foot`, `footFill`, `footStand`, and `frameAt(clip, t, start)` to choose the frame. Always use `frameAt`, or motion blur shows two pictures at once.

Structure `film.js` as one function per shot and one `draw(t)` that calls them. During a handoff one function draws both shots, with the travelling object shared. Put everything that belongs to this world into `look.js`: colours, materials, objects, entrances.

## Moving well

- **Things have weight.** They gather before they go, overshoot, settle. Enter fast and settle slowly; leave slowly and end fast. Linear movement only for machines.
- **Nothing moves alone.** When something lands, its neighbours feel it: a wobble, a shadow, dust, the line shakes.
- **Overlap.** The next movement starts before the last has finished. Offsets of 1-3 frames between letters or pieces make a group feel alive; equal timing makes it look mechanical.
- **Keep speed through a handoff.** The new object starts with the direction and speed of the old one. A stop between two shots is a seam.
- **Follow the eye.** The next important thing appears where the last one ended.
- **Arcs, not straight lines**, for anything thrown, swung or carried.
- **3D only when the idea needs to be turned over or lit.** Otherwise flat drawing is clearer, quicker and has more character. If you do use it, mix it with flat shots.
- **Entrances belong to the film.** Letters come out of a seam, fall off a shelf, are stamped. Sliding up and fading in is the default version; avoid it.

## Working order

1. All shots as plain blocks with correct timing and handoffs. Look at the whole film as a sheet (`TL frames work/all.jpg 0:90:1.5 --w 320 --cols 10`). Fix the flow now, while everything is a rectangle.
2. The two or three hardest shots to a finished state. They set the level.
3. Everything else to that level. No shot may look as if it came from another film, especially not the first five seconds.
4. Detail: secondary movement, textures, edges, contact shadows.

After each shot, look at stills every 0.1 s through it and at least one at full size: `TL frames work/s3.jpg 12:15:0.1`, `TL frames work/one 13.4 --w 1920`.

## When it feels wrong

| What people say | What is usually wrong | What to do |
|---|---|---|
| "It's a slide show" | handoffs missing or only overlaps | find the object that travels; redraw both shots around it |
| "It's only the camera" | still objects, moving view | lock the view, give the objects something to do |
| "3D for the sake of 3D" | depth without a reason | draw it flat, keep 3D for the moment that needs it |
| "The footage looks cheap" | it is only cropped | cut out, recolour, filter, let drawn things touch it |
| "I don't get the story" | no rests, no words alone | add word cards; take out one feature |
| "The beginning is weaker" | it was made first and never redone | rebuild the opening at the level of the best shot |
| "It's stiff" | same easing, same start times | overlap, offsets, springs, reactions |
