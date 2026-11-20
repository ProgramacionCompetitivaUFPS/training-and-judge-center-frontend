import type { ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/Card'

interface FormSectionProps {
  icon: ReactNode
  title: string
  description?: string
  children: ReactNode
}

/** Tarjeta de sección de formulario con icono, título y descripción opcional. */
export function FormSection({ icon, title, description, children }: FormSectionProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-primary-muted text-brand-primary">
            {icon}
          </div>
          <div>
            <h3 className="text-lg font-bold text-neutral-text-primary">{title}</h3>
            {description && <p className="text-sm text-neutral-text-muted">{description}</p>}
          </div>
        </div>
        {children}
      </CardContent>
    </Card>
  )
}
