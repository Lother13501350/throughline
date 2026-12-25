# Preview, final, hand-over

## Preview

`TL pack` makes one HTML file with code, footage, fonts and sound inside (about 30-80 MB). It opens with a double click, offline, in Chrome, Edge or Safari; it has play, a strip of the film to jump and mark time on, buttons for the shots and captions for the planned voice-over. For the captions, write `docs/vo.json`: `[[from, to, "words"], ...]`.

Send the file and say, briefly: that they can click anything in it to change it, and drag a box on empty space for the background, what the idea is, which choices were yours, what is not in it yet (voice-over), what you could not judge (sound by ear). Then stop.

If they want changes: change, scan, pack, and say which seconds are new.

### Changes from the preview

A click on the paused picture picks a thing, a drag on empty ground marks an area, a drag along the strip marks a stretch of time. Bigger, smaller, moved, other words and removed show at once; anything else is written down for you. The first pause lights up everything that can be picked, with its name. A change to the look of the whole film is a conversation, not a click: talk it through first. **Send to Claude** brings it here as a message; opened as a plain file, the page copies the message instead, with the JSON to save as `work/asked.json`.

1. `TL change`. What was done by hand goes into `film.json` as `"edits"` and is drawn by the kit in every still, preview and final. The rest is listed for you. The preview they looked at is kept as `work/before.html`.
2. Make each one on the list. Look at the frame first (`TL frames`), change only that thing in that shot (or everywhere, where it says so), then look again. A number they could not have meant exactly ("slower") is your judgement.
3. `TL scan`, `TL change --done 2 3`, `TL pack`. The new preview marks what changed, plays only those seconds and lays the version before beside it.

Edits belong to a thing's name and its seconds: when you rename the thing, move the shot or rework it, build the edit into the code and take its entry out of `"edits"`. For a preview that goes to somebody else, `TL pack <file> --clean` leaves the list of changes out.

## Final

Only after a clear yes. `TL final` processes the footage at full size, works out the motion blur, renders every frame, encodes 1080p60 plus a 720p copy and checks the file. On an ordinary laptop expect from 20 minutes to a few hours for 90 seconds, depending mostly on blur and footage; start it in the background and do not edit `src/` while it runs. If it stops, run it again: finished frames are kept. Free disk space needed: about 5 GB.

If the film belongs to a brand and a fact it was planned with has ended or was corrected since, `TL final` does not start and names it. Look for that fact in the pictures, the words and the voice, change them, show the preview again if anything visible changed, then `TL brand brief` and `TL final`.

Someone with a faster machine or a render server can put their own command into `~/.throughline/local.json` as `"final"`; it then runs in place of the local render. The page follows a simple contract (`__setup`, `__frame(t)`, `__blur(t)`, `DUR`), so any renderer that opens a page and takes pictures will do.

Afterwards run the check for page differences in review.md.

### Output

The master: the film's own size, 1920 x 1080 (16:9) unless `TL habits` or the person says otherwise, 60 fps, MP4 (H.264; H.265 only when asked), high bitrate, high-quality audio, no black bars, no watermark, no broken frames. `TL new` sets the size: 9:16 is 1080 x 1920, 4:5 is 1080 x 1350, 1:1 is 1080 x 1080. A film that is tall or square is composed for that frame from the storyboard on. A second ratio of the same film only when the person asks (the upright film below is another thing: it shows the wide film whole): then recompose each shot, move the components for the new frame, never crop away what matters, and keep the whole logo in frame. Change `w` and `h` in a copy of `film.json` and lay the shots out again for it.

If this computer cannot produce the MP4, say so clearly, deliver the complete source, the animation and the render steps, and never claim a film was delivered when it was not.

## Voice-over

Offer the script with the final (sound.md). When the recording is in, deliver a second file with the voice; the picture stays identical.

## Cover, upright film, posts

`TL final` puts the finished film into the library. `TL library` lists every film with its day and what is posted; the person sees the same under **Library** in the side panel, and **Open library** there opens it as a page. Posting is theirs, and nothing here posts anything. Yours is to have everything ready, so that on the day they only copy and upload.

As long as nobody has said where they post, `TL library` says so. Ask once, with the hand-over: where do you post, and where are the people you want to reach? With the answer:

1. **Places.** `TL library place "IG Reels" 22:00`, one for each. `--picture wide` where films are shown wide, `--after 1` where it follows a day later, `--asks "Title, Description"` for what that place wants to have filled in. `TL library people America/New_York` for the people to reach. The time is the one on the person's own clock; choose it for the day of those people, and say in the chat what hour it is for them. Later films take all this over by themselves, so do not ask again. They post nowhere: `TL library place none`, and the rest of this section falls away.
2. **Cover.** 1080 x 1920, designed in `src/cover.html`. It has one task: to stop a thumb among a hundred others. One strong picture of this film's world, in its colours, material and typeface, and a few words that make someone want to know, not the film's title. No template: a cover that would fit another film is wrong, like an idea that would. `TL cover [second]` makes it, with a picture of the film at that second in `#film`, and names the words that get lost. Look at it at full size, and again 120 px wide.
3. **Upright film.** `TL upright` plays the finished film in that same place, with its sound, for the places that show films upright. The film stays whole; nothing is cut off at the sides. Look at the stills of three moments. A film that is upright itself needs none.
4. **Posts.** For each place what it asks for, written into a JSON file and handed over with `TL library posts work/posts.json`: `{ "X": { "Post": "...", "First reply": "..." } }`. In the language of the people to reach, the way a person writes who made this and likes it: no slogan, no list of features. The first line decides whether anyone reads the second. Each place gets its own text, within its limits (X 280 characters, a YouTube title 100). The brand's rules and facts hold here as in the film.
5. **Day.** `TL library day 2026-12-28`: the one they named, else the next free one, which `TL library` lists. When a film is ordered for a day, write `"day": "2027-01-05"` into `film.json` as soon as you begin; it then goes into the library with it.
6. **What to look at first.** If something in the film may have changed by that day, a price, a date, a piece of news: `TL library check "Is it out yet?" --link https://...`. It stands above the posts.

Then say in two lines what is there, when it goes out, and that the next film will use the same places.

Afterwards: only the words that change go through `TL library posts` again, and the page marks them. After a new final or a voice, `TL upright` once more. When they say that it is out, `TL library posted "X"`, or `all`. A film finished before there was a library: `TL library add <its folder>`.

## Hand-over

In the folder `delivery/`: the 1080p60 film, the 720p copy, the version with voice, the cover and the upright film. The film folder holds the rest of the hand-over:

1. the final film, ready to play;
2. the storyboard (`docs/02_storyboard.md`): the full shot list with timing, camera, transitions and motion design;
3. the source: everything in `src/`, `film.json` and `audio/`, editable and able to render again;
4. the interface or motion components, in `src/look.js`, written so they can be reused;
5. the logo reveal: kept in its own function in `src/film.js`, including the transition into it, so it can be changed alone;
6. the quality report (`docs/05_qc.md`): what was checked, what was found, what was fixed.

In the chat: the files, what was checked and what was not, and that somebody should listen once from start to end.

Then finish the job:

- add this film's line to `~/.throughline/ledger.md`, in the columns of [ledger.md](ledger.md);
- give the brand what `TL final` could not know about this film: `TL brand record --idea "..." --colours "#... #..." --handoff "..."`;
- keep what they said they like or dislike in general: `TL habits add "..."`;
- delete `work/` and, after asking, the raw footage. Keep `src/`, `docs/`, `audio/`, `assets/`, `film.json`, so the film can be changed later.
