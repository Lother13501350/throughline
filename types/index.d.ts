// What the button keeps for the session: where the film is in the process.
export type Phase = 'idle' | 'working' | 'stopped' | 'preview' | 'done'
// The still `tl frames` drew last: its file, when it was written, its second, and the shot it is in.
export type Frame = { file: string; at: number; t: number; shot: number; shots: number }
export type Run = {
  phase: Phase
  // 1 to 11, the step of the skill's process the work has reached
  step: number
  // when the film was started, so older files in the folder do not count
  since: number
  // a request a button sent whose turn has not begun yet
  asked?: string
  // writes to docs/01_concept.md: the first is research, a later one the idea
  conceptWrites: number
  // the film folder, once known (absolute)
  film?: string
  // the files to open
  preview?: string
  final?: string
  // when the preview that opened by itself was made
  opened?: number
  // what the finished preview or film is, for the small print
  dur?: number
  shots?: number
  format?: string
  frame?: Frame
}

declare module 'claude-code' {
  interface PluginState {
    'motiarc-throughline': { run: Run; busy: boolean }
  }
}
