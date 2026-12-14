import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { copyText } from '@/lib/clipboard'

// Кнопка «Копировать». what: что копируем (для aria-label и сообщений), text: что кладём в буфер.
// Результат показан словом: «Скопировано» на кнопке или сообщением об ошибке рядом.
export default function CopyButton({ what, text }) {
  const [state, setState] = useState('idle') // idle | ok | fail
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function onClick() {
    const ok = await copyText(text)
    setState(ok ? 'ok' : 'fail')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), ok ? 2000 : 6000)
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <Button type="button" variant="quiet" size="sm" onClick={onClick} aria-label={`Копировать: ${what}`}>
        {state === 'ok' ? '✓ Скопировано' : 'Копировать'}
      </Button>
      <span role="status" className="sr-only">{state === 'ok' ? `Скопировано: ${what}` : ''}</span>
      {state === 'fail' && (
        <span role="alert" className="max-w-64 text-sm font-semibold text-primary sm:text-right">
          Не удалось скопировать. Выделите текст вручную.
        </span>
      )}
    </div>
  )
}
