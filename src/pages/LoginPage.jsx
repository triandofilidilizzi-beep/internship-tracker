import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, normalizeEmail } from '../storage/auth'
import { previousDataAvailability } from '../storage/session'
import AuthScreen from '../components/AuthScreen'
import { PasswordField, TextField, useSubmit } from '../components/AuthFields'
import { Button } from '@/components/ui/button'

export default function LoginPage() {
  const { login, recoverPrevious } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [legacyEmail, setLegacyEmail] = useState('')
  const [{ idz1, previousDemo, originalDemo }] = useState(previousDataAvailability)
  const { pending, error, setError, submit } = useSubmit()
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  function onSubmit(e) {
    e.preventDefault()
    if (pending) return
    if (!form.email.trim() || !form.password) return setError('Заполните все поля.')
    if (!isValidEmail(normalizeEmail(form.email))) {
      return setError('Введите email в формате name@example.com.')
    }
    submit(() => login(form))
  }

  const recovery = (idz1 || previousDemo || originalDemo) && (
    <details className="border-t border-dotted border-tertiary pt-3 text-sm text-tertiary">
      <summary className="cursor-pointer rounded-md font-semibold">Открыть прежние отклики</summary>
      {previousDemo && (
        <form className="mt-3 grid gap-2" onSubmit={(event) => {
          event.preventDefault()
          submit(() => recoverPrevious({ email: legacyEmail }))
        }}>
          <TextField id="legacy-email" label="Email прежнего демо-профиля" type="email"
            value={legacyEmail} onChange={(event) => setLegacyEmail(event.target.value)} required disabled={pending} />
          <div><Button variant="quiet" type="submit" disabled={pending}>Открыть прежний демо-профиль</Button></div>
        </form>
      )}
      {originalDemo && (
        <Button className="mt-3" variant="quiet" type="button" disabled={pending}
          onClick={() => submit(() => recoverPrevious({ fromOriginalDemo: true }))}>
          Открыть старую карточку и отклики демо-профиля
        </Button>
      )}
      {idz1 && (
        <Button className="mt-3" variant="quiet" type="button" disabled={pending}
          onClick={() => submit(() => recoverPrevious({ fromIdz1: true }))}>
          Открыть локальные отклики ИДЗ1
        </Button>
      )}
    </details>
  )

  return (
    <AuthScreen title="Вход" recovery={recovery}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        <TextField
          id="l-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={set('email')}
          disabled={pending}
        />
        <PasswordField
          id="l-password"
          autoComplete="current-password"
          value={form.password}
          onChange={set('password')}
          disabled={pending}
        />
        {error && <p role="alert" className="m-0 text-sm font-semibold text-primary">{error}</p>}
        <Button type="submit" disabled={pending}>{pending ? 'Входим…' : 'Войти'}</Button>
      </form>
      <p className="m-0 text-sm text-tertiary">
        Нет аккаунта?{' '}
        <Link to="/register" state={location.state} className="rounded-sm font-semibold text-primary underline underline-offset-4">
          Создать аккаунт
        </Link>
      </p>
    </AuthScreen>
  )
}
