import { useLayoutEffect, useRef } from 'react';
import { countFilters, NO_FILTERS, type Filters } from '../filters/filters.ts';
import { FilterFields } from './FilterFields.tsx';

type Props = {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onClose: () => void;
  closeText: string;
};

/** The filters on phones and tablets. The browser's own dialog handles Escape and keyboard focus. */
export function FilterPanel({ filters, onChange, onClose, closeText }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    // Closing it before it leaves the page puts the keyboard focus back on the Filters button.
    return () => panel.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="panel"
      aria-label="Filters"
      onClose={() => dialog.current?.open === false && onClose()}
      // A press on the dialog itself, not on its content, is a press outside the panel.
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="panel-content">
        <div className="panel-fields">
          <FilterFields filters={filters} onChange={onChange} />
        </div>
        <div className="panel-actions">
          <button type="button" className="button" disabled={countFilters(filters) === 0} onClick={() => onChange(NO_FILTERS)}>
            Clear
          </button>
          <button type="button" className="button button-main" onClick={() => dialog.current?.close()}>
            {closeText}
          </button>
        </div>
      </div>
    </dialog>
  );
}
