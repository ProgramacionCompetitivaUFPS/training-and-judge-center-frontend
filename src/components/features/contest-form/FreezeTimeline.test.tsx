import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'

import type { ContestSchedule } from '@/lib/contestSchedule'

import { FreezeTimeline } from './FreezeTimeline'

const START = '2027-06-01T10:00'

function schedule(overrides: Partial<ContestSchedule> = {}): ContestSchedule {
  return { durationMinutes: 240, freezeStartMinutes: 180, revealKind: 'manual', revealAtMinutes: null, ...overrides }
}

describe('FreezeTimeline', () => {
  it('muestra los momentos con su hora cuando el revelado es manual', () => {
    render(<FreezeTimeline schedule={schedule()} startTime={START} />)

    expect(screen.getByText('Inicio')).toBeInTheDocument()
    expect(screen.getByText('10:00')).toBeInTheDocument()
    expect(screen.getByText('Congela')).toBeInTheDocument()
    expect(screen.getByText('13:00')).toBeInTheDocument()
    expect(screen.getByText('Fin')).toBeInTheDocument()
    expect(screen.getByText('14:00')).toBeInTheDocument()
    expect(screen.getByText('Revelado')).toBeInTheDocument()
    expect(screen.getByText('Lo hace un líder o administrador')).toBeInTheDocument()
  })

  it('muestra la hora del revelado automático posterior al fin', () => {
    render(<FreezeTimeline schedule={schedule({ revealKind: 'auto', revealAtMinutes: 270 })} startTime={START} />)

    expect(screen.getByText('Revelado')).toBeInTheDocument()
    expect(screen.getByText('14:30')).toBeInTheDocument()
  })

  it('une el fin y el revelado cuando ocurren a la vez', () => {
    render(<FreezeTimeline schedule={schedule({ revealKind: 'auto', revealAtMinutes: 240 })} startTime={START} />)

    expect(screen.getByText('Fin y revelado')).toBeInTheDocument()
    expect(screen.queryByText('Fin')).not.toBeInTheDocument()
  })

  it('lista los momentos en orden cronológico', () => {
    render(<FreezeTimeline schedule={schedule()} startTime={START} />)

    const moments = within(screen.getByRole('list', { name: 'Momentos de la competencia' })).getAllByRole('listitem')

    expect(moments.map((item) => item.textContent)).toEqual([
      'Inicio10:00',
      'Congela13:00',
      'Fin14:00',
      'ReveladoLo hace un líder o administrador',
    ])
  })

  it('añade la fecha a cada momento cuando la competencia cruza de día', () => {
    render(<FreezeTimeline schedule={schedule({ durationMinutes: 1440, freezeStartMinutes: 1380 })} startTime={START} />)

    expect(screen.getByText('1 jun, 10:00')).toBeInTheDocument()
    expect(screen.getByText('2 jun, 09:00')).toBeInTheDocument()
    expect(screen.getByText('2 jun, 10:00')).toBeInTheDocument()
  })

  it('marca el momento actual si se le indica', () => {
    render(<FreezeTimeline schedule={schedule()} startTime={START} nowMinutes={85} />)

    expect(screen.getByText('Ahora')).toBeInTheDocument()
    expect(screen.getByText('11:25')).toBeInTheDocument()
  })

  it('no marca el momento actual si no se le indica', () => {
    render(<FreezeTimeline schedule={schedule()} startTime={START} />)

    expect(screen.queryByText('Ahora')).not.toBeInTheDocument()
  })

  it('lleva un título', () => {
    render(<FreezeTimeline schedule={schedule()} startTime={START} />)

    expect(screen.getByText('Así se vivirá la competencia')).toBeInTheDocument()
  })
})
