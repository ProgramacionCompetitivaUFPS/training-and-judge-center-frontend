import { Palette } from 'lucide-react'

import { BalloonColorPicker } from '@/components/features/BalloonColorPicker'
import { BalloonIcon } from '@/components/features/BalloonIcon'
import { FormSection } from '@/components/patterns/FormSection'
import { Badge } from '@/components/ui'
import type { BalloonDraft } from '@/hooks/useBalloonDraft'
import { resolveBalloonColor } from '@/lib/balloon'
import type { ColorsLock } from '@/lib/contestForm'
import { buildColorUpdatePayload } from '@/lib/contestProblems'
import { problemLabel } from '@/lib/utils'
import type { ContestProblem } from '@/types/contest'

const LOCK_NOTES: Record<NonNullable<ColorsLock>, string> = {
  finished: 'No se pueden cambiar los problemas de una competencia finalizada, por eso tampoco sus colores.',
  locked: 'La competencia está bloqueada: desbloquéala para cambiar los colores de los globos.',
}

interface BalloonColorsSectionProps {
  problems: ContestProblem[]
  draft: BalloonDraft
  lock: ColorsLock
  disabled: boolean
}

export function BalloonColorsSection({ problems, draft, lock, disabled }: Readonly<BalloonColorsSectionProps>) {
  const sorted = [...problems].sort((a, b) => a.position - b.position)
  const changes = buildColorUpdatePayload(problems, draft.colors) ?? []
  const unsaved = new Set(changes.filter((item) => item.color).map((item) => item.slug))
  const colorOf = (problem: ContestProblem) =>
    problem.slug in draft.colors ? draft.colors[problem.slug] : problem.color

  return (
    <FormSection
      icon={<Palette className="h-5 w-5" />}
      title="Colores de los globos"
      description="El color con el que se marca cada problema en la tabla de posiciones."
    >
      <fieldset
        aria-label="Vista previa de los globos"
        className="mb-2 flex flex-wrap items-end gap-1.5 rounded-md border border-neutral-border bg-neutral-background px-4 py-3"
      >
        <p className="w-full text-sm font-semibold text-neutral-text-primary">Así se verán en la tabla de posiciones</p>
        {sorted.map((problem) => (
          <BalloonIcon
            key={problem.slug}
            color={resolveBalloonColor(colorOf(problem))}
            letter={problemLabel(problem.position)}
            className="h-12 w-10"
          />
        ))}
      </fieldset>
      <ul className="divide-y divide-neutral-border">
        {sorted.map((problem) => {
          const letter = problemLabel(problem.position)
          return (
            <li key={problem.slug} className="flex items-center gap-3 py-3">
              <BalloonColorPicker
                letter={letter}
                title={problem.title}
                color={colorOf(problem)}
                disabled={disabled}
                onChange={(next) => draft.setColor(problem.slug, next)}
              />
              <span className="text-sm font-medium text-neutral-text-primary">
                {letter}. {problem.title} <span className="text-neutral-text-muted">({problem.slug})</span>
              </span>
              {unsaved.has(problem.slug) && <Badge variant="warning">Sin guardar</Badge>}
            </li>
          )
        })}
      </ul>
      {lock && <p className="mt-3 text-sm text-neutral-text-muted">{LOCK_NOTES[lock]}</p>}
    </FormSection>
  )
}
