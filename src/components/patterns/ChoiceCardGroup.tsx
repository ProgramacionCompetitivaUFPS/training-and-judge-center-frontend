import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface ChoiceOption<T extends string> {
  value: T
  title: string
  description?: string
}

interface ChoiceCardGroupProps<T extends string> {
  /** aria-label del radiogroup */
  legend: string
  /** name de los radios */
  name: string
  value: T
  options: readonly ChoiceOption<T>[]
  onChange: (value: T) => void
  layout?: 'row' | 'stack'
  disabled?: boolean
  /** Contenido extra dentro de la tarjeta seleccionada. */
  renderExtra?: (value: T) => ReactNode
}

/** Grupo de radios presentados como tarjetas seleccionables. */
export function ChoiceCardGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  layout = 'row',
  disabled,
  renderExtra,
}: ChoiceCardGroupProps<T>) {
  const baseId = useId()

  return (
    <div
      role="radiogroup"
      aria-label={legend}
      className={cn('flex gap-3', layout === 'row' ? 'flex-wrap' : 'flex-col')}
    >
      {options.map((option) => {
        const selected = option.value === value
        const titleId = `${baseId}-${option.value}-title`
        const descId = `${baseId}-${option.value}-desc`

        return (
          <div
            key={option.value}
            className={cn(
              'rounded-md border-2 transition-colors',
              layout === 'row' && 'flex-1 basis-44',
              selected
                ? 'border-brand-primary bg-brand-primary-muted'
                : 'border-neutral-border bg-neutral-surface hover:border-neutral-text-muted'
            )}
          >
            <label
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-md p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-primary',
                disabled && 'cursor-not-allowed opacity-60'
              )}
            >
              <input
                type="radio"
                className="sr-only"
                name={name}
                value={option.value}
                checked={selected}
                disabled={disabled}
                onChange={() => onChange(option.value)}
                aria-labelledby={titleId}
                aria-describedby={option.description ? descId : undefined}
              />
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-pill border-2 bg-neutral-surface',
                  selected ? 'border-brand-primary' : 'border-neutral-text-muted'
                )}
              >
                {selected && <span className="h-2.5 w-2.5 rounded-pill bg-brand-primary" />}
              </span>
              <span>
                <span id={titleId} className="block text-sm font-bold text-neutral-text-primary">
                  {option.title}
                </span>
                {option.description && (
                  <span id={descId} className="mt-0.5 block text-sm text-neutral-text-muted">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
            {selected && renderExtra?.(option.value)}
          </div>
        )
      })}
    </div>
  )
}
