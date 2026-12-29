import type { SearchResult } from './types.ts';

/** The "why this matched" text shown on a result. */
export function matchLabel({ kind, company }: SearchResult): string {
  switch (kind) {
    case 'numberExact': return 'Company number';
    case 'numberPart': return 'Part of company number';
    case 'numberClose': return 'Company number, one character different';
    case 'nameExact': return 'Exact name';
    case 'nameStarts': return 'Current name';
    case 'nameWords': return 'Same main words';
    case 'nameSimilar': return 'Similar spelling';
    case 'oldNameExact':
    case 'oldNameStarts':
    case 'oldNameWords': return `Old name: ${company.oldName}`;
    case 'oldNameSimilar': return `Similar to old name: ${company.oldName}`;
  }
}
