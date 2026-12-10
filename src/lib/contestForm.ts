import type { FieldNamesMarkedBoolean } from 'react-hook-form'

import { isFreezeEnabled, autoRevealDelayOf, autoRevealModeOf, toAutoRevealMinutes } from '@/lib/autoReveal'
import type { CreateContestFormData } from '@/lib/schemas/contest'
import type { ContestDetail, CreateContestRequest, UpdateContestRequest } from '@/types/contest'

export const CONTEST_FORM_DEFAULTS: CreateContestFormData = {
  name: '',
  description: '',
  startTime: '',
  endTime: '',
  penalty: 20,
  freezeMinutes: 0,
  enablePostContest: false,
  allowLateRegistration: false,
  participationMode: 'INDIVIDUAL',
  showTeamMembers: false,
  autoRevealMode: 'manual',
}

export function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function toContestFormValues(contest: ContestDetail): CreateContestFormData {
  return {
    name: contest.name,
    description: contest.description || '',
    startTime: toDateTimeLocalValue(contest.startTime),
    endTime: toDateTimeLocalValue(contest.endTime),
    penalty: contest.penalty,
    freezeMinutes: contest.freezeMinutes,
    enablePostContest: contest.enablePostContest,
    allowLateRegistration: contest.allowLateRegistration,
    participationMode: contest.participationMode,
    teamSizeMin: contest.teamSizeMin,
    teamSizeMax: contest.teamSizeMax,
    showTeamMembers: contest.showTeamMembers,
    autoRevealMode: autoRevealModeOf(contest.autoRevealMinutes),
    autoRevealDelay: autoRevealDelayOf(contest.autoRevealMinutes),
  }
}

export function buildCreateRequest(data: CreateContestFormData): CreateContestRequest {
  const { autoRevealMode, autoRevealDelay, ...api } = data
  const mode = autoRevealMode ?? 'manual'
  const autoRevealMinutes = isFreezeEnabled(data.freezeMinutes) && mode !== 'manual'
    ? toAutoRevealMinutes(mode, autoRevealDelay)
    : undefined
  return {
    ...api,
    startTime: new Date(data.startTime).toISOString(),
    endTime: new Date(data.endTime).toISOString(),
    description: data.description || undefined,
    autoRevealMinutes,
  }
}

const PASSTHROUGH_KEYS = [
  'name',
  'penalty',
  'freezeMinutes',
  'enablePostContest',
  'allowLateRegistration',
  'participationMode',
  'teamSizeMin',
  'teamSizeMax',
  'showTeamMembers',
] as const

export function buildUpdateRequest(
  data: CreateContestFormData,
  dirty: FieldNamesMarkedBoolean<CreateContestFormData>,
): UpdateContestRequest {
  const request: UpdateContestRequest = {}
  for (const key of PASSTHROUGH_KEYS) {
    if (dirty[key]) Object.assign(request, { [key]: data[key] })
  }
  if (dirty.description) request.description = data.description || null
  if (dirty.startTime) request.startTime = new Date(data.startTime).toISOString()
  if (dirty.endTime) request.endTime = new Date(data.endTime).toISOString()
  if (isFreezeEnabled(data.freezeMinutes) && (dirty.autoRevealMode || dirty.autoRevealDelay)) {
    request.autoRevealMinutes = toAutoRevealMinutes(data.autoRevealMode ?? 'manual', data.autoRevealDelay)
  }
  return request
}

export type ColorsLock = 'finished' | 'locked' | null

export interface ContestFormLocks {
  startLocked: boolean
  endLocked: boolean
  colorsLock: ColorsLock
  lateRegistrationDisabled: boolean
}

function colorsLockOf({ status, locked }: Pick<ContestDetail, 'status' | 'locked'>): ColorsLock {
  if (status === 'FINISHED') return 'finished'
  return locked === true ? 'locked' : null
}

export function getContestFormLocks(contest: Pick<ContestDetail, 'status' | 'locked'> | undefined): ContestFormLocks {
  if (!contest) {
    return { startLocked: false, endLocked: false, colorsLock: null, lateRegistrationDisabled: false }
  }
  const finished = contest.status === 'FINISHED'
  return {
    startLocked: contest.status !== 'SCHEDULED',
    endLocked: finished,
    colorsLock: colorsLockOf(contest),
    lateRegistrationDisabled: finished,
  }
}
