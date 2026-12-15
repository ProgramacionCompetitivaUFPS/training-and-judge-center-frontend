import * as React from 'react'
import { cn } from '@/lib/utils'

export interface SectionLabelProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'p' | 'span'
}

export function SectionLabel({ as: Tag = 'p', className, ...props }: SectionLabelProps) {
  return <Tag className={cn('text-xs font-semibold text-neutral-text-muted uppercase tracking-wider', className)} {...props} />
}
