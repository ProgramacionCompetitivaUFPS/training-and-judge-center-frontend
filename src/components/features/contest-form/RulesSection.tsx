import { useFormContext, useWatch } from 'react-hook-form'
import { Info, Trophy } from 'lucide-react'

import { FormSection } from '@/components/patterns/FormSection'
import { Input } from '@/components/ui'
import { useAutoRevealField } from '@/hooks/useAutoRevealField'
import { useNow } from '@/hooks/useNow'
import { isFreezeEnabled } from '@/lib/autoReveal'
import { buildContestSchedule } from '@/lib/contestSchedule'
import type { CreateContestFormData } from '@/lib/schemas/contest'
import type { ContestDetail } from '@/types/contest'

import { FreezeField } from './FreezeField'
import { FreezeTimeline } from './FreezeTimeline'
import { RevealModeField } from './RevealModeField'

function minutesElapsed(startTime: string | undefined, now: number): number | undefined {
  if (!startTime) return undefined
  return (now - new Date(startTime).getTime()) / 60_000
}

interface RulesSectionProps {
  isEditing: boolean
  existing?: ContestDetail
}

export function RulesSection({ isEditing, existing }: Readonly<RulesSectionProps>) {
  const { register, control, formState: { errors } } = useFormContext<CreateContestFormData>()
  const [startTime, endTime, freezeMinutes] = useWatch({ control, name: ['startTime', 'endTime', 'freezeMinutes'] })
  const reveal = useAutoRevealField(existing?.autoRevealMinutes)
  const now = useNow(60_000)
  const runningSince = existing?.status === 'ACTIVE' ? existing.startTime : undefined
  const timelineStart = runningSince ?? startTime
  const schedule = buildContestSchedule({
    startTime: timelineStart,
    endTime,
    freezeMinutes,
    revealMode: reveal.mode,
    revealDelay: reveal.delay,
  })

  return (
    <FormSection
      icon={<Trophy className="h-5 w-5" />}
      title="Reglas y resultados"
      description="Cómo se puntúa y cuándo se publican los resultados finales."
    >
      <div className="space-y-7">
        <div className="max-w-xs">
          <Input
            label="Penalización"
            type="number"
            suffix="min por intento"
            placeholder="20"
            {...register('penalty')}
            error={errors.penalty?.message}
          />
        </div>
        <FreezeField isEditing={isEditing} />
        {isFreezeEnabled(freezeMinutes) ? (
          <>
            {schedule && (
              <FreezeTimeline schedule={schedule} startTime={timelineStart} nowMinutes={minutesElapsed(runningSince, now)} />
            )}
            <RevealModeField
              mode={reveal.mode}
              onModeChange={reveal.setMode}
              delay={reveal.delay}
              onDelayChange={reveal.setDelay}
              delayError={reveal.delayError}
            />
          </>
        ) : (
          <div className="flex items-start gap-3 rounded-md bg-neutral-background p-4 text-sm text-neutral-text-primary">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-neutral-text-muted" />
            <p>
              <strong className="block">Sin freeze, la tabla se ve en vivo hasta el final.</strong>{' '}
              No hay resultados que revelar. Elige 30, 60 o 90 minutos si quieres un cierre con suspenso.
            </p>
          </div>
        )}
      </div>
    </FormSection>
  )
}
