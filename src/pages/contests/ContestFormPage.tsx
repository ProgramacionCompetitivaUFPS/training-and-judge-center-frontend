import { useParams, useNavigate } from 'react-router-dom'
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Info } from 'lucide-react'

import { ContestCountdown } from '@/components/features/ContestCountdown'
import { ContestStatusBadge } from '@/components/features/ContestStatusBadge'
import { BalloonColorsSection } from '@/components/features/contest-form/BalloonColorsSection'
import { OptionsSection } from '@/components/features/contest-form/OptionsSection'
import { ParticipationSection } from '@/components/features/contest-form/ParticipationSection'
import { RulesSection } from '@/components/features/contest-form/RulesSection'
import { ScheduleSection } from '@/components/features/contest-form/ScheduleSection'
import { SummaryCard } from '@/components/features/contest-form/SummaryCard'
import { AppLayout } from '@/components/layout'
import { FormSection } from '@/components/patterns/FormSection'
import { Button, Input, Textarea } from '@/components/ui'
import { Skeleton } from '@/components/ui/Skeleton'
import { useContestDetail } from '@/hooks/api/useContests'
import { useGroupDetail } from '@/hooks/api/useGroups'
import { useAuth } from '@/hooks/useAuth'
import { useBalloonDraft } from '@/hooks/useBalloonDraft'
import { useContestFormSubmit } from '@/hooks/useContestFormSubmit'
import { PATHS, ROUTES } from '@/lib/constants'
import { CONTEST_FORM_DEFAULTS, getContestFormLocks, toContestFormValues } from '@/lib/contestForm'
import { isGroupLeadOrAdmin } from '@/lib/permissions'
import { createContestSchema, type CreateContestFormData } from '@/lib/schemas/contest'
import type { ContestDetail } from '@/types/contest'

function NoPermission({ isEditing, onBack }: Readonly<{ isEditing: boolean; onBack: () => void }>) {
  return (
    <div className="text-center py-12">
      <p className="text-neutral-text-muted">No tienes permiso para {isEditing ? 'editar' : 'crear'} competencias en este grupo.</p>
      <Button variant="outline" className="mt-4" onClick={onBack}>
        Volver al grupo
      </Button>
    </div>
  )
}

function FormHeading({ isEditing, existing }: Readonly<{ isEditing: boolean; existing?: ContestDetail }>) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-neutral-text-primary">
            {isEditing ? 'Editar competencia' : 'Nueva competencia'}
          </h1>
          {isEditing && existing && <ContestStatusBadge status={existing.status} />}
        </div>
        <p className="mt-1 text-sm text-neutral-text-muted">
          {isEditing ? 'Modifica la configuración de la competencia' : 'Configura una nueva competencia para el grupo'}
        </p>
      </div>
      {isEditing && existing?.status === 'ACTIVE' && (
        <div className="flex items-center gap-2 text-sm text-neutral-text-muted">
          <span>Termina en</span>
          <ContestCountdown targetTime={existing.endTime} className="[&>p]:text-sm [&>p]:text-neutral-text-primary" />
        </div>
      )}
    </div>
  )
}

export function ContestFormPage() {
  const { groupId, id } = useParams<{ groupId: string; id?: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isEditing = !!id

  const { data: existing, isLoading: isLoadingExisting } = useContestDetail(groupId || '', id || '')
  const { data: groupDetail, isLoading: isLoadingGroup } = useGroupDetail(groupId || '')
  const balloons = useBalloonDraft(existing?.problems)
  const locks = getContestFormLocks(isEditing ? existing : undefined)

  const form = useForm<CreateContestFormData>({
    resolver: zodResolver(createContestSchema),
    defaultValues: CONTEST_FORM_DEFAULTS,
    // Al recargar el contest (p. ej. tras un CONTEST_CONFLICT) se actualizan los campos que la usuaria
    // no tocó y se conservan los que sí editó.
    resetOptions: { keepDirtyValues: true },
    values: isEditing && existing ? toContestFormValues(existing) : undefined,
  })
  const { register, handleSubmit, formState: { errors, dirtyFields } } = form
  const { submit, isSubmitting } = useContestFormSubmit({
    groupId,
    id,
    existing,
    colors: balloons.colors,
    colorsLocked: locks.colorsLock !== null,
  })

  const groupPath = PATHS.group(groupId || '')
  const breadcrumbs = [
    { label: 'Grupos', href: ROUTES.GROUPS },
    { label: groupDetail?.name ?? 'Grupo', href: groupPath },
    { label: isEditing ? 'Editar competencia' : 'Nueva competencia' },
  ]

  if ((isEditing && isLoadingExisting) || isLoadingGroup) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    )
  }

  // Real leadership of the group, not just having the Coach role platform-wide — the backend
  // already rejects create/update on a group the Coach doesn't lead (create_contest.go,
  // update_contest.go); this just prevents a non-lead Coach from reaching the form via direct URL.
  const isLead = isGroupLeadOrAdmin(user?.role, groupDetail?.userMembership.role)
  if (groupDetail && !isLead) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <NoPermission isEditing={isEditing} onBack={() => navigate(groupPath)} />
      </AppLayout>
    )
  }

  const cancel = () => navigate(groupId && id ? PATHS.contest(groupId, id) : groupPath)

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <FormProvider {...form}>
        <form onSubmit={handleSubmit((data) => submit(data, dirtyFields))}>
          <FormHeading isEditing={isEditing} existing={existing} />
          <div className="flex flex-wrap items-start gap-6">
            <div className="min-w-0 flex-[999_1_560px] space-y-5">
              <FormSection
                icon={<Info className="h-5 w-5" />}
                title="Información básica"
                description="Cómo verán la competencia las personas del grupo."
              >
                <div className="space-y-4">
                  <Input label="Nombre" {...register('name')} error={errors.name?.message} placeholder="Ej: Competencia Semanal #15" />
                  <Textarea
                    label="Descripción"
                    {...register('description')}
                    error={errors.description?.message}
                    placeholder="Descripción de la competencia (opcional)"
                    rows={3}
                  />
                </div>
              </FormSection>
              <ScheduleSection locks={locks} />
              <ParticipationSection isEditing={isEditing} />
              <RulesSection isEditing={isEditing} existing={existing} />
              <OptionsSection locks={locks} />
              {isEditing && existing && existing.problems.length > 0 && (
                <BalloonColorsSection
                  problems={existing.problems}
                  draft={balloons}
                  lock={locks.colorsLock}
                  disabled={locks.colorsLock !== null || isSubmitting}
                />
              )}
            </div>
            <SummaryCard isEditing={isEditing} isSubmitting={isSubmitting} onCancel={cancel} />
          </div>
        </form>
      </FormProvider>
    </AppLayout>
  )
}
