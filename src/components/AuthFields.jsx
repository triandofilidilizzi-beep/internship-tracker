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

export function PasswordField({ id, disabled, ...props }) {
  const [visible, setVisible] = useState(false)
  const action = visible ? 'Скрыть пароль' : 'Показать пароль'

  return (
    <Field label="Пароль" htmlFor={id}>
      <div className="relative">
        <Input {...props} id={id} type={visible ? 'text' : 'password'} disabled={disabled} className="pr-12" />
        <button
          type="button"
          className="absolute inset-y-0 right-0 grid min-w-11 cursor-pointer place-items-center rounded-md text-tertiary hover:text-primary disabled:cursor-default"
          aria-label={action}
          aria-controls={id}
          disabled={disabled}
          onClick={() => setVisible((previous) => !previous)}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {visible ? (
              <>
                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.6 5.3A10.7 10.7 0 0 1 12 5c5.5 0 9 5.1 10 7a15 15 0 0 1-3.1 3.8M6.2 6.8A16 16 0 0 0 2 12c1 1.9 4.5 7 10 7a10 10 0 0 0 4.1-.9" />
              </>
            ) : (
              <>
                <path d="M2 12c1-1.9 4.5-7 10-7s9 5.1 10 7c-1 1.9-4.5 7-10 7s-9-5.1-10-7Z" />
                <circle cx="12" cy="12" r="2.5" />
              </>
            )}
          </svg>
        </button>
      </div>
    </Field>
  )
}
