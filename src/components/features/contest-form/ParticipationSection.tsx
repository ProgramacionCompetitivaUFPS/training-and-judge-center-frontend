import { useFormContext, useWatch } from 'react-hook-form'
import { UsersRound } from 'lucide-react'

import { ChoiceCardGroup, type ChoiceOption } from '@/components/patterns/ChoiceCardGroup'
import { FormSection } from '@/components/patterns/FormSection'
import { Input } from '@/components/ui'
import type { CreateContestFormData } from '@/lib/schemas/contest'
import { participationModeLabel } from '@/lib/utils'
import type { ParticipationMode } from '@/types/contest'

import { FormSwitch } from './FormSwitch'

const MODE_DESCRIPTIONS: [ParticipationMode, string][] = [
  ['INDIVIDUAL', 'Cada persona compite sola.'],
  ['TEAM', 'Solo equipos inscritos.'],
  ['MIXED', 'Personas y equipos juntos.'],
]

const PARTICIPATION_OPTIONS: ChoiceOption<ParticipationMode>[] = MODE_DESCRIPTIONS.map(([value, description]) => ({
  value,
  title: participationModeLabel(value),
  description,
}))

export function ParticipationSection({ isEditing }: Readonly<{ isEditing: boolean }>) {
  const { register, setValue, control, formState: { errors } } = useFormContext<CreateContestFormData>()
  const mode = useWatch({ control, name: 'participationMode' }) ?? 'INDIVIDUAL'
  const isTeamMode = mode === 'TEAM' || mode === 'MIXED'

  return (
    <FormSection icon={<UsersRound className="h-5 w-5" />} title="Participación" description="Quién puede competir.">
      <ChoiceCardGroup
        legend="Modalidad de participación"
        name="participationMode"
        layout="row"
        value={mode}
        options={PARTICIPATION_OPTIONS}
        onChange={(next) => setValue('participationMode', next, { shouldValidate: true, shouldDirty: true })}
      />
      {isTeamMode && (
        <>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Tamaño mínimo de equipo"
              type="number"
              placeholder="2"
              {...register('teamSizeMin')}
              error={errors.teamSizeMin?.message}
            />
            <Input
              label="Tamaño máximo de equipo"
              type="number"
              placeholder="4"
              {...register('teamSizeMax')}
              error={errors.teamSizeMax?.message}
            />
          </div>
          <div className="mt-2 divide-y divide-neutral-border">
            <FormSwitch name="showTeamMembers" label="Mostrar los miembros del equipo en la tabla de posiciones y en los envíos" />
          </div>
        </>
      )}
      {isEditing && (
        <p className="mt-3 text-sm text-neutral-text-muted">
          Si la competencia ya tiene equipos registrados, no se puede cambiar la modalidad ni el tamaño de equipo.
        </p>
      )}
    </FormSection>
  )
}
