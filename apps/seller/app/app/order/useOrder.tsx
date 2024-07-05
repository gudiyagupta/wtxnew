const useOrder = () => {
  const filterArr: { [key: string]: string } = {
    open: 'OPEN',
    'ready for pickup seller': 'READY_FOR_PICKUP_SELLER',
    'in transit ppd': 'IN_TRANSIT_PPD',
    'in transit': 'IN_TRANSIT',
    processing: 'PROCESSING',
    'ready for pickup ppd': 'READY_FOR_PICKUP_PPD',
    delivered: 'DELIVERED',
    returned: 'RETURNED',
    cancelled: 'CANCELLED'
  };

  // filter value of dropdown to send in api
  const getfilterValue = (value: string) => {
    return filterArr[value] || 'OPEN';
  };
  return { getfilterValue };
};

export default useOrder;
