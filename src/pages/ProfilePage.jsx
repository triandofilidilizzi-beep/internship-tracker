import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getProfile, saveProfile } from '../storage/profile'
import { cleanProfile, profileWarnings } from '../lib/profile'
import ProfileView from '../components/profile/ProfileView'
import ProfileForm from '../components/profile/ProfileForm'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const LOAD_MESSAGES = {
  corrupt: 'Данные карточки не прочитались, поэтому показана пустая карточка. Если вы сохраните её, прежние данные останутся в резервной копии браузера.',
  unavailable: 'Хранилище браузера недоступно (возможно, приватный режим). Карточка не сохранится.',
}
const SAVE_MESSAGES = {
  unavailable: 'Не удалось сохранить: хранилище браузера недоступно.',
  backup: 'Не удалось сохранить: не получилось сделать резервную копию прежних данных. Ваши правки остались в форме.',
  write: 'Не удалось сохранить данные в браузере (возможно, нет места). Ваши правки остались в форме.',
}

const same = (a, b) => JSON.stringify(cleanProfile(a)) === JSON.stringify(cleanProfile(b))

export default function ProfilePage() {
  const { user } = useAuth()
  const [loaded] = useState(() => getProfile(user.id))
  const [profile, setProfile] = useState(loaded.profile)
  const [loadError, setLoadError] = useState(loaded.error)
  const [mode, setMode] = useState('view')
  const [draft, setDraft] = useState(null)
  const [initial, setInitial] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)
  // Что подтверждает диалог: 'view' (выйти из правки) или 'list' (уйти на список откликов); null: диалог закрыт.
  const [leaveTarget, setLeaveTarget] = useState(null)
  const navigate = useNavigate()
  const headingRef = useRef(null)
  const firstRender = useRef(true)

  const dirty = mode === 'edit' && draft && initial && !same(draft, initial)

  // После переключения режима фокус на заголовок, чтобы клавиатура и экранное чтение не терялись.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus()
  }, [mode])

  // Закрытие или перезагрузка вкладки с несохранёнными правками: предупреждение браузера.
  useEffect(() => {
    if (!dirty) return undefined
    const handler = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  function startEdit() {
    // Пустое имя предзаполняем именем из входа; в хранилище оно попадёт только после «Сохранить».
    const start = profile.name ? profile : { ...profile, name: user.name ?? '' }
    setDraft(start)
    setInitial(start)
    setSaveError('')
    setSaved(false)
    setMode('edit')
  }

  function leaveEdit() {
    setLeaveTarget(null)
    setDraft(null)
    setInitial(null)
    setSaveError('')
    setMode('view')
  }

  function onCancel() {
    if (dirty) setLeaveTarget('view')
    else leaveEdit()
  }

  // Ссылка «← К откликам»: с несохранёнными правками сначала диалог, иначе обычный переход по ссылке.
  function onBack(e) {
    if (!dirty) return
    e.preventDefault()
    setLeaveTarget('list')
  }

  function onConfirmLeave() {
    const toList = leaveTarget === 'list'
    leaveEdit()
    if (toList) navigate('/')
  }

  function onSubmit(e) {
    e.preventDefault()
    const result = saveProfile(user.id, draft)
    if (!result.ok) {
      setSaveError(SAVE_MESSAGES[result.error] ?? SAVE_MESSAGES.write)
      return
    }
    setProfile(result.profile)
    setLoadError(null)
    setSaved(true)
    setDraft(null)
    setInitial(null)
    setSaveError('')
    setMode('view')
  }

  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <p className="m-0">
        <Link
          to="/"
          onClick={onBack}
          className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
        >
          ← К откликам
        </Link>
      </p>
      {loadError && <p role="alert" className="m-0 font-semibold text-primary">{LOAD_MESSAGES[loadError]}</p>}
      {saveError && <p role="alert" className="m-0 font-semibold text-primary">{saveError}</p>}
      {saved && mode === 'view' && <p role="status" className="m-0 font-semibold">Сохранено.</p>}

      {mode === 'view' ? (
        <ProfileView profile={profile} onEdit={startEdit} headingRef={headingRef} />
      ) : (
        <ProfileForm
          draft={draft}
          setDraft={setDraft}
          warnings={profileWarnings(draft)}
          onCancel={onCancel}
          onSubmit={onSubmit}
          headingRef={headingRef}
        />
      )}

      <AlertDialog open={leaveTarget !== null} onOpenChange={(open) => { if (!open) setLeaveTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Отменить изменения?</AlertDialogTitle>
            <AlertDialogDescription>Несохранённые правки пропадут.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Продолжить правку</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmLeave}>Отменить изменения</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
