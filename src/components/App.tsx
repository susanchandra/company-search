import { useMemo, useRef, useState } from 'react';
import { companies } from '../data/companies.ts';
import { applyFilters, countFilters, NO_FILTERS, type Filters } from '../filters/filters.ts';
import { indexByName } from '../lookalikes/lookalikes.ts';
import { createSearch } from '../search/search.ts';
import { usePageState } from '../url/usePageState.ts';
import { ActiveFilters } from './ActiveFilters.tsx';
import { FilterFields } from './FilterFields.tsx';
import { FilterPanel } from './FilterPanel.tsx';
import { Outcome } from './Outcome.tsx';
import { SearchBox } from './SearchBox.tsx';

const search = createSearch(companies);
const sameNames = indexByName(companies);

export function App() {
  const { state, change, changeWhileTyping } = usePageState();
  const { query, filters } = state;
  const [panelOpen, setPanelOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const outcome = useMemo(() => search(query), [query]);
  const { visible, hiddenCount } = applyFilters(outcome.type === 'results' ? outcome.results : [], filters);
  const filterCount = countFilters(filters);
  const started = outcome.type !== 'empty';
  // Filters do nothing without a search, but one that is already on must never be out of sight.
  const showFilters = started || filterCount > 0;

  /** For buttons that disappear when pressed: moves keyboard and screen reader users to the answer. */
  function goTo(nextQuery: string, nextFilters: Filters) {
    change({ query: nextQuery, filters: nextFilters });
    scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }
  const setFilters = (next: Filters) => change({ query, filters: next });

  return (
    <div className="page">
      <header className={started ? 'top top-small' : 'top'}>
        <div className="width">
          <h1>{started ? 'Find the right company' : 'Find the right company, even if you type the name wrong'}</h1>
          {!started && <p>Search {companies.length} sample companies by name, old name or company number.</p>}
          <SearchBox
            query={query}
            onType={(typed) => {
              changeWhileTyping({ query: typed, filters });
              scrollTo(0, 0);
            }}
            onClear={() => change({ query: '', filters })}
          />
        </div>
      </header>

      {showFilters && (
        <div className="small-screen-filters width">
          <button type="button" className="button" onClick={() => setPanelOpen(true)}>
            {filterCount > 0 ? `Filters (${filterCount})` : 'Filters'}
          </button>
          <ActiveFilters filters={filters} onChange={(next) => goTo(query, next)} />
        </div>
      )}
      {panelOpen && (
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onClose={() => setPanelOpen(false)}
          closeText={
            outcome.type === 'results'
              ? `Show ${visible.length} ${visible.length === 1 ? 'company' : 'companies'}`
              : 'Done'
          }
        />
      )}

      <div className={showFilters ? 'columns columns-with-filters width' : 'columns width'}>
        {showFilters && (
          <aside className="side-filters" aria-label="Filters">
            <FilterFields filters={filters} onChange={setFilters} />
          </aside>
        )}
        <main>
          <Outcome
            headingRef={headingRef}
            query={query}
            outcome={outcome}
            filters={filters}
            sameNames={sameNames}
            visible={visible}
            hiddenCount={hiddenCount}
            onSearch={(next) => goTo(next, filters)}
            onSearchInState={(next, chosen) => goTo(next, { ...filters, states: [chosen] })}
            onClearFilters={() => goTo(query, NO_FILTERS)}
            onSeeAll={({ name, clearsFilters }) => goTo(name, clearsFilters ? NO_FILTERS : filters)}
          />
        </main>
      </div>

      <footer className="width">
        <p>All {companies.length} companies here are made up. This is a sample project, not an official register.</p>
      </footer>
    </div>
  );
}
