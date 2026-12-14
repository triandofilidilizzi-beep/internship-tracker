import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MIN_PASSWORD_LENGTH, isValidEmail, normalizeEmail } from '../storage/auth'
import AuthScreen from '../components/AuthScreen'
import { PasswordField, TextField, useSubmit } from '../components/AuthFields'
import { Button } from '@/components/ui/button'

export default function RegisterPage() {
  const { register } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const { pending, error, setError, submit } = useSubmit()
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  function onSubmit(e) {
    e.preventDefault()
    if (pending) return
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      return setError('Заполните все поля.')
    }
    if (!isValidEmail(normalizeEmail(form.email))) {
      return setError('Введите email в формате name@example.com.')
    }
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      return setError(`Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов.`)
    }
    submit(() => register(form))
  }

  return (
    <AuthScreen title="Регистрация">
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        <TextField
          id="r-name"
          label="Имя"
          autoComplete="name"
          value={form.name}
          onChange={set('name')}
          disabled={pending}
        />
        <TextField
          id="r-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={set('email')}
          disabled={pending}
        />
        <PasswordField
          id="r-password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          disabled={pending}
        />
        {error && <p role="alert" className="m-0 text-sm font-semibold text-primary">{error}</p>}
        <Button type="submit" disabled={pending}>
          {pending ? 'Создаём аккаунт…' : 'Создать аккаунт'}
        </Button>
      </form>
      <p className="m-0 text-sm text-tertiary">
        Уже есть аккаунт?{' '}
        <Link to="/login" state={location.state} className="rounded-sm font-semibold text-primary underline underline-offset-4">
          Войти
        </Link>
      </p>
    </AuthScreen>
  )
}
