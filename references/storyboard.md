# Storyboard

Plan the whole film before making any of it. Write `docs/02_storyboard.md`: the script, the shot list, and a block for every shot.

## The shape of the story

Length follows the content. The film is one continuous visual story; choose the arc that suits the world and bend it as needed. Both start from the logo and end in it.

**A metaphor film:**

1. **Hook (0-5 s).** Starts from the real logo, which opens into the world with the film's most striking modern effect, at full speed and without explanation. It makes the viewer curious; it is not a logo sting that appears and is cut away.
2. **The world before.** The problem as a physical nuisance in this world. Something that worked stops, gets stuck, peels off.
3. **The turn.** One clear action solves it. The best moment for silence or black just before.
4. **What is possible now.** The core flow, step by step, each as an action in this world, each faster or bigger than the last.
5. **Many lives.** Real people, different from each other, all touched by the same thing.
6. **Orchestration.** The climax: everything shown so far, moving together in a choreographed performance on the music.
7. **Convergence and logo.** Everything folds into the logo, through the geometry planted on the way. Then one line, on pure black or one pure colour, with at least 1.5 s of rest.

**An interface film:** Emergence → Interaction → Expansion → Transformation → Orchestration → Convergence → Reveal. The viewer explores a digital space that slowly wakes up and responds with intelligence. The first part builds the interface world, the middle shows complex UI motion and spatial interaction, the later part pushes visual complexity to a climax, and at the end everything gathers and becomes the logo. Not "interface animation → sudden black → logo", but the interface itself turning into the logo.

### A reference plan for an interface film

A starting structure, timed for a 30-second film; stretch it to the content and redesign it after research, but keep the continuous story and the brand ending.

