import { cn } from '@/lib/utils'

export interface NumberStepperProps {
  label: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  unit?: string
  step?: number
  min?: number
  error?: string
  disabled?: boolean
}

const STEPPER_BUTTON =
  'w-11 text-lg leading-none text-neutral-text-primary transition-colors hover:bg-brand-primary-muted hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary disabled:cursor-not-allowed disabled:opacity-50'

export function NumberStepper({
  label,
  value,
  onChange,
  unit = 'min',
  step = 15,
  min = 1,
  error,
  disabled,
}: Readonly<NumberStepperProps>) {
  return (
    <div>
      <div
        className={cn(
          'inline-flex h-11 items-stretch overflow-hidden rounded-md border bg-neutral-surface',
          error ? 'border-status-error' : 'border-neutral-border'
        )}
      >
        <button
          type="button"
          className={STEPPER_BUTTON}
          aria-label={`Restar ${step} ${unit}`}
          disabled={disabled}
          onClick={() => onChange(Math.max(min, (value ?? 0) - step))}
        >
          −
        </button>
        <div className="flex items-center gap-1.5 border-x border-neutral-border px-3 focus-within:ring-2 focus-within:ring-inset focus-within:ring-brand-primary">
          <input
            type="number"
            min={min}
            aria-label={label}
            aria-invalid={error ? true : undefined}
            disabled={disabled}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
            className="w-10 bg-transparent p-0 text-right text-md font-semibold text-neutral-text-primary focus-visible:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="text-sm text-neutral-text-muted">{unit}</span>
        </div>
        <button
          type="button"
          className={STEPPER_BUTTON}
          aria-label={`Sumar ${step} ${unit}`}
          disabled={disabled}
          onClick={() => onChange((value ?? 0) + step)}
        >
          +
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-status-error">
          {error}
        </p>
      )}
    </div>
  )
}
