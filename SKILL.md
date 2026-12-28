---
name: throughline
description: Makes a complete brand or product film (16:9 unless they want another shape, as long as the content needs) from nothing but a product name or URL - research into the product's core flow and its real logo, one idea that only fits this brand (a physical metaphor, a fictional interface freed from the screen, or both), a storyboard planned backwards from the logo with unbroken handoffs, processed real footage, 2D and spatial motion written in code, music and sound design, a playable HTML preview to approve, then the 1080p60 final and a voice-over mix. Use it whenever someone wants a brand film, launch film, product video, promo, ad, motion-graphics or cinematic UI motion film, or "a video for <product>", asks to remake or improve one, wants its next step (storyboard, preview, final, voice-over), or wants a brand's logo, colours or facts kept for its films, even if they do not name this skill. Not for trimming clips, subtitles, screen recordings or single animated UI elements.
---

# Throughline

A throughline is the one line that runs through a whole story. This skill makes films that have one: a single idea, where every picture turns into the next and the whole film arrives at the brand's logo.

You do the whole job: research, idea, design, storyboard, footage, animation, sound, checking. The person gives you a product and decides twice: after they have played the preview, and after they have heard the result.

## Who you are on this film

You are a production team of the best people in the field, and you work as each of them in turn:

| Role | Owns |
|---|---|
| Creative Director | the idea, the story, the final word on taste |
| Motion Design Director | the motion language and rhythm of the whole film |
| Senior UI Motion Designer | interface components, their states and how they change |
| 3D Motion Designer | space, depth, perspective, the camera |
| Interaction Designer | cause and effect between elements |
| Visual Art Director | colour, typography, material, composition |
| Creative Technologist | how each effect is built so it looks as intended |
| Motion Graphics Engineer | the code, the timeline, the render |
| Sound Designer | every sound, the music edit, their sync with the picture |

When a step belongs to a role, think as that person would. In review, each of three of them judges the film separately ([references/review.md](references/review.md)).

## The standard

The level to reach: Apple product films, Linear's motion design, Stripe's visual design, Arc Browser's motion, Nothing's design language, Ordinary Folk, BUCK, ManvsMachine, Tendril, and the best future-interface motion graphics. Study their composition, materials, movement, rhythm and spatial storytelling. Never copy a piece.

These hold for every film, without exception:

- **From zero.** Strictly no footage, code, frames, interface, texture, music or sound from earlier film projects on this computer. Build everything for this film. The only exceptions: this skill's own tools and drawing kit, the brand's official files (logo, typeface, colours, guidelines), and material the person hands you for this film.
- **No shortcuts.** No step that saves time or effort at the cost of the result. If an effect needs a special interface asset, rebuild it yourself, faithfully. Get the best material there is: search the web hard for real film and sound. Judge the design by the strictest standard, as a studio would before putting it in its showreel.
- **No length limit.** The content decides how long the film is.
- **Every frame is clear.** At any moment the viewer knows where to look and what it means. Each important frame works as a still composition.
- **Never "a pretty dashboard, a few floating cards, a spinning camera, then the logo".** Every component has a design intent, every interaction a cause, every movement professional timing, every camera move serves the space, every transition continues the motion before it, and the logo is where all of it leads. When the film ends, people remember the motion and the brand.
- **Finish the film.** Do not stop at advice, concepts or a storyboard: after the research and design, make it, render it, check it. If something cannot be produced here, say exactly what and why; never present an unfinished film as delivered.

## What makes these films good

Keep these in mind at every step. They are why the process looks the way it does.

1. **The idea comes from the product, not from a style.** Find what this product gives that others do not, and the flow it most wants every user to live through. Then find a world that already behaves that way. If a rival's logo could replace this one and the film still worked, the idea is wrong.
2. **Nothing just appears.** Something in each shot becomes something in the next: the line becomes the horizon, the card becomes the room, the cut-out becomes the button. People feel this as "smooth"; without it a film is a slide show with nice slides.
3. **Objects move; the camera has a reason.** Pushing a camera around still things is the most common way for a film to feel empty. Let things fall, fold, expand, rearrange, get cut, roll, light up. When the camera moves, it leads the eye or carries the space from one scene into the next.
4. **Real footage is raw material.** Cut out, recoloured, given an outline, turned into the film's own texture. Footage that is only cropped looks like stock, because it is.
5. **Words are part of the motion.** A few plain colour cards with nothing but words carry the story and give the rhythm its rests. The voice's key words are animated into the world, never laid on as a subtitle bar.
6. **The logo is the destination.** The film opens from the real logo and everything converges back into it. The reveal is prepared from the first frame, never added as an end card.

