import { isFreezeEnabled, toAutoRevealMinutes, type AutoRevealMode } from '@/lib/autoReveal'
import { formatDuration } from '@/lib/utils'

/** Revelado de resultados: none = sin freeze, manual = lo revela un líder, auto = a una hora fija. */
export type RevealKind = 'none' | 'manual' | 'auto'

/** Cronograma de la competencia en minutos desde el inicio. */
export interface ContestSchedule {
  durationMinutes: number
  /** Minutos desde el inicio en que arranca el freeze; null si no hay freeze. */
  freezeStartMinutes: number | null
  revealKind: RevealKind
  /** Solo con revealKind === 'auto'. */
  revealAtMinutes: number | null
}

/** Valores del formulario necesarios para armar el cronograma. */
export interface ScheduleInput {
  /** Valores datetime-local del formulario. */
  startTime: string
  endTime: string
  freezeMinutes: number | string | null | undefined
  revealMode: AutoRevealMode
  revealDelay: number | undefined
}

const MS_PER_MINUTE = 60_000

/** Cronograma a partir del formulario; null si las fechas no son válidas o el freeze no cabe en la duración. */
export function buildContestSchedule(input: ScheduleInput): ContestSchedule | null {
  const start = new Date(input.startTime).getTime()
  const end = new Date(input.endTime).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null

  const durationMinutes = (end - start) / MS_PER_MINUTE
  if (!isFreezeEnabled(input.freezeMinutes)) {
    return { durationMinutes, freezeStartMinutes: null, revealKind: 'none', revealAtMinutes: null }
  }

  const freeze = Number(input.freezeMinutes)
  if (!(freeze < durationMinutes)) return null
  const freezeStartMinutes = durationMinutes - freeze

  const delayMinutes = toAutoRevealMinutes(input.revealMode, input.revealDelay)
  if (delayMinutes === null || delayMinutes < 0) {
    return { durationMinutes, freezeStartMinutes, revealKind: 'manual', revealAtMinutes: null }
  }
  return { durationMinutes, freezeStartMinutes, revealKind: 'auto', revealAtMinutes: durationMinutes + delayMinutes }
}

/** Hora local HH:mm (24 h) de un instante en milisegundos. */
export function formatTimeOfDay(ms: number): string {
  return new Date(ms).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
}

/** Textos del resumen: horario de la tabla y de los resultados finales. */
export function describeSchedule(schedule: ContestSchedule | null, startTime: string): { table: string; results: string } {
  if (!schedule) return { table: '—', results: '—' }
  if (schedule.freezeStartMinutes === null) {
    return { table: 'En vivo hasta el final', results: 'Visibles al terminar' }
  }

  const startMs = new Date(startTime).getTime()
  const at = (minutes: number) => formatTimeOfDay(startMs + minutes * MS_PER_MINUTE)
  const table = `Se congela a las ${at(schedule.freezeStartMinutes)}`
  const results = schedule.revealKind === 'auto' && schedule.revealAtMinutes !== null
    ? `Se revelan a las ${at(schedule.revealAtMinutes)}`
    : 'Los revela un líder o administrador'
  return { table, results }
}

/** Duración legible entre dos valores datetime-local; '—' si falta alguno, 'Inválido' si no es positiva. */
export function formatDurationFromDates(start: string, end: string): string {
  if (!start || !end) return '—'
  const ms = new Date(end).getTime() - new Date(start).getTime()
  if (ms <= 0) return 'Inválido'
  return formatDuration(Math.floor(ms / 1000))
}
