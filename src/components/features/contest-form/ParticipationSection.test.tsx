import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { renderWithContestForm } from '@/test/renderWithContestForm'

import { ParticipationSection } from './ParticipationSection'

const REGISTERED_TEAMS_NOTE =
  'Si la competencia ya tiene equipos registrados, no se puede cambiar la modalidad ni el tamaño de equipo.'

describe('ParticipationSection', () => {
  it.each(['Individual', 'Por equipos', 'Mixto'])('ofrece la modalidad «%s»', (name) => {
    renderWithContestForm(<ParticipationSection isEditing={false} />)

    expect(screen.getByRole('radio', { name })).toBeInTheDocument()
  })

  it('marca Individual por defecto y no pide tamaños de equipo', () => {
    renderWithContestForm(<ParticipationSection isEditing={false} />)

    expect(screen.getByRole('radio', { name: 'Individual' })).toBeChecked()
    expect(screen.queryByLabelText('Tamaño mínimo de equipo')).not.toBeInTheDocument()
  })

  it.each([
    ['Por equipos', 'TEAM'],
    ['Mixto', 'MIXED'],
  ])('al elegir «%s» pide los tamaños y actualiza el formulario', async (name, mode) => {
    const user = userEvent.setup()
    const { getForm } = renderWithContestForm(<ParticipationSection isEditing={false} />)

    await user.click(screen.getByRole('radio', { name }))

    expect(getForm().getValues('participationMode')).toBe(mode)
    expect(screen.getByLabelText('Tamaño mínimo de equipo')).toBeInTheDocument()
    expect(screen.getByLabelText('Tamaño máximo de equipo')).toBeInTheDocument()
  })

  it('al volver a Individual oculta los tamaños', async () => {
    const user = userEvent.setup()
    renderWithContestForm(<ParticipationSection isEditing={false} />, { participationMode: 'TEAM' })

    await user.click(screen.getByRole('radio', { name: 'Individual' }))

    expect(screen.queryByLabelText('Tamaño mínimo de equipo')).not.toBeInTheDocument()
  })

  it('el interruptor de miembros actualiza el formulario', async () => {
    const user = userEvent.setup()
    const { getForm } = renderWithContestForm(<ParticipationSection isEditing={false} />, {
      participationMode: 'TEAM',
    })

    await user.click(screen.getByRole('switch', { name: /mostrar los miembros del equipo/i }))

    expect(getForm().getValues('showTeamMembers')).toBe(true)
  })

  it('avisa sobre los equipos registrados al editar', () => {
    renderWithContestForm(<ParticipationSection isEditing />)

    expect(screen.getByText(REGISTERED_TEAMS_NOTE)).toBeInTheDocument()
  })

  it('no avisa sobre los equipos registrados al crear', () => {
    renderWithContestForm(<ParticipationSection isEditing={false} />)

    expect(screen.queryByText(REGISTERED_TEAMS_NOTE)).not.toBeInTheDocument()
  })
})
