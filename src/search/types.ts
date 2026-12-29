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
  /** No letters or digits, for example "!!!". */
  | { type: 'onlySymbols' }
  /** Only letters we cannot search for, for example Hindi. */
  | { type: 'notEnglish' }
  /** Too little to search on, for example only "Private Limited". */
  | { type: 'needMore' }
  /** Far longer than any company name or number. */
  | { type: 'tooLong' }
  /** `corrected` is what we searched for, and is there only if we fixed a spelling mistake. */
  | { type: 'results'; results: SearchResult[]; corrected?: string }
  /**
   * Nothing matched. `suggestions` holds up to 3 "Did you mean" names. `inState` is there when
   * the search would work without its state name, as in "yashodeep agro delhi".
   */
  | { type: 'noMatch'; suggestions: string[]; inState?: { name: string; state: State } };
