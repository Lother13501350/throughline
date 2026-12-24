# Sound

## Music

Choose it right after the story is clear and before the times are fixed. Download five to ten tracks with a licence that allows commercial use into `audio/in/`, and measure them: `TL music audio/in/*.mp3` shows tempo, the first beat and how loud each bar is.

Look for a steady tempo (110-128 bpm gives useful beats of about half a second), clear sections with a real lift, and a character that suits the world. For an interface film the usual direction is minimal electronic, experimental technology, cinematic electronic, modern motion-design music, a premium brand-film sound. You cannot hear it: decide by the numbers, by the description and by the curve, and tell the person that they should listen.

The track needs a clear beat, a build-up, rhythmic variation, a climax and a resolution. Cut it to the story, on bar lines: the lift under the turn, a hole before it, the climax under the orchestration, and a real resolution exactly where the logo forms. Important pictures land on the kick, the snare, the bass, the beat, the drop and the transition accents. While the elements gather into the logo the music resolves the feeling too; after the logo, let the last note ring out over the visual pause. Never cut the music off at the end.

Set `bpm` and `offset` in `film.json` so `onBeat(n)` in the film and the music agree. Muffle the music (`low=`) or stop it when the world stops; silence is the strongest effect there is.

## Effects

`audio/sound.py` builds the whole track: music pieces plus effects made from noise and sine waves. `tlsound` has building blocks (`hit`, `tick`, `drop`, `air`, `rub`, `string`, `bell`, `grain`). They are starting points: ask what the thing on the screen would sound like, then change the numbers or write a new one.

- Every visible contact gets a sound: landing, cutting, snapping, writing, a click, a soft tap, a magnetic snap, glass moving, an interface expanding. Every sound has a visible cause.
- A sound tells the material, size, motion and distance of its cause: a light button gets a short, bright click; a large panel opening gets a low, restrained sound; glass elements crossing get a faint spatial shimmer. Sub bass, low impacts, whooshes, spatial transitions, ambient texture and a cinematic rise are there when the picture earns them.
- Never the same whoosh on every movement.
- The moment the logo forms gets an exact, clean, brand-like audio resolve.
- On the frame, not before it. If a sound swells, its peak is on the frame.
- Pan it to where the thing is.
- Low hits for weight only a few times per minute, or none of them counts.
- Do this after the picture timing is final, reading the times out of `film.js`.

`TL sound` writes `audio/music.wav`, `audio/fx.wav` and `audio/film.wav` (-14 LUFS, peaks under -1 dBTP) and prints the balance per 8 seconds. Effects normally sit 4-10 dB under the music.

## Voice-over

Write the script after the preview is approved, from the real timing.

- In the language that `TL habits` names. If it names none, the one they pick; propose the language of the market. Spoken language, checked by reading it aloud: contractions, half sentences, "uh", a breath, at most two laughs in the whole film.
- Deliver it in blocks of one mood each. If the person uses a speech generator, give each block its style in **one adjective**, and the pauses in the notation their tool understands. Put each block in its own copyable code block in the chat, not in a file.
- Pauses do not need to be exact: the cut sets the time. Ask for clear gaps between phrases.
- How the name is said may stand in `docs/00_brand.md`. If not, and you are unsure, ask, and keep the answer: `TL brand set say "..."`. If it must be guessed, say so, and give a spelling that forces the sound.

When the recording arrives:

1. `TL vo-find audio/in/voice.wav` lists every phrase with its time and, with whisper installed, its words.
2. Compare with the script. Report wrong words or a swallowed name; offer only that line to record again.
3. Write `docs/vo_cuts.json`: `{"file": "audio/in/voice.wav", "cuts": [[from, to, film time, "words"], ...]}`. Film time is where the matching picture is; a phrase must end before its words leave the screen.
4. `TL vo-mix` evens out the voice, lowers the music under it and prints how clearly each phrase is heard. Under 6 dB is hard to follow: move it off the hit, or lower that effect.
5. `TL vo-join` puts it on the finished film without touching the picture.
