import { formatTimeOfDay, type ContestSchedule } from '@/lib/contestSchedule'
import { buildTimelineGeometry, type MarkerAnchor, type MarkerKey, type MarkerSide, type SegmentKind } from '@/lib/freezeTimeline'
import { cn } from '@/lib/utils'

const SEGMENT_CLASS: Record<SegmentKind, string> = {
  live: 'bg-slate-300',
  frozen: 'bg-brand-accent',
  pending: '',
  open: 'border-2 border-l-0 border-dashed border-brand-accent bg-neutral-surface',
}

const PENDING_STRIPES = 'repeating-linear-gradient(135deg, #fbbf24 0 6px, #fde68a 6px 12px)'

const ANCHOR_CLASS: Record<MarkerAnchor, string> = {
  start: 'items-start text-left',
  center: '-translate-x-1/2 items-center text-center',
  end: '-translate-x-full items-end text-right',
}

const SIDE_CLASS: Record<MarkerSide, string> = { above: 'top-0', below: 'top-[4.5rem]', lower: 'top-[7rem]' }

const MARKER_LABEL: Record<MarkerKey, string> = {
  start: 'Inicio',
  freeze: 'Congela',
  end: 'Fin',
  endAndReveal: 'Fin y revelado',
  reveal: 'Revelado',
  revealManual: 'Lo revela un líder',
  now: 'Ahora',
}

const LEGEND = [
  { label: 'Tabla en vivo', swatch: 'bg-slate-300' },
  { label: 'Congelada', swatch: 'bg-brand-accent' },
  { label: 'Terminó, sin revelar', swatch: 'border border-brand-accent bg-brand-accent-muted' },
]

interface FreezeTimelineProps {
  schedule: ContestSchedule
  startTime: string
  nowMinutes?: number
}

export function FreezeTimeline({ schedule, startTime, nowMinutes }: Readonly<FreezeTimelineProps>) {
  const { segments, markers } = buildTimelineGeometry(schedule, nowMinutes)
  const startMs = new Date(startTime).getTime()
  const hasLowerRow = markers.some((marker) => marker.side === 'lower')

  return (
    <div className="rounded-md border border-neutral-border bg-neutral-background px-6 pt-4">
      <p className="text-sm font-semibold text-neutral-text-primary">Así se vivirá la competencia</p>
      <div className={cn('relative pt-11', hasLowerRow ? 'pb-[5.75rem]' : 'pb-[3.25rem]')}>
        <div aria-hidden="true" className="flex h-3.5 overflow-hidden rounded-pill bg-neutral-border">
          {segments.map(({ kind, minutes }) => (
            <div
              key={kind}
              className={SEGMENT_CLASS[kind]}
              style={{ flex: `${minutes} 1 0%`, ...(kind === 'pending' ? { backgroundImage: PENDING_STRIPES } : {}) }}
            />
          ))}
        </div>
        {markers.map(({ key, minutes, percent, side, anchor }) => (
          <div key={key}>
            <span
              aria-hidden="true"
              className={cn(
                'absolute top-[2.625rem] h-5 -translate-x-1/2 rounded-pill',
                key === 'now' ? 'w-[3px] bg-brand-primary' : 'w-0.5 bg-neutral-text-muted',
              )}
              style={{ left: `${percent}%` }}
            />
            <div
              className={cn('absolute flex flex-col whitespace-nowrap text-sm leading-tight', SIDE_CLASS[side], ANCHOR_CLASS[anchor])}
              style={{ left: `${percent}%` }}
            >
              <span className={cn('font-bold', key === 'now' ? 'text-brand-primary' : 'text-neutral-text-primary')}>
                {MARKER_LABEL[key]}
              </span>
              <span className="text-neutral-text-muted">
                {key === 'revealManual' ? 'o un administrador' : formatTimeOfDay(startMs + minutes * 60_000)}
              </span>
            </div>
          </div>
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 pb-4 text-sm text-neutral-text-muted">
        {LEGEND.map(({ label, swatch }) => (
          <li key={label}>
            <span aria-hidden="true" className={cn('mr-1.5 inline-block h-3 w-3 rounded-pill align-middle', swatch)} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
