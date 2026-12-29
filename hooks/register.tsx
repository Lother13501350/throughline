// The button above the prompt: one press asks Claude to make a film of the project the
// session is in, and the row then follows the skill's eleven steps from what Claude does
// (the tl commands it runs, the film documents it writes), up to the preview and the film.
// Once a film is done it is in the library, and on the day it goes out the row says so.
// A side panel shows the same film larger: its latest frame and all eleven steps. Its other pages are the library and the settings.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderNode } from 'claude-code'

import type { Frame, Run, Tab } from '../types'
import { asked, openBeside } from './beside'
import { brandWords, brandsPage, firstLook, refresh, refreshSeen } from './brands'
import { habitsPage, refreshHabits } from './habits'
import { coverIn, dueNow, filmIn, hueAtTop, leaveLibrary, libraryPage, libraryWords, openLibrary, readLibrary, refreshLibrary, saidAbove, whereTo } from './library'
import { openFile } from './open'
import { INK, LINE, MUTED, NIGHT, ORANGE, ORANGE_LIT, PANEL_ICON, PLAY, REC, clock, code, coverStrip, emptyFrame, mark, ruler, rulerText, tallness } from './look'
import type { Hue } from './look'

const IDLE: Run = { phase: 'idle', step: 0, since: 0, conceptWrites: 0 }
const run = atom({ plugin: 'motiarc-throughline', key: 'run' } as const, IDLE)
// Whether a turn of the main conversation is running: the panel is not told, the row is.
const busy = atom({ plugin: 'motiarc-throughline', key: 'busy' } as const, false)
// the turn that runs or ran last. Here and not in the module, which starts anew when an option of the plugin changes.
const turnNow = atom({ plugin: 'motiarc-throughline', key: 'turn' } as const, '')
const tab = atom({ plugin: 'motiarc-throughline', key: 'tab' } as const, 'film' as Tab)
const PANEL = 'film'

const WORDS = {
  en: {
    start: 'Make',
    steps: ['Research', 'Idea', 'Design', 'Storyboard', 'Music', 'Footage', 'Animation', 'Effects', 'Review', 'Preview', 'Final'],
    doing: ['Reading the project', 'Finding the idea', 'Designing the look', 'Drawing the storyboard', 'Listening to the music', 'Preparing the footage', 'Animating the shots', 'Building the sound', 'Checking the film', 'Packing the preview', 'Making the final'],
    ready: 'Ready',
    shot: 'Shot',
    shots: (n: number) => (n === 1 ? '1 shot' : `${n} shots`),
    progress: (n: number) => `Step ${n} of 11`,
    waiting: 'Waiting for your answer below',
    begins: 'Send a message below to begin',
    queued: 'Starts after this answer',
    stop: 'Stop',
    stopped: 'Stopped',
    resume: 'Continue',
    close: 'Close',
    preview: 'Your preview is ready',
    change: 'To change something, click it in the preview, or say so below.',
    openPreview: 'Open preview',
    makeFinal: 'Make the final',
    done: 'Your film is ready',
    finished: 'Done',
    openFilm: 'Open film',
    another: 'Make another',
    panel: 'Steps',
    film: 'Make',
    settings: 'Settings',
    noFrame: 'No frame yet',
    frame: 'The latest frame of the film',
    about: 'One press: Claude reads the project, finds the idea, makes every shot, and stops at a preview for you.',
    noFile: 'The file is not there any more.',
    ask:
      "Make a film of this project with the throughline skill. First read the project itself (its README, interface, copy and logo files) to learn what it is and how people use it. Check the computer with the skill's doctor and run its setup if something is missing, then follow the skill's process. Stop at the HTML preview and wait for me.",
    askResume: 'Continue the film from where you stopped.',
    askFinal: 'I played the preview and it is approved. Make the final.',
    pressed: (ask: string) => `Before this message the user pressed a button above the prompt, which asks for this: "${ask}" Begin it now; if the message says anything about the film, follow it.`,
  },
  'zh-Hant': {
    start: '製作',
    steps: ['研究', '構想', '設計', '分鏡', '音樂', '素材', '動畫', '音效', '審查', '預覽', '正式版'],
    doing: ['正在讀這個專案', '正在想構想', '正在設計畫面', '正在畫分鏡', '正在聽音樂', '正在處理素材', '正在做動畫', '正在做聲音', '正在檢查影片', '正在打包預覽', '正在做正式版'],
    ready: '待命',
    shot: '鏡頭',
    shots: (n: number) => `${n} 個鏡頭`,
    progress: (n: number) => `第 ${n} 步，共 11 步`,
    waiting: '在等你回答，請在下方輸入',
    begins: '在下方傳一句話就開始',
    queued: '這次回答完就開始',
    stop: '停下來',
    stopped: '已停下',
    resume: '繼續',
    close: '關閉',
    preview: '預覽做好了',
    change: '要修改的話，在預覽上點它，或直接在下方說。',
    openPreview: '打開預覽',
    makeFinal: '做正式版',
    done: '影片完成了',
    finished: '完成',
    openFilm: '打開影片',
    another: '再做一部',
    panel: '步驟',
    film: '製作',
    settings: '設定',
    noFrame: '還沒有畫面',
    frame: '影片最新的一格畫面',
    about: '按一下，Claude 會讀這個專案、想出構想、做好每個鏡頭，做到預覽就停下來等你。',
    noFile: '找不到這個檔案了。',
    ask: '用 throughline skill 為這個專案做一部影片。先讀這個專案本身（README、介面、文案、logo 檔），弄清楚它是什麼、大家怎麼用它。先用 skill 的 doctor 檢查電腦，缺什麼就跑 setup 裝好，再照 skill 的流程做。做到 HTML 預覽就停下來等我。',
    askResume: '從剛才停下的地方繼續做這部影片。',
    askFinal: '預覽我看過了，可以。開始做正式版。',
    pressed: (ask: string) => `使用者在傳這句話之前，先按了輸入框上方的按鈕，要求是：「${ask}」請現在就開始做；這句話如果提到影片要怎麼做，就照著做。`,
  },
} as const
type Words = (typeof WORDS)[keyof typeof WORDS]

