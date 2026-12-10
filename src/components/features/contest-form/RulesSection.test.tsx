import { describe, it, expect, vi, afterEach } from 'vitest'
import { screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { renderWithContestForm } from '@/test/renderWithContestForm'
import { mockContests } from '@/mocks/data'
import type { ContestDetail } from '@/types/contest'

import { RulesSection } from './RulesSection'

const DATES = { startTime: '2027-06-01T10:00', endTime: '2027-06-01T14:00' }
const NO_FREEZE_TEXT = 'Sin freeze, la tabla se ve en vivo hasta el final.'
const TIMELINE_TITLE = 'Así se vivirá la competencia'

function runningContest(): ContestDetail {
  const contest = mockContests.find((c) => c.id === 'contest-2')
  if (!contest) throw new Error('Falta contest-2 en los mocks')
  return { ...contest, status: 'ACTIVE', startTime: new Date(DATES.startTime).toISOString() }
}

describe('RulesSection', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('sin freeze lo explica y oculta el revelado y la línea de tiempo', () => {
    renderWithContestForm(<RulesSection isEditing />, { ...DATES, freezeMinutes: 0 })

    expect(screen.getByText(NO_FREEZE_TEXT)).toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: 'Solo manualmente' })).not.toBeInTheDocument()
    expect(screen.queryByText(TIMELINE_TITLE)).not.toBeInTheDocument()
  })

  it('con freeze muestra el revelado y la línea de tiempo', () => {
    renderWithContestForm(<RulesSection isEditing />, { ...DATES, freezeMinutes: 60 })

    expect(screen.getByRole('radio', { name: 'Solo manualmente' })).toBeInTheDocument()
    expect(screen.getByText(TIMELINE_TITLE)).toBeInTheDocument()
    expect(screen.queryByText(NO_FREEZE_TEXT)).not.toBeInTheDocument()
  })

  it('con freeze pero sin fechas muestra el revelado sin línea de tiempo', () => {
    renderWithContestForm(<RulesSection isEditing />, { freezeMinutes: 60 })

    expect(screen.getByRole('radio', { name: 'Solo manualmente' })).toBeInTheDocument()
    expect(screen.queryByText(TIMELINE_TITLE)).not.toBeInTheDocument()
  })

  it('trata un freeze negativo como sin freeze', () => {
    renderWithContestForm(<RulesSection isEditing />, { ...DATES, freezeMinutes: -5 })

    expect(screen.getByText(NO_FREEZE_TEXT)).toBeInTheDocument()
  })

  it('pide la penalización por intento', () => {
    renderWithContestForm(<RulesSection isEditing={false} />)

    expect(screen.getByLabelText('Penalización')).toHaveValue(20)
  })

  it('al escribir 30 minutos de espera mueve el revelado a las 14:30', async () => {
    const user = userEvent.setup()
    renderWithContestForm(<RulesSection isEditing />, { ...DATES, freezeMinutes: 60 })

    await user.click(screen.getByRole('radio', { name: 'Minutos después del fin' }))
    await user.type(screen.getByLabelText('Minutos de espera'), '30')

    expect(screen.getByText('Revelado')).toBeInTheDocument()
    expect(screen.getByText('14:30')).toBeInTheDocument()
  })

  it('en una competencia en curso marca el momento actual', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-06-01T11:25'))

    renderWithContestForm(<RulesSection isEditing existing={runningContest()} />, { ...DATES, freezeMinutes: 60 })

    expect(screen.getByText('Ahora')).toBeInTheDocument()
    expect(screen.getByText('11:25')).toBeInTheDocument()
  })

  it('avanza el momento actual cada minuto', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-06-01T11:25'))
    renderWithContestForm(<RulesSection isEditing existing={runningContest()} />, { ...DATES, freezeMinutes: 60 })

    act(() => { vi.advanceTimersByTime(60_000) })

    expect(screen.getByText('11:26')).toBeInTheDocument()
  })

  it('en una competencia en curso toma el inicio guardado, no el texto del campo', () => {
    renderWithContestForm(<RulesSection isEditing existing={runningContest()} />, {
      ...DATES,
      startTime: '2027-06-01T09:00',
      freezeMinutes: 60,
    })

    expect(screen.getByText('10:00')).toBeInTheDocument()
    expect(screen.queryByText('09:00')).not.toBeInTheDocument()
  })

  it('al crear no marca el momento actual', async () => {
    renderWithContestForm(<RulesSection isEditing={false} />, { ...DATES, freezeMinutes: 60 })
    await act(async () => {})

    expect(screen.queryByText('Ahora')).not.toBeInTheDocument()
  })
})
