import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'

import { renderWithContestForm } from '@/test/renderWithContestForm'
import { getContestFormLocks, type ContestFormLocks } from '@/lib/contestForm'

import { ScheduleSection } from './ScheduleSection'

function locks(overrides: Partial<ContestFormLocks> = {}): ContestFormLocks {
  return { ...getContestFormLocks(undefined), ...overrides }
}

function startInput() {
  return screen.getByLabelText(/fecha y hora de inicio/i)
}

function endInput() {
  return screen.getByLabelText(/fecha y hora de fin/i)
}

describe('ScheduleSection', () => {
  it('muestra los campos de fecha', () => {
    renderWithContestForm(<ScheduleSection locks={locks()} />)

    expect(startInput()).toHaveAttribute('type', 'datetime-local')
    expect(endInput()).toHaveAttribute('type', 'datetime-local')
  })

  it('sin bloqueos no muestra avisos y los campos son editables', () => {
    renderWithContestForm(<ScheduleSection locks={locks()} />)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(startInput()).not.toHaveAttribute('readonly')
    expect(endInput()).not.toHaveAttribute('readonly')
  })

  it('en curso avisa, bloquea el inicio y deja editar el fin', () => {
    renderWithContestForm(<ScheduleSection locks={locks({ startLocked: true })} />)

    expect(screen.getByRole('alert')).toHaveTextContent('La competencia ya comenzó')
    expect(startInput()).toHaveAttribute('readonly')
    expect(endInput()).not.toHaveAttribute('readonly')
  })

  it('terminada avisa y bloquea ambas fechas', () => {
    renderWithContestForm(<ScheduleSection locks={locks({ startLocked: true, endLocked: true })} />)

    expect(screen.getByRole('alert')).toHaveTextContent('La competencia ya finalizó')
    expect(startInput()).toHaveAttribute('readonly')
    expect(endInput()).toHaveAttribute('readonly')
  })

  it('muestra la duración entre las dos fechas', () => {
    renderWithContestForm(<ScheduleSection locks={locks()} />, {
      startTime: '2027-06-01T10:00',
      endTime: '2027-06-01T14:00',
    })

    expect(screen.getByText('4h')).toBeInTheDocument()
  })

  it('sin fechas no muestra la duración', () => {
    renderWithContestForm(<ScheduleSection locks={locks()} />)

    expect(screen.queryByText(/duración/i)).not.toBeInTheDocument()
  })
})
