import type { ContestSchedule } from './contestSchedule'

export const MANUAL_TAIL_MINUTES = 45

export type SegmentKind = 'live' | 'frozen' | 'pending' | 'open'

export interface TimelineSegment {
  kind: SegmentKind
  minutes: number
}

export type MarkerKey = 'start' | 'freeze' | 'end' | 'endAndReveal' | 'reveal' | 'revealManual' | 'now'

export type MarkerAnchor = 'start' | 'center' | 'end'

export interface TimelineMarker {
  key: MarkerKey
  minutes: number
  percent: number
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

  const raw: { key: MarkerKey; minutes: number }[] = [{ key: 'start', minutes: 0 }]
  if (freezeStart !== null) raw.push({ key: 'freeze', minutes: freezeStart })
  raw.push({ key: revealKind === 'auto' && tail === 0 ? 'endAndReveal' : 'end', minutes: duration })
  if (revealKind === 'auto' && tail > 0) raw.push({ key: 'reveal', minutes: duration + tail })
  if (revealKind === 'manual') raw.push({ key: 'revealManual', minutes: duration + MANUAL_TAIL_MINUTES })
  if (nowMinutes !== undefined && nowMinutes >= 0 && nowMinutes <= duration) {
    raw.push({ key: 'now', minutes: nowMinutes })
  }

  const markers: TimelineMarker[] = raw.map(({ key, minutes }) => {
    const percent = (minutes / total) * 100
    return { key, minutes, percent, anchor: anchorOf(percent) }
  })

  return { totalMinutes: total, segments, markers }
}
