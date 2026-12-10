import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAutoRevealField } from './useAutoRevealField'
import { contestFormWrapper, type ContestFormHolder } from '@/test/renderWithContestForm'

function setup(initialSaved: number | null | undefined = undefined, values?: Parameters<typeof contestFormWrapper>[0]) {
  const holder: ContestFormHolder = {}
  const rendered = renderHook(
    ({ saved }: { saved: number | null | undefined }) => useAutoRevealField(saved),
    {
      initialProps: { saved: initialSaved },
      wrapper: contestFormWrapper(values, holder),
    },
  )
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

  it('reaplica el borrador de modo y espera cuando la competencia se recarga', async () => {
    const { result, rerender, holder } = setup(30, { autoRevealMode: 'delay', autoRevealDelay: 30 })
    await act(async () => { result.current.setMode('manual') })

    rerender({ saved: 45 })
    await act(async () => {
      holder.form?.setValue('autoRevealMode', 'delay')
      holder.form?.setValue('autoRevealDelay', 45)
    })

    expect(result.current.mode).toBe('manual')
    expect(result.current.delay).toBe(30)
  })

  it('reaplica una espera editada tras una recarga que trae otro valor', async () => {
    const { result, rerender } = setup(30)
    await act(async () => { result.current.setDelay(20) })

    rerender({ saved: 45 })

    expect(result.current.delay).toBe(20)
  })

  it('reaplica el borrador aunque el formulario se recargue después de recibir los datos nuevos', async () => {
    const { result, rerender, holder } = setup(30)
    await act(async () => { result.current.setDelay(45) })

    rerender({ saved: null })
    await act(async () => {
      holder.form?.setValue('autoRevealMode', 'manual')
      holder.form?.setValue('autoRevealDelay', undefined)
    })

    expect(result.current.delay).toBe(45)
  })

  it('no reaplica nada si la usuaria dejó lo guardado sin cambios', async () => {
    const { result, rerender, holder } = setup(30)
    await act(async () => { result.current.setMode('delay') })
    await act(async () => { result.current.setDelay(30) })
    await act(async () => { holder.form?.setValue('autoRevealMode', 'manual') })

    rerender({ saved: 45 })

    expect(holder.form?.getValues('autoRevealMode')).toBe('manual')
  })
})
