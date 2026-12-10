import { useEffect, useRef } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { autoRevealDraftOf, type AutoRevealDraft, type AutoRevealMode } from '@/lib/autoReveal'
import type { CreateContestFormData } from '@/lib/schemas/contest'

export interface AutoRevealFieldState {
  mode: AutoRevealMode
  delay: number | undefined
  delayError: string | undefined
  setMode: (mode: AutoRevealMode) => void
  setDelay: (delay: number | undefined) => void
}

/**
 * Modo y espera del revelado automático, dentro del FormProvider de la competencia.
 * El revelado se trata como una unidad: se guarda el borrador de la usuaria y se reaplica tras cada recarga,
 * porque `keepDirtyValues` conserva campo a campo y el modo y la espera podrían quedar desalineados.
 */
export function useAutoRevealField(savedMinutes: number | null | undefined): AutoRevealFieldState {
  const { control, setValue, formState: { errors } } = useFormContext<CreateContestFormData>()
  const mode = useWatch({ control, name: 'autoRevealMode' }) ?? 'manual'
  const delay = useWatch({ control, name: 'autoRevealDelay' })
  const draftRef = useRef<AutoRevealDraft | null>(null)

  useEffect(() => {
    const draft = draftRef.current
    if (!draft) return
    setValue('autoRevealMode', draft.mode, { shouldDirty: true })
    setValue('autoRevealDelay', draft.delay, { shouldDirty: true })
  }, [savedMinutes, setValue])

  const setMode = (next: AutoRevealMode) => {
    draftRef.current = autoRevealDraftOf(savedMinutes, next, delay)
    setValue('autoRevealMode', next, { shouldDirty: true, shouldValidate: true })
  }

  const setDelay = (next: number | undefined) => {
    draftRef.current = autoRevealDraftOf(savedMinutes, mode, next)
    setValue('autoRevealDelay', next, { shouldDirty: true, shouldValidate: true })
  }

  return {
    mode,
    delay,
    delayError: errors.autoRevealDelay?.message,
    setMode,
    setDelay,
  }
}
