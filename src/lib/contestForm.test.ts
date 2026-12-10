import { describe, it, expect } from 'vitest'
import type { FieldNamesMarkedBoolean } from 'react-hook-form'

import { mockContests } from '@/mocks/data'
import type { CreateContestFormData } from '@/lib/schemas/contest'
import type { ContestDetail, UpdateContestRequest } from '@/types/contest'

import {
  buildCreateRequest,
  buildUpdateRequest,
  getContestFormLocks,
  toContestFormValues,
  toDateTimeLocalValue,
  type ContestFormLocks,
} from './contestForm'

const START = '2027-06-01T10:00'
const END = '2027-06-01T14:00'

const baseData: CreateContestFormData = {
  name: 'Ronda de práctica',
  description: '',
  startTime: START,
  endTime: END,
  penalty: 20,
  freezeMinutes: 30,
  enablePostContest: false,
  allowLateRegistration: false,
  participationMode: 'INDIVIDUAL',
  showTeamMembers: false,
  autoRevealMode: 'manual',
}

function existingContest(id: string): ContestDetail {
  const contest = mockContests.find((c) => c.id === id)
  if (!contest) throw new Error(`${id} missing from mocks`)
  return contest
}

describe('getContestFormLocks', () => {
  it.each<[Pick<ContestDetail, 'status' | 'locked'> | undefined, ContestFormLocks]>([
    [undefined, { startLocked: false, endLocked: false, colorsLock: null, lateRegistrationDisabled: false }],
    [{ status: 'SCHEDULED', locked: false }, { startLocked: false, endLocked: false, colorsLock: null, lateRegistrationDisabled: false }],
    [{ status: 'ACTIVE', locked: false }, { startLocked: true, endLocked: false, colorsLock: null, lateRegistrationDisabled: false }],
    [{ status: 'ACTIVE', locked: true }, { startLocked: true, endLocked: false, colorsLock: 'locked', lateRegistrationDisabled: false }],
    [{ status: 'FINISHED', locked: false }, { startLocked: true, endLocked: true, colorsLock: 'finished', lateRegistrationDisabled: true }],
    [{ status: 'FINISHED', locked: true }, { startLocked: true, endLocked: true, colorsLock: 'finished', lateRegistrationDisabled: true }],
  ])('bloqueos para %o', (contest, expected) => {
    expect(getContestFormLocks(contest)).toEqual(expected)
  })
})

describe('toDateTimeLocalValue', () => {
  it('devuelve la hora local sin segundos ni zona', () => {
    expect(toDateTimeLocalValue('2027-06-01T10:30:00')).toBe('2027-06-01T10:30')
  })
})

describe('toContestFormValues', () => {
  it('convierte el revelado con espera a modo delay y sus minutos', () => {
    const values = toContestFormValues({ ...existingContest('contest-2'), autoRevealMinutes: 30 })
    expect(values).toMatchObject({
      name: 'Práctica Grafos',
      participationMode: 'INDIVIDUAL',
      autoRevealMode: 'delay',
      autoRevealDelay: 30,
    })
  })

  it('un revelado sin minutos queda en modo manual sin espera', () => {
    const values = toContestFormValues({ ...existingContest('contest-2'), autoRevealMinutes: null })
    expect(values).toMatchObject({ autoRevealMode: 'manual', autoRevealDelay: undefined })
  })
})

describe('buildCreateRequest', () => {
  it.each<[CreateContestFormData, number | undefined]>([
    [{ ...baseData, freezeMinutes: 30, autoRevealMode: 'manual' }, undefined],
    [{ ...baseData, freezeMinutes: 30, autoRevealMode: 'onFinish' }, 0],
    [{ ...baseData, freezeMinutes: 30, autoRevealMode: 'delay', autoRevealDelay: 45 }, 45],
    [{ ...baseData, freezeMinutes: 0, autoRevealMode: 'delay', autoRevealDelay: 45 }, undefined],
  ])('envía autoRevealMinutes %# según el freeze y el modo', (data, expectedMinutes) => {
    const request = buildCreateRequest(data)
    expect(request.autoRevealMinutes).toBe(expectedMinutes)
    expect(request).not.toHaveProperty('autoRevealMode')
    expect(request).not.toHaveProperty('autoRevealDelay')
    expect(request.startTime).toMatch(/Z$/)
    expect(request.endTime).toMatch(/Z$/)
    expect(request.description).toBeUndefined()
  })
})

describe('buildUpdateRequest', () => {
  it('sin campos sucios no envía nada', () => {
    expect(buildUpdateRequest(baseData, {})).toEqual({})
  })

  it('solo envía el nombre si es el único campo sucio', () => {
    expect(buildUpdateRequest(baseData, { name: true })).toEqual({ name: 'Ronda de práctica' })
  })

  it('una descripción vaciada se envía como null', () => {
    expect(buildUpdateRequest(baseData, { description: true })).toEqual({ description: null })
  })

  it('una fecha de inicio sucia se envía en ISO', () => {
    expect(buildUpdateRequest(baseData, { startTime: true })).toEqual({ startTime: new Date(START).toISOString() })
  })

  it('volver a revelado manual con freeze envía autoRevealMinutes null', () => {
    const data = { ...baseData, freezeMinutes: 30, autoRevealMode: 'manual' as const }
    expect(buildUpdateRequest(data, { autoRevealMode: true })).toEqual({ autoRevealMinutes: null })
  })

  it('un revelado con espera sucio envía los minutos de espera', () => {
    const data = { ...baseData, freezeMinutes: 30, autoRevealMode: 'delay' as const, autoRevealDelay: 45 }
    expect(buildUpdateRequest(data, { autoRevealMode: true })).toEqual({ autoRevealMinutes: 45 })
  })

  it('sin freeze no envía autoRevealMinutes aunque la espera esté sucia', () => {
    const data = { ...baseData, freezeMinutes: 0, autoRevealMode: 'delay' as const, autoRevealDelay: 45 }
    expect(buildUpdateRequest(data, { autoRevealDelay: true })).toEqual({})
  })

  it.each<[string, FieldNamesMarkedBoolean<CreateContestFormData>, Partial<CreateContestFormData>, UpdateContestRequest]>([
    ['penalty', { penalty: true }, { penalty: 45 }, { penalty: 45 }],
    ['freezeMinutes', { freezeMinutes: true }, { freezeMinutes: 0 }, { freezeMinutes: 0 }],
    ['enablePostContest', { enablePostContest: true }, { enablePostContest: true }, { enablePostContest: true }],
    ['allowLateRegistration', { allowLateRegistration: true }, { allowLateRegistration: true }, { allowLateRegistration: true }],
    ['participationMode', { participationMode: true }, { participationMode: 'TEAM' }, { participationMode: 'TEAM' }],
    ['teamSizeMin', { teamSizeMin: true }, { teamSizeMin: 2 }, { teamSizeMin: 2 }],
    ['teamSizeMax', { teamSizeMax: true }, { teamSizeMax: 4 }, { teamSizeMax: 4 }],
    ['showTeamMembers', { showTeamMembers: true }, { showTeamMembers: true }, { showTeamMembers: true }],
    ['name', { name: true }, { name: 'Nuevo nombre' }, { name: 'Nuevo nombre' }],
  ])('copia %s cuando está sucio', (_, dirty, changes, expected) => {
    expect(buildUpdateRequest({ ...baseData, ...changes }, dirty)).toEqual(expected)
  })
})
