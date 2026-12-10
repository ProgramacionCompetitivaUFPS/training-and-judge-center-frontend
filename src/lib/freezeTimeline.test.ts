import { describe, it, expect } from 'vitest'

import type { ContestSchedule } from './contestSchedule'
import { buildTimelineGeometry, type MarkerKey, type TimelineSegment } from './freezeTimeline'

const NONE: ContestSchedule = { durationMinutes: 240, freezeStartMinutes: null, revealKind: 'none', revealAtMinutes: null }
const MANUAL: ContestSchedule = { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'manual', revealAtMinutes: null }
const AUTO_AT_END: ContestSchedule = { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'auto', revealAtMinutes: 240 }
const AUTO_AFTER_END: ContestSchedule = { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'auto', revealAtMinutes: 270 }

describe('buildTimelineGeometry', () => {
  it.each<[string, ContestSchedule, number | undefined, TimelineSegment[], MarkerKey[]]>([
    ['sin freeze es una sola franja en vivo', NONE, undefined,
      [{ kind: 'live', minutes: 240 }], ['start', 'end']],
    ['freeze con revelado manual deja una cola abierta', MANUAL, undefined,
      [{ kind: 'live', minutes: 180 }, { kind: 'frozen', minutes: 60 }, { kind: 'open', minutes: 45 }],
      ['start', 'freeze', 'end', 'revealManual']],
    ['freeze con revelado al terminar no tiene cola', AUTO_AT_END, undefined,
      [{ kind: 'live', minutes: 180 }, { kind: 'frozen', minutes: 60 }],
      ['start', 'freeze', 'endAndReveal']],
    ['freeze con revelado 30 min después tiene cola pendiente', AUTO_AFTER_END, undefined,
      [{ kind: 'live', minutes: 180 }, { kind: 'frozen', minutes: 60 }, { kind: 'pending', minutes: 30 }],
      ['start', 'freeze', 'end', 'reveal']],
    ['el marcador Ahora aparece al estar en curso', AUTO_AFTER_END, 85,
      [{ kind: 'live', minutes: 180 }, { kind: 'frozen', minutes: 60 }, { kind: 'pending', minutes: 30 }],
      ['start', 'freeze', 'end', 'reveal', 'now']],
  ])('%s', (_, schedule, nowMinutes, segments, keys) => {
    const geometry = buildTimelineGeometry(schedule, nowMinutes)
    expect(geometry.segments).toEqual(segments)
    expect(geometry.markers.map((m) => m.key)).toEqual(keys)
  })

  it.each([[-1], [241]])('no añade el marcador Ahora fuera de la duración (%i)', (nowMinutes) => {
    const geometry = buildTimelineGeometry(NONE, nowMinutes)
    expect(geometry.markers.map((m) => m.key)).toEqual(['start', 'end'])
  })

  it('el revelado con espera ocupa la duración más la espera', () => {
    const geometry = buildTimelineGeometry(AUTO_AFTER_END)
    expect(geometry.totalMinutes).toBe(270)
  })

  it('el revelado manual añade 45 minutos de cola', () => {
    const geometry = buildTimelineGeometry(MANUAL)
    expect(geometry.totalMinutes).toBe(285)
  })

  it('el marcador de revelado llega al 100 % y se ancla a la derecha', () => {
    const reveal = buildTimelineGeometry(AUTO_AFTER_END).markers.find((m) => m.key === 'reveal')
    expect(reveal).toMatchObject({ percent: 100, anchor: 'end' })
  })

  it('el marcador de inicio está en 0 % y se ancla a la izquierda', () => {
    const start = buildTimelineGeometry(NONE).markers.find((m) => m.key === 'start')
    expect(start).toMatchObject({ percent: 0, anchor: 'start' })
  })

  it('con revelado incompleto termina en el fin, sin cola', () => {
    const geometry = buildTimelineGeometry({ ...MANUAL, revealKind: 'incomplete' })

    expect(geometry.totalMinutes).toBe(240)
    expect(geometry.markers.map((m) => m.key)).toEqual(['start', 'freeze', 'end'])
  })

  it('un marcador al 50 % se centra', () => {
    const now = buildTimelineGeometry(AUTO_AFTER_END, 135).markers.find((m) => m.key === 'now')
    expect(now).toMatchObject({ percent: 50, anchor: 'center' })
  })
})
