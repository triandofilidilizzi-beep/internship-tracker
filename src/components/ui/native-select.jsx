import { cn } from '@/lib/utils'

// Обычный браузерный select в нашем оформлении (фильтр — таблетка, поля — почти квадратные).
function NativeSelect({ className, shape = 'default', ...props }) {
  return (
    <div data-slot="native-select-wrapper" className="relative w-fit max-w-full">
      <select
        data-slot="native-select"
        className={cn(
          'min-h-11 w-full min-w-0 appearance-none border-[1.5px] border-tertiary bg-background py-2 pl-3 pr-10 text-sm font-semibold text-foreground',
          shape === 'pill' ? 'rounded-full bg-secondary pl-4' : 'rounded-md',
          className,
        )}
        {...props}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-foreground"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6l4 4 4-4" />
      </svg>
    </div>
  )
}

function NativeSelectOption(props) {
  return <option data-slot="native-select-option" {...props} />
}

export { NativeSelect, NativeSelectOption }
