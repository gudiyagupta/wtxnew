'use client';
// SCREEN 2
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useQuery } from '@apollo/client';
// custom
import TableHeader from 'apps/buyer/components/table-header/TableHeader';
import ShippingRatesModal from 'apps/buyer/components/modal/shiping-rate-modal';
import useShipment from '../useShipment';
import { formatDate, formattedAddress } from 'apps/buyer/utils/functions';
import { Spinner } from '@wtx/shared/ui';
// api
import { GET_RATES_API } from 'apps/buyer/graphql/queries/shipment';
// css
import './shipment.css';
import ComplianceModal from 'apps/buyer/components/modal/ComplianceModal';

// Screen 2
const ChooseShipment = () => {
  const router = useRouter();
  const { fedExLogo, DHLlogo, UPSLogo } = useShipment();
  const { chooseShipmentData } = useSelector((state: any) => state);
  const [ratesDataList, setRatesDataList] = useState<any>([]);

  // const
  const { loading: ratesDataLoading, data: ratesData } = useQuery(
    GET_RATES_API,
    {
      variables: {
        input: {
          ppdPoId: chooseShipmentData?.poId,
          // serviceType: null,
          // sortBy: null,
        },
      },
      skip: !chooseShipmentData?.poId, // Skip the query if Id is not present
    }
  );

  useEffect(() => {
    if (ratesData?.getRates?.data) {
      console.log(ratesData?.getRates?.data);
      setRatesDataList(ratesData?.getRates?.data);
    }
  }, [ratesData?.getRates?.data]);

  const [loading, setLoading] = useState<boolean>(false);
  const [selectedPoOptions, setSelectedPoOptions] = useState<any>({});
  const [showRatesModal, setShowRatesModal] = useState<any>({
    show: false,
    data: null,
  });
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
    <Spinner show={ratesDataLoading}>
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
        {ratesDataList?.length > 0 &&
          ratesDataList?.map((item: any, index: number) => {
            return (
              <>
                <div className="container-1 my-10">
                  <h2>SUB PO : #{index + 1}</h2>
                  <p>
                    Delivery Address : {formattedAddress(item?.deliveryAddress)}
                  </p>
                  <p>
                    Pickup Address : {formattedAddress(item?.pickupAddress)}
                  </p>

                  <div className="options">
                    {item?.fedexRates?.length > 0 &&
                      item?.fedexRates?.map(
                        (option: any, OptionIndex: number) => (
                          <>
                            <div className="d-flex flex-row justify-content-between">
                              <div key={OptionIndex} className="option">
                                {/* Option Content */}
                                <div className="option-content">
                                  <span className="days">
                                    {formatDate(
                                      option?.operationalDetail?.deliveryDate,
                                      'MM/DD/YYYY'
                                    )}
                                  </span>
                                  <div className="d-flex flex-column text-center">
                                    <img
                                      src={fedExLogo?.src}
                                      alt={option?.serviceName}
                                      className="logo"
                                    />
                                    <p>{option?.serviceName}</p>
                                  </div>
                                  <div className="buttons-1">
                                    <button
                                      className="btn-secondary-2"
                                      title="View Rates"
                                      onClick={() =>
                                        setShowRatesModal({
                                          show: true,
                                          data: option,
                                        })
                                      }
                                    >
                                      View Rates
                                    </button>
                                    <button
                                      className="btn-secondary-2"
                                      title="View Regularities"
                                      onClick={() =>
                                        setShowRegularitiesModal(true)
                                      }
                                    >
                                      View Regularities
                                    </button>
                                  </div>
                                  <span className="price">{`${option?.ratedShipmentDetails?.[0]?.totalNetCharge} ${option?.ratedShipmentDetails?.[0]?.currency}`}</span>
                                </div>
                              </div>
                              <div className="checkbox-container">
                                <input
                                  type="checkbox"
                                  id={`${option?.serviceType}`}
                                  checked={
                                    selectedPoOptions?.[index]?.company ===
                                    option?.serviceType
                                  }
                                  onChange={() =>
                                    handleToggleSelect(index, option)
                                  }
                                />
                                <label
                                  htmlFor={`subpo${index + 1}-option${
                                    option.id
                                  }`}
                                >
                                  {selectedPoOptions?.[index]?.company ===
                                  option?.serviceType
                                    ? 'Selected'
                                    : 'Select'}
                                </label>
                              </div>
                            </div>
                          </>
                        )
                      )}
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
              console.log('selectedPoOptions ', selectedPoOptions);
              // store in redux

              // redirect to confirm shipment
              // window.location.href =
              //   '/app/rfq/shipment-option/confirm-shipment';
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
      {showRatesModal?.show && (
        <ShippingRatesModal
          handleClose={() => setShowRatesModal({ show: false, data: null })}
          ratesBreakdown={showRatesModal?.data}
        />
      )}
      <ComplianceModal
        isOpen={showRegularitiesModal}
        onClose={handlecloseModal}
        />
        </Spinner>
    </>
  );
};

export default ChooseShipment;
