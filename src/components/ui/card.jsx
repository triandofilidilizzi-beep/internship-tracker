import { cn } from '@/lib/utils'

// Плоская карточка: контур, без теней и градиентов. tone="soft" — голубая подложка панелей.
function Card({ className, tone = 'plain', ...props }) {
  return (
    <div
      data-slot="card"
      className={cn(
        'rounded-lg border-[1.5px] border-tertiary p-4 text-card-foreground',
        tone === 'soft' ? 'bg-soft' : 'bg-card',
        className,
      )}
      {...props}
    />
  )
}

export { Card }
