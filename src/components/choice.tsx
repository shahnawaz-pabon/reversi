import type { ReactNode } from 'react'
import { useId } from 'react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

export interface Option<T extends string> {
  value: T
  label: string
  detail?: string
  icon?: ReactNode
}

interface ChoiceProps<T extends string> {
  label: string
  value: T
  options: readonly Option<T>[]
  onChange: (value: T) => void
}

/** A labelled set of radio buttons, each drawn as a full-width row that is easy to tap. */
export function Choice<T extends string>({ label, value, options, onChange }: ChoiceProps<T>) {
  const id = useId()
  return (
    <div className="grid gap-2">
      <p id={id} className="font-bold">{label}</p>
      <RadioGroup aria-labelledby={id} value={value} onValueChange={(next) => onChange(next as T)}>
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-muted px-3 py-2 ring-inset has-data-checked:ring-2 has-data-checked:ring-primary"
          >
            <RadioGroupItem value={option.value} />
            {option.icon}
            <span className="leading-tight">
              {option.label}
              {option.detail && <span className="block text-sm text-muted-foreground">{option.detail}</span>}
            </span>
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}
