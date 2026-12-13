import { cn } from '@/lib/utils'

// Декоративные формы из DESIGN.md. Не больше трёх на экран.
export function Flower({ className }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45)
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={cn('shrink-0', className)} fill="currentColor">
      {petals.map((a) => (
        <circle key={a} cx="24" cy="10.5" r="8" transform={`rotate(${a} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="12" />
    </svg>
  )
}

export function Diamond({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={cn('shrink-0 rotate-12', className)} fill="currentColor">
      <rect x="9" y="9" width="30" height="30" rx="6" />
    </svg>
  )
}

export function Ring({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={cn('shrink-0', className)} fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="24" cy="24" r="17" />
    </svg>
  )
}
