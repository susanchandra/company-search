import { expect } from 'vitest';
import type { Company } from '../src/data/company.ts';
import data from '../src/data/companies.json';
import { createSearch } from '../src/search/search.ts';
import type { SearchResult } from '../src/search/types.ts';

export const companies = data as Company[];
export const search = createSearch(companies);

/** Searches and expects results, not a message. */
export function find(query: string): SearchResult[] {
  const outcome = search(query);
  if (outcome.type !== 'results') return expect.fail(`"${query}" gave "${outcome.type}", not results`);
  return outcome.results;
}

export const numbers = (results: SearchResult[]) => results.map((r) => r.company.number);
export const names = (results: SearchResult[]) => results.map((r) => r.company.name);
