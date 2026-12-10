import { useNavigate } from 'react-router-dom'
import type { FieldNamesMarkedBoolean } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'

import { contestKeys, useCreateContest, useUpdateContest } from '@/hooks/api/useContests'
import { useToastContext } from '@/hooks/useToastContext'
import { PATHS } from '@/lib/constants'
import { buildCreateRequest, buildUpdateRequest } from '@/lib/contestForm'
import { buildColorUpdatePayload } from '@/lib/contestProblems'
import { getErrorMessage } from '@/lib/errorMessages'
import { ApiClientError } from '@/lib/errors'
import type { CreateContestFormData } from '@/lib/schemas/contest'
import type { ContestDetail } from '@/types/contest'

const errorCode = (err: unknown) => (err instanceof ApiClientError ? err.code : undefined)

type ToastOptions = Parameters<ReturnType<typeof useToastContext>['toast']>[0]

function updateErrorToast(err: unknown): ToastOptions {
  const code = errorCode(err)
  if (code === 'CONTEST_CONFLICT') {
    return { variant: 'error', title: 'La competencia cambió', description: getErrorMessage(err) }
  }
  if (code === 'CONTEST_HAS_TEAM_REGISTRATIONS') {
    return { variant: 'error', title: 'No se puede cambiar la modalidad', description: 'Ya hay equipos registrados en esta competencia.' }
  }
  return { variant: 'error', title: 'No se pudo actualizar', description: getErrorMessage(err) }
}

interface UseContestFormSubmitArgs {
  groupId: string | undefined
  id: string | undefined
  existing: ContestDetail | undefined
  colors: Record<string, string>
  colorsLocked: boolean
}

export function useContestFormSubmit({ groupId, id, existing, colors, colorsLocked }: UseContestFormSubmitArgs) {
  const navigate = useNavigate()
  const { toast } = useToastContext()
  const queryClient = useQueryClient()
  const createMutation = useCreateContest()
  const updateMutation = useUpdateContest()

  const submitUpdate = (
    gId: string,
    contestId: string,
    data: CreateContestFormData,
    dirty: FieldNamesMarkedBoolean<CreateContestFormData>,
  ) => {
    const request = buildUpdateRequest(data, dirty)
    const problems = existing && !colorsLocked ? buildColorUpdatePayload(existing.problems, colors) : undefined
    if (problems) request.problems = problems

    if (Object.keys(request).length === 0) {
      navigate(PATHS.contest(gId, contestId))
      return
    }

    updateMutation.mutate(
      { groupId: gId, contestId, data: request },
      {
        onSuccess: () => {
          toast({ variant: 'success', title: 'Actualizado', description: 'Competencia actualizada' })
          navigate(PATHS.contest(gId, contestId))
        },
        onError: (err) => {
          toast(updateErrorToast(err))
          if (errorCode(err) === 'CONTEST_CONFLICT') {
            queryClient.invalidateQueries({ queryKey: contestKeys.detail(gId, contestId) })
          }
        },
      },
    )
  }

  const submitCreate = (gId: string, data: CreateContestFormData) => {
    createMutation.mutate(
      { groupId: gId, data: buildCreateRequest(data) },
      {
        onSuccess: (created) => {
          toast({ variant: 'success', title: 'Creado', description: 'Competencia creada exitosamente' })
          navigate(PATHS.contest(gId, created.id))
        },
        onError: (err) => toast({ variant: 'error', title: 'No se pudo crear', description: getErrorMessage(err) }),
      },
    )
  }

  const submit = (data: CreateContestFormData, dirty: FieldNamesMarkedBoolean<CreateContestFormData>) => {
    if (!groupId) return
    if (id) submitUpdate(groupId, id, data, dirty)
    else submitCreate(groupId, data)
  }

  return { submit, isSubmitting: createMutation.isPending || updateMutation.isPending }
}
