import { useCallback, useState } from 'react'
import { isValidBalloonColor } from '@/lib/balloon'
import type { ContestProblem } from '@/types/contest'

export interface BalloonDraft {
  /** Solo los slugs cuyo color la usuaria cambió. */
  colors: Record<string, string>
  setColor: (slug: string, color: string) => void
}

/** Color guardado de un problema en minúsculas, o null si no tiene uno válido. */
function savedColorOf(problems: ContestProblem[] | undefined, slug: string): string | null {
  const problem = problems?.find((p) => p.slug === slug)
  return problem && isValidBalloonColor(problem.color) ? problem.color.toLowerCase() : null
}

/** Borrador de los colores de los globos de una competencia; lo guardado no entra al borrador. */
export function useBalloonDraft(problems: ContestProblem[] | undefined): BalloonDraft {
  const [colors, setColors] = useState<Record<string, string>>({})

  const setColor = useCallback(
    (slug: string, color: string) => {
      const saved = savedColorOf(problems, slug)
      setColors((draft) => {
        // Elegir el color ya guardado no es un cambio: se descarta del borrador para que,
        // si una recarga trae otro color, no lo pise con uno viejo.
        if (color === saved) {
          const { [slug]: _unchanged, ...rest } = draft
          return rest
        }
        return { ...draft, [slug]: color }
      })
    },
    [problems],
  )

  return { colors, setColor }
}
