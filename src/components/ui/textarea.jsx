import { cn } from '@/lib/utils'

function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'block w-full rounded-md border-[1.5px] border-tertiary bg-background px-3 py-2 text-base text-foreground placeholder:text-tertiary',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