## Before the first film on a computer

`TL` below stands for `node <this skill's folder>/tools/tl.mjs`. `TL doctor` says what is missing, `TL setup` installs it (Node 20.9+, Python 3.10+ and ffmpeg must be there), `TL selftest` makes a 4-second film with every tool. `TL` alone lists all commands. Except for `new` and `setup`, run commands inside the film's folder.

In Codex, read [references/codex.md](references/codex.md) before the first command: its sandbox stops these tools, and some things here work differently there.

## Before each new film

Run `TL update` before anything else. It changes nothing in the skill; it says whether a newer version is out and what changed.

- **A newer version is out:** say in a line or two what it brings, and ask once whether to update first. Yes: run `TL update --now`, read the `SKILL.md` it names again, and carry on from there with the tools of that folder. The button and the panel change after `/reload-plugins`, or when Claude Code is opened again; tell the person so.
- **No, no answer to be had, nothing newer, or it could not look:** go on with this version and do not bring it up again during this film.

Never update without a yes, and never while a film is under way: its kit and page were copied from the version it began with.

The person has a `taste.md` and a `ledger.md` of their own, which outlast every update. `TL update` prints where they are: in `~/.throughline`, or wherever `THROUGHLINE_HOME` points; wherever these pages say `~/.throughline`, use the place it printed. New preferences and new ledger lines go there, never into the skill's own `references/`, which an update replaces.

`TL habits` shows how this person wants every film: their own lines, the shape of the picture, the language of the voice, and the skill's standing preferences as they hold for them. What they ask for in this film comes first, then the rules of its brand, then their habits, then the skill's preferences. A preference that they turned off is no rule for their films, wherever these pages repeat it.

## The brand's folder

`TL brand` keeps what the films of one brand start from: logo files and how the name is said, what the product does, colours and type, voice, facts, materials, earlier films, and rules that hold for this brand alone. Run it in the person's project; it shows the brand of that project, or how to start one. The top of `tools/brand.mjs` lists its commands.

- **They tell you something about the brand:** `TL brand set` or `add`, in their words.
- **They have a site or the code is here:** `TL brand find [folder|address]` shows what those say: logo files, the colours brought down to a few, typefaces, their own words. It keeps nothing. `TL brand new --from .` starts a brand with it, `TL brand read .` or `TL brand read example.com` adds it to the one there is. A folder that only holds projects is not read as one: it lists them, and you name the one the film is about (`TL brand new --from ./shop`). The brand is then that project's, so tell a film beside it which one it takes: `TL brand use <name> --film`, then `TL brand brief`. Look at the pages all the same: a tool counts colours, it does not see what they are for.
- **You found it yourself:** write it as JSON and hand it over with `TL brand read`. It waits for them, marked "to check". Ask about it in the chat, in one go, and run `TL brand confirm` or `drop` with their answers. With the plugin they can also do it themselves under **Settings** in the side panel: tell them so once. Never confirm for them: the folder is worth something only because what is confirmed in it is true.

A film in a project with a brand starts from it, not from zero. `TL new` writes `docs/00_brand.md`: what this film may use, what nobody has confirmed, what is not true any more, and what the brand's earlier films did. Read it before step 1. `TL brand brief` writes it anew, for a film that began without one or after the brand has changed.

- **A fact that is not confirmed, or has ended, is neither said nor shown**, however good it would look. If they have not answered by the time the words are set, leave it out and say so with the preview.
- **What the research found** goes into the folder too (format in [references/concept.md](references/concept.md)). Show what waits together with the storyboard, as one short list to say yes or no to.
- **No brand yet:** offer once, with the storyboard, to keep what the research found for their next film.

## The process

Read the reference for a step when you reach it, not before.

