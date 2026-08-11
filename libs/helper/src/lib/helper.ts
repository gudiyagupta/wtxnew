import algoliasearch from 'algoliasearch';

export function helper(): string {
  return 'helper';
}

export const PAGE_TITLE = 'World TradeX - The Future of Food';

export const algolia = algoliasearch('3F1EKTQZV9', 'd53537a2c2ad07b694530cf08f59dc9b');

export const isOwner = (role: string) => role === 'OWNER';
export const isEditor = (role: string) => role === 'EDITOR';
export const isViewer = (role: string) => role === 'VIEWER';

export const formatUnit = (unit: string | undefined | null): string => {
  if (!unit) return '';
  return unit.replace(/_/g, ' ');
};

export interface FormatLabelOptions {
  titleCase?: boolean;
  acronyms?: readonly string[];
}

export const formatLabel = (
  value: string | undefined | null,
  { titleCase = true, acronyms = [] }: FormatLabelOptions = {}
): string => {
  if (!value) return '';

  const text = String(value)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text || !titleCase) return text;

  const upper = new Set(acronyms.map((a) => a.toUpperCase()));

  return text
    .split(' ')
    .map((word) =>
      upper.has(word.toUpperCase())
        ? word.toUpperCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(' ');
};

export const UNIT_OPTIONS = [
  { value: 'Kilograms', label: 'Kilograms' },
  { value: 'Metric_Tons', label: 'Metric Tons' },
  { value: 'Short_Tons_US', label: 'Short Tons (US)' },
  { value: 'Long_Tons_UK_Commonwealth', label: 'Long Tons (UK/Commonwealth)' },
  { value: 'Hundredweight', label: 'Hundredweight' },
  { value: 'Pounds', label: 'Pounds' },
  { value: 'Litres', label: 'Litres' },
  { value: 'Gallons', label: 'Gallons' },
  { value: 'Kilolitres', label: 'Kilolitres' },
  { value: 'Barrels', label: 'Barrels' },
  { value: 'Generic_Units', label: 'Generic Units' },
  { value: 'Pieces', label: 'Pieces' },
  { value: 'Packages', label: 'Packages' },
  { value: 'Metres', label: 'Metres' },
  { value: 'Centimetres', label: 'Centimetres' },
  { value: 'Feet', label: 'Feet' },
  { value: 'head', label: 'Head' },
] as const;

// Validates a unit string against UNIT_OPTIONS — the single source of truth for
// the values the backend UnitTypeEnum accepts. A matching value is returned in
// its canonical casing; anything else (legacy values like "kg"/"tons", empty,
// or unknown) returns '' so the required-field validation re-prompts the user
// for a valid unit instead of the mutation failing with a BAD_USER_INPUT enum
// error. Matching is case-insensitive.
export const normalizeUnitType = (unit: string | undefined | null): string => {
  if (!unit) return '';
  const value = String(unit).trim();
  if (!value) return '';
  const match = UNIT_OPTIONS.find(
    (option) => option.value.toLowerCase() === value.toLowerCase()
  );
  return match ? match.value : '';
};