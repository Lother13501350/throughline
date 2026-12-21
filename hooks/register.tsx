// The button above the prompt: one press asks Claude to make a film of the project the
// session is in, and the row then follows the skill's eleven steps from what Claude does
// (the tl commands it runs, the film documents it writes), up to the preview and the film.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Run } from '../types'

const IDLE: Run = { phase: 'idle', step: 0, since: 0, conceptWrites: 0 }
const run = atom({ plugin: 'throughline', key: 'run' } as const, IDLE)

const WORDS = {
  en: {
    start: 'Make a film of this project',
    steps: ['Research', 'Idea', 'Design', 'Storyboard', 'Music', 'Footage', 'Animation', 'Effects', 'Review', 'Preview', 'Final'],
    step: (n: number, name: string) => `Step ${n} of 11: ${name}`,
    waiting: 'Claude is waiting for your answer below.',
    stop: 'Stop',
    stopped: (n: number) => `Stopped at step ${n} of 11.`,
    resume: 'Continue',
    close: 'Close',
    preview: 'The preview is ready. To change something, say so below.',
    openPreview: 'Open preview',
    makeFinal: 'Make the final',
    done: 'The film is finished.',
    openFilm: 'Open film',
    another: 'Make another',
    noFile: 'The file is not there any more.',
    ask:
      "Make a film of this project with the throughline skill. First read the project itself (its README, interface, copy and logo files) to learn what it is and how people use it. Check the computer with the skill's doctor and run its setup if something is missing, then follow the skill's process. Stop at the HTML preview and wait for me.",
    askResume: 'Continue the film from where you stopped.',
    askFinal: 'I played the preview and it is approved. Make the final.',
  },
  'zh-Hant': {
    start: '為這個專案做一部影片',
    steps: ['研究', '構想', '設計', '分鏡', '音樂', '素材', '動畫', '音效', '審查', '預覽', '正式版'],
    step: (n: number, name: string) => `第 ${n} 步／${name}，共 11 步`,
    waiting: 'Claude 在等你回答，請在下方輸入。',
    stop: '停下來',
    stopped: (n: number) => `停在第 ${n} 步。`,
    resume: '繼續',
    close: '關閉',
    preview: '預覽做好了。要修改的話，直接在下方說。',
    openPreview: '打開預覽',
    makeFinal: '做正式版',
    done: '影片完成了。',
    openFilm: '打開影片',
    another: '再做一部',
    noFile: '找不到這個檔案了。',
    ask: '用 throughline skill 為這個專案做一部影片。先讀這個專案本身（README、介面、文案、logo 檔），弄清楚它是什麼、大家怎麼用它。先用 skill 的 doctor 檢查電腦，缺什麼就跑 setup 裝好，再照 skill 的流程做。做到 HTML 預覽就停下來等我。',
    askResume: '從剛才停下的地方繼續做這部影片。',
    askFinal: '預覽我看過了，可以。開始做正式版。',
  },
} as const

