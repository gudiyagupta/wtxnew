'use client';
// SCREEN 2
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
// custom
import TableHeader from 'apps/buyer/components/table-header/TableHeader';
import ShippingRatesModal from 'apps/buyer/components/modal/shiping-rate-modal';
import useShipment from '../useShipment';
// css
import './shipment.css';
import ComplianceModal from 'apps/buyer/components/modal/ComplianceModal';

const ChooseShipment = () => {
  const router = useRouter();
  const { fedExLogo, DHLlogo, UPSLogo } = useShipment();

  const [loading, setLoading] = useState<boolean>(false);
  const [selectedPoOptions, setSelectedPoOptions] = useState<any>({});
  const [showRatesModal, setShowRatesModal] = useState<boolean>(false);
  const [showRegularitiesModal, setShowRegularitiesModal] =
    useState<boolean>(false);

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
        logo: fedExLogo?.src,
      },
      {
        id: 2,
        days: '4 - 5 Days',
        company: 'DHL',
        price: '$370',
        logo: DHLlogo?.src,
      },
      {
        id: 3,
        days: '1 - 2 Days',
        company: 'UPS',
        price: '$395',
        logo: UPSLogo?.src,
      },
    ],
  };
  const subPOList = [subPOData, subPOData, subPOData];

  // Check if all subPOs are selected
  const allSelected = Object.values(selectedPoOptions).every(
    (subPO: any) => subPO.isSelected
  );

  // Handle selection toggling
  const handleToggleSelect = (subPoIndex: number, option: any) => {
    setSelectedPoOptions((prevState: any) => {
      const isCurrentlySelected =
        prevState[subPoIndex]?.company === option.company;

      return {
        ...prevState,
        [subPoIndex]: {
          ...prevState[subPoIndex],
          isSelected: !isCurrentlySelected, // Toggle selection
          company: isCurrentlySelected ? null : option.company, // Update company
          days: isCurrentlySelected ? null : option.days, // Include days
          price: isCurrentlySelected ? null : option.price, // Include price
        },
      };
    });
  };

  const handlecloseModal = () => {
    setShowRegularitiesModal(false);
  };

  useEffect(() => {
    if (Object.keys(selectedPoOptions).length === 0) {
      const initialOptions = subPOList.reduce(
        (acc: any, subPo, index: number) => {
          acc[index] = {
            subPoId: subPo?.id,
            deliveryAddress: subPo?.deliveryAddress,
            pickupAddress: subPo?.pickupAddress,
            isSelected: false,
            company: null,
          };
          return acc;
        },
        {}
      );
      setSelectedPoOptions(initialOptions);
    }
  }, [subPOList]);

  return (
    <>
      <div className="container">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container mt-2"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{
                fontSize: '25px',
                marginRight: '10px',
                color: '010101',
              }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0 ">Choose Shipment Option</h5>
          </div>
        </div>
        <div className="">
          <div className="d-flex justify-content-end mt-7">
            <button
              className="btn btn-primary"
              onClick={() =>
                (window.location.href = '/app/rfq/raise-rfq-transx')
              }
            >
              View customized shipping options
            </button>
          </div>
          <div>
            <TableHeader
              dropdown={true}
              statusOptions={['recommended', 'fastest']}
              //   handleChange={(e: any) => setSelectFilter(e.target.value)}
            />
          </div>
        </div>
        {subPOList?.map((item: any, index: number) => {
          return (
            <>
              <div className="container-1 my-10">
                <h2>SUB PO# {index + 1}</h2>
                <p>{item?.deliveryAddress}</p>
                <p>{item?.pickupAddress}</p>

                <div className="options">
                  {item?.options?.map((option: any, OptionIndex: number) => (
                    <>
                      <div className="d-flex flex-row justify-content-between">
                        <div key={OptionIndex} className="option">
                          {/* Option Content */}
                          <div className="option-content">
                            <span className="days">{option?.days}</span>
                            <img
                              src={option?.logo}
                              alt={option?.company}
                              className="logo"
                            />
                            <div className="buttons-1">
                              <button
                                className="btn-secondary-2"
                                title="View Rates"
                                onClick={() => setShowRatesModal(true)}
                              >
                                View Rates
                              </button>
                              <button
                                className="btn-secondary-2"
                                title="View Regularities"
                                onClick={() => setShowRegularitiesModal(true)}
                              >
                                View Regularities
                              </button>
                            </div>
                            <span className="price">{option?.price}</span>
                          </div>
                        </div>
                        <div className="checkbox-container">
                          <input
                            type="checkbox"
                            id={`subpo${index + 1}-option${option.id}`}
                            checked={
                              selectedPoOptions?.[index]?.company ===
                              option.company
                            }
                            onChange={() => handleToggleSelect(index, option)}
                          />
                          <label
                            htmlFor={`subpo${index + 1}-option${option.id}`}
                          >
                            {selectedPoOptions?.[index]?.company ===
                            option.company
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
        <div key={1} className="mt-5 d-flex justify-content-center mb-4">
          <button
            className={`btn btn-dark-info`}
            // type="submit"
            disabled={!allSelected || loading}
            onClick={() => {
              // console.log('selectedPoOptions ', selectedPoOptions);
              window.location.href =
                '/app/rfq/shipment-option/confirm-shipment';
            }}
          >
            {!loading ? (
              'Proceed to Confirm Shipment'
            ) : (
              <>
                <span
                  className="spinner-border spinner-border-sm loader-btn"
                  role="status"
                  aria-hidden="true"
                ></span>
                <span className="sr-only">Loading...</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* rates breakdown */}
      {showRatesModal && (
        <ShippingRatesModal handleClose={() => setShowRatesModal(false)} />
      )}
      <ComplianceModal
        isOpen={showRegularitiesModal}
        onClose={handlecloseModal}
      />
    </>
  );
};

export default ChooseShipment;
