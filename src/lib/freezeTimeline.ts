import type { ContestSchedule } from './contestSchedule'

export const MANUAL_TAIL_MINUTES = 45

export type SegmentKind = 'live' | 'frozen' | 'pending' | 'open'

export interface TimelineSegment {
  kind: SegmentKind
  minutes: number
}

export type MarkerKey = 'start' | 'freeze' | 'end' | 'endAndReveal' | 'reveal' | 'revealManual' | 'now'

export type MarkerAnchor = 'start' | 'center' | 'end'

export type MarkerSide = 'above' | 'below' | 'lower'

export interface TimelineMarker {
  key: MarkerKey
  minutes: number
  percent: number
  side: MarkerSide
  anchor: MarkerAnchor
}

export interface TimelineGeometry {
  totalMinutes: number
  segments: TimelineSegment[]
  markers: TimelineMarker[]
}

const EDGE_PERCENT = 8
const LABEL_PERCENT = 16
const ROWS: MarkerSide[] = ['above', 'below', 'lower']
const MOVABLE_KEYS = new Set<MarkerKey>(['freeze', 'now'])

function anchorOf(percent: number): MarkerAnchor {
  if (percent < EDGE_PERCENT) return 'start'
  if (percent > 100 - EDGE_PERCENT) return 'end'
  return 'center'
}

function labelRange({ percent, anchor }: TimelineMarker): [number, number] {
  if (anchor === 'start') return [percent, percent + LABEL_PERCENT]
  if (anchor === 'end') return [percent - LABEL_PERCENT, percent]
  return [percent - LABEL_PERCENT / 2, percent + LABEL_PERCENT / 2]
}

function overlaps(a: TimelineMarker, b: TimelineMarker): boolean {
  const [aFrom, aTo] = labelRange(a)
  const [bFrom, bTo] = labelRange(b)
  return aFrom < bTo && bFrom < aTo
}

function separateLabels(markers: TimelineMarker[]): TimelineMarker[] {
  const placed = markers.filter((m) => !MOVABLE_KEYS.has(m.key))
  const sides = new Map<MarkerKey, MarkerSide>()
  for (const marker of markers.filter((m) => MOVABLE_KEYS.has(m.key))) {
    const candidates = ROWS.slice(ROWS.indexOf(marker.side))
    const free = candidates.find((side) => !placed.some((other) => other.side === side && overlaps(marker, other)))
    const side = free ?? 'lower'
    sides.set(marker.key, side)
    placed.push({ ...marker, side })
  }
  return markers.map((m) => ({ ...m, side: sides.get(m.key) ?? m.side }))
}

function tailMinutes({ durationMinutes, revealKind, revealAtMinutes }: ContestSchedule): number {
  if (revealKind === 'manual') return MANUAL_TAIL_MINUTES
  if (revealKind === 'auto' && revealAtMinutes !== null) return revealAtMinutes - durationMinutes
  return 0
}

export function buildTimelineGeometry(schedule: ContestSchedule, nowMinutes?: number): TimelineGeometry {
  const { durationMinutes: duration, freezeStartMinutes: freezeStart, revealKind } = schedule
  const tail = tailMinutes(schedule)
  const total = duration + tail

  const segments: TimelineSegment[] = [{ kind: 'live', minutes: freezeStart ?? duration }]
  if (freezeStart !== null) segments.push({ kind: 'frozen', minutes: duration - freezeStart })
  if (revealKind === 'auto' && tail > 0) segments.push({ kind: 'pending', minutes: tail })
  if (revealKind === 'manual') segments.push({ kind: 'open', minutes: MANUAL_TAIL_MINUTES })

  const raw: { key: MarkerKey; minutes: number; side: MarkerSide }[] = [{ key: 'start', minutes: 0, side: 'above' }]
  if (freezeStart !== null) raw.push({ key: 'freeze', minutes: freezeStart, side: 'above' })
  raw.push(revealKind === 'auto' && tail === 0
    ? { key: 'endAndReveal', minutes: duration, side: 'above' }
    : { key: 'end', minutes: duration, side: 'above' })
  if (revealKind === 'auto' && tail > 0) raw.push({ key: 'reveal', minutes: duration + tail, side: 'below' })
  if (revealKind === 'manual') raw.push({ key: 'revealManual', minutes: duration + MANUAL_TAIL_MINUTES, side: 'below' })
  if (nowMinutes !== undefined && nowMinutes >= 0 && nowMinutes <= duration) {
    raw.push({ key: 'now', minutes: nowMinutes, side: 'below' })
  }

  const markers: TimelineMarker[] = raw.map(({ key, minutes, side }) => {
    const percent = (minutes / total) * 100
    return { key, minutes, percent, side, anchor: anchorOf(percent) }
  })

  return { totalMinutes: total, segments, markers: separateLabels(markers) }
}
