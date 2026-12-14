import { safeVacancyUrl } from '../lib/vacancy-url'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApplications } from '../context/ApplicationsContext'
import { OUTCOMES, STATUSES, statusLabel, statusPatch, statusVariant } from '../constants'
import { newId } from '../storage'
import StatusIcon from '../components/StatusIcon'
import { Diamond } from '../components/art/Shapes'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

const linkClass = 'text-primary underline underline-offset-4'

export default function ApplicationPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getById, update, remove } = useApplications()
  const app = getById(id)

  if (!app) {
    return <p>Отклик не найден. <Link to="/" className={linkClass}>К списку</Link></p>
  }

  const vacancyUrl = safeVacancyUrl(app.url)

  function onDelete() {
    if (remove(app.id)) navigate('/')
  }

  function onStatusChange(e) {
    const status = e.target.value
    update(app.id, statusPatch(app, status))
  }

  return (
    <section className="grid gap-4">
      <p className="m-0"><Link to="/" className={linkClass}>← К списку</Link></p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-4xl">{app.company}</h1>
          <div className="text-tertiary">{app.position}</div>
        </div>
        <div className="flex gap-2">
          <Button variant="quiet" asChild>
            <Link to={`/${app.id}/edit`}>Изменить</Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="quiet">Удалить</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Удалить отклик «{app.company}»?</AlertDialogTitle>
                <AlertDialogDescription>
                  Вопросы и контакты тоже будут удалены.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={onDelete}>Удалить</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Акцентная карточка: градиент бордо -> коричневый, размытый голубой угол вне зоны текста */}
      <div className="relative isolate overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground [clip-path:inset(0_round_var(--radius-xl))]">
        {/* Свечение обрезается собственной скруглённой обёрткой, чтобы размытие не выходило за углы */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <div className="absolute -right-10 -top-10 size-44 rounded-full bg-secondary/80 blur-3xl" />
          <div className="absolute -bottom-14 -right-4 size-36 rounded-full bg-secondary/60 blur-3xl" />
        </div>
        <Diamond className="absolute right-4 top-4 size-12 text-secondary" />
        <div className="relative grid gap-4 pr-20">
          <div className="flex items-center gap-3">
            <StatusIcon variant={statusVariant(app)} className="size-8" />
            <p className="m-0 text-2xl font-bold leading-tight sm:text-3xl">{statusLabel(app)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Label htmlFor="status-select" className="text-primary-foreground">Сменить статус:</Label>
            <NativeSelect id="status-select" value={app.status} onChange={onStatusChange}>
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </NativeSelect>
          </div>
          {app.status === 'result' && (
            <div className="flex flex-wrap items-center gap-2">
              <Label htmlFor="outcome-select" className="text-primary-foreground">Итог:</Label>
              <NativeSelect
                id="outcome-select"
                value={app.outcome}
                onChange={(e) => update(app.id, { outcome: e.target.value })}
              >
                <option value="">Не выбран</option>
                {OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </NativeSelect>
            </div>
          )}
        </div>
      </div>

      <Card tone="soft" className="grid gap-1 text-tertiary">
        <p className="m-0">Дата отклика: {app.appliedAt}</p>
        {app.deadline && <p className="m-0">Дедлайн: {app.deadline}</p>}
        {vacancyUrl && (
          <p className="m-0"><a href={vacancyUrl} target="_blank" rel="noreferrer" className={linkClass}>Ссылка на вакансию</a></p>
        )}
      </Card>

      <Notes key={app.id} app={app} onSave={(notes) => update(app.id, { notes })} />
      <Questions app={app} onChange={(questions) => update(app.id, { questions })} />
      <Contacts app={app} onChange={(contacts) => update(app.id, { contacts })} />
    </section>
  )
}

function PanelTitle({ children }) {
  return <h2 className="mb-2 text-2xl">{children}</h2>
}

function Notes({ app, onSave }) {
  const [text, setText] = useState(app.notes)
  return (
    <Card tone="soft">
      <PanelTitle>Заметки</PanelTitle>
      <Textarea
        rows="5"
        value={text}
        placeholder="Что важно помнить о компании и этапах"
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text !== app.notes && onSave(text)}
        aria-label="Заметки"
      />
      <p className="mb-0 mt-2 text-sm text-tertiary">Сохраняется автоматически, когда вы выходите из поля.</p>
    </Card>
  )
}

function ItemRow({ children, onRemove }) {
  return (
    <li className="flex items-center justify-between gap-2 border-b border-dotted border-tertiary py-2 last:border-b-0">
      <span>{children}</span>
      <Button variant="quiet" size="sm" onClick={onRemove}>Удалить</Button>
    </li>
  )
}

function Questions({ app, onChange }) {
  const [text, setText] = useState('')
  function add(e) {
    e.preventDefault()
    if (!text.trim()) return
    if (onChange([...app.questions, { id: newId(), text: text.trim() }])) setText('')
  }
  return (
    <Card tone="soft">
      <PanelTitle>Вопросы с собеседований</PanelTitle>
      {app.questions.length === 0 && <p className="mt-0 text-tertiary">Вопросов пока нет.</p>}
      <ul className="m-0 mb-3 list-none p-0">
        {app.questions.map((q) => (
          <ItemRow key={q.id} onRemove={() => onChange(app.questions.filter((x) => x.id !== q.id))}>
            {q.text}
          </ItemRow>
        ))}
      </ul>
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <Input className="flex-1 basis-40" value={text} onChange={(e) => setText(e.target.value)} placeholder="Новый вопрос" aria-label="Новый вопрос" />
        <Button type="submit" variant="quiet">Добавить</Button>
      </form>
    </Card>
  )
}

function Contacts({ app, onChange }) {
  const empty = { name: '', role: '', contact: '' }
  const [draft, setDraft] = useState(empty)
  const set = (field) => (e) => setDraft((d) => ({ ...d, [field]: e.target.value }))
  function add(e) {
    e.preventDefault()
    if (!draft.name.trim()) return
    const contact = { id: newId(), name: draft.name.trim(), role: draft.role.trim(), contact: draft.contact.trim() }
    if (onChange([...app.contacts, contact])) setDraft(empty)
  }
  return (
    <Card tone="soft">
      <PanelTitle>Контакты рекрутеров</PanelTitle>
      {app.contacts.length === 0 && <p className="mt-0 text-tertiary">Контактов пока нет.</p>}
      <ul className="m-0 mb-3 list-none p-0">
        {app.contacts.map((c) => (
          <ItemRow key={c.id} onRemove={() => onChange(app.contacts.filter((x) => x.id !== c.id))}>
            <strong>{c.name}</strong>
            {c.role && ` · ${c.role}`}
            {c.contact && <span className="text-tertiary"> · {c.contact}</span>}
          </ItemRow>
        ))}
      </ul>
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <Input className="flex-1 basis-36" value={draft.name} onChange={set('name')} placeholder="Имя *" aria-label="Имя" />
        <Input className="flex-1 basis-36" value={draft.role} onChange={set('role')} placeholder="Роль" aria-label="Роль" />
        <Input className="flex-1 basis-36" value={draft.contact} onChange={set('contact')} placeholder="Email / Telegram" aria-label="Email или Telegram" />
        <Button type="submit" variant="quiet">Добавить</Button>
      </form>
    </Card>
  )
}
