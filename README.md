# Throughline

A skill for Claude that makes a complete brand or product film, 30 to 120 seconds, from a product name: research, one visual metaphor, storyboard, processed footage, 2D motion in code, music and sound, a preview you can play in the browser, then the 1080p60 film and a voice-over mix.

It teaches a way of thinking and brings the tools for it. It brings no look: every film starts from an empty canvas, and a ledger of earlier films keeps the next one from repeating them.

[中文說明](#中文)

## Install

Needs Node 20+, Python 3.10+ and ffmpeg. Then:

```bash
git clone <this repository> ~/.claude/skills/throughline
```

```bash
node ~/.claude/skills/throughline/tools/tl.mjs setup
```

```bash
node ~/.claude/skills/throughline/tools/tl.mjs selftest
```

`setup` puts everything it downloads in `~/.throughline` (a browser only if you have none). `selftest` makes a four-second film with every tool.

Then ask Claude: *"Make a film for example.com"*.

## What you decide

You hear the idea and see the storyboard early. Claude stops once, at the preview: one HTML file that plays offline. The final is rendered only after you say yes.

## Tools

Run inside a film's folder as `node <skill>/tools/tl.mjs <command>`.

| | |
|---|---|
| `new` | a new film folder |
| `posters`, `look` | contact sheets of stock clips |
| `clips`, `track` | footage into cut-out frames; follow one object |
| `music`, `sound` | measure tempo and structure; build the soundtrack |
| `frames`, `scan` | stills; check every frame for jumps, flashes, stillness, colliding words |
| `pack`, `play` | the one-file preview; play it to the end like a viewer |
| `final` | footage, motion blur, frames, MP4, checks |
| `vo-find`, `vo-mix`, `vo-join` | place and mix a voice recording |
| `setup`, `doctor`, `selftest` | this computer |

## Tested on

| | |
|---|---|
| macOS, Apple silicon, 8 GB | all tools, with both cut-out engines |
| Linux | written for it, not tested |
| Windows | written for it, **not tested** |

On macOS cut-outs use the built-in Vision framework. Elsewhere, or with `"engine": "portable"`, they use [Robust Video Matting](https://github.com/PeterL1n/RobustVideoMatting) for people and [IS-Net](https://github.com/xuebinqin/DIS) for objects, downloaded on first use. Look at their licences before you use them in a product.

Levels, timing and pictures are measured. Nobody can measure whether music feels right: listen once before you publish.

## Make it yours

- `references/taste.md`: standing preferences. Meant to be edited.
- `references/ledger.md`: what earlier films used. Grows with every film.
- `~/.throughline/local.json`: settings for one computer, for example `{"final": "my-render-command"}` to render somewhere else.

## 中文

給 Claude 用的技能：給它一個產品名稱，它會做出一部 30 到 120 秒的完整品牌影片。流程是查資料、找一個只適合這個品牌的視覺比喻、寫分鏡、處理真實素材、用程式做 2D 動畫、配樂與音效，先給你一個能在瀏覽器播放的預覽，你同意後才輸出 1080p60 正式版，最後再混旁白。

它教的是思考方式，並附上工具，不附任何現成風格。每部片都從空白開始，並且有一份紀錄記下以前的片用過什麼，避免重複。

**安裝**：需要 Node 20 以上、Python 3.10 以上和 ffmpeg，然後執行上面三行指令。

**你要做的決定**：Claude 會先告訴你想法和分鏡，但不會停下來等。它只停一次，就是預覽。

**測試狀況**：macOS（Apple 晶片）完整測過。Linux 和 Windows 有寫支援，但**未實測**。

**改成你自己的**：偏好寫在 `references/taste.md`，用過的點子記在 `references/ledger.md`。
