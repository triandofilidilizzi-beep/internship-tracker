import { Link } from 'react-router-dom'
import { useDraggable } from '@dnd-kit/core'
import StatusBadge from '../StatusBadge'
import DeadlineMark from '../overview/DeadlineMark'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

// Внешний вид карточки. Бейдж статуса только в «Итоге»: там нужны оффер, отказ или «не выбран».
export function CardView({ app, overlay = false }) {
  return (
    <Card className={cn('grid min-h-11 gap-1 p-3', overlay ? 'border-2 border-primary' : 'hover:border-primary')}>
      <strong className="text-lg font-bold leading-tight text-primary">{app.company}</strong>
      <span className="text-tertiary">{app.position}</span>
      <span className="text-sm text-tertiary">Отклик: {app.appliedAt}</span>
      {app.deadline && <span className="text-sm text-tertiary">Дедлайн: {app.deadline}</span>}
      <DeadlineMark app={app} />
      {app.status === 'result' && (
        <>
          <StatusBadge app={app} />
          {!app.outcome && <span className="text-sm text-tertiary">Итог не выбран</span>}
        </>
      )}
    </Card>
  )
}

// Перетаскиваемая карточка. Ссылка и есть «ручка»: Space на ней берёт карточку, Enter открывает отклик.
export default function KanbanCard({ app }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
    id: app.id,
    attributes: { role: 'link', roleDescription: 'перетаскиваемая карточка' },
  })
  return (
    <li ref={setNodeRef} className={cn(isDragging && 'opacity-50')}>
      <Link
        ref={setActivatorNodeRef}
        to={`/${app.id}`}
        draggable={false}
        {...attributes}
        {...listeners}
        className="block select-none text-inherit no-underline [-webkit-touch-callout:none] [touch-action:manipulation]"
      >
        <CardView app={app} />
      </Link>
    </li>
  )
}
