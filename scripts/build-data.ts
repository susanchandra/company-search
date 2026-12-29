// Turns data/companies.csv into src/data/companies.json. Stops if any row is wrong.
import { readFileSync, writeFileSync } from 'node:fs';
import { parseCompanies } from '../src/data/parseCompanies.ts';

const csv = readFileSync(new URL('../data/companies.csv', import.meta.url), 'utf8');
const companies = parseCompanies(csv);
writeFileSync(new URL('../src/data/companies.json', import.meta.url), JSON.stringify(companies));
console.log(`Checked and saved ${companies.length} companies.`);
