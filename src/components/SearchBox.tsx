import { useRef } from 'react';

type Props = { query: string; onType: (query: string) => void; onClear: () => void };

/** Stops a huge paste from slowing the page. Well above the 100 letters a search can use. */
const MOST_CHARACTERS = 1000;

export function SearchBox({ query, onType, onClear }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      role="search"
      className="search"
      onSubmit={(event) => {
        event.preventDefault();
        // Results are already showing. On a phone this puts the keyboard away.
        if (matchMedia('(pointer: coarse)').matches) input.current?.blur();
      }}
    >
      <label htmlFor="query" className="visually-hidden">Company name, old name or company number</label>
      <div className="search-field">
        <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <input
          ref={input}
          id="query"
          type="text"
          placeholder="Company name or number"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={MOST_CHARACTERS}
          value={query}
          onChange={(event) => onType(event.target.value)}
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={() => {
              onClear();
              input.current?.focus();
            }}
          >
            Clear<span className="visually-hidden"> search</span>
          </button>
        )}
      </div>
    </form>
  );
}