// The step each tl command belongs to; frames and scan are used in every step and move nothing.
const COMMANDS: Record<string, number> = {
  setup: 1, doctor: 1, new: 1,
  music: 5,
  posters: 6, look: 6, clips: 6, track: 6,
  sound: 8,
  change: 10, pack: 10, play: 10,
  blur: 11, render: 11, encode: 11, final: 11, qc: 11, 'vo-find': 11, 'vo-mix': 11, 'vo-join': 11,
}

// The step a film file belongs to, and the film folder it sits in.
const FILES: [RegExp, number][] = [
  [/\/docs\/03_design\.md$/, 3],
  [/\/docs\/02_storyboard\.md$/, 4],
  [/\/src\/[^/]+\.js$/, 7],
  [/\/audio\/sound\.py$/, 8],
  [/\/docs\/05_qc\.md$/, 9],
]
const CONCEPT = /\/docs\/01_concept\.md$/
const FOLDER = /\/(docs|src|audio)\/[^/]+$/

// The tl commands a shell command runs. Claude often names the tool first, `tl(){ node …/tl.mjs "$@"; }` or
// `TL="node …/tl.mjs"`, and then runs `tl pack` or `$TL pack`: those names count where a command can stand.
export const tlCommands = (command: string): string[] => {
  const names = [
    ...[...command.matchAll(/([A-Za-z_]\w*)\s*\(\)\s*\{[^}]*tl\.mjs/g)].map((m) => `(?:^|[;&|({\\n]|\\b(?:do|then|else|time)\\s)\\s*${m[1]}`),
    ...[...command.matchAll(/(?:^|[\s;&(])([A-Za-z_]\w*)=(?:"[^"\n]*tl\.mjs"|'[^'\n]*tl\.mjs'|[^\s;"']*tl\.mjs)/g)].map((m) => `\\$(?:${m[1]}\\b|\\{${m[1]}\\})["']?`),
  ]
  return [...command.matchAll(new RegExp(`(?:${['tl\\.mjs["\']?', ...names].join('|')})\\s+([a-z][a-z-]*)`, 'g'))].map((m) => m[1] ?? '')
}

// `tl new` begins a new film; nothing else does.
export const startsFilm = (command: string): boolean => tlCommands(command).includes('new')

export const stepOfCommand = (command: string): number => Math.max(0, ...tlCommands(command).map((name) => COMMANDS[name] ?? 0))

// Moves the run forward. `tl new`, or work seen while idle, starts a new run; a finished film stays finished
// through the work that follows it (quality check, voice), and any other work picks the film up again.
async function advance($: EngineInterface, step: number, film?: string, concept = false, isNew = false) {
  const now = await $.clock.now()
  await update($, run, (r): Run => {
    if (r.phase === 'done' && !isNew && step >= 11) return r
    const base: Run = r.phase === 'idle' || isNew ? { ...IDLE, phase: 'working', since: now } : { ...r, phase: 'working' }
    const writes = base.conceptWrites + (concept ? 1 : 0)
    const reached = concept ? (writes > 1 ? 2 : 1) : step
    return { ...base, asked: undefined, conceptWrites: writes, step: Math.max(base.step, reached), film: film ?? base.film }
  })
}

// The film folder: the one Claude wrote into, else the newest film.json in the session's folder or one level down.
async function findFilm($: EngineInterface, r: Run, cwd: string): Promise<string | undefined> {
  if (r.film && (await $.fs.exists(`${r.film}/film.json`).catch(() => false))) return r.film
  if (!cwd) return undefined
  let best: { dir: string; t: number } | undefined
  const dirs = [cwd, ...(await $.fs.list(cwd).catch(() => [])).filter((x) => x.kind === 'dir' && !x.name.startsWith('.')).map((x) => `${cwd}/${x.name}`)]
  for (const dir of dirs) {
    const s = await $.fs.stat(`${dir}/film.json`).catch(() => undefined)
    if (s?.kind === 'file' && (!best || s.mtimeMs > best.t)) best = { dir, t: s.mtimeMs }
  }
  return best?.dir
}

// The still `tl frames` drew last, kept in the film's work folder: only one made during this run counts.
async function seeFrame($: EngineInterface, cwd: string) {
  const r = await read($, run)
  if (r.phase === 'idle' || r.phase === 'done') return
  const film = await findFilm($, r, cwd)
  if (!film) return
  const file = `${film}/work/now.png`
  const at = (await $.fs.stat(file).catch(() => undefined))?.mtimeMs ?? 0
  if (at < r.since || at === r.frame?.at) return
  const { t = 0, shot = 0, shots = 0 } = parse<Partial<Frame>>(await $.fs.read(`${film}/work/now.json`).catch(() => ''))
  await update($, run, (x): Run => ({ ...x, frame: { file, at, t, shot, shots } }))
}

function parse<T extends object>(text: string): Partial<T> {
  try {
    return JSON.parse(text) as Partial<T>
  } catch {
    return {}
  }
}

// Sends a request as the person's own and follows it; from a finished or empty row it begins a new run. In a new
// chat the app has open but not started, the request never arrives: it stays in `asked` and goes with the first message.
async function send($: EngineInterface, text: string) {
  const now = await $.clock.now()
  await update($, run, (x): Run => (x.phase === 'idle' || x.phase === 'done' ? { ...IDLE, phase: 'working', step: 1, since: now, asked: text } : { ...x, phase: 'working', asked: text }))
  await $.prompt.submit({ text, asUser: true }).catch(() => undefined)
}

async function stop($: EngineInterface) {
  const turnId = await read($, turnNow)
  if (turnId) await $.turn.abort({ turnId }).catch(() => undefined)
  // Nothing to continue when the film had not begun.
  await update($, run, (x): Run => (x.asked && x.step <= 1 && !x.film ? IDLE : { ...x, phase: 'stopped', asked: undefined }))
}

async function togglePanel($: EngineInterface, surface: string) {
  if ((await $.ui.panes()).some((p) => p.id === PANEL && p.isPlaced)) return $.ui.close({ id: PANEL })
  await update($, tab, (): Tab => 'film')
  await $.ui.open({ id: PANEL, title: 'Throughline', columns: 34, ...(surface === 'desktop' ? { backgroundColor: NIGHT } : {}) })
}

// What can be pressed now, the main action last.
// `isCalm`: black on the orange, without an arrow
type Action = { key: string; label: string; main?: true; isCalm?: true; press: (surface: string) => unknown }
function actions($: EngineInterface, L: Words, r: Run, toLibrary?: Action): Action[] {
  const reset = () => update($, run, (): Run => IDLE)
  if (r.phase === 'working') return [{ key: 'stop', label: L.stop, press: () => stop($) }]
  if (r.phase === 'stopped') return [{ key: 'close', label: L.close, press: reset }, { key: 'resume', label: L.resume, main: true, press: () => send($, L.askResume) }]
  if (r.phase === 'preview') return [{ key: 'open-preview', label: L.openPreview, press: (surface) => openPreview($, surface, r.preview, L.noFile) }, { key: 'final', label: L.makeFinal, main: true, press: () => send($, L.askFinal) }]
  if (r.phase === 'done') return [{ key: 'another', label: L.another, press: reset }, toLibrary ?? { key: 'open-film', label: L.openFilm, main: true, press: () => openFile($, r.final, L.noFile) }]
  return [{ key: 'start', label: L.start, main: true, press: () => send($, L.ask) }]
}

// The picture to show, as base64 PNG: the last still while the film is made, a still of the film itself once it is
// done, since its work folder is deleted by then. Read from the film once, and again only when the file changes.
const stills = new Map<string, Promise<string | undefined>>()
async function pixels($: EngineInterface, r: Run): Promise<string | undefined> {
  if (r.phase === 'done' && r.final) {
    const { final, dur = 0 } = r
    const at = (await $.fs.stat(final).catch(() => undefined))?.mtimeMs
    const key = `${final}@${at}`
    if (at && !stills.has(key)) stills.set(key, still($, final, dur))
    const png = await stills.get(key)
    if (png) return png
  }
  return r.frame ? (await $.fs.read(r.frame.file, { as: 'bytes' }).catch(() => undefined))?.base64 : undefined
}

async function still($: EngineInterface, film: string, dur: number): Promise<string | undefined> {
  const { exitCode, stdout } = await $.process.run(['node', `${$.plugin.root}/tools/still.mjs`, film, String(dur)]).catch(() => ({ exitCode: 1, stdout: '' }))
  return exitCode === 0 && stdout ? stdout : undefined
}

// What the person pointed at in the preview, sent from the page itself: their words go to Claude as a message of theirs, and the
// run goes back to work until the preview is packed again.
async function take($: EngineInterface, preview: string, text: string) {
  const now = await $.clock.now()
  const film = preview.replace(/\/delivery\/[^/]+$/, '')
  await update($, run, (x): Run => ({ ...(x.phase === 'idle' || x.phase === 'done' ? { ...IDLE, since: now } : x), phase: 'working', step: 10, film, preview, asked: text }))
  await $.prompt.submit({ text, asUser: true }).catch(() => undefined)
}

// Opens the preview in the desktop app's own browser column. From its local server the page can send back what the person pointed
// at, and that browser takes no file over 20 MB; without the server it still plays from the file.
const playBeside = ($: EngineInterface, file: string): Promise<boolean> =>
  openBeside($, { key: file, argv: ['node', `${$.plugin.root}/tools/serve.mjs`, file], heard: async (line) => {
    const words = asked(line)
    if (words) await take($, file, words)
  } }, { file })

// Anywhere but the desktop app, or if that fails, the preview opens in the computer's browser.
async function openPreview($: EngineInterface, surface: string, file: string | undefined, missing: string) {
  if (surface === 'desktop' && file && (await $.fs.exists(file).catch(() => false)) && (await playBeside($, file))) return
  return openFile($, file, missing)
}

// The button to the library, on the page of one film if there is an id.
const toLibrary = ($: EngineInterface, language: unknown, id?: string): Action => ({ key: 'open-library', label: libraryWords(language).open, main: true, isCalm: true, press: (surface) => openLibrary($, surface, { language, id }) })
// The finished film's place in the library, once it is there.
async function itsPlace($: EngineInterface, r: Run, language: unknown): Promise<Action | undefined> {
  const f = r.phase === 'done' ? filmIn(await readLibrary($), r.film) : undefined
  return f && toLibrary($, language, f.id)
}

export const register: Register = (on, options) => {
  const L = WORDS[options?.language === 'zh-Hant' ? 'zh-Hant' : 'en']
  const B = brandWords(options?.language)
  const S = libraryWords(options?.language)
  let cwd = ''

  on('session.start', async ($, e, next) => {
    cwd = e.cwd.replace(/\\/g, '/').replace(/\/$/, '')
    // Changing an option starts this module anew in the middle of a turn, which goes on.
    const status = (await $.session.info().catch(() => undefined))?.state?.status
    if (status !== 'busy' && status !== 'waiting') await update($, busy, () => false)
    // Whether a film goes out today. Nobody waits for it.
    void refreshLibrary($, S).catch(() => undefined)
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      await update($, turnNow, () => e.turnId)
      await update($, busy, () => true)
      const { asked } = await read($, run)
      if (asked && e.text.includes(asked)) await update($, run, (x): Run => ({ ...x, asked: undefined }))
    }
    return next(e)
  })

  // A request that never arrived goes with the person's next message, which may well say more about the film.
  // While a turn runs it is only queued, and starts by itself.
  on('prompt.submit', async ($, e, next) => {
    const { asked } = await read($, run)
    if (!asked || e.command || !['composer', 'bridge', 'sdk'].includes(e.origin.kind) || (await read($, busy))) return next(e)
    const result = await next({ ...e, context: [...(e.context ?? []), L.pressed(asked)] })
    if (result.drop === undefined) await update($, run, (x): Run => ({ ...x, asked: undefined }))
    return result
  })

  on('tool.call', async ($, e, next) => {
    if (e.tool === 'Bash' && typeof e.command === 'string' && e.command.includes('tl.mjs')) {
      const step = stepOfCommand(e.command)
      if (step) await advance($, step, undefined, false, startsFilm(e.command))
      const result = await next(e)
      await seeFrame($, cwd)
      // These change a brand's folder, which the panel may be showing.
      if (tlCommands(e.command).some((c) => c === 'brand' || c === 'new' || c === 'final')) await refreshSeen($, cwd, B)
      if (tlCommands(e.command).some((c) => c === 'library' || c === 'final' || c === 'cover' || c === 'upright')) await refreshLibrary($, S)
      if (tlCommands(e.command).includes('habits')) await refreshHabits($, options?.language, true)
      return result
    }
    if ((e.tool === 'Write' || e.tool === 'Edit') && typeof e.file_path === 'string') {
      const file = e.file_path.replace(/\\/g, '/')
      const film = FOLDER.test(file) ? file.replace(FOLDER, '') : undefined
      // Only a folder with a film.json is a film: a project's own src/ or docs/ is not.
      if (film && (await $.fs.exists(`${film}/film.json`).catch(() => false))) {
        if (CONCEPT.test(file)) await advance($, 1, film, true)
        else for (const [re, step] of FILES) if (re.test(file)) await advance($, step, film)
      }
    }
    return next(e)
  })

  // At the end of a turn, see whether the preview or the film was made during this run.
  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId !== undefined) return result
    await update($, busy, () => false)
    const shown = await read($, tab)
    if (shown === 'brands' || shown === 'habits') await refreshSeen($, cwd, B)
    if (shown === 'library') await refreshLibrary($, S)
    // Claude, or the person, may have written into the file itself.
    if (shown === 'habits') await refreshHabits($, options?.language, true)
    await seeFrame($, cwd)
    const r = await read($, run)
    if (r.phase !== 'working' || r.asked || r.step < 10) return result
    const film = await findFilm($, r, cwd)
    if (!film) return result
    const F = parse<{ file: string; h: number; fps: number; dur: number; shots: unknown[] }>(await $.fs.read(`${film}/film.json`).catch(() => ''))
    if (!F.file) return result
    const madeAt = async (p: string) => (await $.fs.stat(p).catch(() => undefined))?.mtimeMs ?? 0
    const preview = `${film}/delivery/${F.file}_preview.html`, final = `${film}/delivery/${F.file}_${F.h || 1080}p${F.fps || 60}.mp4`
    const made = { film, preview, dur: F.dur ?? 0, shots: F.shots?.length ?? 0 }
    // Once the final is asked for, only the final ends the run.
    if (r.step >= 11) {
      if ((await madeAt(final)) >= r.since) {
        // It may have been rendered in the background, after the library was read.
        await refreshLibrary($, S)
        await update($, run, (x): Run => ({ ...x, ...made, phase: 'done', final }))
      }
      return result
    }
    const at = await madeAt(preview)
    if (at >= r.since) {
      await update($, run, (x): Run => ({ ...x, ...made, phase: 'preview', opened: at }))
      // Only a preview not opened yet: a turn that changed nothing in it must not bring it up again. Where there is no
      // such browser this does nothing; a session that is not on screen names no surface to ask for.
      if (at !== r.opened) await playBeside($, preview)
    }
    return result
  })

  // One button: on the desktop a pill in the night look, elsewhere the surface's own button. On a film's colour it is cut out of it.
  const pill = (ui: Pick<ReturnType<EngineInterface['ui']['resolve']>, 'Box' | 'Text' | 'Button'>, night: boolean, a: Action, tint?: Hue) => {
    const { Box, Text, Button } = ui
    const press = async (e: { surface: string }) => {
      await a.press(e.surface)
    }
    if (!night) return <Button key={a.key} label={a.label} variant={a.main ? 'primary' : 'secondary'} onPress={press} />
    const rest = tint ? tint.ink : a.main ? ORANGE : NIGHT, lit = tint ? tint.lit : ORANGE_LIT
    return (
      <Button key={a.key} label={a.label} plain onPress={press}>
        <Box key={`${a.key}-face`} paddingX="sm" paddingY={0} gap="xs" borderStyle="round" borderColor={tint || a.main ? rest : LINE} backgroundColor={rest} hover={tint || a.main ? { backgroundColor: lit, borderColor: lit } : { borderColor: MUTED }}>
          <Text color={tint ? tint.ground : a.isCalm ? '#000000' : a.main ? '#FFFFFF' : INK} weight="semibold" wrap="truncate-end">{a.main && !a.isCalm && a.key !== 'start' ? `${a.label} →` : a.label}</Text>
        </Box>
      </Button>
    )
  }

  // Once there is a preview, the desktop's picture plays it: a play button, and all of the picture can be pressed.
  const playOver = (ui: Pick<ReturnType<EngineInterface['ui']['resolve']>, 'Box' | 'Button'>, face: RenderNode, columns: number, rows: number, play: (surface: string) => unknown) => {
    const { Box, Button } = ui
    return (
      <Box position="absolute" top={0} left={0}>
        <Button key="play" label={L.openPreview} plain onPress={async (press) => { await play(press.surface) }}>
          <Box width={columns} height={rows} alignItems="center" justifyContent="center">{face}</Box>
        </Button>
      </Box>
    )
  }

  // The words of a run: its step's code, what is happening, and the small print.
  const say = (r: Run, isWaiting: boolean) => {
    const n = r.phase === 'idle' ? 0 : r.phase === 'done' ? 11 : r.phase === 'preview' ? 10 : Math.max(1, r.step)
    const length = [r.shots ? L.shots(r.shots) : '', r.dur ? clock(r.dur) : '']
    const small = r.phase === 'preview' ? length : r.phase === 'done' ? length.slice(1) : r.frame?.shot ? [`${L.shot} ${r.frame.shot} / ${r.frame.shots}`] : []
    return {
      n,
      head: `${code(n)} · ${r.phase === 'done' ? L.finished : n ? L.steps[n - 1] : L.ready}`.toUpperCase(),
      line: r.phase === 'working' ? (r.asked ? (isWaiting ? L.begins : L.queued) : isWaiting ? L.waiting : L.doing[n - 1]) : r.phase === 'stopped' ? L.stopped : r.phase === 'preview' ? L.preview : r.phase === 'done' ? L.done : L.start,
      small: small.filter(Boolean).join(' · ').toUpperCase(),
    }
  }

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const r = await read($, run)
    const { Box, Text, Button, Image } = $.ui.resolve(e)
    const Svg = e.surface === 'terminal' ? undefined : $.ui.resolve(e).Svg
    // The desktop app draws the night look; the others keep their own ground and text colours.
    const night = e.surface === 'desktop'
    const ink = night ? { color: INK } : {}
    const faint = night ? { color: MUTED } : { dimColor: true }
    const w = say(r, !e.props.isWorking)
    const can = actions($, L, r, await itsPlace($, r, options?.language)).filter((a) => a.key !== 'stop' || e.props.isWorking || r.asked)
    const button = (a: Action) => pill({ Box, Text, Button }, night, a)
    const steps = night && Svg ? (
      <Button key="panel" label={L.panel} plain onPress={async (press) => { await togglePanel($, press.surface) }}>
        <Svg source={PANEL_ICON} alt={L.panel} width={20} height={20} />
      </Button>
    ) : (
      <Button key="panel" label={L.panel} onPress={async (press) => { await togglePanel($, press.surface) }} />
    )
    // The dark ground stays inside the row's own edges: past them it would cover another plugin's row.
    const ground = night ? { backgroundColor: NIGHT, borderStyle: 'round', borderColor: LINE, paddingX: 'md' as const, paddingY: 'xs' as const } : {}

    const due = r.phase === 'idle' ? dueNow(await readLibrary($), await $.clock.now()) : undefined
    if (due) {
      const said = saidAbove(S, due, await $.clock.now())
      const start = can.map((a): Action => ({ ...a, main: undefined }))
      return (
        <Box gap="md" alignItems="center" {...ground}>
          {night && Svg && <Svg source={coverStrip(await coverIn($, due), due)} alt="" width={107} height={60} />}
          <Box flexDirection="column" flexGrow={1} flexShrink={1} gap={night ? 'xs' : 0}>
            <Text mono size="footnote" color={ORANGE} wrap="truncate-end">{said.head}</Text>
            <Text weight="semibold" wrap="truncate-end" {...ink}>{said.line}</Text>
            {said.small !== '' && <Text size="footnote" wrap="truncate-end" {...faint}>{said.small}</Text>}
          </Box>
          <Box flexDirection={night ? 'column' : 'row'} alignItems={night ? 'flex-end' : 'center'} gap={night ? 'xs' : 'sm'}>
            {button(toLibrary($, options?.language))}
            <Box gap="sm" alignItems="center">
              {steps}
              {start.map(button)}
            </Box>
          </Box>
        </Box>
      )
    }
    if (r.phase === 'idle') {
      return (
        <Box gap="sm" alignItems="center" {...ground}>
          {Svg && <Svg source={mark(false)} alt="" width={18} height={18} />}
          <Text mono weight="medium" size="footnote" {...ink}>THROUGHLINE</Text>
          <Box flexGrow={1} />
          {night && Svg && e.props.bodyColumns >= 84 && <Svg source={ruler(0)} alt="" width={200} height={10} />}
          {e.props.bodyColumns >= 56 && <Text mono size="footnote" {...faint}>● 00:00:00:00</Text>}
          {steps}
          {can.map(button)}
        </Box>
      )
    }

    const png = night ? await pixels($, r) : undefined
    const thumb = png ? Math.min(14, Math.max(4, Math.round((14 * 9) / 16 / tallness(png)))) : 14
    const play = (surface: string) => openPreview($, surface, r.preview, L.noFile)
    // One red light while the film is being made: in the empty picture, or beside the step once there is a picture.
    const isMaking = r.phase === 'working' && !r.asked && e.props.isWorking
    return (
      <Box gap="md" alignItems="center" {...ground}>
        {night && Svg && (png ? (
          <Box position="relative" flexShrink={0}>
            <Image key="frame" source={{ png }} columns={thumb} rows={3} alt={L.frame} />
            {r.phase === 'preview' && playOver({ Box, Button }, <Svg source={PLAY} alt={L.openPreview} width={26} height={26} />, thumb, 3, play)}
          </Box>
        ) : <Svg source={emptyFrame(isMaking, NIGHT)} alt={L.noFrame} width={107} height={60} isInteractive={isMaking} />)}
        <Box flexDirection="column" flexGrow={1} flexShrink={1} gap={night ? 'xs' : 0}>
          <Box gap="sm" alignItems="center">
            {isMaking && (night && Svg ? png && <Svg source={REC} alt="" width={10} height={10} isInteractive /> : <Text color={ORANGE}>●</Text>)}
            <Text mono size="footnote" color={ORANGE} wrap="truncate-end">{w.head}</Text>
            {w.small !== '' && <Text mono size="footnote" wrap="truncate-end" {...faint}>{w.small}</Text>}
          </Box>
          <Text weight="semibold" wrap="truncate-end" {...ink}>{w.line}</Text>
          {r.phase === 'preview' ? <Text size="footnote" wrap="truncate-end" {...faint}>{L.change}</Text>
            : r.phase === 'done' ? null
            : Svg ? <Svg source={ruler(w.n)} alt={L.progress(w.n)} width={200} height={10} />
            : <Text color={ORANGE}>{rulerText(w.n)}</Text>}
        </Box>
        {night && can.length > 1 ? (
          <Box flexDirection="column" alignItems="flex-end" gap="xs">
            {can.filter((a) => a.main).map(button)}
            <Box gap="sm" alignItems="center">
              {steps}
              {can.filter((a) => !a.main).map(button)}
            </Box>
          </Box>
        ) : (
          <Box gap="sm" alignItems="center">
            {steps}
            {can.map(button)}
          </Box>
        )}
      </Box>
    )
  })

  on('ui.scroll', { component: 'Pane', requestId: PANEL }, ($, e, next) => next({ ...e, offset: whereTo(e) }))

  on('ui.render', { component: 'Pane', requestId: PANEL }, async ($, e) => {
    const r = await read($, run)
    const { Box, Text, Button, Image, Input } = $.ui.resolve(e)
    const Svg = e.surface === 'terminal' ? undefined : $.ui.resolve(e).Svg
    const night = e.surface === 'desktop'
    const ink = night ? { color: INK } : {}
    const faint = night ? { color: MUTED } : { dimColor: true }
    const isBusy = await read($, busy)
    const w = say(r, !isBusy)
    const ground = night ? { backgroundColor: NIGHT } : {}
    // Minimized, the panel is a glance: where the film is, nothing to press.
    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="column" padding="sm" {...ground}>
          <Text mono size="footnote" color={ORANGE}>{w.head}</Text>
          <Text weight="semibold" {...ink}>{r.phase === 'idle' ? 'Throughline' : w.line}</Text>
        </Box>
      )
    }
    const png = await pixels($, r)
    const play = (surface: string) => openPreview($, surface, r.preview, L.noFile)
    const isMaking = r.phase === 'working' && !r.asked && isBusy
    const isMarkLive = isMaking && png !== undefined
    const columns = Math.max(16, Math.min(e.props.bodyColumns - (night ? 4 : 0), 48))
    // A film taller than wide gets a narrower picture, as tall as the panel is wide. A terminal cell is about twice as tall as
    // wide, an app's row a little more than that.
    const tall = png ? tallness(png) : 9 / 16
    const wide = Math.max(6, Math.round(columns * Math.min(1, 1 / tall)))
    const rows = Math.max(1, Math.round(wide * tall * (e.surface === 'terminal' ? 0.5 : 0.41)))
    const page = await read($, tab)
    if (page !== 'library') leaveLibrary()
    // The library's page wears the colour of the film that goes out next, up to the panel's own upper edge.
    const tint = night && page === 'library' ? await hueAtTop($) : undefined
    const goTo = async (to: typeof page) => {
      if (to === 'brands') await refresh($, cwd, B)
      if (to === 'habits') await refreshHabits($, options?.language)
      if (to === 'library') await refreshLibrary($, S)
      await update($, tab, () => to)
      if (to === 'brands') await firstLook($, cwd, B)
    }
    const turnTo = (to: 'film' | 'library' | 'brands', label: string) => {
      const press = () => goTo(to)
      const isOn = (page === 'habits' ? 'brands' : page) === to
      return night ? (
        <Button key={`tab-${to}`} label={label} plain onPress={press}>
          <Box flexDirection="column" gap={0.2}>
            <Text size="footnote" weight="semibold" color={isOn ? tint?.ink ?? INK : tint?.quiet ?? MUTED}>{label}</Text>
            <Box height={0.12} width="100%" backgroundColor={isOn ? tint?.ink ?? ORANGE : tint?.ground ?? NIGHT} />
          </Box>
        </Button>
      ) : <Button key={`tab-${to}`} label={isOn ? `● ${label}` : label} plain onPress={press} />
    }
    // The two pages of settings, by their names, the one that is open in white.
    const name = (to: 'brands' | 'habits', label: string) =>
      page === to ? <Text key={`at-${to}`} size="title" weight="bold" {...ink}>{night ? label : `● ${label}`}</Text>
        : night ? <Button key={`to-${to}`} label={label} plain onPress={() => goTo(to)}><Box><Text size="title" weight="bold" color={MUTED}>{label}</Text></Box></Button>
        : <Button key={`to-${to}`} label={label} plain onPress={() => goTo(to)} />
    const nav = <Box gap={night ? 'md' : 1} alignItems="center">{name('brands', B.title)}{name('habits', B.habits)}</Box>
    // The app's title above says Throughline already: where the three pages need the room, the word goes and the mark stays.
    const words = [...`${L.film}${S.title}${L.settings}`].reduce((n, c) => n + (c > '\u2e80' ? (night ? 12 : 2) : night ? 6.5 : 1), 0)
    const hasName = night ? columns * 8.4 > words + 145 : columns > words + 18
    const head = (
      <Box gap="sm" alignItems="center" {...(night ? { width: columns } : {})}>
        {Svg && <Svg source={mark(isMarkLive, tint?.ground ?? (night ? NIGHT : undefined), tint?.ink)} alt="" width={18} height={18} isInteractive={isMarkLive} />}
        {hasName && <Text mono weight="medium" size="footnote" {...(tint ? { color: tint.ink } : ink)}>THROUGHLINE</Text>}
        <Box flexGrow={1} />
        <Box gap={night ? 'md' : 1}>{turnTo('film', L.film)}{turnTo('library', S.title)}{turnTo('brands', L.settings)}</Box>
      </Box>
    )
    if (page !== 'film') {
      return (
        <Box flexDirection="column" gap={night ? 'md' : 1} {...(night && !tint ? { padding: 'md' as const } : {})} {...ground}>
          {!tint && head}
          {page === 'library'
            ? await libraryPage($, { ui: { Box, Text, Button, Svg }, night, L: S, tint, head, room: e.props.bodyColumns, offset: e.props.scroll.offset, open: (surface, id) => openLibrary($, surface, { language: options?.language, id }), button: pill({ Box, Text, Button }, night, toLibrary($, options?.language), tint) })
            : page === 'brands'
            ? await brandsPage($, { ui: { Box, Text, Button, Image, Input, Svg }, night, columns, cwd, L: B, nav, toHabits: () => goTo('habits') })
            : await habitsPage($, { ui: { Box, Text, Button, Input, Svg }, night, columns, cwd, language: options?.language, L: B, nav })}
        </Box>
      )
    }
    return (
      <Box flexDirection="column" gap={night ? 'md' : 1} {...(night ? { padding: 'md' as const } : {})} {...ground}>
        {head}
        {png ? (
          <Box position="relative">
            <Image key="frame" source={{ png }} columns={wide} rows={rows} alt={L.frame} />
            {night && Svg && r.phase === 'preview' && playOver({ Box, Button }, <Svg source={PLAY} alt={L.openPreview} width={48} height={48} />, wide, rows, play)}
          </Box>
        ) : Svg ? <Svg source={emptyFrame(isMaking, night ? NIGHT : undefined)} alt={L.noFrame} isInteractive={isMaking} /> : null}
        <Text mono size="footnote" {...faint}>{w.small || (png ? w.head : L.noFrame.toUpperCase())}</Text>
        <Box flexDirection="column" gap={night ? 'xs' : 0}>
          {L.steps.map((name, i) => {
            const at = i + 1
            const isNow = at === w.n && r.phase !== 'done'
            const isPast = at < w.n || r.phase === 'done'
            return (
              <Box gap="sm" alignItems="center">
                <Box paddingX={night ? 'xs' : 0} {...(isNow ? { backgroundColor: ORANGE } : {})}>
                  <Text mono size="caption" {...(isNow ? { color: '#000000' } : faint)}>{code(at)}</Text>
                </Box>
                <Text {...(isNow ? { ...ink, weight: 'semibold' as const } : faint)}>{name}</Text>
                <Box flexGrow={1} />
                {isPast && <Text {...faint}>✓</Text>}
                {isNow && r.phase === 'working' && r.frame?.shot ? <Text mono size="caption" color={ORANGE}>{`${r.frame.shot}/${r.frame.shots}`}</Text> : null}
              </Box>
            )
          })}
        </Box>
        {Svg ? <Svg source={ruler(w.n)} alt={L.progress(w.n)} width={200} height={10} /> : <Text color={ORANGE}>{rulerText(w.n)}</Text>}
        <Text size="footnote" {...faint}>{r.phase === 'idle' ? L.about : r.phase === 'preview' ? L.change : w.line}</Text>
        <Box gap="sm" flexWrap="wrap">
          {actions($, L, r, await itsPlace($, r, options?.language)).filter((a) => a.key !== 'stop' || isBusy || r.asked).map((a) => pill({ Box, Text, Button }, night, a))}
        </Box>
      </Box>
    )
  })
}
