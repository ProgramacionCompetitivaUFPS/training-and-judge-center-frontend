import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'

import { NumberStepper } from './NumberStepper'

// Un input controlado con valor fijo no acumula teclas: este harness conserva el valor.
function Harness({ initial, spy }: { initial: number | undefined; spy: (n: number | undefined) => void }) {
  const [value, setValue] = useState<number | undefined>(initial)
  return (
    <NumberStepper
      label="Minutos de espera"
      value={value}
      onChange={(n) => {
        setValue(n)
        spy(n)
      }}
    />
  )
}

describe('NumberStepper', () => {
  it.each([
    [30, 'Sumar 15 min', 45],
    [30, 'Restar 15 min', 15],
    [10, 'Restar 15 min', 1],
    [undefined, 'Sumar 15 min', 15],
    [undefined, 'Restar 15 min', 1],
  ])('con valor %s, pulsar "%s" llama onChange con %s', async (value, buttonName, expected) => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<NumberStepper label="Minutos de espera" value={value} onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: buttonName }))

    expect(onChange).toHaveBeenCalledWith(expected)
  })

  it('escribir un valor llama onChange con el número', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Harness initial={30} spy={spy} />)
    const input = screen.getByLabelText('Minutos de espera')

    await user.clear(input)
    expect(spy).toHaveBeenLastCalledWith(undefined)

    await user.type(input, '45')
    expect(spy).toHaveBeenLastCalledWith(45)
  })

  it('muestra el valor en el input', () => {
    render(<NumberStepper label="Minutos de espera" value={30} onChange={vi.fn()} />)

    expect(screen.getByLabelText('Minutos de espera')).toHaveValue(30)
  })

  it('muestra el error con role alert', () => {
    render(<NumberStepper label="Minutos de espera" value={0} onChange={vi.fn()} error="Mínimo 1 minuto" />)

    expect(screen.getByRole('alert')).toHaveTextContent('Mínimo 1 minuto')
    expect(screen.getByLabelText('Minutos de espera')).toHaveAttribute('aria-invalid', 'true')
  })

  it('deshabilita botones e input', () => {
    render(<NumberStepper label="Minutos de espera" value={30} onChange={vi.fn()} disabled />)

    expect(screen.getByRole('button', { name: 'Restar 15 min' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Sumar 15 min' })).toBeDisabled()
    expect(screen.getByLabelText('Minutos de espera')).toBeDisabled()
  })
})
