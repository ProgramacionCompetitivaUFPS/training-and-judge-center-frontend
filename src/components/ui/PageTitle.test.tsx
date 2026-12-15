import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

import { PageTitle } from './PageTitle'

describe('PageTitle', () => {
  it('renderiza el contenido como encabezado de nivel 1', () => {
    render(<PageTitle>Problemas</PageTitle>)

    expect(screen.getByRole('heading', { level: 1, name: 'Problemas' })).toBeInTheDocument()
  })

  it('suma las clases recibidas a las del título', () => {
    render(<PageTitle className="font-mono break-all">solucion.cpp</PageTitle>)

    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-2xl', 'font-extrabold', 'font-mono', 'break-all')
  })
})
