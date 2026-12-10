import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useNow } from './useNow'

describe('useNow', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('actualiza la hora en cada intervalo', () => {
    vi.useFakeTimers()
    vi.setSystemTime(1_000)
    const { result } = renderHook(() => useNow(60_000))
    expect(result.current).toBe(1_000)

    act(() => { vi.advanceTimersByTime(60_000) })

    expect(result.current).toBe(61_000)
  })

  it('deja de actualizar al desmontarse', () => {
    vi.useFakeTimers()
    const { unmount } = renderHook(() => useNow(60_000))

    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })
})
