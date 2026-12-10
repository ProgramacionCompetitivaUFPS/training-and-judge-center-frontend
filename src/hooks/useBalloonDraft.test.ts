import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useBalloonDraft } from './useBalloonDraft'
import type { ContestProblem } from '@/types/contest'

const problems: ContestProblem[] = [
  { position: 1, slug: 'two-sum', title: 'Two Sum', timeLimit: 1000, memoryLimit: 256, color: '#e11d48' },
  { position: 2, slug: 'graph-bfs', title: 'Graph BFS', timeLimit: 1000, memoryLimit: 256, color: null },
]

describe('useBalloonDraft', () => {
  it('guarda un color distinto al guardado', () => {
    const { result } = renderHook(() => useBalloonDraft(problems))

    act(() => result.current.setColor('two-sum', '#059669'))

    expect(result.current.colors).toEqual({ 'two-sum': '#059669' })
  })

  it('descarta del borrador el color que ya estaba guardado', () => {
    const { result } = renderHook(() => useBalloonDraft(problems))
    act(() => result.current.setColor('two-sum', '#059669'))

    act(() => result.current.setColor('two-sum', '#e11d48'))

    expect(result.current.colors).toEqual({})
  })

  it('trata el blanco como cambio cuando el problema no tenía color guardado', () => {
    const { result } = renderHook(() => useBalloonDraft(problems))

    act(() => result.current.setColor('graph-bfs', '#ffffff'))

    expect(result.current.colors).toEqual({ 'graph-bfs': '#ffffff' })
  })

  it('no falla si todavía no hay problemas cargados', () => {
    const { result } = renderHook(() => useBalloonDraft(undefined))

    act(() => result.current.setColor('two-sum', '#059669'))

    expect(result.current.colors).toEqual({ 'two-sum': '#059669' })
  })

  it('quita del borrador un cambio si la usuaria vuelve al color guardado', () => {
    const { result } = renderHook(() => useBalloonDraft(problems))
    act(() => result.current.setColor('two-sum', '#059669'))
    act(() => result.current.setColor('graph-bfs', '#7c3aed'))

    act(() => result.current.setColor('two-sum', '#e11d48'))

    expect(result.current.colors).toEqual({ 'graph-bfs': '#7c3aed' })
  })
})
