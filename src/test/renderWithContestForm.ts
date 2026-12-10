import { createElement, type ReactElement, type ReactNode } from 'react'
import { FormProvider, useForm, type UseFormReturn } from 'react-hook-form'

const Provider = FormProvider as (props: UseFormReturn<CreateContestFormData> & { children: ReactNode }) => ReactElement
import { render, type RenderResult } from '@testing-library/react'
import { CONTEST_FORM_DEFAULTS } from '@/lib/contestForm'
import type { CreateContestFormData } from '@/lib/schemas/contest'

export interface ContestFormHolder {
  form?: UseFormReturn<CreateContestFormData>
}

interface HostProps {
  defaultValues?: Partial<CreateContestFormData>
  onForm: (form: UseFormReturn<CreateContestFormData>) => void
  children: ReactNode
}

function ContestFormHost({ defaultValues, onForm, children }: Readonly<HostProps>) {
  const form = useForm<CreateContestFormData>({
    defaultValues: { ...CONTEST_FORM_DEFAULTS, ...defaultValues },
  })
  onForm(form)
  return createElement(Provider, { ...form, children })
}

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
