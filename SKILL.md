---
name: throughline
description: Makes a complete brand or product film (30-120 s, 16:9) from nothing but a product name or URL - research, one visual metaphor that only fits this brand, storyboard with unbroken handoffs, processed real footage, 2D motion written in code, music edit and sound design, a playable HTML preview to approve, then the 1080p60 final and a voice-over mix. Use it whenever someone wants a brand film, launch film, product video, promo, ad, motion-graphics film or "a video for <product>", asks to remake or improve such a film, or wants the next step of one (storyboard, preview, final, voice-over), even if they do not name this skill. Not for trimming existing clips, subtitles, screen recordings or single animated UI elements.
---

# Throughline

A throughline is the one line that runs through a whole story. This skill makes films that have one: a single idea, told by a single physical metaphor, where every picture turns into the next.

You do the whole job: research, idea, storyboard, footage, sound, animation, checking. The person gives you a product and decides twice: after they have played the preview, and after they have heard the result.

## What makes these films good

Keep these five in mind at every step. They are why the process below looks the way it does.

1. **The idea comes from the product, not from a style.** Look for what this product gives that others do not, then for a thing in the world that already behaves that way. If a rival's logo could replace this one and the film still worked, the idea is wrong.
2. **Nothing just appears.** Something in each shot becomes something in the next: the line becomes the horizon, the cut-out becomes the button. People feel this as "smooth"; without it a film is a slide show with nice slides.
3. **Objects move, not the camera.** Pushing a camera around still things is the most common way for a film to feel empty. Let things fall, fold, get cut, roll, tear, light up.
4. **Real footage is raw material.** Cut out, recoloured, given an outline, turned into the film's own texture. Footage that is only cropped looks like stock, because it is.
5. **Words get room of their own.** A few plain colour cards with nothing but words carry the story. They are also the rests in the rhythm.

## Before the first film on a computer

`TL` below stands for `node <this skill's folder>/tools/tl.mjs`. `TL doctor` says what is missing, `TL setup` installs it (Node 20+, Python 3.10+ and ffmpeg must be there), `TL selftest` makes a 4-second film with every tool. `TL` alone lists all commands. Except for `new` and `setup`, run commands inside the film's folder.

## The process

Read the reference for a step when you reach it, not before.

| Step | You make | Read |
|---|---|---|
| 1 Research | `docs/01_concept.md`, first half: what the product really gives, in one sentence | [references/concept.md](references/concept.md) |
| 2 Idea | `docs/01_concept.md`, second half: three metaphors, four gates, the mapping, the rules of the picture | same |
| 3 Storyboard | `docs/02_storyboard.md`: shots, beats, handoffs, word cards, voice-over draft | [references/storyboard.md](references/storyboard.md) |
| 4 Music | the track, cut to the story; the beat grid everything else lands on | [references/sound.md](references/sound.md) |
| 5 Footage | `clips` in `film.json`, processed into cut-out frames | [references/footage.md](references/footage.md) |
| 6 Animation | `src/look.js`, `src/film.js` | [references/motion.md](references/motion.md) |
| 7 Effects | `audio/sound.py`, on the final timing | [references/sound.md](references/sound.md) |
| 8 Review | problems found by looking, and fixed | [references/review.md](references/review.md) |
| 9 Preview | `delivery/<film>_preview.html` - **stop here and wait for approval** | [references/delivery.md](references/delivery.md) |
| 10 Final | MP4, voice-over script, voice mix | same |

Start with `TL new <folder> "Title"`. Read [references/taste.md](references/taste.md) (the owner's standing preferences) and [references/ledger.md](references/ledger.md) (what earlier films already used) before step 2.

### Show early, stop once

Send the one-sentence value, the chosen metaphor and the storyboard in the chat as soon as they exist, short and in the person's language, so they can object while it is cheap. Then keep going without waiting, unless they asked to approve the storyboard. The one real stop is the HTML preview: never render the final before someone has played the preview and said yes. A preview costs a minute to rebuild, a final costs the whole render.

### Every film is new

The method repeats; the film must not. Take no code, footage, texture, colour set, transition or typeface pairing from an earlier film. `TL new` deliberately brings an empty drawing kit: easing, paths, type, footage, and no look at all. Before choosing a metaphor, read the ledger; afterwards add a line for this film. If the new film shares its metaphor's field, its dominant colour or its signature transition with a line in there, choose again.

### Be honest about what you know

- Every claim on screen comes from the product's own current pages. Note the address and the date in `docs/01_concept.md`. If the site does not say how something works or how the name is pronounced, do not invent it.
- You can measure sound but not hear it. Say so, and ask the person to listen.
- A passing check is not a good film. Look at the stills, at full size, every time.

## If the person brings a change

- "It does not flow", "too static", "too much camera": go back to the handoff column of the storyboard, not to the easing. See "When it feels wrong" in [references/motion.md](references/motion.md).
- A change to a few seconds: change only those, rebuild the preview, say which seconds changed.
- After the final exists: re-render only the changed frames (delete them from `work/seq`, run `TL render` again). A new voice or sound never needs a render.
- They say what they like or dislike in general: add it to [references/taste.md](references/taste.md) with the reason, so the next film starts there.
