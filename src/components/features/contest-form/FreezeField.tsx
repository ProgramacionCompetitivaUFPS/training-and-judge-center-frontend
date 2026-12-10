import { useEffect, useRef } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'

import { Button, Input } from '@/components/ui'
import type { CreateContestFormData } from '@/lib/schemas/contest'

const FREEZE_PRESETS = [
  { label: 'Sin freeze', minutes: 0 },
  { label: '30 min', minutes: 30 },
  { label: '60 min', minutes: 60 },
  { label: '90 min', minutes: 90 },
] as const

const FREEZE_DEFAULT_MIN_DURATION_MS = 4 * 60 * 60 * 1000

export function FreezeField({ isEditing }: Readonly<{ isEditing: boolean }>) {
  const { register, setValue, control, formState: { errors, dirtyFields } } = useFormContext<CreateContestFormData>()
  const [startTime, endTime, freezeMinutes] = useWatch({ control, name: ['startTime', 'endTime', 'freezeMinutes'] })
  const freezeTouched = !!dirtyFields.freezeMinutes
  const presetChosenRef = useRef(false)

  useEffect(() => {
    if (isEditing || freezeTouched || presetChosenRef.current || !startTime || !endTime) return
    const durationMs = new Date(endTime).getTime() - new Date(startTime).getTime()
    if (Number.isNaN(durationMs) || durationMs <= 0) return
    setValue('freezeMinutes', durationMs >= FREEZE_DEFAULT_MIN_DURATION_MS ? 60 : 0, { shouldValidate: true })
  }, [isEditing, freezeTouched, startTime, endTime, setValue])

  const choosePreset = (minutes: number) => {
    presetChosenRef.current = true
    setValue('freezeMinutes', minutes, { shouldDirty: true, shouldValidate: true })
  }

  return (
    <div>
      <h4 className="text-sm font-bold text-neutral-text-primary">Congelar la tabla</h4>
      <p className="mb-3 mt-1 text-sm text-neutral-text-muted">
        Durante los últimos minutos los participantes ven la tabla congelada y los envíos nuevos aparecen como «?».
      </p>
      <fieldset aria-label="Atajos de freeze" className="flex flex-wrap gap-2">
        {FREEZE_PRESETS.map((preset) => {
          const selected = Number(freezeMinutes) === preset.minutes
          return (
            <Button
              key={preset.minutes}
              type="button"
              size="sm"
              variant={selected ? 'primary' : 'outline'}
              aria-pressed={selected}
              className="rounded-pill"
              onClick={() => choosePreset(preset.minutes)}
            >
              {preset.label}
            </Button>
          )
        })}
      </fieldset>
      <div className="mt-4 max-w-xs">
        <Input
          label="Freeze (minutos antes del fin)"
          type="number"
          suffix="min"
          placeholder="0"
          {...register('freezeMinutes')}
          error={errors.freezeMinutes?.message}
        />
        {!isEditing && (
          <p className="mt-1 text-sm text-neutral-text-muted">
            Por defecto: 60 min si la competencia dura 4 h o más; sin freeze si dura menos.
          </p>
        )}
      </div>
    </div>
  )
}
