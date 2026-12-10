import { describe, it, expect } from 'vitest'

import {
  buildContestSchedule,
  describeSchedule,
  formatDurationFromDates,
  formatTimeOfDay,
  type ContestSchedule,
  type ScheduleInput,
} from './contestSchedule'

const START = '2027-06-01T10:00'
const END = '2027-06-01T14:00'

function scheduleInput(overrides: Partial<ScheduleInput> = {}): ScheduleInput {
  return {
    startTime: START,
    endTime: END,
    freezeMinutes: 0,
    revealMode: 'manual',
    revealDelay: undefined,
    ...overrides,
  }
}

describe('buildContestSchedule', () => {
  it.each<[string, Partial<ScheduleInput>, ContestSchedule | null]>([
    ['sin freeze (0) no tiene revelado', { freezeMinutes: 0 }, { durationMinutes: 240, freezeStartMinutes: null, revealKind: 'none', revealAtMinutes: null }],
    ['sin freeze (null) no tiene revelado', { freezeMinutes: null }, { durationMinutes: 240, freezeStartMinutes: null, revealKind: 'none', revealAtMinutes: null }],
    ['sin freeze (undefined) no tiene revelado', { freezeMinutes: undefined }, { durationMinutes: 240, freezeStartMinutes: null, revealKind: 'none', revealAtMinutes: null }],
    ['un freeze negativo cuenta como sin freeze', { freezeMinutes: '-5' }, { durationMinutes: 240, freezeStartMinutes: null, revealKind: 'none', revealAtMinutes: null }],
    ['freeze 60 con revelado manual', { freezeMinutes: 60, revealMode: 'manual' }, { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'manual', revealAtMinutes: null }],
    ['freeze 60 como texto y revelado al terminar', { freezeMinutes: '60', revealMode: 'onFinish' }, { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'auto', revealAtMinutes: 240 }],
    ['freeze 60 con espera de 30 min', { freezeMinutes: 60, revealMode: 'delay', revealDelay: 30 }, { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'auto', revealAtMinutes: 270 }],
    ['modo delay sin espera queda incompleto', { freezeMinutes: 60, revealMode: 'delay', revealDelay: undefined }, { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'incomplete', revealAtMinutes: null }],
    ['una espera negativa queda incompleta', { freezeMinutes: 60, revealMode: 'delay', revealDelay: -5 }, { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'incomplete', revealAtMinutes: null }],
    ['una espera de 0 queda incompleta', { freezeMinutes: 60, revealMode: 'delay', revealDelay: 0 }, { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'incomplete', revealAtMinutes: null }],
    ['una espera con decimales queda incompleta', { freezeMinutes: 60, revealMode: 'delay', revealDelay: 1.5 }, { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'incomplete', revealAtMinutes: null }],
    ['freeze igual o mayor que la duración no produce cronograma', { freezeMinutes: 240 }, null],
  ])('%s', (_, overrides, expected) => {
    expect(buildContestSchedule(scheduleInput(overrides))).toEqual(expected)
  })

  it('devuelve null si las fechas no se pueden leer', () => {
    expect(buildContestSchedule(scheduleInput({ startTime: '', endTime: '' }))).toBeNull()
  })

  it('devuelve null si la fecha de fin no es posterior al inicio', () => {
    expect(buildContestSchedule(scheduleInput({ startTime: END, endTime: START }))).toBeNull()
  })
})

describe('formatTimeOfDay', () => {
  it('formatea la hora local en formato de 24 horas con dos dígitos', () => {
    expect(formatTimeOfDay(new Date('2027-06-01T10:05').getTime())).toBe('10:05')
  })
})

describe('describeSchedule', () => {
  it.each<[string, ContestSchedule | null, { table: string; results: string }]>([
    ['sin cronograma muestra guiones', null, { table: '—', results: '—' }],
    ['sin freeze está en vivo hasta el final', { durationMinutes: 240, freezeStartMinutes: null, revealKind: 'none', revealAtMinutes: null }, { table: 'En vivo hasta el final', results: 'Visibles al terminar' }],
    ['freeze con revelado manual', { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'manual', revealAtMinutes: null }, { table: 'Se congela a las 13:00', results: 'Los revela un líder o administrador' }],
    ['freeze con revelado al terminar', { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'auto', revealAtMinutes: 240 }, { table: 'Se congela a las 13:00', results: 'Se revelan a las 14:00' }],
    ['freeze con revelado 30 min después', { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'auto', revealAtMinutes: 270 }, { table: 'Se congela a las 13:00', results: 'Se revelan a las 14:30' }],
    ['freeze con la espera sin completar', { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'incomplete', revealAtMinutes: null }, { table: 'Se congela a las 13:00', results: 'Falta indicar los minutos de espera' }],
    ['si el revelado cae otro día todo lleva fecha', { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'auto', revealAtMinutes: 1680 }, { table: 'Se congela el 1 jun a las 13:00', results: 'Se revelan el 2 jun a las 14:00' }],
    ['una competencia que cruza de día lleva fecha', { durationMinutes: 1440, freezeStartMinutes: 1380, revealKind: 'manual', revealAtMinutes: null }, { table: 'Se congela el 2 jun a las 09:00', results: 'Los revela un líder o administrador' }],
  ])('%s', (_, schedule, expected) => {
    expect(describeSchedule(schedule, START)).toEqual(expected)
  })
})

describe('formatDurationFromDates', () => {
  it.each<[string, string, string]>([
    ['', 'x', '—'],
    ['2027-06-01T14:00', '2027-06-01T10:00', 'Inválido'],
    ['2027-06-01T10:00', '2027-06-01T14:00', '4h'],
    ['2027-06-01T10:00', '2027-06-01T10:30', '30min'],
  ])('formatDurationFromDates(%s, %s) → %s', (start, end, expected) => {
    expect(formatDurationFromDates(start, end)).toBe(expected)
  })
})
