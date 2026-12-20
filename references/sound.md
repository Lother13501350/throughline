# Sound

## Music

Choose it right after the story is clear and before the times are fixed. Download five to ten tracks with a licence that allows commercial use into `audio/in/`, and measure them: `TL music audio/in/*.mp3` shows tempo, the first beat and how loud each bar is.

Look for a steady tempo (110-128 bpm gives useful beats of about half a second), clear sections with a real lift, and a character that suits the metaphor's world. You cannot hear it: decide by the numbers, by the description and by the curve, and tell the person that they should listen.

Cut the track to the story, on bar lines: the lift under the turn, a hole before it, a real ending under the logo. Set `bpm` and `offset` in `film.json` so `onBeat(n)` in the film and the music agree. Muffle the music (`low=`) or stop it when the world stops; silence is the strongest effect there is.

## Effects

`audio/sound.py` builds the whole track: music pieces plus effects made from noise and sine waves. `tlsound` has building blocks (`hit`, `tick`, `drop`, `air`, `rub`, `string`, `bell`, `grain`). They are starting points: ask what the thing on the screen would sound like, then change the numbers or write a new one.

- Every visible contact gets a sound: landing, cutting, snapping, writing. Every sound has a visible cause.
- On the frame, not before it. If a sound swells, its peak is on the frame.
- Pan it to where the thing is.
- Low hits for weight only a few times per minute, or none of them counts.
- Do this after the picture timing is final, reading the times out of `film.js`.

`TL sound` writes `audio/music.wav`, `audio/fx.wav` and `audio/film.wav` (-14 LUFS, peaks under -1 dBTP) and prints the balance per 8 seconds. Effects normally sit 4-10 dB under the music.

## Voice-over

Write the script after the preview is approved, from the real timing.

- Spoken language, in the language of the market, checked by reading it aloud: contractions, half sentences, "uh", a breath, at most two laughs in the whole film.
- Deliver it in blocks of one mood each. If the person uses a speech generator, give each block its style in **one adjective**, and the pauses in the notation their tool understands. Put each block in its own copyable code block in the chat, not in a file.
- Pauses do not need to be exact: the cut sets the time. Ask for clear gaps between phrases.
- Unsure how the name is pronounced? Ask. If it must be guessed, say so, and give a spelling that forces the sound.

When the recording arrives:

1. `TL vo-find audio/in/voice.wav` lists every phrase with its time and, with whisper installed, its words.
2. Compare with the script. Report wrong words or a swallowed name; offer only that line to record again.
3. Write `docs/vo_cuts.json`: `{"file": "audio/in/voice.wav", "cuts": [[from, to, film time, "words"], ...]}`. Film time is where the matching picture is; a phrase must end before its words leave the screen.
4. `TL vo-mix` evens out the voice, lowers the music under it and prints how clearly each phrase is heard. Under 6 dB is hard to follow: move it off the hit, or lower that effect.
5. `TL vo-join` puts it on the finished film without touching the picture.
