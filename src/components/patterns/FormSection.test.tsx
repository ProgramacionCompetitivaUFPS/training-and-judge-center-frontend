import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

import { FormSection } from './FormSection'

describe('FormSection', () => {
  it('muestra el título como encabezado', () => {
    render(
      <FormSection icon={<svg />} title="Información básica">
        <p>contenido</p>
      </FormSection>
    )

    expect(screen.getByRole('heading', { name: 'Información básica' })).toBeInTheDocument()
  })

  it('muestra la descripción si se pasa', () => {
    render(
      <FormSection icon={<svg />} title="Horario" description="Detalle de fechas">
        <p>contenido</p>
      </FormSection>
    )

    expect(screen.getByText('Detalle de fechas')).toBeInTheDocument()
  })

  it('no renderiza descripción si no se pasa', () => {
    render(
      <FormSection icon={<svg />} title="Horario">
        <p>contenido</p>
      </FormSection>
    )

    expect(screen.queryByText('Detalle')).not.toBeInTheDocument()
  })

  it('renderiza el icono y los hijos', () => {
    render(
      <FormSection icon={<svg data-testid="icono" />} title="Información básica">
        <p>contenido</p>
      </FormSection>
    )

    expect(screen.getByTestId('icono')).toBeInTheDocument()
    expect(screen.getByText('contenido')).toBeInTheDocument()
  })
})
