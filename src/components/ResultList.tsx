import type { Status } from '../data/company.ts';
import { formatCapital, formatDate } from '../format/format.ts';
import type { CompareField, NameGroup } from '../lookalikes/lookalikes.ts';
import { oldNameLabel } from '../search/explain.ts';
import type { SearchResult } from '../search/types.ts';

const STATUS_COLOURS: Record<Status, string> = {
  Active: 'label-green',
  'Under Liquidation': 'label-amber',
  'Strike Off': 'label-red',
  Amalgamated: 'label-grey',
};

export type SeeAll = NonNullable<NameGroup['seeAll']>;

type Props = {
  groups: NameGroup[];
  onSeeAll: (seeAll: SeeAll) => void;
};

export function ResultList({ groups, onSeeAll }: Props) {
  return (
    <div className="results">
      <div className="company column-names" aria-hidden="true">
        <span className="name">Company</span>
        <span className="state">State</span>
        <span className="date">Incorporated</span>
        <span className="status">Status</span>
        <span className="capital">Paid-up capital</span>
      </div>
      {groups.map(({ key, warning, compare, shown, seeAll }) => (
        <section key={key} className={warning ? 'same-name' : undefined}>
          {warning && (
            <div className="warning">
              <p>{warning}</p>
              {seeAll && (
                <button type="button" className="button" onClick={() => onSeeAll(seeAll)}>
                  {seeAll.clearsFilters ? `Clear filters and see all ${seeAll.total}` : `See all ${seeAll.total}`}
                </button>
              )}
            </div>
          )}
          <ul>
            {shown.map((result) => (
              <CompanyRow key={result.company.number} result={result} compare={compare} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function CompanyRow({ result, compare }: { result: SearchResult; compare: CompareField[] }) {
  const { company } = result;
  const label = oldNameLabel(result);
  const mark = (field: CompareField) => (compare.includes(field) ? 'differs' : undefined);
  return (
    <li className="company">
      <h3 className="name">{company.name}</h3>
      {label && <span className="why">{label}</span>}
      <span className="facts">
        <span className="state"><Hidden>State: </Hidden><span className={mark('state')}>{company.state}</span></span>
        <span className="date">
          <Hidden>Incorporated: </Hidden><span className={mark('date')}>{formatDate(company.incorporated)}</span>
        </span>
        <span className="status">
          <Hidden>Status: </Hidden>
          <span className={mark('status')}>
            <span className={`label ${STATUS_COLOURS[company.status]}`}>{company.status}</span>
          </span>
        </span>
      </span>
      <span className="number"><Hidden>Company number: </Hidden>{company.number}</span>
      <span className="capital"><span className="field-name">Paid-up capital </span>{formatCapital(company.capital)}</span>
      {company.oldName && !label && <span className="old-name">Old name: {company.oldName}</span>}
    </li>
  );
}

const Hidden = ({ children }: { children: string }) => <span className="visually-hidden">{children}</span>;
