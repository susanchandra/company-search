import { STATES, STATUSES, type Company, type State, type Status } from './company.ts';

const HEADER = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr';

// Type (U or L), 5-digit industry, state, year, PTC (private) or PLC (public), 6-digit serial.
const NUMBER = /^[UL]\d{5}([A-Z]{2})(\d{4})(PTC|PLC)\d{6}$/;

/** Turns the CSV text into companies. Throws an error naming the line if any row is wrong. */
export function parseCompanies(csv: string): Company[] {
  const [header, ...lines] = csv.trimEnd().split(/\r?\n/);
  if (header !== HEADER) throw new Error(`Line 1: expected the columns ${HEADER}`);

  const seen = new Set<string>();
  return lines.map((line, i) => {
    const fail = (problem: string): never => {
      throw new Error(`Line ${i + 2}: ${problem}: ${line}`);
    };

    // The file has no quoted values. If one ever appears, stop instead of misreading it.
    const fields = line.split(',');
    if (line.includes('"') || fields.length !== 7) fail('expected 7 plain values');
    if (fields.some((field) => field !== field.trim())) fail('extra spaces around a value');
    const [number, name, oldName, state, incorporated, status, capital] = fields as [
      string, string, string, string, string, string, string,
    ];

    const parts = NUMBER.exec(number) ?? fail('company number has the wrong format');
    if (seen.has(number)) fail('company number is repeated');
    seen.add(number);

    if (!name) fail('name is blank');
    if (STATES[parts[1] as keyof typeof STATES] !== state) fail('state is unknown or does not match the company number');
    if (!isRealDate(incorporated)) fail('date is not a real YYYY-MM-DD date');
    if (!incorporated.startsWith(parts[2]!)) fail('year does not match the company number');
    if (name.endsWith('Private Limited') !== (parts[3] === 'PTC')) fail('company type does not match the company number');
    if (!STATUSES.includes(status as Status)) fail('status is unknown');
    if (!/^[1-9]\d*$/.test(capital)) fail('capital is not a whole number above zero');

    return {
      number,
      name,
      oldName: oldName || null,
      state: state as State,
      incorporated,
      status: status as Status,
      capital: Number(capital),
    };
  });
}

function isRealDate(text: string): boolean {
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) && text.length === 10;
}
