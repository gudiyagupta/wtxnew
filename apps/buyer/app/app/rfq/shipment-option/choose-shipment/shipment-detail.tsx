'use client';
// SCREEN 2
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useLazyQuery, useQuery } from '@apollo/client';
import { v4 as uuidv4 } from 'uuid';
// custom
import useShipment from '../useShipment';
import TableHeader from 'apps/buyer/components/table-header/TableHeader';
import ShippingRatesModal from 'apps/buyer/components/modal/shiping-rate-modal';
import ComplianceModal from 'apps/buyer/components/modal/ComplianceModal';
import { formatDate, formattedAddress } from 'apps/buyer/utils/functions';
import { Spinner } from '@wtx/shared/ui';
import NoDataFound from 'apps/buyer/components/no-data-found';
import { SET_SELECTED_SHIPMENT_DATA } from 'apps/buyer/app/(store)/constant';
// api
import {
  GET_RATES_API,
  LIST_COMPLIANCE_API,
} from 'apps/buyer/graphql/queries/shipment';
// css
import './shipment.css';

// Screen 2
const ChooseShipment = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { fedExLogo, DHLlogo, UPSLogo } = useShipment();
  const { chooseShipmentData } = useSelector((state: any) => state);
  const [ratesDataList, setRatesDataList] = useState<any>([]);

  // api - get rates
  const { loading: ratesDataLoading, data: ratesData } = useQuery(
    GET_RATES_API,
    {
      variables: {
        input: {
          ppdPoId: chooseShipmentData?.poId,
          serviceType: chooseShipmentData?.preferredLogistic?.map(
            (logistic: string) => logistic?.toUpperCase()
          ),
          // sortBy: null,
        },
      },
      skip: !chooseShipmentData?.poId,
      fetchPolicy: 'network-only',
    }
  );

  // set rates data
  useEffect(() => {
    if (ratesData?.getRates?.data) {
      // console.log("🎈 ratesData ",ratesData?.getRates?.data);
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

  // Check if all subPOs are selected
  const allSelected = ratesDataList?.every(
    (_: any, index: number) => selectedPoOptions[index] !== undefined
  );

  // Handle selection toggling
  const handleToggleSelect = (index: any, option: any, item: any) => {
    setSelectedPoOptions((prev: any) => {
      const updatedOptions = { ...prev };

      if (updatedOptions[index]?.serviceType === option.serviceType) {
        // If the item is already selected, unselect it by removing it
        delete updatedOptions[index];
      } else {
        // If the item is not selected, select it by adding/updating it
        updatedOptions[index] = {
          uuid: uuidv4(),
          serviceType: option.serviceType,
          mainCompany: option?.serviceType,
          subCompany: option.serviceName,
          option: option,
          deliveryAddress: item?.deliveryAddress,
          pickupAddress: item?.pickupAddress,
          packageDimensions: item?.packageDimensions,
          sellerPoId: item?.sellerPoId,
          sellerIndex: item?.index,
          isInternationalShipment:
            item?.pickupAddress?.country === item?.deliveryAddress?.country
              ? false
              : true,
        };
      }

      return updatedOptions;
    });
  };

  // api - get compliance list
  const [
    fetchCompliance,
    { loading: listComplianceLoading, data: listComplianceData },
  ] = useLazyQuery(LIST_COMPLIANCE_API);

  // handle show regularities
  const handleRegularitiesModal = (option: any, item: any) => {
    const complianceInput = {
      ppdPoId: chooseShipmentData?.poId,
      serviceType: option?.serviceType,
      thirdPartyServiceType: item?.serviceType,
      originAddress: {
        postalCode: item?.pickupAddress?.zipCode,
        countryCode: item?.pickupAddress?.country,
        stateOrProvinceCode: item?.pickupAddress?.state,
      },
      destinationAddress: {
        countryCode: item?.deliveryAddress?.country,
        postalCode: item?.deliveryAddress?.zipCode,
        stateOrProvinceCode: item?.deliveryAddress?.state,
      },
      requestedPackageLineItems: [
        {
          weight: {
            value: item?.packageDimensions?.[0]?.weight?.toString(),
            units: item?.packageDimensions?.[0]?.unit,
          },
        },
      ],
    };

    // console.log('🎈 complianceInput ', complianceInput);

    // api call - get compliance
    fetchCompliance({ variables: { input: complianceInput } });

    setShowRegularitiesModal(true);
  };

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
          {ratesDataList?.length > 0 ? (
            <>
              {ratesDataList?.map((item: any, index: number) => {
                return (
                  <>
                    <div className="container-1 my-10">
                      <h2>SUB PO : #{index + 1}</h2>
                      <p>
                        Delivery Address :{' '}
                        {formattedAddress(item?.deliveryAddress)}
                      </p>
                      <p>
                        Pickup Address : {formattedAddress(item?.pickupAddress)}
                      </p>

                      {/* fedex rates */}
                      <div className="options">
                        {item?.fedexRates?.length > 0 &&
                          item?.fedexRates?.map(
                            (option: any, OptionIndex: number) => (
                              <>
                                <div className="d-flex flex-row justify-content-between">
                                  <div key={OptionIndex} className="option">
                                    <div className="option-content">
                                      <span className="days">
                                        <h6 className="date-label">Date</h6>
                                        {formatDate(
                                          option?.operationalDetail
                                            ?.deliveryDate,
                                          'MM/DD/YYYY'
                                        )}
                                      </span>
                                      <div className="d-flex flex-column text-center ">
                                        <h6>Service Provider</h6>
                                        <img
                                          src={fedExLogo?.src}
                                          alt={option?.serviceName}
                                          className="logo"
                                        />
                                        <p>{option?.serviceName}</p>
                                      </div>
                                      <div className="d-flex flex-column justify-content-between align-items-center position-relative">
                                        <h6 className="view-rates-label">
                                          Details
                                        </h6>
                                        <div className="buttons-1">
                                          <button
                                            className="btn-secondary-2"
                                            title="View Rates"
                                            onClick={() => {
                                              setShowRatesModal({
                                                show: true,
                                                data: {
                                                  ...option,
                                                  thirdParty: 'FEDEX',
                                                },
                                              });
                                            }}
                                          >
                                            View Rates
                                          </button>
                                          <button
                                            className="btn-secondary-2"
                                            title="View Regularities"
                                            onClick={() =>
                                              handleRegularitiesModal(
                                                option,
                                                item
                                              )
                                            }
                                          >
                                            View Regularities
                                          </button>
                                        </div>
                                      </div>
                                      <span className="price">
                                        <h6 className="price-label">Price</h6>
                                        {`${option?.ratedShipmentDetails?.[0]?.totalNetCharge} ${option?.ratedShipmentDetails?.[0]?.currency}`}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="checkbox-container">
                                    <input
                                      type="checkbox"
                                      id={`${option?.serviceType}`}
                                      checked={
                                        selectedPoOptions?.[index]
                                          ?.serviceType === option?.serviceType
                                      }
                                      onChange={() =>
                                        handleToggleSelect(index, option, item)
                                      }
                                    />
                                    <label htmlFor={`${option?.serviceType}`}>
                                      {selectedPoOptions?.[index]
                                        ?.serviceType === option?.serviceType
                                        ? 'Selected'
                                        : 'Select'}
                                    </label>
                                  </div>
                                </div>
                              </>
                            )
                          )}
                      </div>

                      {/* UPS rates */}
                      <div className="options">
                        {item?.upsRate?.length > 0 &&
                          item?.upsRate?.map(
                            (option: any, OptionIndex: number) => (
                              <>
                                <div className="d-flex flex-row justify-content-between">
                                  <div key={OptionIndex} className="option">
                                    <div className="option-content">
                                      <span className="days">
                                        <h6 className="date-label">Date</h6>
                                        {formatDate(option?.date, 'MM/DD/YYYY')}
                                      </span>
                                      <div className="d-flex flex-column text-center ">
                                        <h6>Service Provider</h6>
                                        <img
                                          src={UPSLogo?.src}
                                          alt={option?.serviceType}
                                          className="logo"
                                        />
                                        <p>{option?.serviceType}</p>
                                      </div>
                                      <div className="d-flex flex-column justify-content-between align-items-center position-relative">
                                        <h6 className="view-rates-label">
                                          Details
                                        </h6>
                                        <div className="buttons-1">
                                          <button
                                            className="btn-secondary-2"
                                            title="View Rates"
                                            onClick={() => {
                                              setShowRatesModal({
                                                show: true,
                                                data: {
                                                  ...option,
                                                  thirdParty: 'UPS',
                                                },
                                              });
                                            }}
                                          >
                                            View Rates
                                          </button>
                                          <button
                                            className="btn-secondary-2"
                                            title="View Regularities"
                                            onClick={() =>
                                              handleRegularitiesModal(
                                                option,
                                                item
                                              )
                                            }
                                          >
                                            View Regularities
                                          </button>
                                        </div>
                                      </div>
                                      <span className="price">
                                        <h6 className="price-label">Price</h6>
                                        {`${option?.price} ${
                                          option?.currency || 'USD'
                                        }`}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="checkbox-container">
                                    <input
                                      type="checkbox"
                                      id={`${option?.serviceType}`}
                                      checked={
                                        selectedPoOptions?.[index]
                                          ?.serviceType === option?.serviceType
                                      }
                                      onChange={() =>
                                        handleToggleSelect(index, option, item)
                                      }
                                    />
                                    <label htmlFor={`${option?.serviceType}`}>
                                      {selectedPoOptions?.[index]
                                        ?.serviceType === option?.serviceType
                                        ? 'Selected'
                                        : 'Select'}
                                    </label>
                                  </div>
                                </div>
                              </>
                            )
                          )}
                      </div>

                      {/* DHL rates */}
                      <div className="options">
                        {item?.dhlRate?.length > 0 &&
                          item?.dhlRate?.map(
                            (option: any, OptionIndex: number) => (
                              <>
                                <div className="d-flex flex-row justify-content-between">
                                  <div key={OptionIndex} className="option">
                                    <div className="option-content">
                                      <span className="days">
                                        <h6 className="date-label">Date</h6>
                                        {formatDate(option?.date, 'MM/DD/YYYY')}
                                      </span>
                                      <div className="d-flex flex-column text-center ">
                                        <h6>Service Provider</h6>
                                        <img
                                          src={DHLlogo?.src}
                                          alt={option?.serviceType}
                                          className="logo"
                                        />
                                        <p>{option?.serviceType}</p>
                                      </div>
                                      <div className="d-flex flex-column justify-content-between align-items-center position-relative">
                                        <h6 className="view-rates-label">
                                          Details
                                        </h6>
                                        <div className="buttons-1">
                                          <button
                                            className="btn-secondary-2"
                                            title="View Rates"
                                            onClick={() => {
                                              setShowRatesModal({
                                                show: true,
                                                data: {
                                                  ...option,
                                                  thirdParty: 'DHL',
                                                },
                                              });
                                            }}
                                          >
                                            View Rates
                                          </button>
                                          <button
                                            className="btn-secondary-2"
                                            title="View Regularities"
                                            onClick={() =>
                                              handleRegularitiesModal(
                                                option,
                                                item
                                              )
                                            }
                                          >
                                            View Regularities
                                          </button>
                                        </div>
                                      </div>
                                      <span className="price">
                                        <h6 className="price-label">Price</h6>
                                        {`${option?.price} ${
                                          option?.currency || 'USD'
                                        }`}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="checkbox-container">
                                    <input
                                      type="checkbox"
                                      id={`${option?.serviceType}`}
                                      checked={
                                        selectedPoOptions?.[index]
                                          ?.serviceType === option?.serviceType
                                      }
                                      onChange={() =>
                                        handleToggleSelect(index, option, item)
                                      }
                                    />
                                    <label htmlFor={`${option?.serviceType}`}>
                                      {selectedPoOptions?.[index]
                                        ?.serviceType === option?.serviceType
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
                  disabled={!allSelected || loading}
                  onClick={() => {
                    console.log('selectedPoOptions ', selectedPoOptions);
                    // store in redux
                    dispatch({
                      type: SET_SELECTED_SHIPMENT_DATA,
                      payload: selectedPoOptions,
                    });
                    // redirect to confirm shipment
                    window.location.href = `/app/rfq/shipment-option/confirm-shipment?ppdPoId=${chooseShipmentData?.poId}`;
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
            </>
          ) : (
            <NoDataFound type="Data" />
          )}
        </div>

        {/* rates breakdown */}
        {showRatesModal?.show && (
          <ShippingRatesModal
            handleClose={() => setShowRatesModal({ show: false, data: null })}
            ratesBreakdown={showRatesModal?.data}
          />
        )}

        {/* logistic regularities */}
        {showRegularitiesModal && (
          <ComplianceModal
            isOpen={showRegularitiesModal}
            complianceLoading={listComplianceLoading}
            complianceData={listComplianceData?.listComplianceForOrder?.data}
            onClose={() => setShowRegularitiesModal(false)}
          />
        )}
      </Spinner>
    </>
  );
};

export default ChooseShipment;
