import { useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function Field({ label, htmlFor, children }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}

export function TextField({ id, label, ...props }) {
  return (
    <Field label={label} htmlFor={id}>
      <Input id={id} {...props} />
    </Field>
  )
}

// Состояние отправки формы: pending, ошибка и защита от двойного нажатия и от обновления после ухода со страницы.
export function useSubmit() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const alive = useRef(false)
  const busy = useRef(false)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // task возвращает { ok, error }; при успехе страница размонтируется сама (PublicOnly).
  async function submit(task) {
    if (busy.current) return
    busy.current = true
    setError('')
    setPending(true)
    try {
      const result = await task()
      if (alive.current && !result.ok) setError(result.error)
    } finally {
      busy.current = false
      if (alive.current) setPending(false)
    }
  }

  return { pending, error, setError, submit }
}
