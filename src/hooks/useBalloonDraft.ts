import { useCallback, useState } from 'react'
import { isValidBalloonColor } from '@/lib/balloon'
import type { ContestProblem } from '@/types/contest'

export interface BalloonDraft {
  colors: Record<string, string>
  setColor: (slug: string, color: string) => void
}

function savedColorOf(problems: ContestProblem[] | undefined, slug: string): string | null {
  const problem = problems?.find((p) => p.slug === slug)
  return problem && isValidBalloonColor(problem.color) ? problem.color.toLowerCase() : null
}

export function useBalloonDraft(problems: ContestProblem[] | undefined): BalloonDraft {
  const [colors, setColors] = useState<Record<string, string>>({})

  const setColor = useCallback(
    (slug: string, color: string) => {
      const saved = savedColorOf(problems, slug)
      setColors((draft) => {
        if (color === saved) {
          return Object.fromEntries(Object.entries(draft).filter(([key]) => key !== slug))
        }
        return { ...draft, [slug]: color }
      })
    },
    [problems],
  )

  return { colors, setColor }
}
