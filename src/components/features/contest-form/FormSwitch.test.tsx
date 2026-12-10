import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormSwitch } from './FormSwitch'
import { renderWithContestForm } from '@/test/renderWithContestForm'

describe('FormSwitch', () => {
  it('se nombra por su etiqueta', () => {
    renderWithContestForm(
      <FormSwitch name="allowLateRegistration" label="Permitir inscripción tardía" />,
    )

    expect(screen.getByRole('switch', { name: 'Permitir inscripción tardía' })).toBeInTheDocument()
  })

  it('refleja el valor del formulario', () => {
    renderWithContestForm(
      <FormSwitch name="allowLateRegistration" label="Permitir inscripción tardía" />,
      { allowLateRegistration: true },
    )

    expect(screen.getByRole('switch', { name: 'Permitir inscripción tardía' })).toHaveAttribute('aria-checked', 'true')
  })

  it('al pulsarlo actualiza el formulario', async () => {
    const user = userEvent.setup()
    const { getForm } = renderWithContestForm(
      <FormSwitch name="enablePostContest" label="Habilitar concurso posterior" />,
    )

    await user.click(screen.getByRole('switch', { name: 'Habilitar concurso posterior' }))

    expect(getForm().getValues('enablePostContest')).toBe(true)
  })

  it('muestra la ayuda y la asocia al interruptor', () => {
    renderWithContestForm(
      <FormSwitch
        name="showTeamMembers"
        label="Mostrar integrantes"
        hint="Los nombres de los equipos se ven en la tabla."
      />,
    )

    expect(screen.getByRole('switch', { name: 'Mostrar integrantes' })).toHaveAccessibleDescription(
      'Los nombres de los equipos se ven en la tabla.',
    )
  })

  it('deshabilitado no cambia el valor', async () => {
    const user = userEvent.setup()
    const { getForm } = renderWithContestForm(
      <FormSwitch name="enablePostContest" label="Habilitar concurso posterior" disabled />,
    )

    await user.click(screen.getByRole('switch', { name: 'Habilitar concurso posterior' }))

    expect(getForm().getValues('enablePostContest')).toBe(false)
  })
})
