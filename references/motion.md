# Animation

## How a film is built

`src/page.html` loads `film.json`, the kit, `look.js` and `film.js`, and calls `draw(t)` for any time `t`. The preview, the stills, the checks and the final all draw through the same code, so what you approve is what is delivered.

**The one hard rule: `draw(t)` depends on `t` and nothing else.** No `Math.random()`, no `Date`, no counters kept between frames. Frames are made out of order by several browser pages; anything that remembers the frame before will flicker in the final. Use `rnd(i)` for randomness. Caches are fine if they always hold the same thing.

`film.json`: `dur` is the length, `bpm` and `offset` the beat grid, `scripts` the order of code files (split `film.js` into several when it passes 300 lines), `fonts` (`{name, file, weight}`, files in `assets/`), `images` (name -> file, then `IM.name`), `shots` (`[label, start, name]`, the buttons under the preview), `cuts` (times of hard cuts).

The kit (`src/kit.js`, read it once, it is short):

- time: `rp(t,a,b)` 0-1, `E.*` easing, `spr` spring, `ring` wobble after a hit, `keys`, `onBeat(n)`, `pulse(t)`;
- points: `smooth`, `part` (draw a line up to a fraction), `along` (point and angle on a path), `outline` (SVG path to points), `even`, `morph`;
- things: `thing(name, x, y, f, scale, turn)` draws like `at` and gives the thing a name, so a person can click it in the preview, move it, resize it and say what should change. Name every object, panel and drawn headline they could want to point at, in their language, one name for one thing through the whole film; put `x, y` where it stands (the foot of a bottle), since it grows from there. `type`, `foot` and `art` have a name by themselves;
- drawing: `at`, `inside` (clip), `fade`, `fill`, `rect`, `circ`, `path`, `art` (use it for every picture drawn smaller than its file);
- depth: `cam` (a camera: position, yaw, pitch, field of view), `proj` (a point in space to the screen, with its scale and depth), `turn` (rotate a point), `plane` (draw anything as a flat panel in space, in true perspective);
- type: `type(text, x, y, size, {align, color, fn})`; `fn` moves each letter;
- footage: `foot`, `footFill`, `footStand`, and `frameAt(clip, t, start)` to choose the frame. Always use `frameAt`, or motion blur shows two pictures at once.

Structure `film.js` as one function per shot and one `draw(t)` that calls them. During a handoff one function draws both shots, with the travelling object shared. Put everything that belongs to this world into `look.js`: colours, materials, components, entrances.

Techniques available inside the page: Canvas 2D, SVG paths, WebGL and GLSL shaders (the footage filter in `look.js`, or your own), and procedural animation; Python and ffmpeg prepare footage and sound. If an effect needs more than the kit offers (a shader, a mesh, a physically based material, a 3D engine or a timeline library), add it for this film inside `src/` as a plain script listed in `scripts`, as long as it can be driven purely by `t`; the preview inlines every file listed there. Do not lower the design to fit the kit; find the technique that reaches it.

## Technical requirements

The build must allow, and you must check:

1. exact timeline control: every element is a function of `t`;
2. each component animated on its own;
3. layout morphing;
4. a complete camera system (`cam`, one per shot or one continuous path);
5. 2.5D and 3D transformations with correct perspective (`plane`);
6. stable text rendering;
7. good transparent materials and shadows;
8. controllable motion blur: `TL blur` measures how far things move in each frame and the final blends that many sub-frames, so everything fast is blurred like a real shutter; words meant to be read should hold still while they are read;
9. sound and picture aligned to the frame;
10. re-rendering at any time, and other aspect ratios by changing `w` and `h`;
11. no flicker and no depth-sorting errors: sort by depth every frame, never let two layers swap order without a reason;
12. reproducible results: the same `t` gives the same picture, in any browser page.

## Space and the camera

`cam()` unturned shows space exactly like the flat film: a point at z = 0 lands on its own x, y. Move things in z to give depth; move the camera only when the move tells something. `proj(V, p)` gives screen position, scale and depth for any point; `plane(V, centre, w, h, {rx, ry, rz, strips}, f)` lays a drawing in space. A panel facing the camera needs `strips: 1`; one turned 30-60 degrees needs 16-24. The frame check cannot read words on a panel drawn in strips: look at those yourself. Fake depth of field by blurring far and near layers (`c.filter = 'blur(..)'`), never the focus layer.

