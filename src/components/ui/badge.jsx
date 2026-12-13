import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// Варианты статусов из DESIGN.md: цвет + форма-иконка + слово.
const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold tracking-[0.02em] [&>svg]:size-4 [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        wishlist: 'border-[1.5px] border-dashed border-tertiary bg-background text-tertiary',
        sent: 'border-[1.5px] border-tertiary bg-secondary text-secondary-foreground',
        interview: 'border-[1.5px] border-foreground bg-tertiary text-tertiary-foreground',
        result: 'border-[1.5px] border-foreground bg-soft text-foreground',
        offer: 'border-[1.5px] border-primary bg-primary text-primary-foreground',
        rejected: 'border-2 border-foreground bg-background text-foreground',
      },
    },
    defaultVariants: { variant: 'result' },
  },
)

function Badge({ className, variant, ...props }) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
