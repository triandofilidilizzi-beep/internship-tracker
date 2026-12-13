import { cn } from '@/lib/utils'

function Input({ className, type, ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'min-h-11 w-full min-w-0 rounded-md border-[1.5px] border-tertiary bg-background px-3 py-2 text-base text-foreground placeholder:text-tertiary',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
