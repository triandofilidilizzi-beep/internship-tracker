import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApplications } from '../context/ApplicationsContext'
import { safeVacancyUrl } from '../lib/vacancy-url'
import { OUTCOMES, STATUSES } from '../constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'

const today = () => new Date().toISOString().slice(0, 10)

function Field({ label, htmlFor, children }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}

export default function FormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getById, create, update } = useApplications()
  const existing = id ? getById(id) : null

  const [form, setForm] = useState(() => ({
    company: existing?.company ?? '',
    position: existing?.position ?? '',
    status: existing?.status ?? 'wishlist',
    outcome: existing?.outcome ?? '',
    appliedAt: existing?.appliedAt ?? today(),
    url: existing?.url ?? '',
    deadline: existing?.deadline ?? '',
    notes: existing?.notes ?? '',
  }))
  const [error, setError] = useState('')

  if (id && !existing) {
    return <p>Отклик не найден. <Link to="/" className="text-primary underline underline-offset-4">К списку</Link></p>
  }

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  function onSubmit(e) {
    e.preventDefault()
    if (!form.company.trim() || !form.position.trim() || !form.appliedAt) {
      setError('Заполните компанию, должность и дату отклика.')
      return
    }
    if (form.url && !safeVacancyUrl(form.url)) {
      setError('Введите ссылку, которая начинается с http:// или https://.')
      return
    }
    const data = {
      ...form,
      company: form.company.trim(),
      position: form.position.trim(),
      outcome: form.status === 'result' ? form.outcome : '',
    }
    const saved = existing ? update(existing.id, data) : create(data)
    navigate(`/${saved.id}`)
  }

  return (
    <section>
      <h1 className="mb-4 text-4xl">
        {existing ? 'Изменить отклик' : 'Новый отклик'}
      </h1>
      <form onSubmit={onSubmit} className="grid gap-4">
        <Field label="Компания *" htmlFor="f-company">
          <Input id="f-company" value={form.company} onChange={set('company')} />
        </Field>
        <Field label="Должность *" htmlFor="f-position">
          <Input id="f-position" value={form.position} onChange={set('position')} />
        </Field>
        <Field label="Статус *" htmlFor="f-status">
          <NativeSelect id="f-status" className="w-full" value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </NativeSelect>
        </Field>
        {form.status === 'result' && (
          <Field label="Итог" htmlFor="f-outcome">
            <NativeSelect id="f-outcome" className="w-full" value={form.outcome} onChange={set('outcome')}>
              <option value="">Не выбран</option>
              {OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </NativeSelect>
          </Field>
        )}
        <Field label="Дата отклика *" htmlFor="f-applied">
          <Input id="f-applied" type="date" value={form.appliedAt} onChange={set('appliedAt')} />
        </Field>
        <Field label="Ссылка на вакансию" htmlFor="f-url">
          <Input id="f-url" type="url" value={form.url} onChange={set('url')} placeholder="https://" />
        </Field>
        <Field label="Дедлайн" htmlFor="f-deadline">
          <Input id="f-deadline" type="date" value={form.deadline} onChange={set('deadline')} />
        </Field>
        <Field label="Заметки" htmlFor="f-notes">
          <Textarea id="f-notes" rows="4" value={form.notes} onChange={set('notes')} />
        </Field>
        {error && <p role="alert" className="font-semibold text-primary">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit">Сохранить</Button>
          <Button variant="quiet" asChild>
            <Link to={existing ? `/${existing.id}` : '/'}>Отмена</Link>
          </Button>
        </div>
      </form>
    </section>
  )
}
