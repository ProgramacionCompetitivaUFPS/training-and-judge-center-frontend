import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { AutoRevealMode } from '@/lib/autoReveal'

import { RevealModeField } from './RevealModeField'

function renderField(props: Partial<Parameters<typeof RevealModeField>[0]> = {}) {
  const onModeChange = vi.fn()
  const onDelayChange = vi.fn()
  render(
    <RevealModeField
      mode="manual"
      onModeChange={onModeChange}
      delay={undefined}
      onDelayChange={onDelayChange}
      {...props}
    />,
  )
  return { onModeChange, onDelayChange }
}

function Harness({ onDelayChange }: { onDelayChange: (delay: number | undefined) => void }) {
  const [mode, setMode] = useState<AutoRevealMode>('delay')
  const [delay, setDelay] = useState<number | undefined>(undefined)
  return (
    <RevealModeField
      mode={mode}
      onModeChange={setMode}
      delay={delay}
      onDelayChange={(next) => {
        setDelay(next)
        onDelayChange(next)
      }}
    />
  )
}

describe('RevealModeField', () => {
  it.each(['Solo manualmente', 'Al terminar la competencia', 'Minutos después del fin'])(
    'ofrece la opción «%s»',
    (name) => {
      renderField()

      expect(screen.getByRole('radio', { name })).toBeInTheDocument()
    },
  )

  it('marca el modo actual', () => {
    renderField({ mode: 'onFinish' })

    expect(screen.getByRole('radio', { name: 'Al terminar la competencia' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Solo manualmente' })).not.toBeChecked()
  })

  it('avisa del modo elegido', async () => {
    const user = userEvent.setup()
    const { onModeChange } = renderField()

    await user.click(screen.getByRole('radio', { name: 'Al terminar la competencia' }))

    expect(onModeChange).toHaveBeenCalledWith('onFinish')
  })

  it('no pide minutos si el modo no es con espera', () => {
    renderField({ mode: 'manual' })

    expect(screen.queryByLabelText('Minutos de espera')).not.toBeInTheDocument()
  })

  it('pide los minutos en el modo con espera', () => {
    renderField({ mode: 'delay' })

    expect(screen.getByLabelText('Minutos de espera')).toBeInTheDocument()
  })

  it('suma minutos a la espera', async () => {
    const user = userEvent.setup()
    const { onDelayChange } = renderField({ mode: 'delay', delay: 30 })

    await user.click(screen.getByRole('button', { name: 'Sumar 15 min' }))

    expect(onDelayChange).toHaveBeenCalledWith(45)
  })

  it('permite escribir la espera a mano', async () => {
    const user = userEvent.setup()
    const onDelayChange = vi.fn()
    render(<Harness onDelayChange={onDelayChange} />)

    await user.type(screen.getByLabelText('Minutos de espera'), '25')

    expect(onDelayChange).toHaveBeenLastCalledWith(25)
  })

  it('muestra el error de la espera', () => {
    renderField({ mode: 'delay', delayError: 'Ingresa los minutos de espera' })

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa los minutos de espera')
  })
})
