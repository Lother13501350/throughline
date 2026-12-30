# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com), and versions follow
[Semantic Versioning](https://semver.org).

## [Unreleased]

### Added

- [A film you can play with in your browser](https://lother13501350.github.io/try-throughline/), linked at the top of both
  READMEs: move what is in it, turn one thing into a pizza, and send your version to somebody. Nothing to install.

### Fixed

- The library in the side panel no longer jumps while you resize it. The covers you are looking at stay in sight when the wall
  goes from two to three or four in a row and back, and a panel left at the width where that happens no longer switches to and
  fro.

## [0.8.0] - 2026-12-29

### Added

- Throughline runs in Codex, as an experiment: how to install it is in the
  [README](README.md#in-codex-experimental). The skill tells Codex how to run the tools there, and the preview and the library
  say Codex where they say Claude in Claude Code. The tools pass their self-test there on a Mac; nobody has made a whole film
  with it yet. Nothing changes in Claude Code.

## [0.7.0] - 2026-12-26

### Added

- **Library**: every finished film lands there by itself, with its cover, the day it goes out and the words for each place you
  post to. The page shows what goes out next, copies each text, shows the files in their folder, and ticks off what is
  posted; another day is one press away. In the desktop app it opens beside the chat, elsewhere in your browser, and it
  runs on your computer only. The side panel has it as well, laid out the same way in the desktop app: the film that goes
  out next on the colour of its cover, and below it a wall of covers with the days that are still free. On the
  day a film goes out the row above the prompt box says so. Say once where you post, at what time, and where the people
  are you want to reach; every later film takes it over. `tl library` shows and changes all of it without the panel. It
  posts nothing by itself.
- `tl cover` makes a film's cover, 1080 x 1920, from a page that Claude designs for this film, and says which words would get
  lost on a phone. `tl upright` plays the finished film in that cover, with its sound: an upright film for the places that
  want one, with nothing cut off at the sides.

### Changed

- Once a film is finished, the main button in the row is **Open library** instead of **Open film**, and the panel no longer
  names the file's size and frame rate.

### Fixed

- On Windows, a change to a brand or to your habits could end with an error and not be kept when something else, such as the
  side panel, read the same file at that moment. It is now tried again until it is kept.

## [0.6.0] - 2026-12-25

### Added

- A folder for each brand in `~/.throughline/brands`: logo, product, colours and type, voice, facts, materials, films, and
  rules of its own. `tl brand` makes, shows and changes it. What Claude reads waits to be confirmed and never replaces what
  the person said; facts can end on a day; every change can be taken back. Projects can share a brand, two brands can be
  merged, and a film can have another brand than its project.
- A brand can be read instead of typed. The first time **Settings** opens, it shows what the project's own code says: every
  colour brought down to a few, colours that are only on warnings left out, the logo and the typefaces. Exchange any colour,
  then save. **New brand** does the same for a website or another folder. `tl brand find`, `tl brand new --from` and
  `tl brand read` with a folder or an address do it without the panel. A folder that holds many projects is not mixed into
  one brand: its projects are listed, and the one you name is read.
- A film starts from its brand. `tl new` writes `docs/00_brand.md`: what the film may use, what is not confirmed, what has
  ended, and what the earlier films did; logo and fonts are copied into the film. `tl brand brief` writes it anew.
- **Settings** in the side panel: every brand as a folder that opens. Read and change its seven parts, confirm what Claude
  filled in, choose which brand each project uses, merge and hide brands, and undo. The page follows what Claude changes
  meanwhile; a press on something that has changed since is told and not carried out.
- **Habits** in the panel's settings: write once how you want every film, and every new film keeps to it. A list in your own
  words, for every brand or for one; the shape of the picture, the language of the voice and of the buttons; and the
  built-in style, of which you can turn a rule off. It all stands in `~/.throughline/taste.md`, and `tl habits` shows and
  changes it without the panel. Lines that are already in that file show up as they are.
- Films can be tall or square: `tl new <folder> --picture 9:16`, or `tl habits picture 9:16` for every film. The preview, the
  final, its small copy, the checks and the panel follow the film's shape.
- `tl final` does not start while the film was planned with a fact that has ended or was corrected since. Once the film is
  finished it writes it into the brand; `tl brand record` adds its idea, colours and handoff.

### Changed

- A new README: three films to watch, a recording of pointing at the preview, pictures of the button and the settings, and
  answers to common questions. What used to be its long part is now a guide of its own, `docs/guide.md`, in both languages.

### Fixed

- **Stop** still works, and the row still shows that Claude is at work, after an option of the plugin is changed in the middle
  of a film.

## [0.5.0] - 2026-12-23

### Added

- Point at the preview to change the film. Click a thing on the paused picture to move it, resize it, retype its words,
  remove it, or write what should change; drag on empty ground for an area, or along the strip for a stretch of time. A
  change is for this shot or the whole film. What is done by hand shows at once and is exactly what the final draws.
- The first time a preview is paused, everything that can be clicked lights up with its name for a moment.
- **Send to Claude** in the preview: with the plugin the list arrives in the chat by itself; without it the page copies the
  message to paste.
- The next preview lists what changed, plays only those seconds, undoes any of it, and compares with the version before
  along a line you can drag. `tl pack --clean` leaves this out.
- `tl change` takes over the list: edits made by hand go into `film.json` (`"edits"`), the rest is listed with its second,
  place and line of code. `thing()` in the drawing kit names what can be pointed at. A film started with an earlier version
  has no names yet: there you can mark areas and stretches of time.
- Before each new film Claude looks for a newer version, says what changed and asks; it updates only after a yes and never
  during a film. `tl update` does the looking, `tl update --now` the updating, for the plugin and for a cloned folder.
  `tl doctor` mentions a newer version too. `THROUGHLINE_UPDATES=off` turns the looking off.
- How to update, in the README.

### Changed

- The preview's time bar is a strip of pictures from the film.
- The plugin always shows the preview from its local server, at an address no other page can guess, and the open preview
  reloads itself once it is packed again.
- Your own preferences and your films' ledger lines now go to `~/.throughline/taste.md` and `ledger.md`. In the plugin's
  folder every update would have replaced them. Lines already added there are brought over.

### Fixed

- `tl setup` no longer changes `tools/package-lock.json`, which could stop a later `git pull` in a cloned folder.

## [0.4.0] - 2026-12-23

### Changed

- The plugin names itself `motiarc-throughline` and shows as **Throughline by Motiarc**, because another author's plugin
  already has the name `throughline` in Claude's plugin directory. The install command, installed copies and their
  settings, the skill, the `tl` commands and the repository keep their names.

### Added

- An icon and the links Claude's plugin directory shows with a plugin.
- What the plugin runs, downloads and sends, in the README.

## [0.3.0] - 2026-12-22

### Added

- A Claude Code plugin, installed with one line. A button above the prompt makes a film of the project you are in, shows
  the step the film has reached, can stop it, and offers the preview and then the final when each is ready. It speaks
  English or Traditional Chinese (`language` option). Pressed in a new, empty chat, it begins with the first message.
- A side panel, opened from the same row: the latest still of the film, all eleven steps and the buttons for the moment.
- Motiarc's mark on the row and the panel, with its red light blinking while Claude is making the film.
- In the desktop app the preview opens beside the chat as soon as it is ready, and again from its picture or **Open preview**.
- `tl frames` keeps a small copy of the still it drew last (`work/now.png`), which the row and the panel show. A finished
  film shows a still of itself.

## [0.2.0] - 2026-12-21

### Added

- A second way to find a film's world: an interface freed from the screen, with its own design system and UI motion
  system (`references/interface.md`), next to the physical metaphor, and the two combined.
- `references/art-direction.md`: visual direction, colour, typography, materials with a lighting logic, composition.
- Research into the product's core user flow and the real logo's geometry; the ending is planned backwards from the logo.
- The production team's roles, the quality bar, and the rules every film keeps: from zero, no shortcuts, no length
  limit, every frame clear.
- Storyboard fields for every shot (purpose, focus, camera, depth, motion, typography, logo geometry, music) and a
  reference plan for an interface film.
- Camera, motion language and animation principles in `references/motion.md`; music and sound by material and size.
- Three reviews (creative, motion, technical), ten checks for the logo ending, and a quality report delivered with the
  film.
- Space in the drawing kit: `cam`, `proj`, `turn` and `plane`, which draws anything as a panel in true perspective.

### Changed

- The process has 11 steps: design is its own step before the storyboard.
- Films have no fixed length. Floating panels and 3D are allowed with a place in space and a reason to move.

- Node 20.9 or later is needed, as the image library now asks for it. `tl doctor` checks it.
- Updated the browser driver (playwright-core 1.66.1) and the image library (sharp 0.35.6). Rendered frames are
  identical to those of 0.1.0.

## [0.1.0] - 2026-12-21

The first release.

### Added

- The skill: a ten-step process from research to voice-over, with one stop for approval at the preview.
- References for each step: idea, storyboard, footage, animation, sound, review, delivery.
- `references/taste.md` for standing preferences and `references/ledger.md` for what earlier films used.
- `tl`, one launcher for 23 tools: footage and cut-outs, tracking, music analysis, sound design, stills, frame checks,
  the one-file HTML preview, motion blur, rendering, encoding, file checks and the voice-over mix.
- Cut-outs with macOS Vision, or with open models on any system.
- `tl selftest`: a four-second film made with every tool.

[Unreleased]: https://github.com/Lother13501350/throughline/compare/v0.8.0...HEAD
[0.8.0]: https://github.com/Lother13501350/throughline/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/Lother13501350/throughline/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/Lother13501350/throughline/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/Lother13501350/throughline/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/Lother13501350/throughline/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/Lother13501350/throughline/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Lother13501350/throughline/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Lother13501350/throughline/releases/tag/v0.1.0
