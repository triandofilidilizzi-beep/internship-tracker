import { useDroppable } from '@dnd-kit/core'
import StatusIcon from '../StatusIcon'
import KanbanCard from './KanbanCard'

// Колонка статуса: плоская панель без градиентов (DESIGN.md, «Канбан»).
// Колонка под карточкой получает пунктирную рамку бордо 2px (не только цвет).
export default function KanbanColumn({ status, apps }) {
  const { setNodeRef, isOver } = useDroppable({ id: status.value })
  const headingId = `kanban-col-${status.value}`
  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      data-over={isOver}
      className="min-w-0 snap-start rounded-lg border-[1.5px] border-tertiary bg-soft p-3 data-[over=true]:border-2 data-[over=true]:border-dashed data-[over=true]:border-primary data-[over=true]:bg-background data-[over=true]:p-[calc(0.75rem-0.5px)]"
    >
      <h2
        id={headingId}
        className="mb-3 flex items-center gap-2 border-b border-dotted border-tertiary pb-2 text-base font-semibold text-primary"
      >
        <StatusIcon variant={status.value} className="size-4" />
        {status.label} · {apps.length}
      </h2>
      {apps.length === 0 ? (
        <p className="m-0 rounded-md border-[1.5px] border-dashed border-tertiary p-3 text-center text-sm text-tertiary">
          Перетащите сюда карточку
        </p>
      ) : (
        <ul className="m-0 grid list-none gap-2 p-0">
          {apps.map((a) => (
            <KanbanCard key={a.id} app={a} />
          ))}
        </ul>
      )}
    </section>
  )
}
