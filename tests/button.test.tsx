import { expect, test } from 'claude-code/testing'

import { startsFilm, stepOfCommand } from '../hooks/register'

const BAND = {
  plugin: 'motiarc-throughline',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: true, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const

const PANEL = {
  plugin: 'motiarc-throughline',
  component: 'Pane',
  requestId: 'film',
  props: { title: 'Throughline', isFocused: false, bodyColumns: 34, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const

const FILM = '/work/app/film'
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const SURFACES = ['terminal', 'desktop'] as const

test('the short names Claude gives the tool count too', () => {
  const fn = 'tl(){ node "$HOME/.claude/skills/throughline/tools/tl.mjs" "$@"; }'
  expect(stepOfCommand(`${fn}\ntl sound > work/s.log 2>&1 && tl frames work/a.jpg 2 && tl pack 2>&1 | tail -3`)).toBe(10)
  expect(stepOfCommand(`${fn}; ( tl music audio/in/a.wav ) & for i in 1 2; do tl clips a; done; wait`)).toBe(6)
  expect(stepOfCommand('TL="node /x/tools/tl.mjs"; cd film && $TL final')).toBe(11)
  expect(stepOfCommand('T=/x/tools/tl.mjs; node "$T" look work/a.jpg; node ${T} sound')).toBe(8)
  expect(startsFilm('TL="node /x/tools/tl.mjs"; $TL new film "App"')).toBe(true)
  // Only what runs counts: not a word in a text, not another tool of that name.
  expect(stepOfCommand(`${fn}; echo "then run tl final"`)).toBe(0)
  expect(stepOfCommand('tl final')).toBe(0)
})

test('tl commands map to the steps of the process', () => {
  expect(stepOfCommand('cd film && node ~/.claude/skills/throughline/tools/tl.mjs music audio/in/a.wav')).toBe(5)
  expect(stepOfCommand('node "/x/throughline/tools/tl.mjs" clips intro')).toBe(6)
  expect(stepOfCommand('node tools/tl.mjs scan && node tools/tl.mjs pack')).toBe(10)
  expect(stepOfCommand('node tools/tl.mjs frames out.jpg 2')).toBe(0)
  expect(stepOfCommand('ls -la')).toBe(0)
})

for (const surface of SURFACES) {
  test(`one press starts a film and the row follows it to the preview, on the ${surface}`, async ($, on) => {
    // Nothing sits beneath the plugin: these hooks stand for the engine.
    const sent: string[] = []
    const opened: string[][] = []
    on('clock.now', () => ({ value: 1000 }))
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('tool.call', () => ({ result: {} }))
    on('turn.start', (_, e) => ({ turnId: e.turnId }))
    on('turn.complete', (_, e) => ({ text: e.answer }))
    on('prompt.submit', (_, e) => {
      sent.push(e.text)
      return { text: e.text }
    })
    on('session.info', () => ({ value: { platform: 'macos', transcriptPath: '/t.jsonl' } as never }))
    on('fs.exists', () => ({ value: true }))
    on('fs.stat', () => ({ value: { kind: 'file', size: 1, mtimeMs: Number.MAX_SAFE_INTEGER, isLink: false } }))
    on('fs.read', () => ({ value: JSON.stringify({ file: 'App', h: 1080, fps: 60 }) }))
    on('process.run', (_, e) => {
      if (String(e.argv[1]).endsWith('/tools/still.mjs')) return { value: { exitCode: 0, stdout: PNG, stderr: '' } as never }
      opened.push([...e.argv])
      return { value: { exitCode: 0, stdout: '', stderr: '' } as never }
    })

    await $.session.start({ cwd: '/work/app', surface, isInteractive: true })

    let ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ key: 'start' }))?.text).toBe('Make')
    await ui.press({ key: 'start' })
    expect(sent).toHaveLength(1)
    expect(sent[0]).toContain('throughline skill')
    expect(sent[0]).toContain('Stop at the HTML preview')
    await ui.unmount()

    // What Claude does moves the row: a document of step 4, then a tl command of step 6.
    await $.tool.call({ tool: 'Write', file_path: `${FILM}/docs/02_storyboard.md`, content: '# Storyboard' })
    await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs clips intro` })
    ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Text', text: /^S06 · FOOTAGE$/ })).toBeDefined()
    expect(await ui.find({ key: 'stop' })).toBeDefined()
    await ui.unmount()

    // The preview is packed and the turn ends: the row offers the preview and the final.
    await $.tool.call({ tool: 'Bash', command: `cd ${FILM}; tl(){ node /s/tools/tl.mjs "$@"; }; tl pack` })
    await $.turn.complete({ turnId: 't1', reason: 'answer', answer: '', durationMs: 1, isAborted: false })
    ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ key: 'open-preview' })).toBeDefined()
    await ui.press({ key: 'open-preview' })
    expect(opened.at(-1)?.at(-1)).toBe(`${FILM}/delivery/App_preview.html`)
    await ui.press({ key: 'final' })
    expect(sent.at(-1)).toBe('I played the preview and it is approved. Make the final.')
    await ui.unmount()

    // The final is made: the row offers the film.
    await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs final` })
    await $.turn.complete({ turnId: 't2', reason: 'answer', answer: '', durationMs: 1, isAborted: false })
    ui = await $.ui.mount({ ...BAND, surface })
    // Its picture comes from the film: no still was drawn in this run, and the work folder is gone by now.
    if (surface === 'desktop') expect(await ui.find({ type: 'Image' })).toBeDefined()
    const pane = await $.ui.mount({ ...PANEL, surface })
    expect(await pane.find({ type: 'Image' })).toBeDefined()
    await pane.unmount()
    await ui.press({ key: 'open-film' })
    expect(opened.at(-1)?.at(-1)).toBe(`${FILM}/delivery/App_1080p60.mp4`)
    await ui.press({ key: 'another' })
    expect(await ui.find({ key: 'start' })).toBeDefined()
    await ui.unmount()
  })
}