| Shot | Share | What happens | It needs |
|---|---|---|---|
| 1 Emergence | 0-7% | From a minimal digital space (or from the real logo), one refined geometric element or control appears and builds space through small changes of light, position, scale or material; other elements appear as a chain reaction. No full dashboard yet: make them curious. | minimal visual hook, a micro-interaction, depth reveal, precise easing, subtle sound |
| 2 The interface awakens | 7-17% | One module grows new layers: a card unfolds into several modules, a button makes the elements around it rearrange, the flat structure becomes a spatial composition. Every movement has a cause. | component expansion, layout animation, stagger, spring motion, responsive motion, camera push-in |
| 3 Floating dimensions | 17-27% | The camera enters a three-dimensional space made of UI. Panels sit at different depths; as the camera moves, foreground, midground and background separate in parallax. Each panel has a reasoned place, never a random scatter. | 2.5D/3D composition, parallax, depth of field, camera tracking, perspective, layered transparency, correct occlusion |
| 4 Fluid interaction | 27-40% | One continuous chain of interactions: a card is tapped, expands, its content rearranges, an option toggles, a chart changes form, the panel collapses, the interface becomes the next layout, all from its current state, without cutting. | shared element transition, layout morphing, state animation, interactive feedback, motion continuity, spring physics |
| 5 Beyond the screen | 40-53% | Panels separate, turn and unfold into spatial structures; the camera passes through layers of interface; pieces rush past in the foreground while others regroup behind. The viewer clearly feels the interface has left the screen. | spatial UI transformation, camera through objects, 3D layout choreography, depth movement, perspective transition, motion blur |
| 6 Motion orchestra | 53-67% | The climax: several components work together in one space with exact offsets: expansion, collapse, rotation, reorganisation, layout morphing, scale transitions, mask reveals, camera tracking, synchronised interaction, all on the music. Not many cards moving at once: a choreographed performance. | the full motion system at its best |
| 7 Convergence | 67-80% | The most important preparation: panels gather towards the centre, frames realign, components simplify into geometry, depth flattens into two dimensions, same-shaped elements merge, a pull-back reveals the whole. Every move serves the logo, built on its real geometry. Never clear the UI and then show the logo. | shape continuity, depth compression, camera pull-back |
| 8 Logo reveal | 80-93% | The geometry of the previous shot continues by its own motion into the real logo: a designed brand moment. | shape continuity, match motion, geometry transformation, mask reveal, precise timing, a subtle overshoot, cinematic light, transition into the brand colours, an audio impact |
| 9 Brand resolution | 93-100% | The full logo, stable, with the real wordmark and, if it suits, one minimal line written for this film (never presented as the brand's official slogan). A real visual pause; the logo is the last clear, memorable picture. | no fade to black, no change of style, no particle explosion, no extra call to action, never a separate end card |

## Every shot

The table that opens `docs/02_storyboard.md` keeps the overview: number, time, and the handoff into the next shot. Under it, one block per shot:

- **Shot and time** - number, start and end.
- **Purpose** - what this shot must make the viewer understand or feel. One sentence.
- **Composition and focus** - the framing, and where the eye is at every moment.
- **Elements** - the objects, footage or UI components on screen.
- **Camera** - its position and its movement, and why it moves.
- **Depth** - what sits in the foreground, midground and background.
- **Motion** - what moves, what causes it, and what it causes.
- **Timing** - the key moments in seconds and beats.
- **Typography and words** - what is written, and how it arrives and leaves.
- **Logo geometry** - which part of the logo is planted here, if any.
- **Handoff** - what in this shot becomes what in the next, and by what cause.
- **Sound** - what each visible contact sounds like.
- **Music** - which beat, bar, build or drop the shot lands on.
- **Voice** - the line spoken over it, if any.

## Handoffs and transitions

**The handoff is the film.** Write "the <object in this shot> becomes the <object in the next>", with the cause: it is pulled, cut, dropped, expanded, rolls over, is stamped, is followed by the camera into the next space. If you cannot fill the cell, the two shots do not belong next to each other: change the order or the shots.

Prefer: shared element transitions, shape match, match motion, camera continuity, component morphing, mask transitions, layout continuity, spatial transitions, depth transitions, object tracking, perspective match.

Do not use often: fade in and out, hard cuts, random zooms, generic swipes, glitch transitions, flash transitions. A cut is not forbidden: allow two or three in a film, each with a visual or rhythmic reason (a hit in the music and a match of shape or movement), and list their times in `cuts` in `film.json`.

Good causes: an object leaves the frame and pulls the next surface in behind it; an outline morphs into another outline; a card expands until it is the room; a cut-out person walks from one world to the next while the ground changes; a material turns over and shows its other side; something falls and lands in a new place. Use each kind once or twice, not ten times.

### One chain of cause

The whole film is one animation system, not a collection of separate animations. Plan the chain end to end, for example: a button is pressed and a card expands; the expanding card pushes the layout around it into a new arrangement; that arrangement is the space of the next scene; the camera follows one component into it; and that component is, at the end, the geometric base of the logo. Name the one element that travels through the whole film: the throughline.

### Into the logo

The transition into the logo is the most complete, most designed transition of the film. Choose its technique from the real logo: carry the components' outline, frame, geometry, negative space, colour, direction of motion or spatial arrangement into the mark. Where a direct morph would distort the logo, use a negative space reveal, a frame transformation, mask continuity, a shape match, a camera reveal, a light sweep or a spatial alignment, and keep the continuity. Never interpolate incompatible shapes into the logo, and never cross-fade two unrelated pictures to pretend it is a morph.

## Words

Between the busy passages put cards of one pure colour with only words on them: 4 to 7 in a 90-second film, 1-2.5 s each. They say the sentence the picture cannot. Not all black: use the film's colours, and vary them. Even here the words do something that suits their meaning, and the card itself arrives and leaves by a handoff.

Words on screen are short: one to five words, large, never a full sentence of copy. They support the voice, they do not repeat it. Keep them away from faces and from each other.

The voice's key words appear inside the animation as part of the world, by the rule chosen in concept.md: typed into a field, assembled from components, cut out of a material. Plan in each shot block when and how they arrive. A subtitle bar is never the answer.

Include at least two moments of **pure black** (RGB 0): usually the first and last second, often just before the turn.

## Rhythm

Choose the music before fixing times (see sound.md). Then put every entrance, impact and cut on the beat grid; with 120 bpm a beat is 0.5 s. Alternate dense and quiet passages. After about six seconds in which one thing has stayed the same (framing, density, colour, speed), change it. No shot is completely still for more than about half a second, except the final logo.

## Voice

Every film has a planned narrative and a voice-over; the person usually records it. Draft it now, because it decides how long shots last. Write the way a person talks, not the way a page reads: short, a little unfinished, with a pause, a "so", a "y'know", one small laugh where it is earned. Leave at least a third of the film without any voice. Never describe what is visible. The last line may name the product, once.

## Before you go on

- Cover the words and the voice: can you still tell the story from the pictures? Then cover the pictures: do the words alone make sense?
- Is every step of the core flow there, as an action, in order?
- Can you point to the logo geometry in the early shots?
- Does anything depend on the camera moving? Find the object that should move instead.
- Could any shot be in a film for another product? Change it.
- Is there one moment the viewer will remember? Where?
- Put tiny sketches or plain-word thumbnails of all shots in one picture and look only at shape and colour: three neighbours that look alike are a dull stretch.
