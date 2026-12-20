# Preview, final, hand-over

## Preview

`TL pack` makes one HTML file with code, footage, fonts and sound inside (about 30-80 MB). It opens with a double click, offline, in Chrome, Edge or Safari; it has play, a time bar, buttons for the shots and captions for the planned voice-over. For the captions, write `docs/vo.json`: `[[from, to, "words"], ...]`.

Send the file and say, briefly: what the idea is, which choices were yours, what is not in it yet (voice-over), what you could not judge (sound by ear). Then stop.

If they want changes: change, scan, pack, and say which seconds are new.

## Final

Only after a clear yes. `TL final` processes the footage at full size, works out the motion blur, renders every frame, encodes 1080p60 plus a 720p copy and checks the file. On an ordinary laptop expect from 20 minutes to a few hours for 90 seconds, depending mostly on blur and footage; start it in the background and do not edit `src/` while it runs. If it stops, run it again: finished frames are kept. Free disk space needed: about 5 GB.

Someone with a faster machine or a render server can put their own command into `~/.throughline/local.json` as `"final"`; it then runs in place of the local render. The page follows a simple contract (`__setup`, `__frame(t)`, `__blur(t)`, `DUR`), so any renderer that opens a page and takes pictures will do.

Afterwards run the check for page differences in review.md.

## Voice-over

Offer the script with the final (sound.md). When the recording is in, deliver a second file with the voice; the picture stays identical.

## Hand-over

In the folder `delivery/`: the 1080p60 film, the 720p copy, the version with voice. In the chat: the files, what was checked and what was not, and that somebody should listen once from start to end.

Then finish the job:

- add this film's line to [ledger.md](ledger.md);
- add new general preferences to [taste.md](taste.md);
- delete `work/` and, after asking, the raw footage. Keep `src/`, `docs/`, `audio/`, `assets/`, `film.json`, so the film can be changed later.
