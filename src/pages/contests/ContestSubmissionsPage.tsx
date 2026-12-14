import { useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { Clock, UsersRound, Search } from 'lucide-react'
import { AppLayout } from '@/components/layout'
import { Badge, Card, CardContent, Input } from '@/components/ui'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui'
import { Skeleton } from '@/components/ui'
import { PaginationControls, PaginationSummary } from '@/components/ui/Pagination'
import { SubmissionStatusBadge } from '@/components/features/SubmissionStatusBadge'
import { ContestStatusBadge } from '@/components/features/ContestStatusBadge'
import { ContestCountdown } from '@/components/features/ContestCountdown'
import { useContestSubmissions, useContestDetail } from '@/hooks/api/useContests'
import { useDebounce } from '@/hooks/useDebounce'
import { usePaginationHandlers } from '@/hooks/usePaginationHandlers'
import { PATHS } from '@/lib/constants'
import { cn, problemLabel } from '@/lib/utils'
import type { ContestSubmissionsParams } from '@/types/contest'
import type { SubmissionOrigin, SubmissionStatus } from '@/types/submission'

const PHASE_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'competition', label: 'Competencia' },
  { value: 'postcompetition', label: 'Post-competencia' },
]

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function ContestSubmissionsPage() {
  const { groupId, id } = useParams<{ groupId: string; id: string }>()

  const { data: contest } = useContestDetail(groupId || '', id || '')

  const [phase, setPhase] = useState<string>('all')
  // Kept in the URL (?problem=<slug>) so a problem page inside the contest can link here
  // already filtered, and a reload or shared link keeps the filter.
  const [searchParams, setSearchParams] = useSearchParams()
  const problemSlug = searchParams.get('problem') ?? 'all'
  const setProblemSlug = (value: string) =>
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (value === 'all') next.delete('problem')
      else next.set('problem', value)
      return next
    }, { replace: true })
  const filteredProblem = contest?.problems.find((p) => p.slug === problemSlug)
  const filteredProblemLetter = filteredProblem ? problemLabel(filteredProblem.position) : null
  const [nicknameInput, setNicknameInput] = useState('')
  const debouncedNickname = useDebounce(nicknameInput)
  const [pagination, setPagination] = useState({ page: 1, limit: 50 })
  const { handlePageChange, handleLimitChange } = usePaginationHandlers(setPagination)

  const params: ContestSubmissionsParams = {
    ...pagination,
    phase: phase !== 'all' ? (phase as 'competition' | 'postcompetition') : undefined,
    problemSlug: problemSlug !== 'all' ? problemSlug : undefined,
    nickname: debouncedNickname || undefined,
  }

  const { data, isLoading } = useContestSubmissions(groupId || '', id || '', params)

  // Passed to SubmissionDetailPage so its breadcrumb/"Volver" point back here — including
  // the current filters (?problem=...) — instead of the unrelated global "Mis Envíos" list.
  const submissionOrigin: SubmissionOrigin = {
    backTo: `${PATHS.contestSubmissions(groupId || '', id || '')}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`,
    backLabel: 'Envíos',
    breadcrumbPrefix: [
      { label: 'Grupos', href: '/groups' },
      { label: contest?.group.name || '...', href: groupId ? PATHS.group(groupId) : undefined },
      { label: contest?.name || '...', href: PATHS.contest(groupId || '', id || '') },
      ...(filteredProblemLetter
        ? [{ label: `Problema ${filteredProblemLetter}`, href: PATHS.contestProblem(groupId || '', id || '', filteredProblemLetter) }]
        : []),
    ],
  }

  return (
    <AppLayout
      breadcrumbs={[
        { label: 'Grupos', href: '/groups' },
        { label: contest?.group.name || '...', href: groupId ? PATHS.group(groupId) : undefined },
        { label: contest?.name || '...', href: PATHS.contest(groupId || '', id || '') },
        // Filtered by one problem: show it like the problem page does (Problema A), so the
        // trail matches the general Problemas › problema › Envíos view.
        ...(filteredProblemLetter
          ? [{ label: `Problema ${filteredProblemLetter}`, href: PATHS.contestProblem(groupId || '', id || '', filteredProblemLetter) }]
          : []),
        { label: 'Envíos' },
      ]}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-neutral-text-primary">Envíos</h1>
            {contest && <ContestStatusBadge status={contest.status} />}
          </div>
          {contest?.status === 'ACTIVE' && contest.endTime && (
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-neutral-text-muted" />
              <ContestCountdown
                targetTime={contest.endTime}
                className="[&>p]:text-sm [&>p]:font-mono [&>p]:text-neutral-text"
              />
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-5">
            <div className="relative w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-text-muted" />
              <Input
                placeholder="Filtrar por nickname..."
                className="pl-9"
                value={nicknameInput}
                onChange={(e) => { setNicknameInput(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
              />
            </div>
            {contest && contest.problems.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-neutral-text-muted">Problema</span>
                <Select value={problemSlug} onValueChange={(v) => { setProblemSlug(v); setPagination((p) => ({ ...p, page: 1 })) }}>
                  <SelectTrigger aria-label="Filtrar por problema" className="w-56 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los problemas</SelectItem>
                    {contest.problems.map((p) => (
                      <SelectItem key={p.slug} value={p.slug}>
                        {problemLabel(p.position)} - {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* "Post-competencia" only exists once the contest has actually finished — before that,
              every submission is by definition within the competition, so the filter has nothing
              real to distinguish (see mocks/data.ts: postcompetition = submittedAt > endTime). */}
          {data?.contest.status === 'FINISHED' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-neutral-text-muted mr-1">Fase</span>
              {PHASE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { setPhase(opt.value); setPagination((p) => ({ ...p, page: 1 })) }}
                  className={cn(
                    'px-3 py-1 rounded-pill text-xs font-bold transition-colors',
                    phase === opt.value
                      ? 'bg-brand-primary text-neutral-surface'
                      : 'bg-neutral-border/50 text-neutral-text-primary hover:bg-neutral-border'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {data && !isLoading && (
          <PaginationSummary
            total={data.pagination.total}
            totalLabel="envíos"
            currentPage={data.pagination.page}
            totalPages={data.pagination.totalPages}
            limit={pagination.limit}
            onLimitChange={handleLimitChange}
            sizeOptions={[25, 50, 100]}
          />
        )}

        {data?.contest.inFreeze && (
          <div className="bg-status-warning/10 border border-status-warning/30 rounded-md p-3 text-sm text-brand-accent-dark">
            La competencia está en periodo de congelamiento (freeze): algunos envíos muestran su veredicto como pendiente.
          </div>
        )}

        {isLoading ? (
          <div className="space-y-2">
            {/* Reserve space for the table's header row, which doesn't exist until data
                arrives — same CLS fix as ContestStandingsPage. */}
            <Skeleton className="h-10 w-full" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : data && data.submissions.length > 0 ? (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hora</TableHead>
                  <TableHead>Participante</TableHead>
                  <TableHead>Problema</TableHead>
                  <TableHead>Lenguaje</TableHead>
                  <TableHead>Veredicto</TableHead>
                  <TableHead>Tiempo</TableHead>
                  <TableHead>Memoria</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.submissions.map((sub) => {
                  const nickname = sub.submittedBy.type === 'INDIVIDUAL' ? sub.submittedBy.nickname : null
                  const displayName = sub.submittedBy.type === 'INDIVIDUAL'
                    ? sub.submittedBy.nickname
                    : sub.submittedBy.teamName

                  return (
                    <TableRow key={sub.id}>
                      <TableCell className="font-mono text-sm">
                        {sub.canViewDetail ? (
                          <Link
                            to={`/submissions/${sub.id}`}
                            state={submissionOrigin}
                            className="text-brand-primary hover:underline"
                          >
                            {formatTime(sub.submittedAt)}
                          </Link>
                        ) : formatTime(sub.submittedAt)}
                      </TableCell>
                      <TableCell>
                        {nickname ? (
                          <Link to={`/users/${nickname}`} className="text-brand-primary hover:underline">
                            {displayName}
                          </Link>
                        ) : (
                          <span className="flex items-center gap-1.5">
                            <UsersRound className="h-3.5 w-3.5 text-brand-accent" />
                            {displayName}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono font-bold mr-1">
                          {problemLabel(sub.problem.order)}
                        </span>
                        {sub.problem.title}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{sub.language}</Badge>
                      </TableCell>
                      <TableCell>
                        {sub.status === '?' ? (
                          <Badge variant="default">?</Badge>
                        ) : (
                          <SubmissionStatusBadge status={sub.status as SubmissionStatus} />
                        )}
                      </TableCell>
                      {/* The backend already decides who gets to see these (FINISHED, or Lead/Admin
                          regardless of status) — timeMs/memoryKb are simply absent otherwise
                          (omitempty), so no extra client-side gating by contest status is needed. */}
                      <TableCell>{sub.timeMs != null ? `${sub.timeMs}ms` : '-'}</TableCell>
                      <TableCell>{sub.memoryKb != null ? `${(sub.memoryKb / 1024).toFixed(1)} MiB` : '-'}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="text-center py-12 text-neutral-text-muted">
            Aún no hay envíos en esta competencia.
          </div>
        )}

        {data && (
          <PaginationControls
            currentPage={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </AppLayout>
  )
}
