import { formatMoment, spansSeveralDays, type ContestSchedule } from '@/lib/contestSchedule'
import { buildTimelineGeometry, type MarkerAnchor, type MarkerKey, type SegmentKind } from '@/lib/freezeTimeline'
import { cn } from '@/lib/utils'

const SEGMENT_CLASS: Record<SegmentKind, string> = {
  live: 'bg-slate-300',
  frozen: 'bg-brand-accent',
  pending: '',
  open: 'border-2 border-l-0 border-dashed border-brand-accent bg-neutral-surface',
}

const PENDING_STRIPES = 'repeating-linear-gradient(135deg, #fbbf24 0 6px, #fde68a 6px 12px)'

const NOW_ANCHOR_CLASS: Record<MarkerAnchor, string> = {
  start: '',
  center: '-translate-x-1/2',
  end: '-translate-x-full',
}

const REVEAL_DOT = 'border border-brand-accent bg-brand-accent-muted'

const MOMENTS: Record<Exclude<MarkerKey, 'now'>, { label: string; dot: string }> = {
  start: { label: 'Inicio', dot: 'bg-slate-400' },
  freeze: { label: 'Congela', dot: 'bg-brand-accent' },
  end: { label: 'Fin', dot: 'bg-neutral-text-primary' },
  endAndReveal: { label: 'Fin y revelado', dot: 'bg-neutral-text-primary' },
  reveal: { label: 'Revelado', dot: REVEAL_DOT },
  revealManual: { label: 'Revelado', dot: REVEAL_DOT },
}

interface FreezeTimelineProps {
  schedule: ContestSchedule
  startTime: string
  nowMinutes?: number
}

export function FreezeTimeline({ schedule, startTime, nowMinutes }: Readonly<FreezeTimelineProps>) {
  const { segments, markers } = buildTimelineGeometry(schedule, nowMinutes)
  const startMs = new Date(startTime).getTime()
  const withDate = spansSeveralDays(schedule, startMs)
  const momentAt = (minutes: number) => formatMoment(startMs + minutes * 60_000, withDate)
  const now = markers.find((marker) => marker.key === 'now')

  return (
    <div className="rounded-md border border-neutral-border bg-neutral-background px-6 py-4">
      <p className="text-sm font-semibold text-neutral-text-primary">Así se vivirá la competencia</p>
      <div className={cn('relative', now ? 'pt-9' : 'pt-4')}>
        {now && (
          <p
            className={cn('absolute top-2 flex gap-1 whitespace-nowrap text-sm font-bold text-brand-primary', NOW_ANCHOR_CLASS[now.anchor])}
            style={{ left: `${now.percent}%` }}
          >
            <span>Ahora</span>
            <span>{momentAt(now.minutes)}</span>
          </p>
        )}
        <div className="relative">
          <div aria-hidden="true" className="flex h-3.5 overflow-hidden rounded-pill bg-neutral-border">
            {segments.map(({ kind, minutes }) => (
              <div
                key={kind}
                className={SEGMENT_CLASS[kind]}
                style={{ flex: `${minutes} 1 0%`, ...(kind === 'pending' ? { backgroundImage: PENDING_STRIPES } : {}) }}
              />
            ))}
          </div>
          {markers.map(({ key, percent }) => (
            <span
              key={key}
              aria-hidden="true"
              className={cn(
                'absolute -top-[3px] h-5 -translate-x-1/2 rounded-pill',
                key === 'now' ? 'w-[3px] bg-brand-primary' : 'w-0.5 bg-neutral-text-muted',
              )}
              style={{ left: `${percent}%` }}
            />
          ))}
        </div>
      </div>
      <ol aria-label="Momentos de la competencia" className="mt-4 grid gap-3 text-sm sm:auto-cols-fr sm:grid-flow-col">
        {markers.map(({ key, minutes }) => {
          if (key === 'now') return null
          const { label, dot } = MOMENTS[key]
          return (
            <li key={key} className="flex gap-2">
              <span aria-hidden="true" className={cn('mt-1 h-3 w-3 shrink-0 rounded-pill', dot)} />
              <div>
                <p className="font-bold text-neutral-text-primary">{label}</p>
                <p className="text-neutral-text-muted">
                  {key === 'revealManual' ? 'Lo hace un líder o administrador' : momentAt(minutes)}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
