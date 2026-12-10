import { useFormContext, useWatch } from 'react-hook-form'

import { Button } from '@/components/ui'
import { buildContestSchedule, describeSchedule, formatDurationFromDates } from '@/lib/contestSchedule'
import type { CreateContestFormData } from '@/lib/schemas/contest'
import { formatDateTz, participationModeLabel } from '@/lib/utils'

function formatRange(startTime: string, endTime: string): string {
  const start = new Date(startTime)
  const end = new Date(endTime)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '—'
  const from = formatDateTz(start.toISOString(), { short: true })
  const to = formatDateTz(end.toISOString(), { short: true })
  return `${from} → ${to} (${formatDurationFromDates(startTime, endTime)})`
}

interface SummaryCardProps {
  isEditing: boolean
  isSubmitting: boolean
  onCancel: () => void
}

export function SummaryCard({ isEditing, isSubmitting, onCancel }: Readonly<SummaryCardProps>) {
  const { control } = useFormContext<CreateContestFormData>()
  const [participationMode, startTime, endTime, freezeMinutes, autoRevealMode, autoRevealDelay] = useWatch({
    control,
    name: ['participationMode', 'startTime', 'endTime', 'freezeMinutes', 'autoRevealMode', 'autoRevealDelay'],
  })
  const schedule = buildContestSchedule({
    startTime,
    endTime,
    freezeMinutes,
    revealMode: autoRevealMode ?? 'manual',
    revealDelay: autoRevealDelay,
  })
  const { table, results } = describeSchedule(schedule, startTime)
  const rows = [
    { label: 'Modalidad', value: participationModeLabel(participationMode ?? 'INDIVIDUAL') },
    { label: 'Horario', value: formatRange(startTime, endTime) },
    { label: 'Tabla', value: table },
    { label: 'Resultados finales', value: results },
  ]

  return (
    <aside
      aria-label="Resumen"
      className="sticky top-20 w-full max-w-sm flex-[1_1_300px] space-y-4 rounded-lg border border-neutral-border bg-neutral-surface p-6 shadow-elevation-1"
    >
      <h2 className="text-base font-bold text-neutral-text-primary">Resumen</h2>
      <dl className="space-y-3.5 text-sm">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-neutral-text-muted">{label}</dt>
            <dd className="mt-0.5 font-semibold text-neutral-text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2.5 border-t border-neutral-border pt-4">
        <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
          {isEditing ? 'Guardar cambios' : 'Crear competencia'}
        </Button>
        <Button type="button" variant="outline" className="w-full" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </aside>
  )
}
