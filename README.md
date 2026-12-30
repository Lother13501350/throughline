<div align="center">

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
  <img src="docs/logo-light.svg" alt="Throughline" width="400">
</picture>

<h3>Give Claude a product. Get a finished film.</h3>

An open-source skill for Claude Code that makes brand and product films from scratch:<br>
one idea only your product could have, real footage, motion written in code, music, sound, and a 1080p60 final.

<a href="https://lother13501350.github.io/try-throughline/"><img src="docs/try.webp" height="64" alt="Try it here"></a>

[![Stars](https://img.shields.io/github/stars/Lother13501350/throughline?style=flat-square&labelColor=0C0C0E&color=FF4A1C)](https://github.com/Lother13501350/throughline)
[![Release](https://img.shields.io/github/v/release/Lother13501350/throughline?style=flat-square&labelColor=0C0C0E&color=FF4A1C)](https://github.com/Lother13501350/throughline/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/Lother13501350/throughline/ci.yml?branch=main&style=flat-square&label=CI&labelColor=0C0C0E)](https://github.com/Lother13501350/throughline/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-FF4A1C?style=flat-square&labelColor=0C0C0E)](LICENSE)

**English** · [繁體中文](README.zh-Hant.md)

[Films](#made-with-throughline) · [Quick start](#quick-start) · [How it works](#how-it-works) · [Your brand](#it-remembers-your-brand) · [Library](#it-gets-every-film-ready-to-post) · [Questions](#questions) · [Guide](docs/guide.md)

<br>

<a href="#made-with-throughline"><img src="docs/hero.webp" width="880" alt="Moments from three films: a red ball knocks over the first of a row of picture tiles, a kettle pours a line that draws itself into a cup, a surfer rides inside a ball of hot glass, a hand tips a red domino, a field of tiles paints a dancer, and three shelves fill with glass bottles."></a>

</div>

<br>

```
/plugin install throughline --marketplace Lother13501350/throughline
```

Type that in Claude Code, open your project, press **Make**. Claude reads the project, finds the idea, plans the film,
builds it and stops at a preview for you. [Quick start](#quick-start) has the three steps. You use Codex? It
[runs there too](#in-codex-experimental), as an experiment.

> **Rather not run it yourself?** [Motiarc](https://motiarc.com/go/throughline-readme), from the maker of Throughline,
> makes the film for you. Tell it about your business; the preview of your first film is free.

## Made with Throughline

Click one to watch the whole film, with sound.

<table>
<tr>
<td width="33%"><a href="https://motiarc.com/works/motiarc-glass"><img src="docs/glass.webp" alt="A ball of hot orange glass is blown until it holds a woman in a café kitchen, and a mould presses it into shape."></a></td>
<td width="33%"><a href="https://motiarc.com/works/throughline"><img src="docs/dominoes.webp" alt="Tiles fall one after another; each carries the next picture of a boy in a red cape throwing up his arms."></a></td>
<td width="33%"><a href="https://motiarc.com/works/motiarc-shadow"><img src="docs/shadow.webp" alt="The price of a pink kettle changes, and it changes in the three filmed scenes above it too."></a></td>
</tr>
<tr>
<td valign="top"><b><a href="https://motiarc.com/works/motiarc-glass">The glass</a></b> · 1:12<br><sub>A film is blown like glass: while it is hot, you can still change it.</sub></td>
<td valign="top"><b><a href="https://motiarc.com/works/throughline">The dominoes</a></b> · 1:19<br><sub>Throughline's own film. Every picture knocks over the next.</sub></td>
<td valign="top"><b><a href="https://motiarc.com/works/motiarc-shadow">The shadow</a></b> · 1:30<br><sub>The product changes, and every scene that shows it changes too.</sub></td>
</tr>
</table>

The first two began with one press of **Make**. The third came before the skill, which is its method written down.

## Point at it, say it, see it change

The preview is one HTML file. Pause it on anything, click it, and say what should be different. The next version shows
up by itself, with a line you can drag between before and after.

<p><img src="docs/point.webp" width="880" alt="A recording of the preview. The film plays and is paused on a bottle. The bottle is clicked, 'make it round, like it was just blown' is typed and sent to Claude. In the next version the bottle is round, and a line is dragged across the picture to compare it with the one before."></p>

You can also drag a thing, resize it or retype its words by hand. That shows at once, and it is exactly what the final
will draw.

## Why they don't look AI-made

- **The idea fits nobody else.** Put a rival's logo in, and the film has to stop working. An idea that passes with any
  logo is thrown away before anything is drawn.
- **Every shot becomes the next one.** The film is planned backwards from your real logo, so the ending is already hidden
  in the opening.
- **Motion is code, not a roll of the dice.** The whole film is one function of time. Ask for a change and that one thing
  changes, while the rest stays as it was.
- **The people are real.** Footage is cut out, recoloured and given the film's own material, not dropped in as a clip.
- **No two look alike.** The skill brings a method and no look. It keeps a [list](references/ledger.md) of the metaphors,
  colours and transitions earlier films used, and a new film may not use them again.

## Quick start

You need [Claude Code](https://code.claude.com), [Node](https://nodejs.org) 20.9 or later,
[Python](https://www.python.org) 3.10 or later and [ffmpeg](https://ffmpeg.org). Claude checks the rest and installs it.

**1. Install it**, once. In Claude Code, type:

```
/plugin install throughline --marketplace Lother13501350/throughline
```

Answer `y` to add the marketplace, then choose a scope. In the desktop app, where `/plugin` does not run, click **+** next
to the prompt box, then **Plugins**, **Add marketplace** with `Lother13501350/throughline`, then **Add plugin**. It shows up
as **Throughline by Motiarc**.

**2. Press Make.** Open Claude Code in your project. The button is in a row above the prompt box, which shows the step
the film has reached.

<p><img src="docs/button.webp" width="740" alt="The row above the prompt box in three states: with the Make button; at step 7, animation, with a still of the film and a Stop button; and with the finished preview, Open preview and Make the final."></p>

**3. Watch the preview.** Point at what should change, as often as you like, then press **Make the final**.

No button in sight? Just ask:

```
Make a brand film for https://example.com
```

> [!NOTE]
> Throughline is before 1.0. Until then, commands and files can change between versions; the [changelog](CHANGELOG.md)
> says how. It looks for a newer version before each film and [updates only if you say yes](docs/guide.md#updating).

### In Codex (experimental)

The same skill and the same tools also run in [Codex](https://learn.chatgpt.com/docs/build-skills). The tools pass their
self-test there on a Mac; Windows and Linux have not been tried, and **nobody has made a whole film with it yet**. If you
do, [tell us how it went](https://github.com/Lother13501350/throughline/issues).

**1. Install it**, once, in a terminal, then restart Codex:

```sh
git clone https://github.com/Lother13501350/throughline.git ~/.agents/skills/throughline
node ~/.agents/skills/throughline/tools/tl.mjs setup
```

**2. Ask for a film by the skill's name.** Newer versions of Codex show the model only the names of skills, so
without the name it may not think of this one:

```
$throughline make a film of this project
```

**3. Let its tools out of the sandbox.** They draw in a headless browser, which Codex's sandbox does not let start, so Codex
asks you about these commands. To allow them for good, add this rule and restart Codex:

```sh
mkdir -p ~/.codex/rules
printf 'prefix_rule(pattern=["node","%s"],decision="allow")\n' "$HOME/.agents/skills/throughline/tools/tl.mjs" > ~/.codex/rules/throughline.rules
```

With the rule, everything `tl` does runs outside the sandbox without a question, and that includes the code Codex writes for
your film. Leave it out if you would rather be asked. Delete the file to take it back.

There is no **Make** button and no side panel in Codex: it tells you in the chat how far the film is, and gives you the
preview as a file. **Send to Codex** in the preview copies your changes for you to paste into the chat.
Your brands, habits and library are the same ones in both, as they live in `~/.throughline`.

## How it works

Throughline is an [Agent Skill](https://agentskills.io), the process Claude follows, plus `tl`, a set of tools for what an
agent cannot do by itself: cutting people out of footage, finding the beat in a track, checking every frame, rendering.

| | What happens | You |
|---|---|---|
| **Research** | What the product gives that others don't, the steps people go through, the real logo and its geometry | see it in one sentence |
| **Idea** | A world for the film: a metaphor, an interface freed from the screen, or both | see the choice |
| **Storyboard** | Every shot, what it turns into, and where the logo is planted, from the last frame back to the first | see the storyboard |
| **Making** | Music whose beats become the timing, footage reworked, motion written, a sound for every contact on screen | |
| **Review** | Every frame checked by the tools; a creative, a motion and a technical pass | |
| **Preview** | One HTML file that plays offline | **approve it, or point at what to change** |
| **Final** | 1080p60 MP4, a quality report, a voice-over script, then your voice mixed in | listen |
| **Ready to post** | A cover, an upright version and the words for each place you post to, on a day in your library | post it |

It stops once, at the preview: a preview costs a minute, a final costs a full render.
[All eleven steps](docs/guide.md#the-eleven-steps) are in the guide.

An idea has to pass four questions before anything is made:

1. With the sound off and the words covered, is the difference still clear?
2. Put a rival's logo in. Does it stop working?
3. Does every step of the product and every main feature have a thing or an action in this world?
4. Does the world grow out of the logo and fold back into it?

## It remembers your brand

Open **Settings** and Throughline has already read your project: the logo, the typefaces, and out of every colour in the
code, the few that matter. Keep them, and every film for that brand starts from there. What you want in *every* film goes
under **Habits**: say it once.

<p><img src="docs/settings.webp" width="880" alt="Three pages of the side panel: a folder for each brand and which brand each project uses; one folder open, with its logo, product and colours; and the habits, with a list in the person's own words, the shape of the picture and the languages."></p>

A website works too: press **New brand** and paste its address. What Claude finds by itself waits for you to confirm it, and
never replaces what you said. It all stays on your computer, outside your repository.
[More about brands](docs/guide.md#a-folder-for-each-brand) and [habits](docs/guide.md#your-habits).

## It gets every film ready to post

A finished film lands in your **Library** by itself. Say once where you post, and for whom. From then on every film comes
with a cover, an upright version, the words for each place, and a day.

<p><img src="docs/library.webp" width="880" alt="The library as a page: the film that goes out next on its own colour, with its cover, its day and the places it goes to; below it the next films with their covers and days, and the days that are still free."></p>

On the day, copy the words, upload the film, tick it off. Throughline posts nothing by itself and never asks for a
password. [More about the library](docs/guide.md#the-library).

## Questions

<details>
<summary><b>What does it cost?</b></summary>
<br>

The skill is free and open source. It runs in the Claude Code you already have, on your own computer, and needs no other
account or key.

</details>

<details>
<summary><b>How long does it take?</b></summary>
<br>

It works by itself until the preview. After that, a 90-second final takes from 20 minutes to a few hours to render on a
laptop, mostly depending on motion blur and footage, and needs about 5 GB of free disk meanwhile. Films are as long as
their content needs, unless you name a length.

</details>

<details>
<summary><b>Can it make vertical films?</b></summary>
<br>

Yes: 16:9, 9:16 and 1:1. Say so for one film, or choose it under **Habits** for all of them. A 16:9 film also gets an
upright version for Reels, TikTok and Shorts, which shows the whole picture inside a frame designed for that film.

</details>

<details>
<summary><b>Where does the button show?</b></summary>
<br>

In the terminal, the desktop app's Code tab and the VS Code extension, with Claude Code 2.1.287 or later. On an older
version, [clone the skill](docs/guide.md#without-the-plugin) and ask for a film in words.

</details>

<details>
<summary><b>Does it run on Windows and Linux?</b></summary>
<br>

| | |
|---|---|
| macOS on Apple silicon | used for real films; self-test run by hand before a release |
| Linux | tested in CI |
| Windows | tested in CI, not yet used for a real film |

</details>

<details>
<summary><b>Where do the footage and the music come from?</b></summary>
<br>

From sources whose licence allows commercial use, or from you. Each film keeps a list of its sources in `docs/`, and never
puts it on screen.

</details>

<details>
<summary><b>What should I check before I publish a film?</b></summary>
<br>

Listen to it once: the tools measure loudness, timing and pictures, but nobody can measure whether music feels right. And
read its claims again. They come from the brand's own pages on the day of research.

</details>

<details>
<summary><b>I found another plugin called throughline. Is that this one?</b></summary>
<br>

No. Another author's plugin of that name writes design documents for code. This one shows up as **Throughline by Motiarc**.

</details>

## What it runs, downloads and sends

Everything runs on your computer, with your own Claude Code. The plugin has no server and no account, and sends nothing
to its author: no usage figures, no film, no project files.

<details>
<summary><b>Every case, one by one</b></summary>
<br>

| When | What it does |
|---|---|
| Claude Code is open | The button's code sees the shell commands and file edits Claude makes, only to tell which step the film has reached. It keeps that in Claude Code's own state for the session. |
| You open **Settings** in the panel | `tl brand` and `tl habits` run on your computer: they read and write `~/.throughline/brands` and `~/.throughline/taste.md`, and the panel shows small copies of the pictures and clips in there. While there is no brand yet, it also reads your project's own files for logo, colours, typefaces and words; it changes none of them. |
| You open the **Library** | `tl library` runs on your computer and keeps days, places, words and covers in `~/.throughline/library`. The page comes from a local server on `127.0.0.1`, at an address only that page knows; it shows a film's files in their folder when you press them. Nothing is posted or sent anywhere. |
| You read a brand from a website | Opens that address in a headless browser, or fetches the page and its stylesheets where there is none, as a visitor would. Its logo is downloaded to `~/.throughline/found`, and copied into the brand if you save it. |
| You press **Make** | It puts a written request in the prompt box and sends it to Claude, as if you had typed it. |
| You press **Send to Claude** in the preview | The page hands your list of changes to the local server on `127.0.0.1`, which writes it to the film's `work/asked.json`; the button then sends it to Claude as a message. Nothing goes to anyone else. |
| `tl setup`, once | Installs `playwright-core` and `sharp` from npm into the skill folder, and `numpy`, `scipy`, `opencv-python-headless`, `soundfile`, `certifi` and, where needed, `onnxruntime` from PyPI into `~/.throughline`. If there is no Chrome or Edge, downloads a headless Chromium from Playwright. |
| Before a new film, and in `tl doctor` | Reads this repository's version number and changelog from GitHub. Nothing about you or your project is in the request. `THROUGHLINE_UPDATES=off` stops it. |
| You say yes to an update | Runs `claude plugin marketplace update` and `claude plugin update` (or `git pull` in a cloned folder), then `tl setup`. |
| First cut-out without macOS Vision | Downloads the two [models](docs/guide.md#third-party-models) from GitHub into `~/.throughline`. |
| Research, footage and music | Claude reads the product's website and downloads material from the sources it chooses, such as Pexels and Mixkit. `tl posters` fetches thumbnails from Pexels. Every source is written into the film's `docs/`. |
| Preview and render | A local web server on `127.0.0.1` and a headless browser read the film folder. A finished preview loads nothing from the network. |

</details>

## Contributing

Ideas, bugs and pull requests are welcome: start with [CONTRIBUTING.md](CONTRIBUTING.md). Security reports go to
[SECURITY.md](SECURITY.md).

Made a film with it? [Open an issue](https://github.com/Lother13501350/throughline/issues) and show it. And if you would like
more people to find this, a star helps.

## License

[MIT](LICENSE)