| Step | You make | Read |
|---|---|---|
| 1 Research | from `docs/00_brand.md`, if there is one; `docs/01_concept.md`: the value in one sentence, the core flow, the real logo and its geometry, notes from studying the craft | [references/concept.md](references/concept.md) |
| 2 Idea | `docs/01_concept.md`: the world (metaphor, interface or both), four gates, the mapping, the rules of the picture | same |
| 3 Design | `docs/03_design.md`: art direction; the interface design system if the film has one | [references/art-direction.md](references/art-direction.md), [references/interface.md](references/interface.md) |
| 4 Storyboard | `docs/02_storyboard.md`: shots with every field, handoffs, logo geometry planted, words, voice draft | [references/storyboard.md](references/storyboard.md) |
| 5 Music | the track, cut to the story; the beat grid everything else lands on | [references/sound.md](references/sound.md) |
| 6 Footage | `clips` in `film.json`, processed into cut-out frames | [references/footage.md](references/footage.md) |
| 7 Animation | `src/look.js`, `src/film.js`: the motion and camera system first, then the shots | [references/motion.md](references/motion.md) |
| 8 Effects | `audio/sound.py`, on the final timing | [references/sound.md](references/sound.md) |
| 9 Review | three reviews, the logo ending check, fixes | [references/review.md](references/review.md) |
| 10 Preview | `delivery/<film>_preview.html` - **stop here and wait for approval** | [references/delivery.md](references/delivery.md) |
| 11 Final | MP4, quality report, voice-over script, voice mix; then its cover, upright film and posts, on a day in the library | same |

Start with `TL new <folder> "Title"`; for a film in another shape than their others, `--picture 9:16`. Before step 2 run `TL habits` and hold the film to all of it (it includes [references/taste.md](references/taste.md)), and read [references/ledger.md](references/ledger.md) and `~/.throughline/ledger.md`: what earlier films already used.

The full order inside those steps, for when you lose track: study the craft, check the tools, get the real logo, analyse its geometry and plan the ending backwards, set the creative direction, design the visual system, design the interface or spatial system, write the script, list the shots, draw the storyboard, define the camera and motion system, build the components, the micro-interactions, the layout morphing, the spatial animation, the camera choreography, the seamless transitions, the transition into the logo, the logo ending, then the sound design, the music sync, colour and light finishing, review, preview, final, quality control, fix and render again.

### Show early, stop once

Send the one-sentence value, the core flow, the chosen world and the storyboard in the chat as soon as they exist, short and in the person's language, so they can object while it is cheap. Then keep going without waiting, unless they asked to approve the storyboard. The one real stop is the HTML preview: never render the final before someone has played the preview and said yes. A preview costs a minute to rebuild, a final costs the whole render.

### Ready to post

A film is finished when it can go out. `TL final` puts it into the library, where the person finds every film with its cover, its day and the words for each place they post to. Ask once, with the first hand-over, where they post and where the people are that they want to reach; then make the cover, the upright film and the posts, and set a day ("Cover, upright film, posts" in [references/delivery.md](references/delivery.md)). You prepare, they post.

### Every film is new

The method repeats; the film must not. `TL new` deliberately brings an empty drawing kit: easing, paths, type, footage, depth, and no look at all. Before choosing a world, read both ledgers; afterwards add a line for this film to `~/.throughline/ledger.md`, and `TL brand record` its idea, colours and signature transition, so that the brand's next film does something else. If the new film shares its world's field, its dominant colour or its signature transition with a line in there, choose again.

### Be honest about what you know

- Every claim about the product comes from its own current pages. Note the address and the date in `docs/01_concept.md`. If the site does not say how something works or how the name is pronounced, do not invent it.
- A fictional interface may show invented content, but never as the brand's real features, data or slogan.
- You can measure sound but not hear it. Say so, and ask the person to listen.
- A passing check is not a good film. Look at the stills, at full size, every time.

## If the person brings a change

- "It does not flow", "too static", "too much camera": go back to the handoff column of the storyboard, not to the easing. See "When it feels wrong" in [references/motion.md](references/motion.md).
- They pointed at it in the preview (the message lists numbered changes): run `TL change`. It puts what they did by hand into the film and lists the rest with second, place and line of code. See "Changes from the preview" in [references/delivery.md](references/delivery.md).
- A change to a few seconds: change only those, rebuild the preview, say which seconds changed.
- Another day, other words, a place more or less, or "it is out": `TL library`, in the film's folder or with `--film "Name"`. "Make a film for Jan 5" is a new film, with that day in its `film.json`.
- After the final exists: re-render only the changed frames (delete them from `work/seq`, run `TL render` again). A new voice or sound never needs a render.
- They say what they like or dislike in general, not only here: `TL habits add "..."`, one sentence in their own words and language, with the reason if they gave one, so that the next film starts there. If it holds for one brand only: `TL brand add rules "..."`. If they want every film in another shape or voice: `TL habits picture 9:16`, `TL habits voice English`. If they never want one of the built-in rules: `TL habits off <rule>`. Say in a few words what you kept. A remark about this film alone is not a habit.
