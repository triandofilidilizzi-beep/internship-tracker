import { deadlineInfo } from '@/lib/overview'
import { todayLocal } from '@/lib/dates'
import { cn } from '@/lib/utils'

// Пометка дедлайна (DESIGN.md, «Пометки дедлайна»). Смысл передан словом;
// заливка и значок только усиливают его. Для откликов со статусом «Итог»,
// без дедлайна или с неверной датой ничего не показывает.
const styles = {
  overdue: 'border-[1.5px] border-primary bg-primary text-primary-foreground',
  today: 'border-[1.5px] border-foreground bg-tertiary text-tertiary-foreground',
  tomorrow: 'border-[1.5px] border-tertiary bg-background text-tertiary',
  soon: 'border-[1.5px] border-tertiary bg-background text-tertiary',
}

function MarkIcon({ kind }) {
  if (kind === 'overdue') {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-4 shrink-0">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M8 4.8v3.8M8 11.2v.1" />
      </svg>
    )
  }
  if (kind === 'today') {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4 shrink-0">
        <circle cx="8" cy="8" r="6.5" />
        <circle cx="8" cy="8" r="2" fill="currentColor" />
      </svg>
    )
  }
  return null
}

export default function DeadlineMark({ app, today, className }) {
  const info = deadlineInfo(app, today ?? todayLocal())
  if (!info) return null
  return (
    <span
      data-slot="deadline-mark"
      data-kind={info.kind}
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold tracking-[0.02em]',
        styles[info.kind],
        className,
      )}
    >
      <MarkIcon kind={info.kind} />
      {info.label}
    </span>
  )
}
