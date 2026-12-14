import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApplications } from '../context/ApplicationsContext'
import { useAuth } from '../context/AuthContext'
import { getView, setView } from '../storage/view'
import KanbanBoard from '../components/kanban/KanbanBoard'
import { STATUSES } from '../constants'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import DeadlineMark from '../components/overview/DeadlineMark'
import OverviewPanel from '../components/overview/OverviewPanel'
import { todayLocal } from '../lib/dates'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export default function ListPage() {
  const { applications } = useApplications()
  const { user } = useAuth()
  const [filter, setFilter] = useState('all')
  const [view, setViewState] = useState(() => getView(user.id))

  function onViewChange(next) {
    if (!next) return // повторный клик по активной кнопке не снимает выбор
    setViewState(next)
    setView(user.id, next)
  }

  const today = todayLocal()
  const sorted = [...applications].sort((a, b) => (b.appliedAt || '').localeCompare(a.appliedAt || ''))
  const visible = sorted.filter((a) => filter === 'all' || a.status === filter)

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Мои отклики</h1>
        <Button asChild>
          <Link to="/new">Добавить отклик</Link>
        </Button>
      </div>

      <OverviewPanel applications={applications} view={view} />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-dotted border-tertiary py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Label id="view-label">Вид:</Label>
          <ToggleGroup type="single" value={view} onValueChange={onViewChange} aria-labelledby="view-label">
            <ToggleGroupItem value="list">Список</ToggleGroupItem>
            <ToggleGroupItem value="kanban">Канбан</ToggleGroupItem>
          </ToggleGroup>
        </div>
        {view === 'list' && (
          <div className="flex flex-wrap items-center gap-2">
            <Label htmlFor="status-filter">Статус:</Label>
            <NativeSelect
              id="status-filter"
              shape="pill"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">Все</option>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </NativeSelect>
          </div>
        )}
      </div>

      {applications.length === 0 ? (
        <EmptyState>Пока нет откликов. Нажмите «Добавить отклик».</EmptyState>
      ) : view === 'kanban' ? (
        <KanbanBoard applications={sorted} />
      ) : visible.length === 0 ? (
        <EmptyState>Нет откликов с таким статусом.</EmptyState>
      ) : (
        <ul className="my-4 grid list-none gap-2 p-0">
          {visible.map((a) => (
            <li key={a.id}>
              <Link to={`/${a.id}`} className="block text-inherit no-underline">
                <Card className="flex flex-wrap justify-between gap-3 hover:border-primary">
                  <div>
                    <strong className="text-xl font-bold text-primary">{a.company}</strong>
                    <div className="text-tertiary">{a.position}</div>
                  </div>
                  <div className="flex flex-col items-start gap-1 text-sm text-tertiary sm:items-end">
                    <StatusBadge app={a} />
                    <span>Отклик: {a.appliedAt}</span>
                    {a.deadline && <span>Дедлайн: {a.deadline}</span>}
                    <DeadlineMark app={a} today={today} />
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