test('the row speaks Traditional Chinese when asked to', { options: { language: 'zh-Hant' } }, async ($, on) => {
  const sent: string[] = []
  on('clock.now', () => ({ value: 1000 }))
  on('prompt.submit', (_, e) => {
    sent.push(e.text)
    return { text: e.text }
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ key: 'start' }))?.text).toBe('製作')
  await ui.press({ key: 'start' })
  expect(sent[0]).toContain('做到 HTML 預覽就停下來等我')
  await ui.unmount()
})

test('Make in a new chat waits for the first message and goes with it', async ($, on) => {
  const seen: { text: string; context?: readonly string[] }[] = []
  on('clock.now', () => ({ value: 1000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  // The app has the chat open but not started: what the button sends never becomes a turn.
  on('prompt.submit', (_, e) => {
    seen.push({ text: e.text, context: e.context })
    return { text: e.text }
  })
  const line = async (isWorking: boolean, text: RegExp) => {
    const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking }, surface: 'desktop' })
    const found = await ui.find({ type: 'Text', text })
    await ui.unmount()
    return found
  }
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  let ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: false }, surface: 'desktop' })
  await ui.press({ key: 'start' })
  await ui.unmount()
  expect(await line(false, /^Send a message below to begin$/)).toBeDefined()

  // It can be taken back, which leaves nothing behind.
  ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: false }, surface: 'desktop' })
  await ui.press({ key: 'stop' })
  expect(await ui.find({ key: 'start' })).toBeDefined()
  await $.prompt.submit({ text: 'hello', origin: { kind: 'sdk' } } as never)
  expect(seen.at(-1)?.context ?? []).toHaveLength(0)

  // Pressed again: the next message carries the request, once.
  await ui.press({ key: 'start' })
  await ui.unmount()
  await $.prompt.submit({ text: 'hi', origin: { kind: 'sdk' } } as never)
  expect(seen.at(-1)?.text).toBe('hi')
  expect(seen.at(-1)?.context?.[0]).toContain('Make a film of this project')
  await $.turn.start({ text: 'hi', turnId: 't1' })
  expect(await line(true, /^Reading the project$/)).toBeDefined()
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: '', durationMs: 1, isAborted: false })
  await $.prompt.submit({ text: 'thanks', origin: { kind: 'sdk' } } as never)
  expect(seen.at(-1)?.context ?? []).toHaveLength(0)
})

