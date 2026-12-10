import { useFormContext, useWatch } from 'react-hook-form'
import { Calendar, Clock } from 'lucide-react'

import { FormSection } from '@/components/patterns/FormSection'
import { Alert, AlertDescription, Input } from '@/components/ui'
import type { ContestFormLocks } from '@/lib/contestForm'
import { formatDurationFromDates } from '@/lib/contestSchedule'
import type { CreateContestFormData } from '@/lib/schemas/contest'

const LOCKED_INPUT_CLASS = 'bg-neutral-background text-neutral-text-muted cursor-not-allowed'

export function ScheduleSection({ locks }: Readonly<{ locks: ContestFormLocks }>) {
  const { register, control, formState: { errors } } = useFormContext<CreateContestFormData>()
  const [startTime, endTime] = useWatch({ control, name: ['startTime', 'endTime'] })

  return (
    <FormSection
      icon={<Calendar className="h-5 w-5" />}
      title="Horario"
      description="Las horas se guardan en tu zona horaria."
    >
      {locks.startLocked && (
        <Alert variant={locks.endLocked ? 'warning' : 'info'} className="mb-4">
          <AlertDescription>
            {locks.endLocked
              ? 'La competencia ya finalizó: sus fechas no se pueden modificar.'
              : 'La competencia ya comenzó: la fecha de inicio no se puede modificar, pero puedes extender o adelantar la hora de fin (siempre a un momento futuro).'}
          </AlertDescription>
        </Alert>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          label="Fecha y hora de inicio"
          type="datetime-local"
          {...register('startTime')}
          readOnly={locks.startLocked}
          className={locks.startLocked ? LOCKED_INPUT_CLASS : undefined}
          error={errors.startTime?.message}
        />
        <Input
          label="Fecha y hora de fin"
          type="datetime-local"
          {...register('endTime')}
          readOnly={locks.endLocked}
          className={locks.endLocked ? LOCKED_INPUT_CLASS : undefined}
          error={errors.endTime?.message}
        />
      </div>
      {startTime && endTime && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-pill bg-neutral-background px-3.5 py-1.5 text-sm text-neutral-text-muted">
          <Clock className="h-4 w-4" />
          <span>
            Duración:{' '}
            <span className="font-mono font-bold text-neutral-text-primary">
              {formatDurationFromDates(startTime, endTime)}
            </span>
          </span>
        </div>
      )}
    </FormSection>
  )
}
