'use client';

import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import { useQuery, useMutation } from '@apollo/client';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import ToolTip from '../../../../../components/tooltip/variant';
import datepickerImage from '../../../../../assets/datepicker.png';
import { GET_PRODUCT, GET_PROFILE_INFO } from '../../../../../graphql/queries';
import { CREATE_INVITED_RFQ } from '../../../../../graphql/mutation/index';
import Counter from '../../../../../components/cartCounter/cartCounter';
import IntegrityTracker from 'apps/buyer/components/integrityTracker/tracker';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import { getKycStatus } from 'apps/buyer/utils/functions';
import { Spinner } from '@wtx/shared/ui';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_QUATATAION_RAISED } from 'apps/buyer/constants/mix_panel_constant';

const RequestForQuotation = (props: any) => {
  const id = props?.params?.id;
  const totalItems = window.localStorage.getItem('itemUnit') || 1;
  const [buyerId, setBuyerId] = useState('');
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [count, setCount] = useState(totalItems);
  const [createInvitedRFQ] = useMutation(CREATE_INVITED_RFQ);
  const [loading, setLoading] = useState(false);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [openTracker, setOpenTracker] = useState(false);
  const getBuyerID = () => {
    const userID = window.localStorage.getItem('userId') || '';
    setBuyerId(userID);
  };
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
  });
  const buyerData = profileData?.getBuyer?.data;
  useEffect(() => {
    getBuyerID();
  }, []);
  const { data, loading: productloading } = useQuery(GET_PRODUCT, {
    variables: { getProductId: id },
  });

  const initialState = {
    pickupDays: '',
    details: '',
    date: '',
    specification: '',
    integrity_tracker: 'Yes',
  };

  const product = data ? data.getProduct.data : {};

  const router = useRouter();
  // For showing the kyb/kyc status to user
  useEffect(() => {
    if (buyerData && getKycStatus(buyerData.kyc)) {
      setShowAddressPopup(true);
    }
  }, [buyerData]);
  const handleRaiseRequest = async (values: any) => {
    // handle kyc status logic
    if (getKycStatus(buyerData?.kyc)) {
      setShowAddressPopup(true);
      return;
    }
    if (Number(count) < product?.minQuantity) {
      toast.error('Please add quantity greater than minimum order quantity');
      return;
    }
    try {
      setLoading(true);
      const { data } = await createInvitedRFQ({
        variables: {
          input: {
            additionalNotes: values?.details,
            estimateTime: Number(values?.pickupDays),
            expiryDate: values?.date,
            productId: id,
            quantity: Number(count),
            integrityTracker:
              values?.integrity_tracker === 'Yes' ? true : false,
          },
        },
      });
    // trackMixpanelEvent(BUYER_PRODUCT_QUATATAION_RAISED,{
    // product_id: id,
    // status:data?.createInvitedRFQ?.success
    // })
      if (!data?.createInvitedRFQ?.success){
        if (!data?.createInvitedRFQ?.isBankAdded) {
          setShoBankConfimation(true);
        }
        else{
          toast.error(data?.createInvitedRFQ?.message);
        }

      }
      else {
        toast.success('Request for quotation raised successfully');
        router.push(`/product/${id}`);
      }
      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      console.log('error', err);
      setLoading(false);
    }
  };

  return (
    <div className={`container-fluid custom-tab-container mt-15 px-0 px-lg-7 py-5`}>
      <div className="container p-0 m-0 max-width-none">
        <div className="row p-0 m-0">
          <div className="col-lg-12 col-md-12 col-12 pl-2 p-lg-0 d-flex align-items-center">
            <img
              src="/data/backButton.png"
              alt="back"
              className="back-button1 cursor-pointer"
              onClick={() => router.back()}
            />
            <h2 className="m-0 p-0 ms-2">Raise Request for Quotation</h2>
          </div>
        </div>
      </div>
      <Formik
        initialValues={initialState}
        enableReinitialize
        // validationSchema={addDriverValidation}
        onSubmit={(values) => {
          handleRaiseRequest(values);
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          setFieldValue,
          handleSubmit,
          /* and other goodies */
        }) => (
          <>
            <Spinner show={productloading}>
              <div className="p-5">
                <form onSubmit={handleSubmit}>
                  <div className="mt-5">
                    <h3 className="rfq-title">Product Details</h3>
                    <p className="rfq-title1">
                      Specify your purchase details and let the supplier know
                      your requirements.
                    </p>
                    <p className="rfq-title2">
                      {product?.seller?.registrationInformation?.businessName ||
                        'N/A'}
                    </p>
                  </div>
                  <div className="row">
                    <div className="col-4 col-md-1">
                      <img
                        onError={({ currentTarget }) => {
                          currentTarget.onerror = null; // prevents looping
                          currentTarget.src =
                            'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                        }}
                        src={
                          product?.image ||
                          'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                        }
                        alt={product?.name}
                        className="img-fluid rfq-image"
                      />
                    </div>
                    <div className="col-8 col-md-11">
                      <h6 className="rfq-title4">{product?.name || 'N/A'}</h6>
                      <p className="rfq-title5">
                        MOQ:{' '}
                        <b>
                          {product?.minQuantity || 'N/A'} {product?.unitType}
                        </b>
                      </p>
                    </div>
                  </div>
                  <div className="counter-container mt-5">
                    <div className="container w-100 ps-10">
                      <div className="row w-100">
                        <div className="col-md-5 p-0 m-0">
                          {/* <input
                          type="text"
                          id="quantity"
                          name="specification"
                          disabled
                          className="form-control w-100 w-md-75"
                          placeholder="No Specification"
                          value={values.specification}
                          onChange={handleChange}
                        /> */}
                        </div>
                        <div className="col-md-7 p-0 m-0 d-flex align-items-center justify-space-between flex-column flex-sm-row">
                          <h6 className="d-flex align-items-center me-5 rfq-title3">
                            USD&nbsp;
                            {product?.discountedPrice
                              ? product?.discountedPrice
                              : product?.unitPrice}{' '}
                            <p className="rfq-title1 m-0">
                              / {product?.unitType}
                            </p>
                          </h6>
                          <Counter
                            price={
                              product?.discountedPrice
                                ? product?.discountedPrice
                                : product?.unitPrice
                            }
                            count={Number(count)}
                            setItemTotal={() => {
                              //
                            }}
                            setCount={setCount}
                            ProductID={product?.id}
                            minQuantity={product?.minQuantity}
                            unitType={product?.unitType}
                            readOnly={false}
                          />
                          <h6 className="d-flex ms-5 me-5 rfq-title3">
                            USD&nbsp;
                            {product?.discountedPrice
                              ? parseFloat(
                                  (
                                    product?.discountedPrice * Number(count)
                                  ).toString()
                                ).toFixed(2)
                              : parseFloat(
                                  (
                                    product?.unitPrice * Number(count)
                                  ).toString()
                                ).toFixed(2)}
                          </h6>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mb-3 mt-3">
                    <label htmlFor="textarea-input" className="form-big-label">
                      Additional notes to seller
                    </label>
                    <textarea
                      name="details"
                      className="form-control mt-2"
                      id="textarea-input"
                      rows={5}
                      placeholder="Enter Description"
                      value={values.details}
                      onChange={handleChange}
                    />
                    {/* <span className="text-danger">{errors && errors?.details}</span> */}
                  </div>
                  <label className="form-label-custom mt-1" htmlFor="name">
                    <div className="d-flex align-items-center">
                      <span className="form-big-label me-2">
                        Integrity Tracker required?
                      </span>
                      <ToolTip text="aaa">
                        <div>
                          {/* <span className="form-label-custom me-2 fw-bold">
                          Make sure you include:
                        </span> */}
                          <p className="form-label-custom me-2">
                            The Integrity Tracker is a World TradeX temperature
                            and location sensor that provides real-time data on
                            your shipment. By enabling this feature, you can:
                          </p>
                          <p className="form-label-custom me-2 m-0">
                            <b>Real-Time Monitoring</b>: Track temperature and
                            location changes instantly.
                          </p>
                          <p className="form-label-custom me-2 m-0">
                            <b>Data Accuracy</b>: Ensure your shipment data
                            stays consistent from origin to destination.
                          </p>
                          <p className="form-label-custom me-2 m-0">
                            <b>Instant Alerts</b>: Receive notifications for any
                            unexpected changes to prevent potential issues.
                          </p>
                          <p className="form-label-custom me-2 m-0">
                            <b>Comprehensive Logs</b>:: Access detailed logs for
                            auditing and compliance.
                          </p>
                          <p className="form-label-custom me-2 mb-2 mt-2">
                            Opting in strengthens the protection of your
                            shipment, giving you full visibility into its
                            journey.
                          </p>
                          <p className="form-label-custom me-2">
                            <b>Note: </b> Enabling the Integrity Tracker may
                            increase your quoted cost.
                          </p>
                        </div>
                      </ToolTip>
                    </div>
                    {/* <span className="form-label-required">*</span> */}
                  </label>

                  <div className="mb-3">
                    <div className="form-check form-check-inline mt-2">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="integrity_tracker"
                        value="Yes"
                        checked={values.integrity_tracker === 'Yes'} // Check if the value matches 'Yes'
                        id="inlineRadio1"
                        onChange={(e) => {
                          setFieldValue('integrity_tracker', 'Yes'); // Set value to 'Yes' when selected
                          setOpenTracker(false);
                        }}
                      />
                      <label
                        className="form-check-label-1"
                        htmlFor="inlineRadio1"
                      >
                        Yes
                      </label>
                    </div>
                    <div className="form-check form-check-inline mt-2">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="integrity_tracker"
                        value="No"
                        id="inlineRadio2"
                        checked={values.integrity_tracker === 'No'} // Check if the value matches 'No'
                        onChange={(e) => {
                          setFieldValue('integrity_tracker', 'No'); // Set value to 'No' when selected
                          setOpenTracker(true);
                        }}
                      />
                      <label
                        className="form-check-label-1"
                        htmlFor="inlineRadio2"
                      >
                        No
                      </label>
                    </div>
                  </div>
                  <div className="container w-100 p-0 m-0">
                    <div className="row w-100 p-0 m-0">
                      <div className="col-12 col-sm-5 m-0 p-0">
                        <div className="mb-3">
                          <label
                            className="form-small-label"
                            htmlFor="textInput"
                          >
                            Expected Ready for Pickup: (Days)
                          </label>
                          <input
                            type="number"
                            id="pickupDays"
                            name="pickupDays"
                            // min={0}
                            // required
                            className="form-control"
                            placeholder=""
                            // value={values.pickupDays}
                            // onChange={handleChange}
                            value={values.pickupDays}
                            // min={0}
                            // max={999}
                            step={1}
                            onChange={(e) => {
                              if (e?.target?.value?.length <= 3) {
                                setFieldValue(
                                  'pickupDays',
                                  Number(e.target.value)
                                );
                              }
                            }}
                            onKeyDown={(event) => {
                              if (event.key == '.' || event.key === '-') {
                                event.preventDefault();
                              }
                            }}
                            onWheel={(e) => e.currentTarget.blur()}
                          />
                          {/* <span className="text-danger">
                  {errors && errors?.quantity}
                </span> */}
                        </div>
                        <div className="mb-3 add-vehicle">
                          <label className="form-label" htmlFor="email">
                            <span className="form-small-label">
                              RFQ Expiry Date
                            </span>
                            <span className="text-danger">*</span>
                          </label>
                          <div className="w-100">
                            <label className="w-100">
                              <DatePicker
                                showIcon
                                required
                                showTimeSelect
                                timeFormat="HH:mm:ss"
                                timeIntervals={15}
                                minDate={new Date()}
                                autoComplete="off"
                                // minDate=}
                                filterTime={(time) => {
                                  const currentDate = new Date();
                                  const selectedDate = new Date(time);

                                  // Ensure the selected time is not earlier than the current time if the day matches
                                  return (
                                    selectedDate.getTime() >
                                      currentDate.getTime() ||
                                    selectedDate.toDateString() !==
                                      currentDate.toDateString()
                                  );
                                }}
                                name="reg_date"
                                dateFormat="dd/MM/YYYY HH:mm:ss"
                                icon={
                                  <img
                                    src={datepickerImage.src}
                                    alt="datepicker"
                                    className="cursor-pointer"
                                  />
                                }
                                selected={
                                  values.date ? new Date(values.date) : null
                                } // Set selected prop to value in Formik's state
                                onChange={(date) => {
                                  setFieldValue('date', date); // Update Formik's state with selected date
                                }}
                              />
                            </label>
                          </div>
                          {/* {errors.reg_date && touched.reg_date && errors.reg_date && (
                <p className="text-danger">{errors?.reg_date}</p>
              )} */}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-center mt-5">
                    <button
                      type="submit"
                      // disabled={loading}
                      disabled={loading}
                      className="btn btn-dark mb-2 w-100 w-md-50 w-lg-50 w-xl-25 d-flex justify-content-center align-items-center"
                    >
                      {!loading ? (
                        'Raise Request for Quotation to Seller'
                      ) : (
                        <>
                          <span
                            className="spinner-border spinner-border-sm loader-btn"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          <span className="sr-only ms-2"> Loading...</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
                {openTracker && (
                  <IntegrityTracker
                    onClose={() => setOpenTracker(false)}
                    setFieldValue={setFieldValue}
                    setOpenTracker={setOpenTracker}
                  />
                )}
                {showAddressPopUp && (
                  <AddressModal
                    onClose={() => setShowAddressPopup(false)}
                    buyerData={buyerData}
                  />
                )}
                  {showBankConfirmation && (
                <BankConfirmationModal onClose={() => setShoBankConfimation(false)} />
              )}
              </div>
            </Spinner>
          </>
        )}
      </Formik>
    </div>
  );
};

export default RequestForQuotation;
