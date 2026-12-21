# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com), and versions follow
[Semantic Versioning](https://semver.org).

## [Unreleased]

### Changed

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

[Unreleased]: https://github.com/Lother13501350/throughline/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Lother13501350/throughline/releases/tag/v0.1.0