test('the preview plays in the app itself, and in the browser when the app cannot', async ($, on) => {
  const inApp: unknown[] = []
  let shown = 0
  const opened: string[][] = []
  let fails = false
  let hasServer = true
  let served = 0
  const sent: string[] = []
  on('prompt.submit', (_, e) => {
    sent.push(e.text)
    return { text: e.text }
  })
  // The person sends what they pointed at while the page is open.
  let point = () => {}
  let taken = () => {}
  let visit = () => {}
  let seen = () => {}
  const visited = new Promise<void>((resolve) => { visit = resolve })
  const isOpen = new Promise<void>((resolve) => { seen = resolve })
  const fronted: unknown[] = []
  const pointed = new Promise<void>((resolve) => { point = resolve })
  const handedOver = new Promise<void>((resolve) => { taken = resolve })
  on('process.spawn', async function* () {
    if (!hasServer) return { value: { code: 1, signal: null } } as never
    served++
    yield { stream: 'stdout', text: 'http://127.0.0.1:5123/App_' }
    yield { stream: 'stdout', text: 'preview.html\n' }
    await visited
    yield { stream: 'stdout', text: 'pages 1\n' }
    seen()
    await pointed
    yield { stream: 'stdout', text: 'ask "Change this:\\n1. Bot' }
    yield { stream: 'stdout', text: 'tle: bigger"\n' }
    taken()
    return { value: { code: 0, signal: null } } as never
  })
  on('clock.now', () => ({ value: 1000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('session.info', () => ({ value: { platform: 'macos', transcriptPath: '/t.jsonl' } as never }))
  on('fs.exists', () => ({ value: true }))
  let packedAt = 2000
  on('fs.stat', () => ({ value: { kind: 'file', size: 1, mtimeMs: packedAt, isLink: false } }))
  on('fs.read', (_, e) => ({ value: String(e.path).endsWith('now.png') ? ({ base64: PNG } as never) : String(e.path).endsWith('now.json') ? '{"t":1,"shot":1,"shots":1}' : JSON.stringify({ file: 'App' }) }))
  on('process.run', (_, e) => {
    if (!String(e.argv[1]).endsWith('/tools/library.mjs')) opened.push([...e.argv])
    return { value: { exitCode: 0, stdout: '', stderr: '' } as never }
  })
  on('mcp.call', (_, e) => {
    if (e.tool === 'show_pane') shown++
    else if (e.tool === 'tabs_select') fronted.push(e)
    else inApp.push(e)
    return { value: { content: [{ type: 'text', text: '{ "tabId": "tab-7" }' }], isError: fails } }
  })
  const folder = '/work/my app/film #1'
  await $.session.start({ cwd: '/work/my app', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Write', file_path: `${folder}/docs/02_storyboard.md`, content: '# Storyboard' })
  await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs pack' })
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: '', durationMs: 1, isAborted: false })

  // It opens by itself once it is ready, and again from the button, from one local server.
  expect(inApp).toHaveLength(1)
  expect(JSON.stringify(inApp)).toContain('http://127.0.0.1:5123/App_preview.html')
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'open-preview' })
  // The picture itself is a play button, in the row and in the panel.
  await ui.press({ key: 'play' })
  const pane = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await pane.press({ key: 'play' })
  await pane.unmount()
  expect(inApp).toHaveLength(4)
  expect(shown).toBe(4)
  expect(opened).toHaveLength(0)
  // While its page is open, the same tab comes to the front instead of a second one.
  visit()
  await isOpen
  await ui.press({ key: 'open-preview' })
  expect(inApp).toHaveLength(4)
  expect(JSON.stringify(fronted)).toContain('tab-7')
  fails = true
  await ui.press({ key: 'open-preview' })
  expect(opened.at(-1)?.at(-1)).toBe(`${folder}/delivery/App_preview.html`)
  await ui.unmount()

  // What the person points at in the page goes to Claude as their message, and the row is back at work.
  expect(served).toBe(1)
  point()
  await handedOver
  expect(sent).toEqual(['Change this:\n1. Bottle: bigger'])
  await $.turn.start({ text: sent[0] ?? '', turnId: 't2' })
  const working = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: true }, surface: 'desktop' })
  expect(await working.find({ key: 'stop' })).toBeDefined()
  await working.unmount()
  await $.turn.complete({ turnId: 't2', reason: 'answer', answer: '', durationMs: 1, isAborted: false })

  // Without a local server the page is opened from its file.
  fails = false
  hasServer = false
  const again = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await again.press({ key: 'open-preview' })
  await again.unmount()
  expect(JSON.stringify(inApp.at(-1))).toContain('file:///work/my%20app/film%20%231/delivery/App_preview.html')

  // A change that is not packed yet leaves the old preview where it is; the new one opens.
  fails = false
  const before = inApp.length
  await $.tool.call({ tool: 'Write', file_path: `${folder}/src/film.js`, content: '//' })
  await $.turn.complete({ turnId: 't2', reason: 'answer', answer: '', durationMs: 1, isAborted: false })
  expect(inApp).toHaveLength(before)
  packedAt = 3000
  await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs pack' })
  await $.turn.complete({ turnId: 't3', reason: 'answer', answer: '', durationMs: 1, isAborted: false })
  expect(inApp).toHaveLength(before + 1)
})

