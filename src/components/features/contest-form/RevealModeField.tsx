import { ChoiceCardGroup, type ChoiceOption } from '@/components/patterns/ChoiceCardGroup'
import { NumberStepper } from '@/components/ui'
import type { AutoRevealMode } from '@/lib/autoReveal'

const REVEAL_OPTIONS: ChoiceOption<AutoRevealMode>[] = [
  {
    value: 'manual',
    title: 'Solo manualmente',
    description:
      'Un líder del grupo o un administrador los revela desde la tabla de posiciones, por ejemplo después de la premiación.',
  },
  {
    value: 'onFinish',
    title: 'Al terminar la competencia',
    description: 'Los resultados se publican solos a la hora de fin.',
  },
  {
    value: 'delay',
    title: 'Minutos después del fin',
    description: 'Da tiempo para la premiación antes de publicar la tabla final.',
  },
]

interface RevealModeFieldProps {
  mode: AutoRevealMode
  onModeChange: (mode: AutoRevealMode) => void
  delay: number | undefined
  onDelayChange: (delay: number | undefined) => void
  delayError?: string
}

export function RevealModeField({ mode, onModeChange, delay, onDelayChange, delayError }: Readonly<RevealModeFieldProps>) {
  return (
    <div>
      <h4 className="text-sm font-bold text-neutral-text-primary">Revelado de resultados</h4>
      <p className="mb-3 mt-1 text-sm text-neutral-text-muted">
        Mientras no se revelen, los participantes siguen viendo la tabla congelada aunque la competencia ya haya
        terminado.
      </p>
      <ChoiceCardGroup
        legend="Revelado de resultados"
        name="autoRevealMode"
        layout="stack"
        value={mode}
        options={REVEAL_OPTIONS}
        onChange={onModeChange}
        renderExtra={(value) =>
          value === 'delay' && (
            <div className="flex flex-wrap items-center gap-3 px-4 pb-4 pl-[3.25rem]">
              <NumberStepper label="Minutos de espera" value={delay} onChange={onDelayChange} error={delayError} />
              <span className="text-sm text-neutral-text-muted">después de la hora de fin</span>
            </div>
          )
        }
      />
    </div>
  )
}
