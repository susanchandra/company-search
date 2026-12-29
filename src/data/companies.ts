import type { Company } from './company.ts';
import data from './companies.json';

/** Already checked by scripts/build-data.ts. */
export const companies = data as Company[];
