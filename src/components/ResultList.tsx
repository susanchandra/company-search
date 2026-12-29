import type { Company, Status } from '../data/company.ts';
import { formatCapital, formatDate } from '../format/format.ts';
import { nameKey } from '../search/normalise.ts';
import type { SearchResult } from '../search/types.ts';

const STATUS_COLOURS: Record<Status, string> = {
  Active: 'label-green',
  'Under Liquidation': 'label-amber',
  'Strike Off': 'label-red',
  Amalgamated: 'label-grey',
};

export function ResultList({ results }: { results: SearchResult[] }) {
  return (
    <div className="results">
      <div className="company column-names" aria-hidden="true">
        <span className="name">Company</span>
        <span className="state">State</span>
        <span className="date">Incorporated</span>
        <span className="status">Status</span>
        <span className="capital">Paid-up capital</span>
      </div>
      {groupSameNames(results).map((group) => (
        <ul key={group[0]!.number} className={group.length > 1 ? 'same-name' : undefined}>
          {group.map((company) => <CompanyRow key={company.number} company={company} />)}
        </ul>
      ))}
    </div>
  );
}

/** Puts neighbours that share a name in one group. The search already sorts them side by side. */
function groupSameNames(results: SearchResult[]): Company[][] {
  const groups: Company[][] = [];
  for (const { company } of results) {
    const last = groups.at(-1);
    if (last && nameKey(last[0]!.name) === nameKey(company.name)) last.push(company);
    else groups.push([company]);
  }
  return groups;
}

function CompanyRow({ company }: { company: Company }) {
  return (
    <li className="company">
      <h3 className="name">{company.name}</h3>
      <span className="state"><Hidden>State: </Hidden>{company.state}</span>
      <span className="date"><Hidden>Incorporated: </Hidden>{formatDate(company.incorporated)}</span>
      <span className="status">
        <Hidden>Status: </Hidden>
        <span className={`label ${STATUS_COLOURS[company.status]}`}>{company.status}</span>
      </span>
      <span className="number"><Hidden>Company number: </Hidden>{company.number}</span>
      <span className="capital"><span className="field-name">Paid-up capital </span>{formatCapital(company.capital)}</span>
      {company.oldName && <span className="old-name">Old name: {company.oldName}</span>}
    </li>
  );
}

const Hidden = ({ children }: { children: string }) => <span className="visually-hidden">{children}</span>;
