import { useId } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Switch } from '@/components/ui'
import type { CreateContestFormData } from '@/lib/schemas/contest'

export type SwitchFieldName = 'showTeamMembers' | 'enablePostContest' | 'allowLateRegistration'

interface FormSwitchProps {
  name: SwitchFieldName
  label: string
  hint?: string
  disabled?: boolean
}

/** Interruptor con etiqueta y ayuda, ligado a un campo booleano del formulario de competencias. */
export function FormSwitch({ name, label, hint, disabled }: FormSwitchProps) {
  const { control, setValue } = useFormContext<CreateContestFormData>()
  const checked = useWatch({ control, name }) ?? false
  const labelId = useId()
  const hintId = useId()

  return (
    <div className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
      <div className="flex-1">
        <p id={labelId} className="text-sm font-semibold text-neutral-text-primary">
          {label}
        </p>
        {hint && (
          <p id={hintId} className="mt-0.5 text-sm text-neutral-text-muted">
            {hint}
          </p>
        )}
      </div>
      <Switch
        checked={checked}
        disabled={disabled}
        aria-labelledby={labelId}
        aria-describedby={hint ? hintId : undefined}
        onCheckedChange={(value) => setValue(name, value, { shouldDirty: true })}
      />
    </div>
  )
}