Camera direction, studied and used with purpose: push-in, pull-back, tracking, orbit, dolly, parallax, perspective transition, moving through objects, depth reveal, rack focus, object tracking. Every camera move leads the eye to what matters or carries the space into the next scene. Scaling the interface up and down is not a camera.

Between shots keep: the direction of movement, the camera's speed, perspective, screen position, depth relationships, matching motion. No camera jump without a reason; no random zoom transitions.

## The motion language

One consistent motion language for the whole film, written in concept.md. For each component, define its start state, end state, path, duration, easing curve, z-depth, velocity, acceleration, overshoot, follow-through and secondary motion. Between elements, define the causes: one thing moves because another did.

## Animation principles

Every important movement uses them: anticipation, ease in and ease out, overshoot, follow-through, secondary motion, stagger, momentum, acceleration and deceleration, spring motion, motion rhythm, visual hierarchy.

- **Things have weight.** They gather before they go, overshoot, settle. Enter fast and settle slowly; leave slowly and end fast. Small controls react quickly and lightly; large panels move with clear weight; the camera stays steady, smooth and exact.
- **Never one easing for everything.** Different kinds of element get different curves. Linear only where constant speed is the effect (a machine, a scrolling ticker), never as a default.
- **Nothing moves alone.** When something lands, its neighbours feel it: a wobble, a shadow, dust, the line shakes, the layout makes room.
- **Overlap.** Nothing starts or stops at the same moment as its group. The next movement starts before the last has finished; offsets of 1-3 frames between letters or pieces, set by visual hierarchy, make a group feel alive.
- **Keep speed through a handoff.** The new object starts with the direction and speed of the old one. A stop between two shots is a seam.
- **Follow the eye.** The next important thing appears where the last one ended. Motion builds the hierarchy: what moves first and most is read first.
- **Arcs, not straight lines**, for anything thrown, swung or carried.
- **Depth with a reason.** Use 3D where the idea needs space, to be turned over or lit; mix it with flat shots. Depth that is only a camera circling still things is decoration.
- **Entrances belong to the film.** Letters come out of a seam, fall off a shelf, are stamped, are typed into a field. Sliding up and fading in is the default version; avoid it.
- **No unnecessary animation.** If a movement does not cause, show or lead to something, remove it.

## Working order

1. All shots as plain blocks with correct timing, depth and handoffs. Look at the whole film as a sheet (`TL frames work/all.jpg 0:90:1.5 --w 320 --cols 10`). Fix the flow now, while everything is a rectangle.
2. The camera and motion system: the cameras, the shared components, their states and their easing.
3. The two or three hardest shots to a finished state, usually the opening, the climax and the transition into the logo. They set the level.
4. Everything else to that level. No shot may look as if it came from another film, especially not the first five seconds.
5. Detail: secondary movement, micro-interactions, materials, edges, contact shadows, colour and light finishing.

After each shot, look at stills every 0.1 s through it and at least one at full size: `TL frames work/s3.jpg 12:15:0.1`, `TL frames work/one 13.4 --w 1920`.

## When it feels wrong

| What people say | What is usually wrong | What to do |
|---|---|---|
| "It's a slide show" | handoffs missing or only overlaps | find the object that travels; redraw both shots around it |
| "It's only the camera" | still objects, moving view | lock the view, give the objects something to do |
| "3D for the sake of 3D" | depth without a reason | draw it flat, keep 3D for the moment that needs space |
| "A dashboard with floating cards" | components without causes or places | give every panel a place in space and a reason to move; chain the interactions |
| "The footage looks cheap" | it is only cropped | cut out, recolour, filter, let drawn things touch it |
| "I don't get the story" | no rests, no words alone, the flow out of order | add word cards; follow the core flow; take out one feature |
| "The beginning is weaker" | it was made first and never redone | rebuild the opening at the level of the best shot |
| "The logo just appears" | the geometry was not planted | go back to the logo table in concept.md; plant its parts earlier |
| "It's stiff" | same easing, same start times | overlap, offsets, springs, reactions |
