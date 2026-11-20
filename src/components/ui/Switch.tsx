import * as React from 'react'
import { cn } from '@/lib/utils'

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'onClick' | 'role' | 'type'> {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked, onCheckedChange, className, ...props }, ref) => (
    // `props` va primero: nada que llegue de afuera puede pisar el comportamiento del interruptor.
    <button
      {...props}
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'inline-flex h-7 w-12 shrink-0 items-center rounded-pill p-[3px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-brand-primary' : 'bg-neutral-text-muted',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-[22px] w-[22px] rounded-pill bg-neutral-surface transition-transform',
          checked && 'translate-x-5'
        )}
      />
    </button>
  )
)

Switch.displayName = 'Switch'

export { Switch }
