import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { aboutText, isHttpUrl } from '@/lib/profile'
import CopyButton from './CopyButton'
import Silhouette from './Silhouette'

const EMPTY = 'Пока пусто. Нажмите «Изменить», чтобы заполнить.'
const linkClass = 'text-primary underline underline-offset-4'

function Value({ value, asLink }) {
  if (asLink && isHttpUrl(value)) {
    return <a href={value} target="_blank" rel="noreferrer" className={linkClass}>{value}</a>
  }
  return <>{value}</>
}

// Строка «подпись, значение, Копировать».
function Row({ label, value, asLink = false }) {
  return (
    <li className="flex flex-col gap-2 border-b border-dotted border-tertiary py-3 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-tertiary [overflow-wrap:anywhere]">{label}</div>
        <div className="[overflow-wrap:anywhere]"><Value value={value} asLink={asLink} /></div>
      </div>
      <CopyButton what={label} text={value} />
    </li>
  )
}

// Навыки одного вида таблетками и «Копировать» списком через запятую.
function Skills({ title, tags }) {
  if (tags.length === 0) return null
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-base font-semibold text-foreground">{title}</h3>
        <CopyButton what={title} text={tags.join(', ')} />
      </div>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {tags.map((t) => (
          <li key={t} className="rounded-full border-[1.5px] border-tertiary bg-background px-3 py-1 text-sm font-semibold [overflow-wrap:anywhere]">{t}</li>
        ))}
      </ul>
    </div>
  )
}

function Section({ title, action, children }) {
  return (
    <Card tone="soft">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  )
}

export default function ProfileView({ profile, onEdit, headingRef }) {
  const about = aboutText(profile)
  const contacts = [
    ['Email', profile.email, false],
    ['Телефон', profile.phone, false],
    ['Telegram', profile.telegram, false],
  ].filter(([, v]) => v)
  const hasContacts = contacts.length > 0 || profile.links.length > 0

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Silhouette gender={profile.gender} className="size-20 text-primary" />
        <div className="min-w-0 flex-1 basis-40">
          <h1 ref={headingRef} tabIndex={-1} className={`[overflow-wrap:anywhere] ${profile.name.length > 30 ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'}`}>
            {profile.name || 'Моя карточка'}
          </h1>
          {profile.role && <div className="text-tertiary [overflow-wrap:anywhere]">{profile.role}</div>}
        </div>
        <Button type="button" onClick={onEdit}>Изменить</Button>
      </div>

      <Section title="О себе" action={about && <CopyButton what="О себе" text={about} />}>
        {about ? (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
            {profile.name && <p className="m-0 font-semibold [overflow-wrap:anywhere]">{profile.name}</p>}
            {profile.role && <p className="m-0 text-tertiary [overflow-wrap:anywhere]">{profile.role}</p>}
            {profile.about && <p className="m-0 whitespace-pre-line [overflow-wrap:anywhere]">{profile.about}</p>}
            <p className="m-0 text-sm text-tertiary">Кнопка «Копировать» копирует имя, направление и рассказ вместе.</p>
          </div>
        ) : (
          <p className="m-0 text-tertiary">{EMPTY}</p>
        )}
      </Section>

      <Section title="Контакты">
        {hasContacts ? (
          <ul className="m-0 list-none p-0">
            {contacts.map(([label, value]) => <Row key={label} label={label} value={value} />)}
            {profile.links.map((l) => (
              <Row key={l.id} label={l.label || 'Ссылка'} value={l.url || l.label} asLink />
            ))}
          </ul>
        ) : (
          <p className="m-0 text-tertiary">{EMPTY}</p>
        )}
        <p className="mb-0 mt-3 text-sm text-tertiary">Паспорт и документы не храним.</p>
      </Section>

      <Section title="Ссылки на резюме">
        {profile.resumes.length > 0 ? (
          <ul className="m-0 list-none p-0">
            {profile.resumes.map((r) => (
              <Row key={r.id} label={r.label || 'Резюме'} value={r.url || r.label} asLink />
            ))}
          </ul>
        ) : (
          <p className="m-0 text-tertiary">{EMPTY}</p>
        )}
      </Section>

      <Section title="Навыки">
        {profile.skills.hard.length + profile.skills.soft.length > 0 ? (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
            <Skills title="Hard skills" tags={profile.skills.hard} />
            <Skills title="Soft skills" tags={profile.skills.soft} />
          </div>
        ) : (
          <p className="m-0 text-tertiary">{EMPTY}</p>
        )}
      </Section>

      <Section title="Заготовки ответов">
        {profile.answers.length > 0 ? (
          <ul className="m-0 list-none p-0">
            {profile.answers.map((a) => (
              <li key={a.id} className="grid grid-cols-[minmax(0,1fr)] gap-2 border-b border-dotted border-tertiary py-3 first:pt-0 last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="m-0 min-w-0 flex-1 basis-40 text-base font-semibold text-foreground [overflow-wrap:anywhere]">{a.title || 'Без названия'}</h3>
                  {a.text && <CopyButton what={`заготовка «${a.title || 'без названия'}»`} text={a.text} />}
                </div>
                {a.text && <p className="m-0 whitespace-pre-line [overflow-wrap:anywhere]">{a.text}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-tertiary">{EMPTY}</p>
        )}
      </Section>
    </div>
  )
}
