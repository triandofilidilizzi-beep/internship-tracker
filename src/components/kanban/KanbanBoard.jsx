import { useEffect, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { STATUSES, statusPatch } from '../../constants'
import { useApplications } from '../../context/ApplicationsContext'
import KanbanColumn from './KanbanColumn'
import { CardView } from './KanbanCard'

const statusName = (id) => STATUSES.find((s) => s.value === id)?.label

// Колонка определяется по горизонтали: по указателю (мышь, касание) или по центру карточки (клавиатура).
// По вертикали указатель должен быть в пределах доски, чтобы случайный сброс на странице ничего не менял.
function columnCollision({ collisionRect, droppableRects, droppableContainers, pointerCoordinates }) {
  const rects = []
  for (const c of droppableContainers) {
    const rect = droppableRects.get(c.id)
    if (rect) rects.push({ id: c.id, rect })
  }
  if (rects.length === 0) return []
  const x = pointerCoordinates ? pointerCoordinates.x : collisionRect.left + collisionRect.width / 2
  if (pointerCoordinates) {
    const top = Math.min(...rects.map((r) => r.rect.top))
    const bottom = Math.max(...rects.map((r) => r.rect.bottom))
    if (pointerCoordinates.y < top || pointerCoordinates.y > bottom) return []
  }
  const hit = rects.find((r) => x >= r.rect.left && x <= r.rect.right)
  return hit ? [{ id: hit.id }] : []
}

// Стрелки влево и вправо переносят карточку в соседнюю колонку (стандартный шаг 25px не годится).
function keyboardCoordinates(event, { context: { active, droppableRects, droppableContainers, collisionRect } }) {
  if (!active || !collisionRect) return undefined
  if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') return undefined
  const cols = []
  for (const c of droppableContainers.getEnabled()) {
    const rect = droppableRects.get(c.id)
    if (rect) cols.push(rect)
  }
  cols.sort((a, b) => a.left - b.left)
  const cx = collisionRect.left + collisionRect.width / 2
  const i = cols.findIndex((r) => cx >= r.left && cx <= r.right)
  const j = i + (event.code === 'ArrowRight' ? 1 : -1)
  if (i < 0 || j < 0 || j >= cols.length) return undefined
  const t = cols[j]
  return { x: t.left + (t.width - collisionRect.width) / 2, y: t.top + 56 }
}

// Доска шире основного столбца (до 1120px), при нехватке места прокручивается вбок с привязкой.
// Порядок карточек приходит готовым (по дате отклика, от новых к старым).
export default function KanbanBoard({ applications }) {
  const { update } = useApplications()
  const [activeId, setActiveId] = useState(null)
  const justDragged = useRef(false)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: keyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  )

  // dnd-kit гасит click после переноса, но не отменяет переход по ссылке: отменяем сами.
  useEffect(() => {
    const onClick = (e) => {
      if (justDragged.current) e.preventDefault()
    }
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [])

  const find = (id) => applications.find((a) => a.id === id)
  const activeApp = activeId ? find(activeId) : null

  function finish() {
    setActiveId(null)
    setTimeout(() => {
      justDragged.current = false
    }, 150)
  }

  function onDragEnd({ active, over }) {
    const app = find(active.id)
    const target = over?.id
    if (app && target && target !== app.status && STATUSES.some((s) => s.value === target)) {
      update(app.id, statusPatch(app, target))
    }
    finish()
  }

  const announcements = {
    onDragStart: ({ active }) => `Карточка «${find(active.id)?.company}» взята.`,
    onDragOver: ({ over }) => (over ? `Над колонкой «${statusName(over.id)}».` : 'Вне колонок.'),
    onDragEnd: ({ active, over }) => {
      const app = find(active.id)
      if (!over || over.id === app?.status) return `Карточка «${app?.company}» осталась в «${statusName(app?.status)}».`
      return `Карточка «${app?.company}» перенесена в «${statusName(over.id)}».`
    },
    onDragCancel: ({ active }) => `Перенос отменён, карточка осталась в «${statusName(find(active.id)?.status)}».`,
  }

  return (
    <>
      <p className="mb-0 mt-4 text-sm text-tertiary">
        Перетащите карточку в другую колонку, чтобы сменить статус. С клавиатуры: выберите карточку, нажмите пробел,
        стрелками выберите колонку, пробелом поставьте.
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={columnCollision}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              'Нажмите пробел, чтобы взять карточку. Стрелки влево и вправо выбирают колонку, пробел ставит, Escape отменяет.',
          },
        }}
        onDragStart={({ active }) => {
          justDragged.current = true
          setActiveId(active.id)
        }}
        onDragEnd={onDragEnd}
        onDragCancel={finish}
      >
        <div
          role="region"
          aria-label="Доска откликов по статусам"
          tabIndex={0}
          className="my-4 grid auto-cols-[minmax(256px,1fr)] grid-flow-col snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          style={{
            width: 'min(1120px, 100vw - 2rem)',
            marginLeft: 'calc(50% - min(1120px, 100vw - 2rem) / 2)',
          }}
        >
          {STATUSES.map((s) => (
            <KanbanColumn key={s.value} status={s} apps={applications.filter((a) => a.status === s.value)} />
          ))}
        </div>
        <DragOverlay>{activeApp ? <CardView app={activeApp} overlay /> : null}</DragOverlay>
      </DndContext>
    </>
  )
}
