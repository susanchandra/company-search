import { countFilters, toggleState, toggleStatus, type Filters } from '../filters/filters.ts';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

/** One tag for each filter that is on. Pressing it turns that filter off. */
export function ActiveFilters({ filters, onChange }: Props) {
  if (countFilters(filters) === 0) return null;
  const tags = [
    ...filters.states.map((state) => ({ text: state, without: toggleState(filters, state) })),
    ...filters.statuses.map((status) => ({ text: status, without: toggleStatus(filters, status) })),
  ];
  return (
    <ul className="tags" aria-label="Filters that are on">
      {tags.map(({ text, without }) => (
        <li key={text}>
          <button type="button" className="tag" aria-label={`Remove filter: ${text}`} onClick={() => onChange(without)}>
            {text}
            <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
