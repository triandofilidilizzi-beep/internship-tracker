import { STATUSES } from '@/constants'
import StatusIcon from '@/components/StatusIcon'
import { cn } from '@/lib/utils'

// Заливки полос повторяют бейджи статусов (DESIGN.md, «Полосы по статусам»).
const barStyles = {
  wishlist: 'border-[1.5px] border-dashed border-tertiary bg-background',
  sent: 'border-[1.5px] border-tertiary bg-secondary',
  interview: 'border-[1.5px] border-foreground bg-tertiary',
  result: 'border-[1.5px] border-foreground bg-soft',
}

// Четыре полосы по ТЕКУЩИМ статусам. Подписи и числа всегда видны, полоса только дополняет (aria-hidden).
export default function StatusBars({ stats }) {
  return (
    <ul className="m-0 grid list-none gap-3 p-0">
      {STATUSES.map((s) => {
        const n = stats.byStatus[s.value]
        const pct = stats.total > 0 ? (n / stats.total) * 100 : 0
        return (
          <li key={s.value} className="grid gap-1 sm:grid-cols-[17rem_1fr] sm:items-center sm:gap-3">
            <span className="flex items-center gap-2 font-semibold">
              <StatusIcon variant={s.value} className="size-4" />
              {s.label}: {n} из {stats.total}
            </span>
            <span aria-hidden="true" className="block h-4 rounded-full border border-tertiary bg-background">
              {n > 0 && <span className={cn('block h-full rounded-full', barStyles[s.value])} style={{ width: `${pct}%` }} />}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
