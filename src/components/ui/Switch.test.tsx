import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Switch } from './Switch'

describe('Switch', () => {
  it.each([
    [true, 'true'],
    [false, 'false'],
  ])('expone role switch con aria-checked según el valor (%s)', (checked, expected) => {
    render(<Switch checked={checked} onCheckedChange={vi.fn()} aria-label="Activar" />)

    expect(screen.getByRole('switch', { name: 'Activar' })).toHaveAttribute('aria-checked', expected)
  })

  it('al pulsarlo desmarcado llama onCheckedChange(true)', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch checked={false} onCheckedChange={onCheckedChange} aria-label="Activar" />)

    await user.click(screen.getByRole('switch', { name: 'Activar' }))

    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it('al pulsarlo marcado llama onCheckedChange(false)', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch checked onCheckedChange={onCheckedChange} aria-label="Activar" />)

    await user.click(screen.getByRole('switch', { name: 'Activar' }))

    expect(onCheckedChange).toHaveBeenCalledWith(false)
  })

  it('no llama onCheckedChange si está deshabilitado', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch checked={false} disabled onCheckedChange={onCheckedChange} aria-label="Activar" />)

    await user.click(screen.getByRole('switch', { name: 'Activar' }))

    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('no permite pisar el cambio de estado con un onClick ajeno', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    const onClick = vi.fn()
    render(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        aria-label="Activar"
        // @ts-expect-error onClick está excluido de las props a propósito
        onClick={onClick}
      />,
    )

    await user.click(screen.getByRole('switch', { name: 'Activar' }))

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('se nombra con aria-label', () => {
    render(<Switch checked={false} onCheckedChange={vi.fn()} aria-label="Activar" />)

    expect(screen.getByRole('switch', { name: 'Activar' })).toBeInTheDocument()
  })
})
