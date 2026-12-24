# Throughline

**English** · [繁體中文](README.zh-Hant.md)

[![CI](https://github.com/Lother13501350/throughline/actions/workflows/ci.yml/badge.svg)](https://github.com/Lother13501350/throughline/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> **Rather not run it yourself?** [Motiarc](https://motiarc.com/go/throughline-readme),
> from the maker of Throughline, makes the film for you. Tell it about your business; the preview of your first film is
> free. The skill itself is free and open source.

Give Claude a product name. You get a finished brand film, as long as its content needs: one idea that only fits that
product (a physical metaphor, an interface freed from the screen, or both), planned backwards from the real logo, real
footage cut out and reworked, 2D and spatial motion written in code, music and sound design, and a voice-over mix,
rendered at 1080p60.

![A kettle in a frame changes price and shape, two people drink from cups that take on the product's colour, and a grid of buyers fills the screen.](docs/film.webp)

<sub>Moments from a 90-second film made with the method this skill writes down.</sub>

It is an [Agent Skill](https://agentskills.io) for [Claude Code](https://code.claude.com): a process the agent follows
from research to delivery, and `tl`, a set of tools for what an agent cannot do by itself, such as cutting people out of
footage, finding the beat in a track, checking every frame, and rendering.

> **Throughline is before 1.0.** Until then, commands and files can change between versions. The
> [changelog](CHANGELOG.md) says how.

## Quick start

You need [Node](https://nodejs.org) 20.9 or later, [Python](https://www.python.org) 3.10 or later,
[ffmpeg](https://ffmpeg.org) and Claude Code.

**1. Install it**, once. In Claude Code, type:

```
/plugin install throughline --marketplace Lother13501350/throughline
```

Answer `y` to add the marketplace, then choose a scope. In the desktop app, where `/plugin` does not run, click **+**
next to the prompt box, then **Plugins**, **Add marketplace** with `Lother13501350/throughline`, then **Add plugin**.

It shows up as **Throughline by Motiarc**. If you search the plugin list for "throughline" instead, you may find another
author's plugin of that name, which writes design documents for code and has nothing to do with this one.

**2. Press the button.** Open Claude Code in your project. Above the prompt box is a row with a **Make** button. Press
it, and Claude reads the project (its README, interface, copy and logo files), checks the computer and installs what
the tools need, then works through the steps. The row shows the step it has reached and has a **Stop** button; in the
desktop app and VS Code a red light blinks while Claude is at work. It stops at the HTML preview: the row then has
**Open preview**, and **Make the final** once you are happy. In the desktop app the preview opens beside the chat by
itself, and again when you press the picture; elsewhere **Open preview** opens it in your browser.

**3. Point at what should change.** Click the preview to pause it on a thing: a bottle, a headline, a clip. Drag it, resize
it, retype its words, or write what you want ("heavier, like real glass"). For the background, or any spot that is not a
thing, pause and drag a box on empty space; drag along the strip under the picture for a stretch of time. The first time
you pause, everything you can click lights up with its name. Your list builds up below; **Send to Claude** hands it over, and the next preview shows what
changed, with a line you can drag between before and after. You can also just say it in the prompt box.

In a new, empty chat in the desktop app, the film begins with your first message: press **Make**, then send anything, or
say what you want from the film ("30 seconds, for teachers").

**Steps** in the row (a panel icon in the desktop app) opens a side panel with the latest still of your film and all
eleven steps. Press it again to close the panel. Once the film is finished, the row and the panel show a still of the
film itself. **Settings**, at the top of the panel, holds [your brands](#a-folder-for-each-brand)
and [your habits](#your-habits).

You can also just ask, without the button:

```
Make a brand film for https://example.com
```

The skill also starts when you ask for a launch video, a promo or an ad, or for the next step of a film already under
way.

The button needs Claude Code 2.1.287 or later and shows in the terminal, the desktop app's Code tab and the VS Code
extension. To have it in Traditional Chinese, choose that under **Habits** in the panel's settings, or set the plugin's
`language` option to `zh-Hant`.

### Updating

Before each new film, Claude looks whether a newer version is out. If there is one, it tells you what changed and asks;
it updates only if you say yes, and never in the middle of a film.

Versions up to 0.4.0 do not look yet, so update those once by hand, then open Claude Code again:

```sh
claude plugin marketplace update throughline
claude plugin update throughline@throughline
```

Both lines are needed: the first fetches the list of versions, the second installs the newest.

If you only have the desktop app, there may be no `claude` command in your terminal. Send this to Claude in the Code tab
instead, then open the app again:

```
Update my throughline plugin: run "$CLAUDE_CODE_EXECPATH" plugin marketplace update throughline, then "$CLAUDE_CODE_EXECPATH" plugin update throughline@throughline
```

If you cloned the folder instead: `git -C ~/.claude/skills/throughline pull`, then `setup` as below. If git
stops at `tools/package-lock.json`, which `setup` of 0.1.0 changed, put that file back and pull again:
`git -C ~/.claude/skills/throughline checkout tools/package-lock.json`.

To have every new version installed without being asked, open `/plugin` in the terminal, go to **Marketplaces**, choose
`throughline` and turn on auto-update. Claude Code leaves it off for plugins that are not its own.

Your own preferences, your brands and the list of your films live in `~/.throughline`, where no update touches them.

### Without the plugin

On an older Claude Code, or to work on a copy you can edit, put the skill folder in place yourself:

```sh
git clone https://github.com/Lother13501350/throughline ~/.claude/skills/throughline
node ~/.claude/skills/throughline/tools/tl.mjs setup
```

`setup` installs the tools' packages into the skill folder and a Python environment into `~/.throughline`. It
downloads a headless Chromium only if it finds no Chrome or Edge. Claude Code 2.1.287 and later read this folder as the
plugin too, button included.

`selftest` makes a four-second film with every tool and checks each result. It takes about two minutes.

```sh
node ~/.claude/skills/throughline/tools/tl.mjs selftest
```

## The whole flow

| Step | What happens | You |
|---|---|---|
| 1. Research | What the product gives that others don't, its core user flow, the real logo and its geometry | see the sentence and the flow |
| 2. Idea | A world: a metaphor, an interface beyond the screen, or both, tested against four questions | see the choice |
| 3. Design | Art direction, and a full interface design system when the film has one | |
| 4. Storyboard | Every shot with its purpose, camera, motion and beat, what becomes the next shot, and where the logo is planted | see the storyboard |
| 5. Music | A licensed track cut to the story; its beats become the timing | |
| 6. Footage | Clips cut out, recoloured and given the film's own material | |
| 7. Animation | A camera and motion system, then the film written as code, one function of time | |
| 8. Sound | Effects made for each contact on screen, by size and material | |
| 9. Review | Every frame checked by the tools; a creative, a motion and a technical review; ten checks on the logo ending | |
| 10. Preview | One HTML file that plays offline | **approve** |
| 11. Final | 1080p60 MP4, a quality report, a voice-over script, then the voice mix | listen |

The agent shows you the idea and the storyboard as soon as they exist and carries on. It stops once, at the preview: a
final costs a full render, a preview costs a minute.

The four questions of step 2:

1. With the sound off and the words covered, is the difference still clear?
2. Put a rival's logo in. It must stop working.
3. Does every step of the core flow and every main feature have an object, action or interaction in this world?
4. Does the world grow out of the logo and fold back into it?

## Films do not repeat

The skill brings a method and no look. A new film starts from an empty drawing kit: easing, paths, type, footage, depth, and
no colours, textures or transitions. [`references/ledger.md`](references/ledger.md) lists what earlier films used: field
of the metaphor, colours, signature transition. A new film may not share them, and adds its own
line to `~/.throughline/ledger.md` when it is done.

## A folder for each brand

What you tell Claude about a brand can stay for the next film. Each brand has one folder in `~/.throughline/brands`:

| Part | What it holds |
|---|---|
| Logo | the original files, and how the name is said |
| Product | what it does, for whom, what sets it apart, the steps people go through |
| Colours and type | each colour with its share of the screen, each typeface with its use |
| Voice | a sample line, the tone, the narrator |
| Facts | numbers and promises a film may state, with a last day if they end |
| Materials | real screens, photos and official footage |
| Films | what each film was about and looked like |
| Only for this brand | rules that hold for no other |

The first time you open **Settings** in the side panel, Throughline has already read your project. It shows how many colours
it found and which few it would keep, with the logo and the typefaces. Colours that appear only on warnings, and odd ones
that look like none of the few, are left out. Press a small square to keep that colour instead, then save. Nothing is kept
until you do. The product's sentence about itself comes along too and waits for you to confirm it. For another brand, press
**New brand** and paste an address such as `example.com`, or name a folder.

If the folder you opened is not one project but holds many, Throughline does not mix them into one brand. It lists them, what
you worked on last on top, and reads the one you press. **Read the whole folder as one** is there for when they do belong
together.

After that, **Settings** shows one folder per brand. Press a folder to open it and any line in it to change it; press
**Confirm** where Claude has filled something in by itself. Below the folders you choose which brand each project uses. Two
brands can be merged, a brand you no longer need can be hidden, and **Undo** takes back what you just did.

You can also tell Claude, for example "make a brand folder from our website" or "our name is said MOH-tee-ark", or run
`tl brand` yourself in the project's folder. Files can also be dropped straight into the brand's `logo`, `fonts` and `materials`
folders.

What you say holds. What Claude finds out by itself waits for you to confirm it, and never replaces what you said or
brings back what you took out. `tl brand undo` takes back the last
change to this project's brand.

Every new film in the project starts from this folder. `docs/00_brand.md` in the film says what it may use, and lists
apart from that what you have not confirmed and what has ended; the film neither says nor shows those. If a fact ends
between the preview and the final, `tl final` names it and does not start. A finished film adds itself to the brand's
list, so that the next one does something else.

A project remembers its brand, and several projects can share one. The folder is not in the project, so it does not get
into your repository, and it stays on your computer.

## Your habits

What you want in every film, whatever the brand, you say once. **Habits**, beside **Brands** in the panel's settings, keeps it:

- **Your own lines**, such as "open on the product, never on a logo". Write one and press Enter; press a line to change it.
  Under **Only** and the name of this project's brand stand the rules that hold for that brand alone.
- **Every time**: the shape of the picture (16:9, 9:16 or 1:1), the language of the voice, and the language of the buttons.
  Press the orange words to change them.
- **Built-in style**: pure black for dark scenes, sans-serif for Chinese type, no cheap sci-fi look, no prices or
  tutorials on screen, real interfaces rebuilt as they are. Press one to turn it off.

You can also just tell Claude, for example "I never want a voice-over that shouts": what you say about your films in general
goes into the same list. Without the panel, `tl habits` shows and changes everything. It is one text file,
`~/.throughline/taste.md`, which you can edit as you like.

What you ask for in one film comes before your habits, and so do the rules of its brand. A change counts for new films; one
that is under way keeps its shape.

## Tools

Run them in a film's folder as `node <skill>/tools/tl.mjs <command>`. The agent does this for you; `tl` alone lists them.

| Command | What it does |
|---|---|
| `new <folder>` | a film folder with the page, the drawing kit and empty documents; `--picture 9:16` for a tall one |
| `posters`, `look` | contact sheets, to choose footage by the second |
| `clips`, `track` | footage into cut-out frames with mask and edge distance; follow one object through a clip |
| `music`, `sound` | tempo, first beat and energy per bar; build and measure the soundtrack |
| `frames`, `scan` | stills; every frame checked for jumps, flashes, stillness and colliding words |
| `pack`, `play` | the one-file preview; play it to the end like a viewer and count late frames |
| `change` | take over what you pointed at in the preview and list what is left to make |
| `blur`, `render`, `encode`, `final` | motion blur per frame, all frames, MP4 and a 720p copy, then `qc` |
| `same`, `qc` | compare two renders; check the finished file |
| `vo-find`, `vo-mix`, `vo-join` | find phrases in a recording, place and mix them, add them to the film |
| `brand` | the folder of this project's brand: `find` (what a project or a website says about it), `new`, `read`, `set`, `add`, `confirm`, `drop`, `list`, `use`, `merge`, `hide`, `undo`; in a film, `brief` and `record` |
| `habits` | how you want every film: `add`, `set`, `drop`, `picture`, `voice`, and `off` or `on` for a rule of the built-in style |
| `setup`, `doctor`, `selftest` | install, check, test |
| `update` | is there a newer version, and what changed; `update --now` installs it |

How a film folder works:

```
film.json        length, beat grid, fonts, footage, shots
src/page.html    the one page every tool opens
src/kit.js       the drawing kit
src/look.js      this film's world: colours, materials, objects
src/film.js      draw(t): the film as a function of time
audio/sound.py   the soundtrack, built in code
docs/            what the brand allows, idea, storyboard, sources
```

## Configuration

| Where | What |
|---|---|
| [`references/taste.md`](references/taste.md) | the built-in style, for example pure black for dark scenes and 16:9. |
| [`references/ledger.md`](references/ledger.md) | what the first films used. |
| `~/.throughline/taste.md`, `ledger.md` | [your habits](#your-habits), which win over the style above, and your own films. Claude adds to them; edit them as you like. |
| `~/.throughline/brands` | [a folder for each brand](#a-folder-for-each-brand); `brand.json` in it can be edited by hand |
| `~/.throughline/local.json` | one computer's settings: `chrome`, `python`, and `final`, a command that replaces `tl final`, for example to render on another machine |
| plugin option `language` | the button's language: `en` (the default) or `zh-Hant` |
| `THROUGHLINE_HOME` | where the Python environment and models live, `~/.throughline` by default |
| `THROUGHLINE_CHROME`, `THROUGHLINE_PYTHON` | a browser or Python to use instead of the one found |
| `THROUGHLINE_MATTE=portable` | use the open cut-out models on macOS too |
| `THROUGHLINE_GPU` | browser graphics flags, for a render server with an unusual driver |
| `THROUGHLINE_UPDATES=off` | never look for a newer version |

The render page has a small contract, `window.__setup()`, `window.__frame(t)`, `window.__blur(t)` and `window.DUR`, so
any renderer that opens a page and takes pictures can render a Throughline film.

## Platforms

| | |
|---|---|
| macOS on Apple silicon | used for real films; self-test run by hand before a release |
| Linux | tested in CI |
| Windows | tested in CI, not yet used for a real film |

A 90-second final takes from 20 minutes to a few hours on a laptop, mostly depending on motion blur and footage, and
needs about 5 GB of free disk while it is made.

## What it runs, downloads and sends

Everything runs on your computer, with your own Claude Code. The plugin has no server and no account, and sends nothing
to its author: no usage figures, no film, no project files.

| When | What it does |
|---|---|
| Claude Code is open | The button's code sees the shell commands and file edits Claude makes, only to tell which step the film has reached. It keeps that in Claude Code's own state for the session. |
| You open **Settings** in the panel | `tl brand` and `tl habits` run on your computer: they read and write `~/.throughline/brands` and `~/.throughline/taste.md`, and the panel shows small copies of the pictures and clips in there. While there is no brand yet, it also reads your project's own files for logo, colours, typefaces and words; it changes none of them. |
| You read a brand from a website | Opens that address in a headless browser, or fetches the page and its stylesheets where there is none, as a visitor would. Its logo is downloaded to `~/.throughline/found`, and copied into the brand if you save it. |
| You press **Make** | It puts a written request in the prompt box and sends it to Claude, as if you had typed it. |
| You press **Send to Claude** in the preview | The page hands your list of changes to the local server on `127.0.0.1`, which writes it to the film's `work/asked.json`; the button then sends it to Claude as a message. Nothing goes to anyone else. |
| `tl setup`, once | Installs `playwright-core` and `sharp` from npm into the skill folder, and `numpy`, `scipy`, `opencv-python-headless`, `soundfile`, `certifi` and, where needed, `onnxruntime` from PyPI into `~/.throughline`. If there is no Chrome or Edge, downloads a headless Chromium from Playwright. |
| Before a new film, and in `tl doctor` | Reads this repository's version number and changelog from GitHub. Nothing about you or your project is in the request. `THROUGHLINE_UPDATES=off` stops it. |
| You say yes to an update | Runs `claude plugin marketplace update` and `claude plugin update` (or `git pull` in a cloned folder), then `tl setup`. |
| First cut-out without macOS Vision | Downloads the two [models](#third-party-models) from GitHub into `~/.throughline`. |
| Research, footage and music | Claude reads the product's website and downloads material from the sources it chooses, such as Pexels and Mixkit. `tl posters` fetches thumbnails from Pexels. Every source is written into the film's `docs/`. |
| Preview and render | A local web server on `127.0.0.1` and a headless browser read the film folder. A finished preview loads nothing from the network. |

## Limits

- The tools measure loudness, timing and pictures. Nobody can measure whether music feels right: listen to the film
  once before you publish it.
- Footage and music come from sources whose licence allows commercial use, or from you. The skill keeps a list of
  sources in each film's `docs/` and never puts it on screen.
- A brand's claims come from its own pages on the day of research. Check them again before a film goes out.

## Third-party models

On macOS, cut-outs use the system's Vision framework. Elsewhere, or with `THROUGHLINE_MATTE=portable`, the first
cut-out downloads [Robust Video Matting](https://github.com/PeterL1n/RobustVideoMatting) for people and
[IS-Net](https://github.com/xuebinqin/DIS) for objects. They are not part of this repository and come with their own
licences.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
