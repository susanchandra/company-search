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
      <label htmlFor="query">Company name, old name or company number</label>
      <div className="search-field">
        <input
          ref={input}
          id="query"
          type="text"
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
