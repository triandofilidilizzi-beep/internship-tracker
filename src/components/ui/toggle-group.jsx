import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

// Переключатель вида (DESIGN.md): таблетки, активная бордо, неактивная голубая.
// Активная отличается и контуром Java 2px, не только цветом.
function ToggleGroup({ className, ...props }) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn('inline-flex items-center gap-2', className)}
      {...props}
    />
  )
}

function ToggleGroupItem({ className, ...props }) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-tertiary bg-secondary px-4 py-2 text-sm font-semibold tracking-[0.02em] text-secondary-foreground transition-colors',
        'data-[state=on]:border-2 data-[state=on]:border-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground',
        className,
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
