import { Input } from '@pixelore/react'
import { useId, useState, type KeyboardEvent } from 'react'
import { search } from '../sky/catalog'

export function Search({ onPick }: { onPick: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const listId = useId()
  const results = open ? search(query) : []

  const choose = (id: string) => {
    onPick(id)
    setQuery('')
    setOpen(false)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
    if (!results.length) return
    if (e.key === 'ArrowDown') setActive((active + 1) % results.length)
    else if (e.key === 'ArrowUp') setActive((active + results.length - 1) % results.length)
    else if (e.key === 'Enter') choose(results[Math.min(active, results.length - 1)]!.id)
    else return
    e.preventDefault()
  }

  return (
    <div className="relative w-full max-w-72">
      <Input
        id="sky-search"
        role="combobox"
        aria-label="Find a star, planet or constellation"
        aria-expanded={results.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
        placeholder="Find Saturn, Orion…"
        autoComplete="off"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      />
      {open && query.trim() !== '' && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Matches"
          className="bg-po-bg-elevated absolute inset-x-0 top-full z-30 m-0 mt-1 list-none border-2 border-black p-0"
        >
          {results.map((o, i) => (
            // Keyboard selection happens on the input, per the combobox pattern.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={o.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              tabIndex={-1}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(o.id)}
              className={`cursor-pointer px-3 py-2 leading-tight ${i === active ? 'bg-po-surface' : 'hover:bg-po-surface'}`}
            >
              <span className="block">{o.name}</span>
              <span className="text-po-fg-muted block text-base leading-tight">{o.what}</span>
            </li>
          ))}
          {results.length === 0 && (
            <li className="text-po-fg-muted px-3 py-2">
              Nothing by that name. Try a bright star or planet.
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
