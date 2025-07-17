'use client';
import toast, { Toaster } from 'react-hot-toast';

interface CounterProps {
  count: number;
  setCount: any;
  ProductID: string;
  price: any;
  setItemTotal: any;
  disabled?: boolean;
  disableIncrement?: boolean;
  disableDecrement?: boolean;
  minQuantity?: any;
  unitType?: string;
  readOnly?: boolean;
}

const Counter = ({
  count,
  setCount,
  ProductID,
  price,
  setItemTotal,
  disabled = false,
  disableIncrement = false,
  disableDecrement = false,
  minQuantity = 0,
  unitType = 'Unit',
  readOnly = true,
}: any) => {
  const handleIncrement = () => {
    const newCount = count + 1;
    setCount(newCount);
    localStorage.setItem('itemUnit', newCount.toString());
  };

  const handleDecrement = () => {
    if (count > minQuantity) {
      const newCount = count - 1;
      setCount(newCount);
      localStorage.setItem('itemUnit', newCount.toString());
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // const value = Number(e.target.value);
    // setCount(value);
    const newValue = e.target.value;
    setCount(newValue === '' ? '' : parseInt(newValue, 10)); // set '' to avoid 0 on empty
    localStorage.setItem('itemUnit', newValue.toString());
  };

  // const handleBlur = () => {
  //   if (count < minQuantity) {
  //     toast.error(`Minimum order quantity is ${minQuantity} ${unitType}`);
  //     setCount(minQuantity);
  //   }
  // };
  const handleBlur = () => {
    if (typeof count === 'string') {
      const num = parseInt(count, 10);
      if (isNaN(num) || num < minQuantity) {
        toast.error(`Minimum order quantity is ${minQuantity} ${unitType}`);
        setCount(minQuantity);
      } else {
        setCount(num);
      }
    }
  };

  return (
    <>
      <div>
        <div className="input-group input-spinner">
          <input
            className="button-minus btn btn-sm"
            type="button"
            value="-"
            onClick={handleDecrement}
            disabled={disabled || minQuantity === count}
          />
          <input
            className="text-center mx-2 counter-value rounded-0 border"
            type="number"
            // value={count}
            value={count || ''} // avoid showing "0" as default if undesired
            onChange={handleInputChange}
            onBlur={handleBlur}
            min={minQuantity}
            // disabled={readOnly}
          />
          <input
            className="button-plus btn btn-sm"
            type="button"
            value="+"
            onClick={handleIncrement}
            disabled={disabled || disableIncrement}
          />
        </div>
      </div>
      <Toaster />
    </>
  );
};

export default Counter;
