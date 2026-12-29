import type { Company, State } from '../data/company.ts';

/** Why a company matched, strongest first. Results are listed in this order. */
export const MATCH_KINDS = [
  'numberExact',
  'numberPart',
  'numberClose',
  'nameExact',
  'oldNameExact',
  'nameStarts',
  'oldNameStarts',
  'nameWords',
  'oldNameWords',
  'nameSimilar',
  'oldNameSimilar',
] as const;

export type MatchKind = (typeof MATCH_KINDS)[number];

export type SearchResult = {
  company: Company;
  kind: MatchKind;
};

export type SearchOutcome =
  /** Nothing typed. */
  | { type: 'empty' }
  /** Too little to search on, for example only "Private Limited". */
  | { type: 'needMore' }
  /** Far longer than any company name or number. */
  | { type: 'tooLong' }
  | { type: 'results'; results: SearchResult[] }
  /**
   * Nothing matched. `suggestions` holds up to 3 "Did you mean" names. `inState` is there when
   * the search would work without its state name, as in "yashodeep agro delhi".
   */
  | { type: 'noMatch'; suggestions: string[]; inState?: { name: string; state: State } };
