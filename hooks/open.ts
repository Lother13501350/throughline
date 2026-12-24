import type { EngineInterface } from 'claude-code'

// Opens a file or a folder with the computer's own app for it.
export async function openFile($: EngineInterface, file: string | undefined, missing: string) {
  if (!file || !(await $.fs.exists(file).catch(() => false))) return $.ui.toast(missing)
  const { platform } = await $.session.info()
  const argv = platform === 'macos' ? ['open', file] : platform === 'windows' ? ['cmd', '/c', 'start', '', file] : platform === 'wsl' ? ['wslview', file] : ['xdg-open', file]
  await $.process.run(argv).catch(() => $.ui.toast(file))
}
