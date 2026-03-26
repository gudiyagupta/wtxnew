interface FormattedStatusTextProps {
  value?: string | null;
  fallback?: string;
  removeWords?: string[];
}

const toTitleCase = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

export const formatStatusText = (
  value?: string | null,
  removeWords: string[] = ['SELLER']
) => {
  if (!value) {
    return '';
  }

  const wordsToRemove = new Set(removeWords.map((word) => word.toUpperCase()));

  return value
    .split('_')
    .map((segment) => segment.trim())
    .filter(Boolean)
    .filter((segment) => !wordsToRemove.has(segment.toUpperCase()))
    .map(toTitleCase)
    .join(' ')
    .trim();
};

const FormattedStatusText = ({
  value,
  fallback = 'Recent',
  removeWords = ['SELLER'],
}: FormattedStatusTextProps) => {
  const formattedValue = formatStatusText(value, removeWords);
  return <>{formattedValue || fallback}</>;
};

export default FormattedStatusText;
