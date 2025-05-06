interface OptionType {
  value: string;
  label: string;
}
interface statusType  {
  value: boolean;
  label: string;
}
const useRfq = () => {
  const postedOnOptions = [
    { value: 'today', label: 'Today' },
    { value: 'this_week', label: 'This Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'custom', label: 'Custom' },
  ];

  const options: OptionType[] = [
    { value: 'NEW_TO_OLD', label: 'Latest To Oldest' },
    { value: 'OLD_TO_NEW', label: 'Oldest To Latest' },
  ];

  const typeOptions: OptionType[] = [
    { value: 'Open', label: 'Open RFQ' },
    { value: 'Invited', label: 'Invited RFQ' },
  ];

  const statusOptions: statusType[] = [
    { value: true, label: 'Active' },
    { value: false, label: 'Expired' },
  ];
    
  const updateTypeOptions: OptionType[] = [
    { value: 'New_Quote_Received', label: 'New Quotes Received' },
    { value: 'Quote_Updated', label: 'Quote Updated' },
  ];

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

  return {
    postedOnOptions,
    options,
    typeOptions,
    statusOptions,
    updateTypeOptions,
    getCreatedFor,
  };
};

export default useRfq;
