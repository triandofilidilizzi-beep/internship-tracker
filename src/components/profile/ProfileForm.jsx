import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { LIMITS, addSkill, makeId } from '@/lib/profile'
import Silhouette from './Silhouette'

function Warning({ id, children }) {
  if (!children) return null
  return (
    <p id={id} className="m-0 flex items-start gap-2 text-sm font-semibold text-tertiary">
      <span aria-hidden="true" className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-tertiary text-xs leading-none">!</span>
      <span>{children}</span>
    </p>
  )
}

function Field({ id, label, hint, warning, children }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="m-0 text-sm text-tertiary">{hint}</p>}
      <Warning id={`${id}-warning`}>{warning}</Warning>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <Card tone="soft" className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </Card>
  )
}


// Список «подпись + адрес» (ссылки, резюме). kind: ссылки или резюме, для подписей и id полей.
function LinkList({ legend, items, onChange, max, urlWarnings, noun, addLabel, labelPlaceholder, emptyText }) {
  const set = (id, field, value) => onChange(items.map((l) => (l.id === id ? { ...l, [field]: value } : l)))
  return (
    <fieldset className="m-0 grid grid-cols-[minmax(0,1fr)] gap-3 border-0 p-0">
      <legend className="mb-2 p-0 text-sm font-semibold">{legend}</legend>
      {items.length === 0 && <p className="m-0 text-tertiary">{emptyText}</p>}
      {items.map((l, i) => (
        <div key={l.id} className="grid grid-cols-[minmax(0,1fr)] gap-2 border-b border-dotted border-tertiary pb-3 last:border-b-0">
          <div className="flex flex-wrap gap-2">
            <Input
              className="flex-1 basis-36" value={l.label} maxLength={LIMITS.linkLabel}
              onChange={(e) => set(l.id, 'label', e.target.value)}
              placeholder={labelPlaceholder} aria-label={`${noun} ${i + 1}: подпись`}
            />
            <Input
              className="flex-[2] basis-48" value={l.url} maxLength={LIMITS.linkUrl}
              onChange={(e) => set(l.id, 'url', e.target.value)}
              placeholder="https://…" inputMode="url" aria-label={`${noun} ${i + 1}: адрес`}
              aria-describedby={urlWarnings[l.id] ? `p-link-${l.id}-warning` : undefined}
            />
            <Button type="button" variant="quiet" size="sm" onClick={() => onChange(items.filter((x) => x.id !== l.id))} aria-label={`Удалить: ${noun.toLowerCase()} ${i + 1}`}>
              Удалить
            </Button>
          </div>
          <Warning id={`p-link-${l.id}-warning`}>{urlWarnings[l.id]}</Warning>
        </div>
      ))}
      {items.length < max && (
        <div>
          <Button type="button" variant="quiet" onClick={() => onChange([...items, { id: makeId(), label: '', url: '' }])}>{addLabel}</Button>
        </div>
      )}
    </fieldset>
  )
}

const SKILL_MESSAGES = {
  empty: 'Введите название навыка.',
  duplicate: 'Такой навык уже есть.',
  limit: `Не больше ${LIMITS.skills} навыков в списке.`,
}

