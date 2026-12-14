import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

import { SectionLabel } from './SectionLabel'

describe('SectionLabel', () => {
  it('por defecto es un párrafo con el estilo de etiqueta', () => {
    render(<SectionLabel>Consejos</SectionLabel>)

    const label = screen.getByText('Consejos')
    expect(label.tagName).toBe('P')
    expect(label).toHaveClass('text-xs', 'font-semibold', 'uppercase', 'tracking-wider')
  })

  it('puede renderizarse como span', () => {
    render(<SectionLabel as="span">Entrada</SectionLabel>)

    expect(screen.getByText('Entrada').tagName).toBe('SPAN')
  })
})
