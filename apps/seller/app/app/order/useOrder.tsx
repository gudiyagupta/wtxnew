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
    cancelled: 'CANCELLED',
    'payment initiated': 'PAYMENT_INITIATED',
    'payment failed': 'PAYMENT_FAILED',
  };

  // filter value of dropdown to send in api
  const getfilterValue = (value: string) => {
    return filterArr[value] || 'N/A';
  };

  // product details value card
  const OrderValueCard = (label: string, value: any) => {
    return (
      <div className="row">
        <div className="col-4">{label}:</div>
        <div className="col-8">{value ? value : 'N/A'}</div>
      </div>
    );
  };

  return { getfilterValue, OrderValueCard };
};

export default useOrder;
