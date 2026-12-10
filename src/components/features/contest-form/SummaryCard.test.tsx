import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { renderWithContestForm } from '@/test/renderWithContestForm'
import type { CreateContestFormData } from '@/lib/schemas/contest'

import { SummaryCard } from './SummaryCard'

const DATES = { startTime: '2027-06-01T10:00', endTime: '2027-06-01T14:00' }

function renderCard(
  values: Partial<CreateContestFormData> = {},
  { isEditing = false, isSubmitting = false } = {},
) {
  const onCancel = vi.fn()
  renderWithContestForm(
    <SummaryCard isEditing={isEditing} isSubmitting={isSubmitting} onCancel={onCancel} />,
    values,
  )
  return { onCancel }
}

describe('SummaryCard', () => {
  it('resume modalidad, tabla y resultados según el formulario', () => {
    renderCard({ ...DATES, freezeMinutes: 60, autoRevealMode: 'delay', autoRevealDelay: 30 })

    expect(screen.getByText('Individual')).toBeInTheDocument()
    expect(screen.getByText('Se congela a las 13:00')).toBeInTheDocument()
    expect(screen.getByText('Se revelan a las 14:30')).toBeInTheDocument()
    expect(screen.getByText(/\(4h\)/)).toBeInTheDocument()
  })

  it.each<[string, Partial<CreateContestFormData>, string]>([
    ['sin freeze, tabla en vivo', { ...DATES, freezeMinutes: 0 }, 'En vivo hasta el final'],
    ['sin freeze, resultados visibles', { ...DATES, freezeMinutes: 0 }, 'Visibles al terminar'],
    ['revelado manual', { ...DATES, freezeMinutes: 60 }, 'Los revela un líder o administrador'],
    ['por equipos', { participationMode: 'TEAM' }, 'Por equipos'],
  ])('describe el caso: %s', (_case, values, expected) => {
    renderCard(values)

    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it('sin fechas deja horario, tabla y resultados vacíos', () => {
    renderCard()

    expect(screen.getAllByText('—')).toHaveLength(3)
  })

  it('al crear ofrece «Crear competencia» como envío', () => {
    renderCard()

    expect(screen.getByRole('button', { name: 'Crear competencia' })).toHaveAttribute('type', 'submit')
  })

  it('al editar ofrece «Guardar cambios»', () => {
    renderCard({}, { isEditing: true })

    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument()
  })

  it('Cancelar avisa a quien lo usa', async () => {
    const user = userEvent.setup()
    const { onCancel } = renderCard()

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('mientras envía deshabilita el botón principal', () => {
    renderCard({}, { isSubmitting: true })

    expect(screen.getByRole('button', { name: /crear competencia/i })).toBeDisabled()
  })
})
