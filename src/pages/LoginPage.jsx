import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signIn } from '../storage/session'

export default function LoginPage({ onSignIn }) {
  const [email, setEmail] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    setError('')
    setPending(true)
    await new Promise((resolve) => setTimeout(resolve, 350))
    try {
      onSignIn(signIn(email))
    } catch {
      setError('Не удалось сохранить данные входа. Попробуйте ещё раз с тем же адресом.')
      setPending(false)
    }
  }

  return (
    <section className="mx-auto max-w-md">
      <h1 className="mb-4 text-4xl">Демо-вход</h1>
      <Card className="p-5">
        <p className="mb-4 text-tertiary">Демонстрационный вход. Отклики и сессия хранятся в этом браузере.</p>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              disabled={pending}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          {error && <p role="alert" className="text-primary">{error}</p>}
          <Button type="submit" disabled={pending}>
            {pending ? 'Входим…' : 'Войти в демо-режим'}
          </Button>
        </form>
      </Card>
    </section>
  )
}
