import { describe, it, expect } from 'vitest'
import { screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { renderWithContestForm } from '@/test/renderWithContestForm'

import { FreezeField } from './FreezeField'

const DEFAULT_HINT = 'Por defecto: 60 min si la competencia dura 4 h o más; sin freeze si dura menos.'

function freezeInput() {
  return screen.getByLabelText(/freeze \(minutos antes del fin\)/i)
}

describe('FreezeField', () => {
  it('pulsar un atajo rellena el campo y lo marca', async () => {
    const user = userEvent.setup()
    const { getForm } = renderWithContestForm(<FreezeField isEditing={false} />)

    await user.click(screen.getByRole('button', { name: '30 min' }))

    expect(freezeInput()).toHaveValue(30)
    expect(getForm().getValues('freezeMinutes')).toBe(30)
    expect(screen.getByRole('button', { name: '30 min' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('un valor propio no marca ningún atajo', async () => {
    const user = userEvent.setup()
    renderWithContestForm(<FreezeField isEditing={false} />)

    await user.clear(freezeInput())
    await user.type(freezeInput(), '45')

    expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0)
  })

  it('marca «Sin freeze» cuando el freeze es 0', () => {
    renderWithContestForm(<FreezeField isEditing={false} />)

    expect(screen.getByRole('button', { name: 'Sin freeze' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('explica el valor por defecto al crear', () => {
    renderWithContestForm(<FreezeField isEditing={false} />)

    expect(screen.getByText(DEFAULT_HINT)).toBeInTheDocument()
  })

  it('no explica el valor por defecto al editar', () => {
    renderWithContestForm(<FreezeField isEditing />)

    expect(screen.queryByText(DEFAULT_HINT)).not.toBeInTheDocument()
  })

  it.each([
    ['2027-06-01T16:00', 60],
    ['2027-06-01T14:00', 60],
    ['2027-06-01T12:00', 0],
  ])('con inicio a las 10:00 y fin %s pone %i minutos de freeze', async (endTime, expected) => {
    const { getForm } = renderWithContestForm(<FreezeField isEditing={false} />, { freezeMinutes: 15 })

    await act(async () => {
      getForm().setValue('startTime', '2027-06-01T10:00')
      getForm().setValue('endTime', endTime)
    })

    expect(getForm().getValues('freezeMinutes')).toBe(expected)
  })

  it('no pisa un freeze que la usuaria ya tocó', async () => {
    const user = userEvent.setup()
    const { getForm } = renderWithContestForm(<FreezeField isEditing={false} />)

    await user.clear(freezeInput())
    await user.type(freezeInput(), '45')
    await act(async () => {
      getForm().setValue('startTime', '2027-06-01T10:00')
      getForm().setValue('endTime', '2027-06-01T16:00')
    })

    expect(freezeInput()).toHaveValue(45)
  })

  it('respeta «Sin freeze» elegido antes de poner las fechas', async () => {
    const user = userEvent.setup()
    const { getForm } = renderWithContestForm(<FreezeField isEditing={false} />)

    await user.click(screen.getByRole('button', { name: 'Sin freeze' }))
    await act(async () => {
      getForm().setValue('startTime', '2027-06-01T10:00')
      getForm().setValue('endTime', '2027-06-01T16:00')
    })

    expect(getForm().getValues('freezeMinutes')).toBe(0)
  })

  it('no autocompleta al editar', async () => {
    const { getForm } = renderWithContestForm(<FreezeField isEditing />, { freezeMinutes: 15 })

    await act(async () => {
      getForm().setValue('startTime', '2027-06-01T10:00')
      getForm().setValue('endTime', '2027-06-01T16:00')
    })

    expect(getForm().getValues('freezeMinutes')).toBe(15)
  })
})
