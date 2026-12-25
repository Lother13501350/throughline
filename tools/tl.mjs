#!/usr/bin/env node
// One command for every tool:  node <skill>/tools/tl.mjs <command> [...]   (run it inside a film folder)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { TOOLS, python } from './lib/core.mjs';
const N = 'node', P = 'python', C = {
  setup: [N, 'setup.mjs', 'install what the tools need (once per computer)'], doctor: [N, 'doctor.mjs', 'check this computer, say what is missing'], selftest: [N, 'selftest.mjs', 'make a 4-second test film with every tool'],
  update: [N, 'update.mjs', '[--now]  is there a newer version? --now installs it'],
  brand: [N, 'brand.mjs', '[find|new|set|add|confirm|...]  what every film for this brand starts from'],
  library: [N, 'library.mjs', '[add|day|place|posts|posted|open|...]  every finished film: when and where it goes out, and its words'],
  habits: [N, 'habits.mjs', '[add|set|drop|picture|voice|off|on]  how this person wants every film'],
  new: [N, 'new.mjs', '<folder> ["Title"]  start a film folder'],
  posters: [P, 'posters.py', '<out.jpg> <id/name> ...  thumbnails of Pexels videos on one sheet'], look: [P, 'look.py', '<out.jpg> <video> ...  ten moments of each video'],
  clips: [P, 'clips.py', '[name ...] [--final]  footage in film.json -> cut-out frames'], track: [P, 'track.py', '<clip> <spec.json>  follow one object through a clip'],
  music: [P, 'music.py', '<track> ...  tempo, first beat, loudness, where it rises and falls'], sound: [P, 'sound.py', 'run audio/sound.py and measure the result'],
  frames: [N, 'frames.mjs', '<out.jpg|folder> <t> <a:b:step> ...  stills'], scan: [N, 'scan.mjs', '[a] [b]  every frame: jumps, stillness, text that collides'],
  pack: [N, 'pack.mjs', 'one HTML file that plays the film'], play: [N, 'play.mjs', 'watch that file to the end like a viewer, count late frames'],
  change: [N, 'change.mjs', '[--done 1 2|all]  what the person pointed at in the preview: apply it, list the rest'],
  blur: [N, 'blur.mjs', 'work out the motion blur of every frame'], render: [N, 'render.mjs', 'all frames at full size (options inside)'], encode: [N, 'encode.mjs', 'frames + sound -> MP4'], final: [N, 'final.mjs', 'clips --final, blur, render, encode, check'],
  cover: [N, 'cover.mjs', '[second]  src/cover.html with a picture of the film -> its cover, 1080 x 1920'], upright: [N, 'upright.mjs', 'the film playing on that cover -> an upright film with the same sound'],
  same: [P, 'same.py', '<frames> <frames again>  compare two renders'], qc: [P, 'qc.py', '<film.mp4>  check the finished file'],
  'vo-find': [P, 'vo_find.py', '<recording>  where every phrase starts and ends'], 'vo-mix': [P, 'vo_mix.py', 'place the voice from docs/vo_cuts.json and mix'], 'vo-join': [N, 'vo_join.mjs', 'put the voice mix on the finished film, picture untouched'],
};
const [, , cmd, ...args] = process.argv;
if (!C[cmd]) { console.log('tl <command>\n' + Object.entries(C).map(([k, v]) => `  ${k.padEnd(9)} ${v[2]}`).join('\n')); process.exit(cmd ? 2 : 0); }
const [kind, file] = C[cmd]; let exe = process.execPath;
if (kind === P) { exe = python(); if (!exe) { console.error('Python tools are not set up yet: run  tl setup'); process.exit(2); } }
else if (!['setup.mjs', 'doctor.mjs', 'new.mjs', 'update.mjs', 'brand.mjs', 'habits.mjs', 'library.mjs'].includes(file) && !fs.existsSync(path.join(TOOLS, 'node_modules/playwright-core'))) { console.error('not set up yet: run  tl setup'); process.exit(2); }
const r = spawnSync(exe, [...(kind === P ? ['-B'] : []), path.join(TOOLS, kind === P ? 'py' : '.', file), ...args], { stdio: 'inherit', env: { ...process.env, PYTHONPATH: path.join(TOOLS, 'py'), PYTHONUTF8: '1' } });
process.exit(r.status ?? 1);
