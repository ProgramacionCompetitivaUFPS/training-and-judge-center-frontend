import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { renderWithContestForm } from '@/test/renderWithContestForm'
import { getContestFormLocks, type ContestFormLocks } from '@/lib/contestForm'

import { OptionsSection } from './OptionsSection'

const OPEN_HINT = /permite inscribirse mientras la competencia está en curso/i
const FINISHED_HINT = 'La competencia ya finalizó: la inscripción tardía no aplica.'

function locks(overrides: Partial<ContestFormLocks> = {}): ContestFormLocks {
  return { ...getContestFormLocks(undefined), ...overrides }
}

function lateRegistration() {
  return screen.getByRole('switch', { name: 'Permitir inscripción tardía' })
}

describe('OptionsSection', () => {
  it('muestra los dos interruptores por nombre', () => {
    renderWithContestForm(<OptionsSection locks={locks()} />)

    expect(screen.getByRole('switch', { name: 'Habilitar post-competencia' })).toBeInTheDocument()
    expect(lateRegistration()).toBeInTheDocument()
  })

  it('deja editar la inscripción tardía y la explica', () => {
    renderWithContestForm(<OptionsSection locks={locks()} />)

    expect(lateRegistration()).toBeEnabled()
    expect(lateRegistration()).toHaveAccessibleDescription(OPEN_HINT)
  })

  it('deshabilita la inscripción tardía cuando la competencia terminó', () => {
    renderWithContestForm(<OptionsSection locks={locks({ lateRegistrationDisabled: true })} />)

    expect(lateRegistration()).toBeDisabled()
    expect(lateRegistration()).toHaveAccessibleDescription(FINISHED_HINT)
  })

  it('al pulsar un interruptor actualiza el formulario', async () => {
    const user = userEvent.setup()
    const { getForm } = renderWithContestForm(<OptionsSection locks={locks()} />)

    await user.click(lateRegistration())

    expect(getForm().getValues('allowLateRegistration')).toBe(true)
  })
})
