import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { todayLocal } from '@/lib/dates'
import { computeStats, groupDeadlines } from '@/lib/overview'
import DeadlineList from './DeadlineList'
import StatusBars from './StatusBars'

// Блок «Обзор» над переключателем вида (DESIGN.md, «Обзор»). Только чтение откликов
// текущего пользователя. Статистика по ТЕКУЩИМ статусам, воронки нет: истории переходов не хранится.
// По умолчанию свёрнут до одной строки с ключевыми числами; раскрывается кнопкой «Подробнее».
// Состояние раскрытия живёт только в памяти страницы и нигде не сохраняется.
// В виде «Канбан» числа и полосы не повторяют счётчики колонок: «Всего» и полос нет.
function OverdueIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-4 shrink-0">
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 4.8v3.8M8 11.2v.1" />
    </svg>
  )
}

function Summary({ items }) {
  return (
    <p className="m-0 text-sm font-semibold text-foreground">
      {items.map((item, i) => (
        <span key={item.label}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          {item.emphasis ? (
            <span className="inline-flex items-center gap-1 whitespace-nowrap font-bold text-primary">
              <OverdueIcon />
              {item.label}: {item.value}
            </span>
          ) : (
            <span className="whitespace-nowrap">{item.label}: {item.value}</span>
          )}
        </span>
      ))}
    </p>
  )
}

export default function OverviewPanel({ applications, view }) {
  const [open, setOpen] = useState(false)
  if (applications.length === 0) return null

  const today = todayLocal()
  const stats = computeStats(applications)
  const { overdue, upcoming } = groupDeadlines(applications, today)

  const overdueItem = { label: 'Просрочено', value: overdue.length, emphasis: overdue.length > 0 }
  const summary =
    view === 'kanban'
      ? [
          overdueItem,
          { label: 'Ближайшие дедлайны', value: upcoming.length },
          { label: 'Офферы', value: stats.offer },
          { label: 'Отказы', value: stats.rejected },
        ]
      : [
          { label: 'Всего', value: stats.total },
          overdueItem,
          { label: 'Ближайшие дедлайны', value: upcoming.length },
          { label: 'Офферы', value: stats.offer },
        ]

  return (
    <section aria-labelledby="overview-title" className="mb-4 rounded-lg border-[1.5px] border-tertiary bg-soft px-4 py-3">
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[auto_1fr_auto] sm:gap-x-3">
        <h2 id="overview-title" className="col-start-1 row-start-1 m-0 text-xl">Обзор</h2>
        {!open && (
          <div className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
            <Summary items={summary} />
          </div>
        )}
        <Button
          variant="quiet"
          size="sm"
          className="col-start-2 row-start-1 px-2.5 sm:col-start-3"
          aria-expanded={open}
          aria-controls="overview-details"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Свернуть' : 'Подробнее'}
        </Button>
      </div>

      <div id="overview-details" hidden={!open} className="mt-3 grid gap-3 border-t border-dotted border-tertiary pt-3">
        <DeadlineList overdue={overdue} upcoming={upcoming} today={today} />

        <div className="grid gap-3 border-t border-dotted border-tertiary pt-3">
          <h3 className="m-0 text-lg font-semibold text-primary">Статистика</h3>
          <p className="m-0 font-semibold">Всего откликов: {stats.total}</p>
          {view === 'list' && (
            <div className="grid gap-2">
              <h4 className="m-0 text-base font-semibold">Сейчас по статусам</h4>
              <StatusBars stats={stats} />
            </div>
          )}
          <div className="grid gap-1">
            <p className="m-0">
              Офферы: {stats.offer} · Отказы: {stats.rejected} · Итог не выбран: {stats.undecided}
            </p>
            <p className="m-0 font-semibold">
              {stats.offerShare === null
                ? 'Пока нет завершённых откликов'
                : `Оффер в ${stats.offer} из ${stats.finished} завершённых (${stats.offerShare} %)`}
            </p>
          </div>
          <p className="m-0 text-sm text-tertiary">
            Считается по текущему статусу каждого отклика. История смены статусов не хранится, поэтому нельзя сказать,
            сколько откликов прошло через собеседование.
          </p>
        </div>
      </div>
    </section>
  )
}
