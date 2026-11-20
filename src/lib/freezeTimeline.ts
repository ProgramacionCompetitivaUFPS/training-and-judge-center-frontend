import type { ContestSchedule } from './contestSchedule'

/** Cola fija que se muestra tras el fin cuando el revelado es manual. */
export const MANUAL_TAIL_MINUTES = 45

export type SegmentKind = 'live' | 'frozen' | 'pending' | 'open'

/** Tramo de la barra; `minutes` determina su ancho. */
export interface TimelineSegment {
  kind: SegmentKind
  minutes: number
}

export type MarkerKey = 'start' | 'freeze' | 'end' | 'endAndReveal' | 'reveal' | 'revealManual' | 'now'

export type MarkerAnchor = 'start' | 'center' | 'end'

/** Marca sobre la barra; `percent` es su posición horizontal. */
export interface TimelineMarker {
  key: MarkerKey
  minutes: number
  percent: number
  side: 'above' | 'below'
  anchor: MarkerAnchor
}

export interface TimelineGeometry {
  totalMinutes: number
  segments: TimelineSegment[]
  markers: TimelineMarker[]
}

const EDGE_PERCENT = 8

function anchorOf(percent: number): MarkerAnchor {
  if (percent < EDGE_PERCENT) return 'start'
  if (percent > 100 - EDGE_PERCENT) return 'end'
  return 'center'
}

/** Segmentos y marcadores de la línea de tiempo; `nowMinutes` solo se marca dentro de la duración. */
export function buildTimelineGeometry(schedule: ContestSchedule, nowMinutes?: number): TimelineGeometry {
  const { durationMinutes: duration, freezeStartMinutes: freezeStart, revealKind, revealAtMinutes } = schedule
  const tail = revealKind === 'auto' && revealAtMinutes !== null
    ? revealAtMinutes - duration
    : revealKind === 'manual' ? MANUAL_TAIL_MINUTES : 0
  const total = duration + tail

  const segments: TimelineSegment[] = [{ kind: 'live', minutes: freezeStart ?? duration }]
  if (freezeStart !== null) segments.push({ kind: 'frozen', minutes: duration - freezeStart })
  if (revealKind === 'auto' && tail > 0) segments.push({ kind: 'pending', minutes: tail })
  if (revealKind === 'manual') segments.push({ kind: 'open', minutes: MANUAL_TAIL_MINUTES })

  const raw: { key: MarkerKey; minutes: number; side: 'above' | 'below' }[] = [{ key: 'start', minutes: 0, side: 'above' }]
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

  return { totalMinutes: total, segments, markers }
}
