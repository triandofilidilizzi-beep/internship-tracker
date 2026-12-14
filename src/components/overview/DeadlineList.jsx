import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { DEADLINE_HORIZON_DAYS } from '@/lib/overview'
import { cn } from '@/lib/utils'
import DeadlineMark from './DeadlineMark'

const EMPTY = `В ближайшие ${DEADLINE_HORIZON_DAYS} дней дедлайнов нет.`
const NARROW_LIMIT = 5

// «Ближайшие дедлайны»: просроченные отдельно, затем ближайшие 14 дней.
// На узкой ширине показаны первые 5 строк, остальные открывает «Ещё N».
export default function DeadlineList({ overdue, upcoming, today }) {
  const [expanded, setExpanded] = useState(false)
  const total = overdue.length + upcoming.length

  const renderRows = (items, offset) => (
    <ul className="m-0 list-none p-0">
      {items.map(({ app }, i) => {
        const hidden = !expanded && offset + i >= NARROW_LIMIT
        return (
          <li
            key={app.id}
            className={cn(
              'flex-col items-start gap-1 border-b border-dotted border-tertiary py-2 last:border-b-0 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3',
              hidden ? 'hidden sm:flex' : 'flex',
            )}
          >
            <Link to={`/${app.id}`} className="font-semibold text-primary underline-offset-4 hover:underline">
              {app.company}
            </Link>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <DeadlineMark app={app} today={today} />
              <span className="text-sm text-tertiary">{app.deadline}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )

  return (
    <div>
      <h3 className="mb-2 text-lg font-semibold text-primary">Ближайшие дедлайны</h3>
      {overdue.length > 0 && (
        <div className="mb-2">
          <h4 className="m-0 text-base font-semibold">Просрочены</h4>
          {renderRows(overdue, 0)}
        </div>
      )}
      {upcoming.length > 0 ? (
        <div>
          <h4 className="m-0 text-base font-semibold">В ближайшие {DEADLINE_HORIZON_DAYS} дней</h4>
          {renderRows(upcoming, overdue.length)}
        </div>
      ) : overdue.length > 0 ? (
        <div>
          <h4 className="m-0 text-base font-semibold">В ближайшие {DEADLINE_HORIZON_DAYS} дней</h4>
          <p className="my-2 text-tertiary">{EMPTY}</p>
        </div>
      ) : (
        <p className="m-0 text-tertiary">{EMPTY}</p>
      )}
      {!expanded && total > NARROW_LIMIT && (
        <Button variant="quiet" size="sm" className="mt-2 sm:hidden" aria-expanded="false" onClick={() => setExpanded(true)}>
          Ещё {total - NARROW_LIMIT}
        </Button>
      )}
    </div>
  )
}
