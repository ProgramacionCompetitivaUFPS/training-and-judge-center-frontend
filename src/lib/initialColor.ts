const INITIAL_COLORS = [
  'bg-rose-50 text-rose-700',
  'bg-amber-50 text-amber-700',
  'bg-emerald-50 text-emerald-700',
  'bg-indigo-50 text-indigo-700',
  'bg-violet-50 text-violet-700',
  'bg-cyan-50 text-cyan-700',
  'bg-orange-50 text-orange-700',
] as const

export function getInitialColor(name: string) {
  const code = name.charCodeAt(0) || 0
  return INITIAL_COLORS[code % INITIAL_COLORS.length]
}