test('an option changed while a film is made leaves its Stop button working', async ($, on) => {
  const aborted: string[] = []
  let status = 'busy'
  on('clock.now', () => ({ value: 1000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.info', () => ({ value: { platform: 'macos', transcriptPath: '/t.jsonl', state: { status } } as never }))
  on('tool.call', () => ({ result: {} }))
  on('fs.exists', () => ({ value: true }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 1, mtimeMs: 5, isLink: false } }))
  on('fs.read', () => ({ value: JSON.stringify({ file: 'App' }) }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.abort', (_, e) => {
    aborted.push(e.turnId)
    return { value: undefined }
  })
  await $.turn.start({ text: 'Make a film', turnId: 'main-1' })
  await $.tool.call({ tool: 'Write', file_path: `${FILM}/docs/02_storyboard.md`, content: '# Storyboard' })
  // The engine starts the module anew and says so with session.start, in the middle of the turn.
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  let pane = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await pane.press({ key: 'stop' })
  expect(aborted).toEqual(['main-1'])
  await pane.unmount()
  // A session that is opened again has no turn running.
  await $.tool.call({ tool: 'Write', file_path: `${FILM}/docs/02_storyboard.md`, content: '# Storyboard' })
  status = 'idle'
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  pane = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  expect(await pane.find({ key: 'stop' })).toBeUndefined()
})

test('the picture of a tall film keeps its shape', async ($, on) => {
  const size = (...n: number[]) => n.flatMap((x) => [0, 0, x >> 8, x & 255])
  const png = btoa(String.fromCharCode(0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, ...size(480, 854), 8, 6, 0, 0, 0, 0))
  on('clock.now', () => ({ value: 1000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  on('session.info', () => ({ value: { platform: 'macos', transcriptPath: '/t.jsonl' } as never }))
  on('fs.exists', () => ({ value: true }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 1, mtimeMs: 2000, isLink: false } }))
  on('fs.read', (_, e) => ({ value: String(e.path).endsWith('now.png') ? ({ base64: png } as never) : String(e.path).endsWith('now.json') ? '{"t":1,"shot":1,"shots":1}' : JSON.stringify({ file: 'App', w: 1080, h: 1920 }) }))
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Write', file_path: `${FILM}/docs/02_storyboard.md`, content: '# Storyboard' })
  await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs frames work/a.jpg 0` })
  for (const [at, most] of [[BAND, 3], [PANEL, 14]] as const) {
    const ui = await $.ui.mount({ ...at, surface: 'desktop' })
    const { columns, rows } = ((await ui.find({ type: 'Image' }))?.props ?? {}) as { columns: number; rows: number }
    // A row is about 2.4 columns high.
    expect(rows * 2.4).toBeGreaterThan(columns * 1.4)
    expect(rows).toBeLessThanOrEqual(most)
    await ui.unmount()
  }
})

test('stop ends the running turn and offers to continue', async ($, on) => {
  const aborted: string[] = []
  const sent: string[] = []
  on('clock.now', () => ({ value: 1000 }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.abort', (_, e) => {
    aborted.push(e.turnId)
    return { value: undefined }
  })
  on('prompt.submit', (_, e) => {
    sent.push(e.text)
    return { text: e.text }
  })
  let ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'start' })
  await ui.unmount()
  await $.turn.start({ text: sent[0] ?? '', turnId: 'main-1' })
  ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'stop' })
  expect(aborted).toEqual(['main-1'])
  await ui.press({ key: 'resume' })
  expect(sent.at(-1)).toBe('Continue the film from where you stopped.')
  await ui.unmount()
})

test('a project of its own is not a film, and a run keeps its place', async ($, on) => {
  on('clock.now', () => ({ value: 1000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  // Only the film folder holds a film.json; every file in it is new.
  on('fs.exists', (_, e) => ({ value: String(e.path).startsWith(FILM + '/') }))
  // The final MP4 counts as new only once `made.final` is set.
  const made = { final: false }
  on('fs.stat', (_, e) => ({ value: { kind: 'file', size: 1, mtimeMs: String(e.path).endsWith('.mp4') && !made.final ? 0 : Number.MAX_SAFE_INTEGER, isLink: false } }))
  on('fs.read', () => ({ value: JSON.stringify({ file: 'App' }) }))
  await $.session.start({ cwd: '/work/app', surface: 'desktop', isInteractive: true })
  const end = (turnId: string) => $.turn.complete({ turnId, reason: 'answer', answer: '', durationMs: 1, isAborted: false })
  const shows = async (q: { key: string } | { type: string; text: RegExp }) => {
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
    const found = await ui.find(q)
    await ui.unmount()
    return found !== undefined
  }

  // Coding in the project's own src/ moves nothing.
  await $.tool.call({ tool: 'Write', file_path: '/work/app/src/app.js', content: 'x' })
  expect(await shows({ key: 'start' })).toBe(true)

  // A preview, then a check of the computer: the preview is still there.
  await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs pack` })
  await end('t1')
  await $.tool.call({ tool: 'Bash', command: 'node /s/tools/tl.mjs doctor' })
  await end('t2')
  expect(await shows({ key: 'open-preview' })).toBe(true)

  // The final is asked for but not written yet: the row keeps working instead of offering the preview again.
  await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs final` })
  await end('t3')
  expect(await shows({ type: 'Text', text: /^S11 · FINAL$/ })).toBe(true)
  made.final = true
  await end('t4')
  expect(await shows({ key: 'open-film' })).toBe(true)

  // Mixing the voice afterwards leaves the film finished.
  await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs vo-join` })
  await end('t5')
  expect(await shows({ key: 'open-film' })).toBe(true)
})

