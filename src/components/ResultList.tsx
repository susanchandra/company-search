import type { Company, Status } from '../data/company.ts';
import { formatCapital, formatDate } from '../format/format.ts';
import type { CompareField, NameGroup } from '../lookalikes/lookalikes.ts';

const STATUS_COLOURS: Record<Status, string> = {
  Active: 'label-green',
  'Under Liquidation': 'label-amber',
  'Strike Off': 'label-red',
  Amalgamated: 'label-grey',
};

type Props = {
  groups: NameGroup[];
  /** Why a company matched, by company number, for those that need it. */
  labels: Map<string, string>;
};

export function ResultList({ groups, labels }: Props) {
  return (
    <div className="results">
      <div className="company column-names" aria-hidden="true">
        <span className="name">Company</span>
        <span className="state">State</span>
        <span className="date">Incorporated</span>
        <span className="status">Status</span>
        <span className="capital">Paid-up capital</span>
      </div>
      {groups.map(({ key, warning, compare, shown }) => (
        <section key={key} className={warning ? 'same-name' : undefined}>
          {warning && <p className="warning">{warning}</p>}
          <ul>
            {shown.map(({ company }) => (
              <CompanyRow key={company.number} company={company} compare={compare} label={labels.get(company.number)} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

type RowProps = { company: Company; compare: CompareField[]; label: string | undefined };

function CompanyRow({ company, compare, label }: RowProps) {
  const mark = (field: CompareField) => (compare.includes(field) ? 'differs' : undefined);
  const labelIsOldName = label !== undefined && label !== 'Current name';
  return (
    <li className="company">
      <h3 className="name">{company.name}</h3>
      {label && <span className="why">{label}</span>}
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
      <span className="number"><Hidden>Company number: </Hidden>{company.number}</span>
      <span className="capital"><span className="field-name">Paid-up capital </span>{formatCapital(company.capital)}</span>
      {company.oldName && !labelIsOldName && <span className="old-name">Old name: {company.oldName}</span>}
    </li>
  );
}

const Hidden = ({ children }: { children: string }) => <span className="visually-hidden">{children}</span>;
