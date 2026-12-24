// What was found in a project or on a website, before any of it is kept: every colour, brought down to a few that the person
// can still exchange, the logo, the typefaces. Nothing is saved until they say so.
import type { ElementConstructor, EngineInterface, RenderNode, SvgProps } from 'claude-code'

import type { Reading } from '../types'
import type { brandWords } from './brands'
import { HAIR, INK, LINE, LIT, MUTED, NIGHT, ORANGE, REC, bigNumber, contrast, gather, plate, sample } from './look'

type Ui = Pick<ReturnType<EngineInterface['ui']['resolve']>, 'Box' | 'Text' | 'Button' | 'Input'> & { Svg?: ElementConstructor<SvgProps> }
type Page = {
  ui: Ui
  night: boolean
  columns: number
  L: ReturnType<typeof brandWords>
  // small copies of the logos, in their order
  marks: (string | undefined)[]
  set: (change: Partial<Reading>) => unknown
  save: () => unknown
  later: () => unknown
  toHabits: () => unknown
  // one of the projects in the folder, or with `whole` all of them as one; and back to their list
  pick: (dir: string, name: string, whole?: boolean) => unknown
  back: () => unknown
  // what was typed may have been meant as a name, though a folder is called that
  empty?: () => unknown
}
const MOST_SQUARES = 16, MOST_PROJECTS = 8

// A square of colour. The app gives a box with a border round corners and room inside, so a small one grows: its edge is
// a square of its own behind it. One that would vanish on the dark ground gets a grey edge, the chosen one an orange ring.
export const chip = (Box: Ui['Box'], hex: string, width: number, height: number, isOn = false): RenderNode => {
  const inner = (by: number, color: string, inside?: RenderNode) => <Box width={width - by * 2} height={height - by} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={color}>{inside ?? null}</Box>
  return isOn ? inner(0, ORANGE, inner(0.2, NIGHT, inner(0.4, hex))) : contrast(hex, NIGHT) < 1.3 ? inner(0, LINE, inner(0.14, hex)) : inner(0, hex)
}

