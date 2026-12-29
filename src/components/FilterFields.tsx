import { STATES, STATUSES } from '../data/company.ts';
import { toggleState, toggleStatus, type Filters } from '../filters/filters.ts';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function FilterFields({ filters, onChange }: Props) {
  return (
    <>
      <fieldset>
        <legend>State</legend>
        {Object.values(STATES).map((state) => (
          <label key={state} className="check">
            <input
              type="checkbox"
              checked={filters.states.includes(state)}
              onChange={() => onChange(toggleState(filters, state))}
            />
            {state}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Status</legend>
        {STATUSES.map((status) => (
          <label key={status} className="check">
            <input
              type="checkbox"
              checked={filters.statuses.includes(status)}
              onChange={() => onChange(toggleStatus(filters, status))}
            />
            {status}
          </label>
        ))}
      </fieldset>
    </>
  );
}
