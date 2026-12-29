import type { Level } from '@/game/storage'
import { levelNames } from '@/messages'

const LEVELS = Object.keys(levelNames) as Level[]

/** Native radio buttons drawn as one segmented switch. Changing it applies from the computer's next move. */
export function LevelPicker({ level, onChange }: { level: Level; onChange: (level: Level) => void }) {
  return (
    <fieldset className="level min-w-0">
      <legend className="sr-only">Difficulty</legend>
      <div className="grid grid-cols-3 rounded-xl bg-muted p-1 ring-1 ring-border ring-inset">
        {LEVELS.map((option) => (
          <label
            key={option}
            className="relative grid min-h-10 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground has-checked:bg-primary has-checked:font-bold has-checked:text-primary-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              name="level"
              value={option}
              checked={option === level}
              onChange={() => onChange(option)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {levelNames[option]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