// Теги: добавить (кнопка или Enter, форма при этом не отправляется) и удалить.
function TagEditor({ id, title, tags, onChange }) {
  const [value, setValue] = useState('')
  const [message, setMessage] = useState('')

  function add() {
    const r = addSkill(tags, value)
    if (r.status === 'added') {
      onChange(r.list)
      setValue('')
      setMessage('')
    } else {
      setMessage(SKILL_MESSAGES[r.status])
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <Label htmlFor={id}>{title}</Label>
      {tags.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {tags.map((t) => (
            <li key={t} className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-tertiary bg-background py-0.5 pl-3 pr-1 text-sm font-semibold">
              <span className="[overflow-wrap:anywhere]">{t}</span>
              <button
                type="button"
                onClick={() => onChange(tags.filter((x) => x !== t))}
                aria-label={`Удалить навык «${t}»`}
                className="inline-flex size-11 items-center justify-center rounded-full text-base leading-none hover:bg-soft"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        <Input
          id={id} className="flex-1 basis-40" value={value} maxLength={LIMITS.skill}
          onChange={(e) => { setValue(e.target.value); setMessage('') }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder="Например: React"
          aria-describedby={message ? `${id}-message` : undefined}
        />
        <Button type="button" variant="quiet" onClick={add}>Добавить</Button>
      </div>
      {message && <Warning id={`${id}-message`}>{message}</Warning>}
    </div>
  )
}

export default function ProfileForm({ draft, setDraft, warnings, saving, onCancel, onSubmit, headingRef }) {
  const set = (field) => (e) => setDraft((d) => ({ ...d, [field]: e.target.value }))
  const setList = (field) => (items) => setDraft((d) => ({ ...d, [field]: items }))
  const setSkills = (kind) => (list) => setDraft((d) => ({ ...d, skills: { ...d.skills, [kind]: list } }))
  const setAnswer = (id, field, value) =>
    setDraft((d) => ({ ...d, answers: d.answers.map((a) => (a.id === id ? { ...a, [field]: value } : a)) }))

  const buttons = (
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить'}</Button>
      <Button type="button" variant="quiet" onClick={onCancel}>Отмена</Button>
    </div>
  )

  return (
    <form onSubmit={onSubmit} noValidate className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl sm:text-4xl">Изменить карточку</h1>
        {buttons}
      </div>

      <Section title="О себе">
        <div className="flex items-center gap-4">
          <Silhouette gender={draft.gender} className="size-16 text-primary" />
          <div className="grid grid-cols-[minmax(0,1fr)] flex-1 gap-1">
            <Label htmlFor="p-gender">Пол (для силуэта)</Label>
            <NativeSelect id="p-gender" value={draft.gender} onChange={set('gender')}>
              <option value="unspecified">Не указывать</option>
              <option value="female">Женский</option>
              <option value="male">Мужской</option>
            </NativeSelect>
          </div>
        </div>
        <Field id="p-name" label="Имя">
          <Input id="p-name" value={draft.name} onChange={set('name')} maxLength={LIMITS.name} autoComplete="name" />
        </Field>
        <Field id="p-role" label="Направление или роль" hint="Например: фронтенд-разработчица, аналитик данных.">
          <Input id="p-role" value={draft.role} onChange={set('role')} maxLength={LIMITS.role} />
        </Field>
        <Field id="p-about" label="О себе (2–3 предложения)" hint={`${draft.about.length} из ${LIMITS.about} символов`}>
          <Textarea id="p-about" rows="4" value={draft.about} onChange={set('about')} maxLength={LIMITS.about} />
        </Field>
      </Section>

      <Section title="Контакты">
        <p className="m-0 text-sm text-tertiary">Паспорт и документы не храним.</p>
        <Field id="p-email" label="Email" warning={warnings.email}>
          <Input
            id="p-email" type="text" inputMode="email" autoComplete="email" value={draft.email}
            onChange={set('email')} maxLength={LIMITS.email}
            aria-describedby={warnings.email ? 'p-email-warning' : undefined}
          />
        </Field>
        <Field id="p-phone" label="Телефон">
          <Input id="p-phone" type="tel" autoComplete="tel" value={draft.phone} onChange={set('phone')} maxLength={LIMITS.phone} />
        </Field>
        <Field id="p-telegram" label="Telegram" hint="Например: @username">
          <Input id="p-telegram" value={draft.telegram} onChange={set('telegram')} maxLength={LIMITS.telegram} />
        </Field>

        <LinkList
          legend="Другие ссылки (LinkedIn, GitHub, портфолио)" items={draft.links} onChange={setList('links')}
          max={LIMITS.links} urlWarnings={warnings.urls} noun="Ссылка" addLabel="Добавить ссылку"
          labelPlaceholder="Подпись (GitHub)" emptyText="Ссылок пока нет."
        />
      </Section>

      <Section title="Ссылки на резюме">
        <LinkList
          legend="Резюме (файлы не загружаем, только ссылки)" items={draft.resumes} onChange={setList('resumes')}
          max={LIMITS.resumes} urlWarnings={warnings.urls} noun="Резюме" addLabel="Добавить резюме"
          labelPlaceholder="Подпись (hh.ru, PDF)" emptyText="Ссылок на резюме пока нет."
        />
      </Section>

      <Section title="Навыки">
        <TagEditor id="p-hard" title="Hard skills (технические)" tags={draft.skills.hard} onChange={setSkills('hard')} />
        <TagEditor id="p-soft" title="Soft skills (личные)" tags={draft.skills.soft} onChange={setSkills('soft')} />
      </Section>

      <Section title="Заготовки ответов">
        {draft.answers.length === 0 && <p className="m-0 text-tertiary">Заготовок пока нет. Например: «Почему эта компания».</p>}
        {draft.answers.map((a, i) => (
          <div key={a.id} className="grid grid-cols-[minmax(0,1fr)] gap-2 border-b border-dotted border-tertiary pb-4 last:border-b-0">
            <Field id={`p-answer-${a.id}-title`} label={`Заготовка ${i + 1}: название`}>
              <Input
                id={`p-answer-${a.id}-title`} value={a.title} maxLength={LIMITS.answerTitle}
                onChange={(e) => setAnswer(a.id, 'title', e.target.value)} placeholder="Почему эта компания"
              />
            </Field>
            <Field id={`p-answer-${a.id}-text`} label={`Заготовка ${i + 1}: текст`} hint={`${a.text.length} из ${LIMITS.answerText} символов`}>
              <Textarea
                id={`p-answer-${a.id}-text`} rows="5" value={a.text} maxLength={LIMITS.answerText}
                onChange={(e) => setAnswer(a.id, 'text', e.target.value)}
              />
            </Field>
            <div>
              <Button
                type="button" variant="quiet" size="sm" aria-label={`Удалить заготовку ${i + 1}`}
                onClick={() => setDraft((d) => ({ ...d, answers: d.answers.filter((x) => x.id !== a.id) }))}
              >
                Удалить
              </Button>
            </div>
          </div>
        ))}
        {draft.answers.length < LIMITS.answers && (
          <div>
            <Button
              type="button" variant="quiet"
              onClick={() => setDraft((d) => ({ ...d, answers: [...d.answers, { id: makeId(), title: '', text: '' }] }))}
            >
              Добавить заготовку
            </Button>
          </div>
        )}
      </Section>

      <div className="flex justify-end">{buttons}</div>
    </form>
  )
}
