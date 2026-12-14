import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { hasUnassignedApplications, isValidEmail, normalizeEmail } from '../storage/auth'
import { TextField, useSubmit } from '../components/AuthFields'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function LoginPage() {
  const { login, loginDemo, recoverPrevious } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [legacyEmail, setLegacyEmail] = useState('')
  const [hasLocal] = useState(hasUnassignedApplications)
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

  return (
    <section className="grid gap-6">
      <h1 className="text-4xl">Вход</h1>
      <p className="m-0 text-tertiary">Учебные аккаунты и отклики хранятся в этом браузере. Используйте вымышленные данные.</p>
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
        <TextField
          id="l-password"
          label="Пароль"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={set('password')}
          disabled={pending}
        />
        {error && <p role="alert" className="m-0 font-semibold text-primary">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending}>{pending ? 'Входим…' : 'Войти'}</Button>
          <span className="text-tertiary">
            Нет аккаунта?{' '}
            <Link to="/register" state={location.state} className="text-primary underline underline-offset-4">
              Создать аккаунт
            </Link>
          </span>
        </div>
      </form>

      <Card tone="soft" className="grid gap-2">
        <h2 className="m-0 text-xl">Демо-доступ</h2>
        <p className="m-0 text-tertiary">
          Откройте демонстрационный профиль без email и пароля.
        </p>
        <div>
          <Button
            type="button"
            variant="quiet"
            disabled={pending}
            onClick={() => submit(loginDemo)}
          >
            Войти как демо
          </Button>
        </div>
      </Card>

      <details className="text-tertiary">
        <summary className="cursor-pointer font-semibold">Открыть прежние отклики</summary>
        <p className="mt-2">Укажите адрес, который использовали для демо-входа до обновления.</p>
        <form className="mt-3 grid gap-2" onSubmit={(event) => {
          event.preventDefault()
          submit(() => recoverPrevious({ email: legacyEmail }))
        }}>
          <TextField id="legacy-email" label="Email прежнего демо-профиля" type="email"
            value={legacyEmail} onChange={(event) => setLegacyEmail(event.target.value)} required disabled={pending} />
          <div><Button variant="quiet" type="submit" disabled={pending}>Открыть прежний демо-профиль</Button></div>
        </form>
        {hasLocal && (
          <Button className="mt-3" variant="quiet" type="button" disabled={pending}
            onClick={() => submit(() => recoverPrevious({ fromIdz1: true }))}>
            Открыть локальные отклики ИДЗ1
          </Button>
        )}
      </details>
    </section>
  )
}
