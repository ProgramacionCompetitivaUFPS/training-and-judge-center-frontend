import { createElement, type ReactElement, type ReactNode } from 'react'
import { FormProvider, useForm, type UseFormReturn } from 'react-hook-form'

// FormProvider se tipa con sus props reales para poder pasarle children por createElement.
const Provider = FormProvider as (props: UseFormReturn<CreateContestFormData> & { children: ReactNode }) => ReactElement
import { render, type RenderResult } from '@testing-library/react'
import { CONTEST_FORM_DEFAULTS } from '@/lib/contestForm'
import type { CreateContestFormData } from '@/lib/schemas/contest'

/** Guarda la instancia del formulario para que el test la inspeccione. */
export interface ContestFormHolder {
  form?: UseFormReturn<CreateContestFormData>
}

interface HostProps {
  defaultValues?: Partial<CreateContestFormData>
  onForm: (form: UseFormReturn<CreateContestFormData>) => void
  children: ReactNode
}

/** Componente de prueba: crea el formulario, lo entrega a `onForm` y lo expone con FormProvider. */
function ContestFormHost({ defaultValues, onForm, children }: HostProps) {
  const form = useForm<CreateContestFormData>({
    defaultValues: { ...CONTEST_FORM_DEFAULTS, ...defaultValues },
  })
  onForm(form)
  return createElement(Provider, { ...form, children })
}

/** Renderiza un componente dentro de un FormProvider con los valores por defecto del formulario de competencias. */
export function renderWithContestForm(
  ui: ReactElement,
  defaultValues?: Partial<CreateContestFormData>,
): RenderResult & { getForm: () => UseFormReturn<CreateContestFormData> } {
  const holder: ContestFormHolder = {}
  const result = render(
    createElement(ContestFormHost, {
      defaultValues,
      onForm: (form) => { holder.form = form },
      children: ui,
    }),
  )
  return {
    ...result,
    getForm: () => {
      if (!holder.form) throw new Error('El formulario no se ha montado')
      return holder.form
    },
  }
}

/** Wrapper para renderHook: envuelve el hook en un FormProvider y expone el formulario en `holder`. */
export function contestFormWrapper(
  defaultValues?: Partial<CreateContestFormData>,
  holder: ContestFormHolder = {},
) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(ContestFormHost, {
      defaultValues,
      onForm: (form) => { holder.form = form },
      children,
    })
  }
}
