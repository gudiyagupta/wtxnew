import { useState } from 'react';
import type { UseCaseItem } from 'apps/ppd/types/ppd-services';

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const emptyDraft = (): UseCaseItem => ({
  id: makeId('usecase'),
  title: '',
  orderSize: '',
  productTypes: [],
  markets: [],
  description: '',
});

export const useUseCaseManager = (initialUseCases: UseCaseItem[] = []) => {
  const [useCases, setUseCases] = useState<UseCaseItem[]>(initialUseCases);
  const [draft, setDraft] = useState<UseCaseItem>(emptyDraft());
  const [error, setError] = useState('');

  const getDraftError = (value: UseCaseItem) => {
    switch (true) {
      case !value.title.trim():
      case !value.description.trim():
      case value.productTypes.length === 0:
        return 'Use case title, product types, and description are required.';
      default:
        return '';
    }
  };

  const handleChange = (field: keyof UseCaseItem, value: string | string[]) => {
    if (error) setError('');
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArray = (field: 'productTypes' | 'markets', value: string) => {
    if (error) setError('');
    setDraft((prev) => {
      const current = prev[field];
      const next = current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value];
      return { ...prev, [field]: next };
    });
  };

  const addUseCase = () => {
    const message = getDraftError(draft);
    if (message) {
      setError(message);
      return;
    }
    setUseCases((prev) => [
      ...prev,
      {
        ...draft,
        id: makeId('usecase'),
      },
    ]);
    setDraft(emptyDraft());
    setError('');
  };

  const removeUseCase = (id: string) => {
    setUseCases((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    useCases,
    draft,
    error,
    handleChange,
    toggleArray,
    addUseCase,
    removeUseCase,
  };
};
