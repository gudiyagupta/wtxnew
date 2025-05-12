const useOrder = () => {
  // product details value card
  const OrderValueCard = (label: string, value: any) => {
    return (
      <div className="row">
        <div className="col-5">{label}:</div>
        <div className="col-5">{value ? value : 'N/A'}</div>
      </div>
    );
  };

  return { OrderValueCard };
};

export default useOrder;
