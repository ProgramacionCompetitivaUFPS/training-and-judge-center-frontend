import { Settings } from 'lucide-react'

import { FormSection } from '@/components/patterns/FormSection'
import type { ContestFormLocks } from '@/lib/contestForm'

import { FormSwitch } from './FormSwitch'

const LATE_REGISTRATION_HINT =
  'Permite inscribirse mientras la competencia está en curso. Quien se inscriba tarde ya no podrá cancelar su registro. Desactivarlo no saca a quienes ya se inscribieron.'

const LATE_REGISTRATION_CLOSED_HINT = 'La competencia ya finalizó: la inscripción tardía no aplica.'

export function OptionsSection({ locks }: Readonly<{ locks: ContestFormLocks }>) {
  return (
    <FormSection icon={<Settings className="h-5 w-5" />} title="Opciones" description="Ajustes extra de la competencia.">
      <div className="divide-y divide-neutral-border">
        <FormSwitch
          name="enablePostContest"
          label="Habilitar post-competencia"
          hint="Los envíos posteriores al fin se juzgan pero no cambian la tabla oficial."
        />
        <FormSwitch
          name="allowLateRegistration"
          label="Permitir inscripción tardía"
          disabled={locks.lateRegistrationDisabled}
          hint={locks.lateRegistrationDisabled ? LATE_REGISTRATION_CLOSED_HINT : LATE_REGISTRATION_HINT}
        />
      </div>
    </FormSection>
  )
}
