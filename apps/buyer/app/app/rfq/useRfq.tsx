const useRfq = () => {
  const getCreatedFor = (tabType: string): string => {
    switch (tabType) {
      case 'Seller':
        return 'Seller';
      case 'PPD':
        return 'PPD';
      case 'TransX':
        return 'Transx';
      default:
        return '';
    }
  };

  return { getCreatedFor };
};

export default useRfq;