for (const surface of [...SURFACES, 'vscode', 'mobile'] as const) {
  test(`the panel shows the steps and the latest frame, on the ${surface}`, async ($, on) => {
    const open = new Set<string>()
    let broken = false
    let asked = ''
    on('clock.now', () => ({ value: 1000 }))
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('tool.call', () => ({ result: {} }))
    on('prompt.submit', (_, e) => {
      asked = e.text
      return { text: e.text }
    })
    on('turn.start', (_, e) => ({ turnId: e.turnId }))
    on('turn.complete', (_, e) => ({ text: e.answer }))
    on('ui.panes', () => ({ value: [...open].map((id) => ({ id, title: 'Throughline', isShown: true, isFocused: false, isPlaced: true })) }))
    on('ui.open', (_, e) => {
      open.add(e.id)
      return { value: { isPlaced: true } }
    })
    on('ui.close', (_, e) => {
      open.delete(e.id)
      return { value: undefined }
    })
    on('fs.exists', () => ({ value: true }))
    on('fs.stat', () => ({ value: { kind: 'file', size: 1, mtimeMs: 2000, isLink: false } }))
    on('fs.read', (_, e) => {
      if (String(e.path).endsWith('now.png')) return { value: { base64: PNG } as never }
      return { value: broken ? '{"t": 31.2, "sh' : JSON.stringify({ t: 31.2, shot: 4, shots: 9 }) }
    })
    await $.session.start({ cwd: '/work/app', surface, isInteractive: true })

    // Before a film: all eleven steps, and what one press does.
    let band = await $.ui.mount({ ...BAND, surface })
    await band.press({ key: 'panel' })
    expect([...open]).toEqual(['film'])
    let pane = await $.ui.mount({ ...PANEL, surface })
    expect(await pane.find({ type: 'Text', text: /^S11$/ })).toBeDefined()
    expect(await pane.find({ type: 'Text', text: /stops at a preview for you/ })).toBeDefined()
    expect(await pane.find({ type: 'Image' })).toBeUndefined()
    await pane.press({ key: 'start' })
    await pane.unmount()
    await $.turn.start({ turnId: 't1', text: asked })

    // The red light: in the empty picture, then beside the name once there is a picture, and out when Claude waits.
    const lights = async () => {
      const p = await $.ui.mount({ ...PANEL, surface })
      const n = JSON.stringify(await p.drawn()).split('"isInteractive":true').length - 1
      await p.unmount()
      return n
    }
    const light = surface === 'terminal' ? 0 : 1
    expect(await lights()).toBe(light)

    // A still drawn with tl frames shows up with its shot.
    await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs clips intro` })
    await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs frames work/a.jpg 31.2` })
    pane = await $.ui.mount({ ...PANEL, surface })
    expect(await pane.find({ type: 'Image' })).toBeDefined()
    expect(await pane.find({ type: 'Text', text: /^SHOT 4 \/ 9$/ })).toBeDefined()
    expect(await pane.find({ key: 'stop' })).toBeDefined()
    await pane.unmount()
    expect(await lights()).toBe(light)

    // Half-written facts about a still break nothing.
    broken = true
    await $.tool.call({ tool: 'Bash', command: `cd ${FILM} && node /s/tools/tl.mjs scan` })
    pane = await $.ui.mount({ ...PANEL, surface, props: { ...PANEL.props, placement: 'widget' } })
    expect(await pane.find({ type: 'Text', text: /^S06 · FOOTAGE$/ })).toBeDefined()
    await pane.unmount()

    // Once the turn has ended Claude waits for the person: nothing to stop.
    await $.turn.complete({ turnId: 't1', reason: 'answer', answer: '', durationMs: 1, isAborted: false })
    pane = await $.ui.mount({ ...PANEL, surface })
    expect(await pane.find({ key: 'stop' })).toBeUndefined()
    expect(await pane.find({ type: 'Text', text: /^Waiting for your answer/ })).toBeDefined()
    await pane.unmount()
    expect(await lights()).toBe(0)

    // A pane that went away without a word (a restarted session) opens again at the first press.
    open.clear()
    await band.press({ key: 'panel' })
    expect([...open]).toEqual(['film'])

    // The same button closes it.
    await band.press({ key: 'panel' })
    expect([...open]).toEqual([])
    await band.unmount()
  })
}

test('a survey keeps the band', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop', props: { ...BAND.props, hasSurvey: true } })
  expect(await ui.find({ key: 'start' })).toBeUndefined()
  await ui.unmount()
})
