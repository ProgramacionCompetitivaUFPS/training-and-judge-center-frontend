import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAutoRevealField } from './useAutoRevealField'
import { contestFormWrapper, type ContestFormHolder } from '@/test/renderWithContestForm'

function setup(savedMinutes: number | null | undefined = undefined) {
  const holder: ContestFormHolder = {}
  const rendered = renderHook(() => useAutoRevealField(savedMinutes), {
    wrapper: contestFormWrapper(undefined, holder),
  })
  return { ...rendered, holder }
}

describe('useAutoRevealField', () => {
  it('empieza en modo manual y sin espera', () => {
    const { result } = setup()

    expect(result.current.mode).toBe('manual')
    expect(result.current.delay).toBeUndefined()
  })

  it('cambia el modo y lo escribe en el formulario', async () => {
    const { result, holder } = setup()

    await act(async () => { result.current.setMode('delay') })

    expect(result.current.mode).toBe('delay')
    expect(holder.form?.getValues('autoRevealMode')).toBe('delay')
  })

  it('guarda la espera y la escribe en el formulario', async () => {
    const { result, holder } = setup()

    await act(async () => { result.current.setDelay(45) })

    expect(result.current.delay).toBe(45)
    expect(holder.form?.getValues('autoRevealDelay')).toBe(45)
  })
})
