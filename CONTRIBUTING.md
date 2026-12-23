# Contributing

## Set up

You need Node 20.9 or later, Python 3.10 or later and ffmpeg.

```sh
git clone https://github.com/Lother13501350/throughline.git
cd throughline
node tools/tl.mjs setup
node tools/tl.mjs selftest
```

To try your copy in Claude Code, link it as a skill: `ln -sfn "$PWD" ~/.claude/skills/throughline`.

## Make a change

1. Branch from `main`: `feat/short-name`, `fix/short-name`, `docs/short-name`.
2. Run `node tools/tl.mjs selftest`. When you add a tool, add a step for it there, with a check of its result, not only
   of its exit code.
3. Anything that draws, renders or mixes also needs a look at, or a listen to, the result. Say in the pull request
   what you looked at.
4. Open a pull request. Its title becomes the commit message on `main`, so write it as a
   [Conventional Commit](https://www.conventionalcommits.org): `fix(clips): keep the mask apart from the colour`.

`main` only takes pull requests whose checks pass. They run on Linux and Windows. macOS is tested by hand: before a
release, and for any change to cut-outs, rendering or `setup`, run `node tools/tl.mjs selftest` and
`node tools/tl.mjs selftest --portable-matte` on a Mac.

## Rules

- **The skill teaches a method, it does not ship a look.** No textures, colour sets, transitions or shots from a
  particular film go into `template/` or the tools. A film's own look belongs in that film's `src/look.js`.
- **One page draws everything.** Stills, checks, the preview and the final all draw through `src/page.html`. A tool
  that draws in its own way would check something other than what ships.
- **`draw(t)` depends on `t` alone.** Frames are rendered out of order by several pages; see `references/motion.md`.
- **Nothing personal.** No user names, home paths, accounts or render servers in the repository. What belongs to one
  computer goes into `~/.throughline/local.json`.
- **Plain words in the skill files.** They are read by an agent and by the people it works for. Name a thing by what
  it does.

## Releases

Versions follow [Semantic Versioning](https://semver.org). The version lives in `tools/package.json`,
`.claude-plugin/plugin.json` and [CHANGELOG.md](CHANGELOG.md). Change all three together: Claude Code updates an
installed plugin only when the version in `plugin.json` changes, and CI fails when it differs from `tools/package.json`.
