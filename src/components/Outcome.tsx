import type { ReactNode, Ref } from 'react';
import type { Company, State } from '../data/company.ts';
import type { Filters } from '../filters/filters.ts';
import { groupByName } from '../lookalikes/lookalikes.ts';
import { noteAbove } from '../search/explain.ts';
import type { SearchOutcome, SearchResult } from '../search/types.ts';
import { SearchIcon } from './SearchIcon.tsx';
import { ResultList, type SeeAll } from './ResultList.tsx';

const EXAMPLES = [
  { what: 'A misspelt name', query: 'vasundhara steel' },
  { what: 'An old name', query: 'Everline Foods' },
  { what: 'A company number', query: 'U84481UP1999PTC159184' },
  { what: 'A name shared by 4 companies', query: 'Yashodeep Agro Private Limited' },
];

type Props = {
  headingRef: Ref<HTMLHeadingElement>;
  query: string;
  outcome: SearchOutcome;
  filters: Filters;
  sameNames: Map<string, Company[]>;
  /** The results left after filtering. */
  visible: SearchResult[];
  hiddenCount: number;
  onSearch: (query: string) => void;
  onSearchInState: (query: string, state: State) => void;
  onClearFilters: () => void;
  onSeeAll: (seeAll: SeeAll) => void;
};

/** Everything under the search box: the starting screen, the results, or what to do next. */
export function Outcome(props: Props) {
  const { headingRef, query, outcome } = props;
  const above = noteAbove(outcome, query);
  const { heading, note, body } = describe(props);
  return (
    <>
      {/* Screen readers read this part out whenever it changes. */}
      <div role="status" className="answer">
        {above && <p className="note-above">{above}</p>}
        <h2 ref={headingRef} tabIndex={-1}>{heading}</h2>
        {note && <p>{note}</p>}
      </div>
      <div className={`outcome outcome-${outcome.type}`}>{body}</div>
    </>
  );
}

function describe(props: Props): { heading: string; note?: string; body?: ReactNode } {
  const { query, outcome, onSearch, onSearchInState } = props;
  switch (outcome.type) {
    case 'empty':
      return {
        heading: 'Try an example',
        body: (
          <ul className="examples">
            {EXAMPLES.map((example) => (
              <li key={example.query}>
                <button type="button" className="example" onClick={() => onSearch(example.query)}>
                  <span>{example.what}</span>
                  <strong>{example.query}</strong>
                  <SearchIcon />
                </button>
              </li>
            ))}
          </ul>
        ),
      };

    case 'onlySymbols':
      return {
        heading: 'Type a name or number',
        note: 'Symbols alone cannot be searched. Type a company name, an old name or a company number.',
      };

    case 'notEnglish':
      return {
        heading: 'Please type the name in English letters',
        note: 'All the company names here are in English letters, for example “Yashodeep Agro”.',
      };

    case 'needMore':
      return {
        heading: 'Type a little more',
        note: 'This is too short, or is part of hundreds of company names. Add the first word of the name, or at least 4 characters of the company number.',
      };

    case 'tooLong':
      return {
        heading: 'This search is too long',
        note: 'Type only the company name or the company number.',
      };

    case 'noMatch':
      return {
        heading: `Nothing matched “${query.trim()}”`,
        body: (
          <>
            {outcome.inState && (
              <InStateButton name={outcome.inState.name} state={outcome.inState.state} onSearch={onSearchInState} />
            )}
            {outcome.suggestions.length > 0 && (
              <>
                <p>Did you mean:</p>
                <ul className="suggestions">
                  {outcome.suggestions.map((name) => (
                    <li key={name}>
                      <button type="button" className="button" onClick={() => onSearch(name)}>{name}</button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p>What to try next:</p>
            <ul className="tips">
              <li>Search by name or number only. To narrow by state, use the filter.</li>
              <li>Check the spelling, or type only the first word of the name.</li>
              <li>If you have the company number, search for that.</li>
            </ul>
          </>
        ),
      };

    case 'results':
      return describeResults(props, outcome.results);
  }
}

function describeResults(props: Props, results: SearchResult[]) {
  const { visible, hiddenCount, filters, sameNames, onClearFilters, onSeeAll } = props;
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const list = visible.length > 0 && (
    <ResultList groups={groupByName(results, filters, sameNames)} onSeeAll={onSeeAll} />
  );
  if (hiddenCount === 0) return { heading: `${count(visible.length, 'company', 'companies')} found`, body: list };

  const matches = visible.length > 0 ? count(hiddenCount, 'more match is', 'more matches are') : count(hiddenCount, 'match is', 'matches are');
  return {
    heading: visible.length > 0 ? `${count(visible.length, 'company', 'companies')} shown` : 'Your filters are hiding every match',
    note: `${matches} hidden by your filters.`,
    body: (
      <>
        <button type="button" className="button" onClick={onClearFilters}>Clear filters</button>
        {list}
      </>
    ),
  };
}

function InStateButton({ name, state, onSearch }: { name: string; state: State; onSearch: Props['onSearchInState'] }) {
  return (
    <button type="button" className="button button-main" onClick={() => onSearch(name, state)}>
      Search {name} in {state}
    </button>
  );
}
