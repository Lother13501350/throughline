// What the button keeps for the session: where the film is in the process.
export type Phase = 'idle' | 'working' | 'stopped' | 'preview' | 'done'
export type Run = {
  phase: Phase
  // 1 to 11, the step of the skill's process the work has reached
  step: number
  // when the film was started, so older files in the folder do not count
  since: number
  // writes to docs/01_concept.md: the first is research, a later one the idea
  conceptWrites: number
  // the film folder, once known (absolute)
  film?: string
  // the files to open
  preview?: string
  final?: string
}

declare module 'claude-code' {
  interface PluginState {
    throughline: { run: Run }
  }
}
