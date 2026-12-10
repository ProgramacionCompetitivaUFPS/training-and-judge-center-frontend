import { isFreezeEnabled, toAutoRevealMinutes, type AutoRevealMode } from '@/lib/autoReveal'
import { formatDuration } from '@/lib/utils'

export type RevealKind = 'none' | 'manual' | 'auto' | 'incomplete'

export interface ContestSchedule {
  durationMinutes: number
  freezeStartMinutes: number | null
  revealKind: RevealKind
  revealAtMinutes: number | null
}

export interface ScheduleInput {
  startTime: string
  endTime: string
  freezeMinutes: number | string | null | undefined
  revealMode: AutoRevealMode
  revealDelay: number | undefined
}

const MS_PER_MINUTE = 60_000

function isValidDelay(delay: number | undefined): boolean {
  return delay !== undefined && Number.isInteger(delay) && delay >= 1
}

export function buildContestSchedule(input: ScheduleInput): ContestSchedule | null {
  const start = new Date(input.startTime).getTime()
  const end = new Date(input.endTime).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null

  const durationMinutes = (end - start) / MS_PER_MINUTE
  if (!isFreezeEnabled(input.freezeMinutes)) {
    return { durationMinutes, freezeStartMinutes: null, revealKind: 'none', revealAtMinutes: null }
  }

  const freeze = Number(input.freezeMinutes)
  if (freeze >= durationMinutes) return null
  const freezeStartMinutes = durationMinutes - freeze

  if (input.revealMode === 'delay' && !isValidDelay(input.revealDelay)) {
    return { durationMinutes, freezeStartMinutes, revealKind: 'incomplete', revealAtMinutes: null }
  }

  const delayMinutes = toAutoRevealMinutes(input.revealMode, input.revealDelay)
  if (delayMinutes === null) {
    return { durationMinutes, freezeStartMinutes, revealKind: 'manual', revealAtMinutes: null }
  }
  return { durationMinutes, freezeStartMinutes, revealKind: 'auto', revealAtMinutes: durationMinutes + delayMinutes }
}

export function formatTimeOfDay(ms: number): string {
  return new Date(ms).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
}

export function describeSchedule(schedule: ContestSchedule | null, startTime: string): { table: string; results: string } {
  if (!schedule) return { table: '—', results: '—' }
  if (schedule.freezeStartMinutes === null) {
    return { table: 'En vivo hasta el final', results: 'Visibles al terminar' }
  }

  const startMs = new Date(startTime).getTime()
  const table = `Se congela a las ${formatTimeOfDay(startMs + schedule.freezeStartMinutes * MS_PER_MINUTE)}`
  return { table, results: describeResults(schedule, startMs) }
}

function describeResults({ revealKind, revealAtMinutes, durationMinutes }: ContestSchedule, startMs: number): string {
  if (revealKind === 'incomplete') return 'Falta indicar los minutos de espera'
  if (revealKind !== 'auto' || revealAtMinutes === null) return 'Los revela un líder o administrador'

  const end = new Date(startMs + durationMinutes * MS_PER_MINUTE)
  const reveal = new Date(startMs + revealAtMinutes * MS_PER_MINUTE)
  const time = formatTimeOfDay(reveal.getTime())
  if (reveal.toDateString() === end.toDateString()) return `Se revelan a las ${time}`
  const day = reveal.toLocaleDateString('es', { day: 'numeric', month: 'short' })
  return `Se revelan el ${day} a las ${time}`
}

export function formatDurationFromDates(start: string, end: string): string {
  if (!start || !end) return '—'
  const ms = new Date(end).getTime() - new Date(start).getTime()
  if (ms <= 0) return 'Inválido'
  return formatDuration(Math.floor(ms / 1000))
}
