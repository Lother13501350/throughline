# Footage

## Finding it

Use sources whose licence allows commercial use without credit, such as Pexels for film and Mixkit for music, or the client's own material. Write every address into `docs/04_sources.md`; never on screen.

Search in a browser for the action and the feeling, not for the category: "girl hears song stops", "itchy collar", "train tunnel window". Collect far more than you need; for 20 shots look at 60-100 posters (`TL posters`), download the 30 best into `raw/`, then look at them in time with `TL look sheet.jpg raw/*.mp4` and choose seconds, not clips.

Choose footage that can be worked on:

- one clear subject, not touching the frame edge where you want to cut it out; hands and hair inside the picture;
- plain, different background; even light;
- a movement that reads within two seconds: a turn, a laugh, a jump;
- people who differ in age, place and mood, and who look as if nobody asked them to pose.

Do not take clips that an earlier film used.

## Preparing it

Add each shot to `clips` in `film.json`, then `TL clips` (or `TL clips name` for one):

```json
"dancer": { "file": "raw/123.mp4", "from": 1.0, "dur": 6.2, "matte": "person" }
```

- `matte`: `"person"` for people, `"object"` for the main thing in the picture, left out for full-frame shots. macOS uses its built-in Vision; other systems use open models. Neither is always better: in a comparison on real clips the open model for people kept a microphone that Vision turned half transparent, and its edges were calmer. On a Mac, if a cut-out disappoints, try `"engine": "portable"` on that clip (once: `TL setup --portable-matte`).
- `crop`: `[x, y, w, h]` in fractions, for small tiles; give those `"size": 448` as well, or a crowd of them will make the preview stutter. `every: 2` keeps each second frame.
- One object that the mask cannot isolate, such as the cup in a hand: draw its outline on one frame and follow it with `TL track`, look at the sheet it makes, then set `"mask": "work/track/<name>"`. This is what lets you recolour the product in someone's hand.

- Loose pieces next to the person (a bit of table, a lamp): `"keep": 1` leaves only the biggest piece, `2` the two biggest.

Look at every cut-out on a bright, flat colour before using it. A bad edge cannot be hidden by motion; choose another clip instead.

## Transforming it

Footage has to take part in the film's world. Decide per film, in the rules of the picture, what always happens to it. Ways to do it, all live in the browser:

- cut-out people standing on flat colour, with an outline in the film's own line (`ol`, `olc`);
- clothes, a product or the background recoloured; two-tone (`duo`);
- **the film's own filter**: write `window.LOOK` in `look.js`, a small GLSL function that turns the picture into the film's material (thread, paper cut, ink, tiles, chalk ...). Then let the same person change between real and material while they keep moving: that is the strongest use, because it shows the transformation instead of a treated clip;
- something drawn reacts to something filmed: the line follows the dancer's hand, the word lands on the shoulder. Read positions from `TL track`;
- frozen for a beat, cut into pieces, thrown as a paper figure, multiplied into a crowd.

What does not count: cropping, a colour grade, a slow zoom, a vignette.
