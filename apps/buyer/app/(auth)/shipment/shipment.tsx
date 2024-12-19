'use client';
import React, { useState } from 'react';
import './shipment.css';
import TableHeader from 'apps/buyer/components/table-header/TableHeader';

const Shipment = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [loading, setLoading] = useState(false);
  const subPOData = {
    id: '01',
    deliveryAddress:
      'Delivery Address: Address line 1, Address line 2, Province/State, City, Country, Postal Code',
    pickupAddress:
      'Pickup Address: Address line 1, Address line 2, Province/State, City, Country, Postal Code',
    options: [
      {
        id: 1,
        days: '3 - 4 Days',
        company: 'FedEx',
        price: '$450',
        logo: '/data/shipment2.svg',
      },
      {
        id: 2,
        days: '4 - 5 Days',
        company: 'DHL',
        price: '$370',
        logo: '/data/shipment1.svg',
      },
      {
        id: 3,
        days: '1 - 2 Days',
        company: 'UPS',
        price: '$395',
        logo: '/data/shipment3.svg',
      },
    ],
  };

  const handleSelect = (optionId: any) => {
    setSelectedOption(optionId);
  };

  return (
    <>
      <div className="container">
        <TableHeader
          dropdown={true}
          statusOptions={['recommended', 'fastest']}
          //   handleChange={(e: any) => setSelectFilter(e.target.value)}
        />
        <div className="d-flex justify-content-end">
          <button className="btn btn-primary">
            View customized shipping options
          </button>
        </div>
        {[1, 2, 3]?.map((item: any, index: number) => {
          return (
            <>
              <div className="container-1 my-10">
                <h2>SUB PO# {index+1}</h2>
                <p>{subPOData.deliveryAddress}</p>
                <p>{subPOData.pickupAddress}</p>

                <div className="options">
                  {subPOData?.options?.map((option) => (
                    <>
                      <div className="d-flex flex-row justify-content-between">
                        <div key={option.id} className="option">
                          {/* Option Content */}
                          <div className="option-content">
                            <span className="days">{option.days}</span>
                            <img
                              src={option.logo}
                              alt={option.company}
                              className="logo"
                            />
                            <div className="buttons-1">
                              <button
                                className="btn-secondary-2"
                                title="View Rates"
                              >
                                View Rat...
                              </button>
                              <button
                                className="btn-secondary-2"
                                title="View Regularities"
                              >
                                View Reg...
                              </button>
                            </div>
                            <span className="price">{option.price}</span>
                          </div>
                        </div>
                        <div className="checkbox-container">
                          <input
                            type="checkbox"
                            id={`option-${option.id}`}
                            checked={selectedOption === option.id}
                            onChange={() => handleSelect(option.id)}
                          />
                          <label htmlFor={`option-${option.id}`}>
                            {selectedOption === option.id
                              ? 'Selected'
                              : 'Select'}
                          </label>
                        </div>
                      </div>
                    </>
                  ))}
                </div>
              </div>
            </>
          );
        })}
             <div className="mt-5 d-flex justify-content-center mb-4">
                  <button
                    className={`btn-filled `}
                    // type="submit"
                    disabled={loading }
                    onClick={()=>{
                      window.location.href="/confirmShipment"
                    }}
                  >
                    {!loading ? (
                      'Proceed to Confirm Shioment'
                    ) : (
                      <>
                        <span
                          className="spinner-border spinner-border-sm loader-btn"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        <span className="sr-only"> Loading...</span>
                      </>
                    )}
                  </button>
                </div>
      </div>
    </>
  );
};

export default Shipment;
