import { useRef, useState, type ReactNode } from 'react'
import { Loader2, Search } from 'lucide-react'
import { Input } from './Input'
import { cn } from '@/lib/utils'

interface SearchSelectProps<T> {
  id?: string
  query: string
  onQueryChange: (value: string) => void
  results: T[]
  isSearching?: boolean
  minChars?: number
  placeholder?: string
  emptyLabel?: string
  hintLabel?: string
  getKey: (item: T) => string
  renderItem: (item: T) => ReactNode
  onSelect: (item: T) => void
  className?: string
  /** Deshabilita el campo de búsqueda (p. ej. mientras otra acción está en curso). */
  disabled?: boolean
  /** Passed through to the underlying input — lets a caller confirm the typed (unselected) query on Enter. */
  onInputKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void
}

/** A text input with a debounced-results dropdown underneath. The caller owns debouncing the
 * query and fetching `results` — this component only handles the open/close/selection UI. */
export function SearchSelect<T>({
  id,
  query,
  onQueryChange,
  results,
  isSearching = false,
  minChars = 2,
  placeholder,
  emptyLabel = 'Sin resultados',
  hintLabel,
  getKey,
  renderItem,
  onSelect,
  className,
  disabled,
  onInputKeyDown,
}: SearchSelectProps<T>) {
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const showDropdown = isFocused && query.trim().length >= minChars

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-text-muted" />
        <Input
          ref={inputRef}
          id={id}
          placeholder={placeholder}
          disabled={disabled}
          className="pl-9"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={onInputKeyDown}
        />
      </div>

      {showDropdown && (
        <div className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto rounded-md border border-neutral-border bg-neutral-surface shadow-elevation-2">
          {isSearching ? (
            <div className="flex items-center justify-center gap-2 py-4 text-sm text-neutral-text-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              Buscando...
            </div>
          ) : results.length === 0 ? (
            <p className="py-4 text-center text-sm text-neutral-text-muted">{emptyLabel}</p>
          ) : (
            <ul>
              {results.map((item) => (
                <li key={getKey(item)}>
                  <button
                    type="button"
                    // Fires before the input's onBlur would close the dropdown — without this,
                    // clicking a result loses focus (and the click) before onClick ever fires.
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onSelect(item)
                      // onMouseDown's preventDefault above means the input never actually lost
                      // DOM focus, so isFocused=false here would desync from the real focus
                      // state — the next keystroke wouldn't get a fresh onFocus to reopen the
                      // dropdown. Blur it for real so a later focus is a genuine focus event.
                      inputRef.current?.blur()
                      setIsFocused(false)
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-background transition-colors"
                  >
                    {renderItem(item)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {isFocused && query.trim().length > 0 && query.trim().length < minChars && hintLabel && (
        <p className="absolute z-50 mt-1 w-full rounded-md border border-neutral-border bg-neutral-surface shadow-elevation-2 px-3 py-2 text-xs text-neutral-text-muted">
          {hintLabel}
        </p>
      )}
    </div>
  )
}
