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
  frame?: Frame
}

// The panel's pages: the film, the library, and two of settings.
export type Tab = 'film' | 'library' | 'brands' | 'habits'
// A finished film as the panel lists it. `goes`: when it goes out next, none while it has no day. `left`: of its `places`, how many
// it has not reached yet. `isStill`: its cover is a frame of a wide film.
export type Goes = { day: string; time: string }
// `slots`: when it goes out, and where to at that moment. `check`: something to look at before it is posted.
export type Slot = Goes & { names: string[] }
export type Listed = { id: string; name: string; folder: string; colour: string; isStill: boolean; cover: string; goes?: Goes; places: number; left: number; day?: string; slots?: Slot[]; check?: boolean }
export type Library = { next: string | null; films: Listed[]; error?: string }
// A brand as `tl brand` tells it. `check`: Claude read it somewhere and the person has not confirmed it yet.
export type Entry = { check?: boolean; lost?: boolean }
export type Brand = {
  id: string
  // where its files are (absolute)
  folder: string
  // what it held when it was read: a change names it, and is refused once something else has changed the brand
  rev?: string
  // its file cannot be read
  error?: string
  hidden?: boolean
  into?: string
  // the places that wait for the person: "say", "facts.2"
  waits: string[]
  name: string
  kind: string
  say: string
  what: string
  who: string
  apart: string
  line: string
  tone: string
  narrator: string
  flow: string[]
  logos: (Entry & { file: string; use?: string })[]
  colours: (Entry & { hex: string; name?: string; share?: number; near?: string[] })[]
  type: (Entry & { family: string; use?: string; weight?: string | number; file?: string })[]
  facts: (Entry & { text: string; until?: string; source?: string; over?: boolean })[]
  materials: (Entry & { file: string; what?: string; source?: string })[]
  films: (Entry & { name: string; idea?: string; length?: number | string; date?: string; folder?: string })[]
  rules: (Entry & { text: string })[]
}
export type Project = { dir: string; name: string; brand: string | null; there: boolean }
export type Shelf = { here: Project | null; brands: Brand[]; projects: Project[] }
// What `tl brand find` read out of a project or a website. `all`: the colours that look like the one it would keep.
export type Found = {
  from: string
  name: string
  // the project's folder, or the site's address
  dir?: string
  address?: string
  count: number
  families: { name: string; hex: string; all: string[]; share: number }[]
  // colours that stay out: those only on warnings, and those that look like none of the few
  left: string[]
  rest: string[]
  logos: { file: string; use: string }[]
  type: { family: string; use: string; weight?: string; file?: string }[]
  words: { what?: string; line?: string }
}
// A folder that is no project itself and only holds some. `days`: since they were worked on last.
export type Inside = { dir: string; name: string; projects: { dir: string; name: string; days: number }[] }
// A reading the person has not kept yet: what is being read, what was found, the colour they keep of each family, and the name.
// `inside`: the projects to choose from; `isPicked`: one of them is being read, or was; `isAll`: every one of them is listed.
export type Reading = { what: string; isWord?: boolean; inside?: Inside; isPicked?: boolean; isAll?: boolean; found?: Found; keep: string[]; name: string; isDone?: boolean; isNaming?: boolean; isSaving?: boolean; error?: string }
// What is open on the brands page.
export type Desk = {
  open?: string
  // the folder that was closed last: it plays its closing
  shut?: string
  sections: string[]
  // the place whose words are being written
  editing?: string
  colour: number
  material?: number
  // the project whose brand is being chosen
  picking?: string
  merging?: boolean
  adding?: boolean
  // the person has put the reading of this project aside
  isLater?: boolean
  hidden?: boolean
  // what just happened, the step that takes it back, and the place it belongs to
  note?: { text: string; step?: string; isBad?: boolean; place?: string }
}
// How the person wants every film, as `tl habits` tells it. `voice`: '' while they pick the language for each film.
// `off`: the rules of the built-in style that do not hold for them.
export type Habits = { habits: string[]; picture: string; voice: string; off: string[] }
// What is open on the habits page. `at`: where the note stands, a line of the list or, below 0, the field, the choices, the style.
export type Bench = {
  scope: 'all' | 'one'
  // the line that is being rewritten
  editing?: string
  // `step`, `back`: what takes it back, for a brand and for every film
  note?: { text: string; at: number; isBad?: boolean; step?: string; back?: { n: number; text: string } }
}

declare module 'claude-code' {
  interface PluginState {
    'motiarc-throughline': { run: Run; busy: boolean; turn: string; tab: Tab; desk: Desk; shelf: Shelf | null; reading: Reading | null; habits: Habits | null; bench: Bench; library: Library | null }
  }
}
