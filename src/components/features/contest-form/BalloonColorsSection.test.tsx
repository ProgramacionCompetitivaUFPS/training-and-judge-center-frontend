import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { ColorsLock } from '@/lib/contestForm'
import type { ContestProblem } from '@/types/contest'

import { BalloonColorsSection } from './BalloonColorsSection'

const problems: ContestProblem[] = [
  { position: 2, slug: 'graph-bfs', title: 'Graph BFS', timeLimit: 1000, memoryLimit: 256, color: null },
  { position: 1, slug: 'two-sum', title: 'Two Sum', timeLimit: 1000, memoryLimit: 256, color: '#e11d48' },
]

const FINISHED_NOTE = 'No se pueden cambiar los problemas de una competencia finalizada, por eso tampoco sus colores.'
const LOCKED_NOTE = 'La competencia está bloqueada: desbloquéala para cambiar los colores de los globos.'

function renderSection({
  colors = {},
  lock = null,
  disabled = false,
}: { colors?: Record<string, string>; lock?: ColorsLock; disabled?: boolean } = {}) {
  const setColor = vi.fn()
  render(<BalloonColorsSection problems={problems} draft={{ colors, setColor }} lock={lock} disabled={disabled} />)
  return { setColor }
}

describe('BalloonColorsSection', () => {
  it('muestra la vista previa y los problemas ordenados por posición', () => {
    renderSection()

    expect(screen.getByRole('group', { name: 'Vista previa de los globos' })).toBeInTheDocument()
    const rows = screen.getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent('A. Two Sum')
    expect(rows[1]).toHaveTextContent('B. Graph BFS')
  })

  it('al elegir un color avisa con el slug del problema', async () => {
    const user = userEvent.setup()
    const { setColor } = renderSection()

    await user.click(screen.getByRole('button', { name: 'Color del problema A' }))
    await user.click(screen.getByRole('button', { name: '#2563eb' }))

    expect(setColor).toHaveBeenCalledWith('two-sum', '#2563eb')
  })

  it('marca como «Sin guardar» solo los problemas del borrador', () => {
    renderSection({ colors: { 'two-sum': '#2563eb' } })

    const rows = screen.getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent('Sin guardar')
    expect(rows[1]).not.toHaveTextContent('Sin guardar')
  })

  it('no marca «Sin guardar» cuando el borrador ya coincide con lo guardado', () => {
    renderSection({ colors: { 'two-sum': '#E11D48' } })

    expect(screen.queryByText('Sin guardar')).not.toBeInTheDocument()
  })

  it('explica el bloqueo de una competencia finalizada', () => {
    renderSection({ lock: 'finished', disabled: true })

    expect(screen.getByText(FINISHED_NOTE)).toBeInTheDocument()
  })

  it('explica el bloqueo manual de la competencia', () => {
    renderSection({ lock: 'locked', disabled: true })

    expect(screen.getByText(LOCKED_NOTE)).toBeInTheDocument()
  })

  it('sin bloqueo no muestra notas', () => {
    renderSection()

    expect(screen.queryByText(FINISHED_NOTE)).not.toBeInTheDocument()
    expect(screen.queryByText(LOCKED_NOTE)).not.toBeInTheDocument()
  })

  it('deshabilita los selectores', () => {
    renderSection({ disabled: true })

    expect(screen.getByRole('button', { name: 'Color del problema A' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Color del problema B' })).toBeDisabled()
  })
})
