import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

import { Input } from './Input'

describe('Input', () => {
  it('asocia la etiqueta con el campo', () => {
    render(<Input label="Nombre" />)

    expect(screen.getByLabelText('Nombre')).toBeInstanceOf(HTMLInputElement)
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toBeInTheDocument()
  })

  it('muestra el sufijo junto al campo', () => {
    render(<Input label="Freeze" suffix="min" />)

    expect(screen.getByText('min')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Freeze' })).toBeInTheDocument()
  })

  it('no renderiza sufijo si no se pasa', () => {
    render(<Input label="Nombre" />)

    expect(screen.queryByText('min')).not.toBeInTheDocument()
  })

  it('muestra el error', () => {
    render(<Input label="Nombre" error="Obligatorio" />)

    expect(screen.getByText('Obligatorio')).toBeInTheDocument()
  })
})