export function readingPage(r: Reading, { ui, night, columns, L, marks, set, save, later, toHabits, pick, back, empty }: Page): RenderNode {
  const { Box, Text, Button, Input, Svg } = ui
  const ink = night ? { color: INK } : {}
  const faint = night ? { color: MUTED } : { dimColor: true }
  const small = (key: string, label: string, press: () => unknown) =>
    night ? <Button key={key} label={label} plain onPress={async () => { await press() }}><Box><Text size="footnote" color={MUTED}>{label}</Text></Box></Button> : <Button key={key} label={label} plain dimColor onPress={async () => { await press() }} />
  const large = (key: string, label: string, press: () => unknown) =>
    night ? (
      <Button key={key} label={label} plain onPress={async () => { await press() }}>
        <Box key={`wide-${key}`} width={columns} paddingY="sm" justifyContent="center" backgroundColor={ORANGE} hover={{ backgroundColor: LIT }}><Text weight="semibold" color="#000000">{label}</Text></Box>
      </Button>
    ) : <Button key={key} label={label} variant="primary" onPress={async () => { await press() }} />
  const page = (...inside: (RenderNode | false)[]) => <Box flexDirection="column" gap={night ? 'lg' : 1} {...(night ? { width: columns } : {})}>{inside.map((x) => x || null)}</Box>

  const f = r.found, hair = night ? <Box height={0.06} width="100%" backgroundColor={HAIR} /> : null
  // ── a folder that only holds projects: one of them has to be named ──
  if (!f && r.inside && !r.isPicked) {
    const P = r.inside.projects, dir = r.inside.dir
    return page(
      <Box key="inside" flexDirection="column" gap={night ? 'xs' : 0}>
        <Text size="footnote" {...faint}>{L.inFolder(r.inside.name)}</Text>
        <Box gap="sm" alignItems="flex-end">
          {night && Svg ? <Svg source={bigNumber(P.length)} alt={String(P.length)} width={String(P.length).length * 44 + 4} height={62} /> : null}
          <Text size={night ? 'title' : 'body'} weight="bold" {...ink}>{night ? L.nProjects : `${P.length} ${L.nProjects}`}</Text>
        </Box>
        <Text {...ink}>{L.whichOne}</Text>
        {r.error ? <Text size="footnote" color={LIT}>{r.error}</Text> : null}
      </Box>,
      <Box key="projects" flexDirection="column">
        {P.slice(0, r.isAll ? P.length : MOST_PROJECTS).map((x) => night ? (
          <Box key={`in-${x.dir}`} flexDirection="column">
            {hair}
            <Button key={`pick-${x.name}`} label={`${x.name}, ${L.ago(x.days)}`} plain onPress={async () => { await pick(x.dir, x.name) }}>
              <Box width={columns} paddingY="sm" gap="sm" alignItems="center" hover={{ backgroundColor: HAIR }}>
                <Box flexGrow={1} flexShrink={1}><Text weight="medium" wrap="truncate-end" {...ink}>{x.name}</Text></Box>
                <Text size="footnote" {...faint}>{L.ago(x.days)}</Text>
              </Box>
            </Button>
          </Box>
        ) : <Button key={`pick-${x.name}`} label={`${x.name}  ${L.ago(x.days)}`} plain onPress={async () => { await pick(x.dir, x.name) }} />)}
        {hair}
      </Box>,
      <Box key="beside" gap="md" flexWrap="wrap">
        {!r.isAll && P.length > MOST_PROJECTS ? small('all-projects', L.showAll(P.length), () => set({ isAll: true })) : null}
        {small('as-one', L.asOne, () => pick(dir, r.inside?.name ?? '', true))}
        {empty ? small('start-empty', L.startEmpty(r.what), empty) : null}
        {small('later', L.notNow, later)}
        {small('to-habits', L.habits, toHabits)}
      </Box>,
    )
  }
  if (!f) {
    return page(
      <Box key="reading" gap="sm" alignItems="center">{Svg ? <Svg source={REC} alt="" width={10} height={10} isInteractive /> : null}<Text {...ink}>{L.reading(r.what)}</Text></Box>,
      <Box key="beside" gap="md">{small('later', L.cancel, later)}{small('to-habits', L.habits, toHabits)}</Box>,
    )
  }
  // The other surfaces cannot draw many small squares to choose from: there the few are shown at once.
  const isDone = r.isDone === true || !night || f.count <= f.families.length
  const kept = (i: number) => r.keep[i] ?? f.families[i]?.hex ?? ''
  const keep = (i: number, hex: string) => set({ keep: f.families.map((_, k) => (k === i ? hex : kept(k))) })
  const square = (i: number, hex: string) => {
    const isOn = kept(i) === hex
    return night ? (
      <Box key={`sq-${hex}`}><Button key={`keep-${i}-${hex}`} label={L.keepThis(hex)} plain onPress={async () => { await keep(i, hex) }}>{chip(Box, hex, 2.1, 1, isOn)}</Button></Box>
    ) : <Button key={`keep-${i}-${hex}`} label={hex} plain dimColor onPress={async () => { await keep(i, hex) }} />
  }
  const row = (x: (typeof f.families)[number], i: number) => {
    const name = L.colour(x.name), hex = kept(i), others = x.all.filter((o) => o !== hex)
    if (!night) return <Box key={`fam-${i}`} columnGap={1} flexWrap="wrap"><Text color={hex}>████</Text><Text>{`${name} ${hex}`}</Text>{others.slice(0, 4).map((x) => square(i, x))}</Box>
    if (isDone) return <Box key={`fam-${i}`}>{Svg ? <Svg source={gather(hex, name, x.all, r.isDone === true)} alt={`${name} ${hex}`} isInteractive={r.isDone === true} /> : <Text>{`${name} ${hex}`}</Text>}</Box>
    return (
      <Box key={`fam-${i}`} gap="sm" alignItems="center">
        {chip(Box, hex, 6.4, 3)}
        <Box flexWrap="wrap" gap="xs" flexShrink={1} alignItems="center">
          {x.all.slice(0, MOST_SQUARES).map((x) => square(i, x))}
          {x.all.length > MOST_SQUARES ? <Text size="caption" {...faint}>{`+${x.all.length - MOST_SQUARES}`}</Text> : null}
        </Box>
      </Box>
    )
  }
  const out = (why: string, some: string[]) => some.length > 0 && (
    <Box gap="sm" alignItems="center">
      <Box flexGrow={1} flexShrink={1}><Text size="footnote" {...faint}>{why}</Text></Box>
      {night ? <Box gap="xs">{some.slice(0, 5).map((x) => <Box width={1.4} height={0.7} backgroundColor={x} />)}</Box> : <Text>{some.slice(0, 5).map((x) => <Text color={x}>■</Text>)}</Text>}
    </Box>
  )
  const n = isDone ? f.families.length : f.count
  return page(
    <Box key="found" flexDirection="column" gap={night ? 'xs' : 0}>
      <Text size="footnote" {...faint}>{f.dir ? L.foundIn(f.from) : L.foundOn(f.from)}</Text>
      {f.count > 0 && (
        <Box gap="sm" alignItems="flex-end">
          {night && Svg ? <Svg source={bigNumber(n)} alt={String(n)} width={String(n).length * 44 + 4} height={62} /> : null}
          <Text size={night ? 'title' : 'body'} weight="bold" {...ink}>{night ? L.nColours : isDone && f.count > n ? L.broughtDown(f.count, n) : `${n} ${L.nColours}`}</Text>
        </Box>
      )}
    </Box>,
    f.families.length > 0 && <Box key="families" flexDirection="column" gap={night ? 'sm' : 0}>{f.families.map(row)}</Box>,
    f.left.length + f.rest.length > 0 && (
      <Box key="left" flexDirection="column" gap={night ? 'sm' : 0}>
        {hair}
        {out(L.leftOut, f.left)}
        {out(L.restOut, f.rest)}
      </Box>
    ),
    (f.logos.length > 0 || f.type.length > 0) && (
      <Box key="look" flexDirection="column" gap={night ? 'sm' : 0}>
        {hair}
        {f.logos.length > 0 && (
          <Box gap="md" alignItems="center">
            {night && Svg ? marks.map((png, i) => { const w = f.logos[i]?.use === 'icon' ? 56 : 128; return png ? <Svg source={plate(png, kept(0), w, 56)} alt={L.logo} width={w} height={56} /> : null }) : null}
            <Text size="footnote" {...faint}>{night ? L.logo : `${L.logo}: ${f.logos.map((l) => l.file.replace(/^.*[\\/]/, '')).join(', ')}`}</Text>
          </Box>
        )}
        {f.type.map((t) => (
          <Box key={`type-${t.family}`} gap="md" alignItems="center">
            {night && Svg ? <Svg source={sample(t.family, t.weight ?? '')} alt="Aa" width={92} height={44} /> : null}
            <Box flexDirection="column" flexShrink={1}><Text {...ink}>{t.family}</Text><Text size="footnote" {...faint}>{L.typeUse(t.use)}</Text></Box>
          </Box>
        ))}
      </Box>
    ),
    <Box key="keep" flexDirection="column" gap={night ? 'sm' : 0}>
      {isDone && (r.isNaming ? (
        <Input key="in-found" value={r.name} placeholder={L.freshHow} submitLabel={L.save} autoFocus onSubmit={async (text) => { await set({ isNaming: undefined, error: undefined, ...(text.trim() ? { name: text.trim() } : {}) }) }} />
      ) : null)}
      {r.error ? <Text size="footnote" color={LIT}>{r.error}</Text> : null}
      {isDone ? large('keep-found', r.isSaving ? L.saving : L.keepAs(r.name), save) : large('bring', L.bringDown(f.families.length), () => set({ isDone: true, keep: f.families.map((_, i) => kept(i)) }))}
      {!isDone && <Text size="footnote" {...faint}>{L.tapOne}</Text>}
      {isDone && Object.keys(f.words).length > 0 && <Text size="footnote" {...faint}>{L.wordsToo}</Text>}
      <Box gap="md" flexWrap="wrap">
        {isDone && night && f.count > f.families.length ? small('choose', L.chooseAgain, () => set({ isDone: false, isNaming: undefined, error: undefined })) : null}
        {isDone && !r.isNaming ? small('rename', L.otherName, () => set({ isNaming: true, error: undefined })) : null}
        {r.inside ? small('others', L.others, back) : null}
        {empty ? small('start-empty', L.startEmpty(r.what), empty) : null}
        {small('later', L.notNow, later)}
        {small('to-habits', L.habits, toHabits)}
      </Box>
    </Box>,
  )
}
