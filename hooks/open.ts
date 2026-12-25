import type { EngineInterface } from 'claude-code'

// Opens a file, a folder or an address with the computer's own app for it.
export async function openAddress($: EngineInterface, what: string) {
  const { platform } = await $.session.info()
  const argv = platform === 'macos' ? ['open', what] : platform === 'windows' ? ['cmd', '/c', 'start', '', what] : platform === 'wsl' ? ['wslview', what] : ['xdg-open', what]
  await $.process.run(argv).catch(() => $.ui.toast(what))
}
export async function openFile($: EngineInterface, file: string | undefined, missing: string) {
  if (!file || !(await $.fs.exists(file).catch(() => false))) return $.ui.toast(missing)
  await openAddress($, file)
}
