// Pages of the skill's own in the desktop app's browser column: the preview of a film, and the library.
// Each comes from a small local server, so that a page can send back what the person does on it.
import type { EngineInterface } from 'claude-code'

// `key`: one server and one tab each. `argv`: what starts it. `heard`: what the page tells us, a line at a time.
export type Page = { key: string; argv: string[]; heard: (line: string) => unknown }

// The address of a page's server, started once and kept until the session ends.
const served = new Map<string, Promise<string | undefined>>()
// How many tabs show it now, and the one it was opened in, so that it is not opened a second time.
const open = new Map<string, number>()
const tabs = new Map<string, string>()
export function serve($: EngineInterface, { key, argv, heard }: Page): Promise<string | undefined> {
  const known = served.get(key)
  if (known) return known
  const address = new Promise<string | undefined>((resolve) => {
    void (async () => {
      try {
        let said = ''
        for await (const { stream, text } of $.process.spawn({ argv })) {
          if (stream !== 'stdout') continue
          said += text
          const lines = said.split('\n')
          said = lines.pop() ?? ''
          for (const line of lines) {
            if (line.startsWith('http:')) resolve(line.trim())
            else if (line.startsWith('pages ')) open.set(key, Number(line.slice(6)))
            else await heard(line)
          }
        }
      } catch {
        // Without it the page opens in the computer's browser, or says that it cannot.
      }
      served.delete(key)
      open.delete(key)
      resolve(undefined)
    })()
  })
  served.set(key, address)
  return address
}

// The words after "ask ": a message of the person's, written as JSON.
export const asked = (line: string): string | undefined => {
  if (!line.startsWith('ask ')) return undefined
  try {
    const text: unknown = JSON.parse(line.slice(4))
    return typeof text === 'string' ? text : undefined
  } catch {
    return undefined
  }
}

// Opens the page in the app's own browser and brings that column on screen: a page opened in a closed column stays out of
// sight. `at`: the place on it, "#..."; `file`: what plays without the server. False when the app did not open it.
export async function openBeside($: EngineInterface, page: Page, { at, file }: { at?: string; file?: string } = {}): Promise<boolean> {
  const call = (server: string, tool: string, input: Record<string, unknown>) => $.mcp.call(server, tool, input).catch(() => undefined)
  const show = () => call('ccd_view', 'show_pane', { pane: 'preview' })
  const tab = tabs.get(page.key)
  if (tab && open.get(page.key)) {
    const there = await call('Claude Browser', 'tabs_select', { tabId: tab })
    if (there && !there.isError) {
      if (at !== undefined) await call('Claude Browser', 'navigate', { tabId: tab, url: `${await serve($, page)}${at}` })
      await show()
      return true
    }
  }
  const address = await serve($, page)
  let opened = address ? await call('Claude Browser', 'preview_start', { url: address + (at ?? '') }) : undefined
  // From a file it still plays; what is pointed at is then copied to be pasted here.
  if ((!opened || opened.isError) && file) opened = await call('Claude Browser', 'preview_start', { url: `file://${file.startsWith('/') ? '' : '/'}${encodeURI(file).replace(/#/g, '%23').replace(/\?/g, '%3F')}` })
  if (!opened || opened.isError) return false
  const opens = /"tabId":\s*"([^"]+)"/.exec(opened.content.map((x) => (x.type === 'text' ? x.text : '')).join('\n'))?.[1]
  if (opens) tabs.set(page.key, opens)
  await show()
  return true
}
