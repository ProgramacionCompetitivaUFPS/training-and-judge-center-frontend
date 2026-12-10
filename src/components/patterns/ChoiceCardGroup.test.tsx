import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ChoiceCardGroup, type ChoiceOption } from './ChoiceCardGroup'

type Mode = 'a' | 'b' | 'c'

const OPTIONS: readonly ChoiceOption<Mode>[] = [
  { value: 'a', title: 'Individual', description: 'Cada persona compite sola.' },
  { value: 'b', title: 'Por equipos', description: 'Solo equipos inscritos.' },
  { value: 'c', title: 'Mixto', description: 'Personas y equipos juntos.' },
]

describe('ChoiceCardGroup', () => {
  it('nombra cada radio por su título', () => {
    render(
      <ChoiceCardGroup<Mode> legend="Modalidad" name="mode" value="a" options={OPTIONS} onChange={vi.fn()} />
    )

    expect(screen.getByRole('radio', { name: 'Por equipos' })).toBeInTheDocument()
  })

  it('asocia la descripción', () => {
    render(
      <ChoiceCardGroup<Mode> legend="Modalidad" name="mode" value="a" options={OPTIONS} onChange={vi.fn()} />
    )

    expect(screen.getByRole('radio', { name: 'Por equipos' })).toHaveAccessibleDescription('Solo equipos inscritos.')
  })

  it('marca la opción seleccionada', () => {
    render(
      <ChoiceCardGroup<Mode> legend="Modalidad" name="mode" value="b" options={OPTIONS} onChange={vi.fn()} />
    )

    expect(screen.getByRole('radio', { name: 'Por equipos' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Individual' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Mixto' })).not.toBeChecked()
  })

  it('llama onChange con el valor al elegir', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ChoiceCardGroup<Mode> legend="Modalidad" name="mode" value="a" options={OPTIONS} onChange={onChange} />
    )

    await user.click(screen.getByRole('radio', { name: 'Mixto' }))

    expect(onChange).toHaveBeenCalledWith('c')
  })

  it('expone el radiogroup con su leyenda', () => {
    render(
      <ChoiceCardGroup<Mode> legend="Modalidad" name="mode" value="a" options={OPTIONS} onChange={vi.fn()} />
    )

    expect(screen.getByRole('radiogroup', { name: 'Modalidad' })).toBeInTheDocument()
  })

  it('deshabilita todas las opciones', () => {
    render(
      <ChoiceCardGroup<Mode> legend="Modalidad" name="mode" value="a" options={OPTIONS} onChange={vi.fn()} disabled />
    )

    expect(screen.getByRole('radio', { name: 'Individual' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: 'Por equipos' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: 'Mixto' })).toBeDisabled()
  })

  it('renderExtra solo aparece en la seleccionada', () => {
    render(
      <ChoiceCardGroup<Mode>
        legend="Modalidad"
        name="mode"
        value="a"
        options={OPTIONS}
        onChange={vi.fn()}
        renderExtra={(v) => <p>extra {v}</p>}
      />
    )

    expect(screen.getByText('extra a')).toBeInTheDocument()
    expect(screen.queryByText('extra b')).not.toBeInTheDocument()
  })
})
