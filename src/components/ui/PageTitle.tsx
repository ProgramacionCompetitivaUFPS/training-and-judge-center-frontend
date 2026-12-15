import * as React from 'react'
import { cn } from '@/lib/utils'

export function PageTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h1 className={cn('text-2xl font-extrabold text-neutral-text-primary', className)} {...props} />
}