// The step each tl command belongs to; frames and scan are used in every step and move nothing.
const COMMANDS: Record<string, number> = {
  setup: 1, doctor: 1, new: 1,
  music: 5,
  posters: 6, look: 6, clips: 6, track: 6,
  sound: 8,
  pack: 10, play: 10,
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

// `tl new` begins a new film; nothing else does.
export const startsFilm = (command: string): boolean => /tl\.mjs["']?\s+new\b/.test(command)

export const stepOfCommand = (command: string): number => {
  let step = 0
  for (const m of command.matchAll(/tl\.mjs["']?\s+([a-z][a-z-]*)/g)) step = Math.max(step, COMMANDS[m[1] ?? ''] ?? 0)
  return step
}

// Moves the run forward. `tl new`, or work seen while idle, starts a new run; a finished film stays finished
// through the work that follows it (quality check, voice), and any other work picks the film up again.
async function advance($: EngineInterface, step: number, film?: string, concept = false, isNew = false) {
  const now = await $.clock.now()
  await update($, run, (r): Run => {
    if (r.phase === 'done' && !isNew && step >= 11) return r
    const base: Run = r.phase === 'idle' || isNew ? { ...IDLE, phase: 'working', since: now } : { ...r, phase: 'working' }
    const writes = base.conceptWrites + (concept ? 1 : 0)
    const reached = concept ? (writes > 1 ? 2 : 1) : step
    return { ...base, conceptWrites: writes, step: Math.max(base.step, reached), film: film ?? base.film }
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

// Opens a file with the computer's own app for it.
async function openFile($: EngineInterface, file: string | undefined, missing: string) {
  if (!file || !(await $.fs.exists(file).catch(() => false))) return $.ui.toast(missing)
  const { platform } = await $.session.info()
  const argv = platform === 'macos' ? ['open', file] : platform === 'windows' ? ['cmd', '/c', 'start', '', file] : platform === 'wsl' ? ['wslview', file] : ['xdg-open', file]
  await $.process.run(argv).catch(() => $.ui.toast(file))
}

export const register: Register = (on, options) => {
  const L = WORDS[options?.language === 'zh-Hant' ? 'zh-Hant' : 'en']
  let cwd = ''
  let turnId: string | undefined

  on('session.start', ($, e, next) => {
    cwd = e.cwd.replace(/\\/g, '/').replace(/\/$/, '')
    return next(e)
  })

  on('turn.start', ($, e, next) => {
    if (e.agentId === undefined) turnId = e.turnId
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.tool === 'Bash' && typeof e.command === 'string') {
      const step = stepOfCommand(e.command)
      if (step) await advance($, step, undefined, false, startsFilm(e.command))
    } else if ((e.tool === 'Write' || e.tool === 'Edit') && typeof e.file_path === 'string') {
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
    const r = await read($, run)
    if (r.phase !== 'working' || r.step < 10) return result
    const film = await findFilm($, r, cwd)
    if (!film) return result
    const F = JSON.parse(await $.fs.read(`${film}/film.json`).catch(() => '{}')) as { file?: string; h?: number; fps?: number }
    if (!F.file) return result
    const fresh = async (p: string) => ((await $.fs.stat(p).catch(() => undefined))?.mtimeMs ?? 0) >= r.since
    const preview = `${film}/delivery/${F.file}_preview.html`, final = `${film}/delivery/${F.file}_${F.h || 1080}p${F.fps || 60}.mp4`
    // Once the final is asked for, only the final ends the run.
    if (r.step >= 11) {
      if (await fresh(final)) await update($, run, (x): Run => ({ ...x, phase: 'done', film, preview, final }))
    } else if (await fresh(preview)) await update($, run, (x): Run => ({ ...x, phase: 'preview', film, preview }))
    return result
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const r = await read($, run)
    const { Box, Text, Button, Progress } = $.ui.resolve(e)
    const ask = async (text: string) => {
      const now = await $.clock.now()
      await update($, run, (x): Run => (x.phase === 'working' || x.phase === 'stopped' || x.phase === 'preview' ? { ...x, phase: 'working' } : { ...IDLE, phase: 'working', step: 1, since: now }))
      await $.prompt.submit({ text, asUser: true })
    }
    const reset = () => update($, run, (): Run => IDLE)

    if (r.phase === 'working') {
      const n = Math.max(1, r.step)
      return (
        <Box gap="sm" flexDirection="column">
          <Progress label={L.step(n, L.steps[n - 1] ?? '')} value={n} max={11} valueText={`${n} / 11`} />
          <Box gap="sm">
            {e.props.isWorking ? (
              <Button key="stop" label={L.stop} onPress={async () => {
                if (turnId) await $.turn.abort({ turnId }).catch(() => undefined)
                await update($, run, (x): Run => ({ ...x, phase: 'stopped' }))
              }} />
            ) : (
              <Text dimColor>{L.waiting}</Text>
            )}
          </Box>
        </Box>
      )
    }
    if (r.phase === 'stopped') {
      return (
        <Box gap="sm">
          <Text>{L.stopped(Math.max(1, r.step))}</Text>
          <Button key="resume" label={L.resume} variant="primary" onPress={() => ask(L.askResume)} />
          <Button key="close" label={L.close} onPress={reset} />
        </Box>
      )
    }
    if (r.phase === 'preview') {
      return (
        <Box gap="sm">
          <Text>{L.preview}</Text>
          <Button key="open-preview" label={L.openPreview} onPress={() => openFile($, r.preview, L.noFile)} />
          <Button key="final" label={L.makeFinal} variant="primary" onPress={() => ask(L.askFinal)} />
        </Box>
      )
    }
    if (r.phase === 'done') {
      return (
        <Box gap="sm">
          <Text>{L.done}</Text>
          <Button key="another" label={L.another} onPress={reset} />
          <Button key="open-film" label={L.openFilm} variant="primary" onPress={() => openFile($, r.final, L.noFile)} />
        </Box>
      )
    }
    return (
      <Box gap="sm">
        <Text bold>Throughline</Text>
        <Button key="start" label={L.start} variant="primary" onPress={() => ask(L.ask)} />
      </Box>
    )
  })
}
