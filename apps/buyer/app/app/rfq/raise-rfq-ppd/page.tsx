'use client';
import dynamic from 'next/dynamic';
import { Formik, FieldArray } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import { useMutation, useQuery } from '@apollo/client';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import ToolTip from '../../../../components/tooltip';
import datepickerImage from '../../../../assets/datepicker.png';
import dropdown from '../../../../assets/dropdown.png';
import raiseRfqValidation from '../../../../validations/raiseRfqValidation';
import { RAISE_RFQ_PPD } from '../../../../graphql/mutation';
import { GET_RAISED_RFQ_DETAIL } from '../../../../graphql/queries';
import { Spinner } from '@wtx/shared/ui';

const DynamicBundledEditor = dynamic(
  () => import('../../../../components/text-editor/variant'),
  {
    ssr: false,
  }
);

const RaiseRFQ = (props: any) => {
  const router = useRouter();
  const [createRaiseRfqPpd] = useMutation(RAISE_RFQ_PPD);
  const [productData, setProductData] = useState<any>({});
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [cityLoader, setCityLoader] = useState(false);

  // Get raised rfq api call
  const { loading: detailsLoader, data } = useQuery(GET_RAISED_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: productData?.id,
        rfqType: !productData?.openRFQ ? 'Invited' : 'Open',
      },
    },
    skip: !productData?.id,
  });
  const raisedDetails = data?.getRFQDetails?.data;

  // Get list of countries and states
  useEffect(() => {
    const details = JSON.parse(
      window.localStorage.getItem('raise-rfq-details') || '{}'
    );
    setProductData(details);

    // Get list of countries and states logic start here
    const requestOptions: any = {
      method: 'GET',
      redirect: 'follow',
    };

    fetch(
      'https://countriesnow.space/api/v0.1/countries/states',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        setCountriesAndStates(result?.data);
      })
      .catch((error) => console.log('error', error));
    // Get list of countries and states logic end here
  }, []);

  // Get list of cities based on country and state
  const fetchCity = (country: string, state: string) => {
    setCityLoader(true);
    const mappingOfCountryCode = countriesAndStates.find(
      (item: any) => item?.name === country
    );
    const mappingOfStateCode = mappingOfCountryCode?.states?.find(
      (item1: any) => item1?.name === state
    );
    const raw = {
      country: mappingOfCountryCode?.name,
      state: mappingOfStateCode?.name,
    };

    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    fetch(
      'https://countriesnow.space/api/v0.1/countries/state/cities',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        setCities(result?.data);
        setCityLoader(false);
      })
      .catch((error) => {
        toast.error(error);
        setCityLoader(false);
      });
  };

  // Create Raise Rfq PPD api call
  const handleSubmit = async (values: any) => {
    setLoading(true);
    const {
      details,
      delivery_address,
      expected_delivery_time,
      expected_price,
      rfq_expiry_date,
      // further_negotiable,
    } = values;
    const body = {
      additionalNotes: details,
      deliveryAddress: delivery_address,
      estimateTime: expected_delivery_time,
      expectedPrice: expected_price,
      expiryDate: rfq_expiry_date,
      // furtherNegotiationPossible: further_negotiable === 'Yes',
      rfqId: productData?.id,
      rfqType: !productData?.openRFQ ? 'Invited' : 'Open',
    };
    try {
      const { data } = await createRaiseRfqPpd({
        variables: {
          input: body,
        },
      });
      if (data?.raiseRFQPPD?.success) {
        toast.success(data?.raiseRFQPPD?.message);
        router.push('/app/rfq');
      } else {
        toast.error(data?.raiseRFQPPD?.message);
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <Spinner show={detailsLoader}>
      <div className="table-tabs rounded rf-det-container position-relative mt-2">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">PPD Request for Quotation</h5>
          </div>
        </div>
        <Formik
          initialValues={{
            product_name: raisedDetails?.productName,
            overall_invoice_amount: raisedDetails?.quote?.overallPrice,
            pickup_address: {
              addressLine1: raisedDetails?.quote?.pickUpAddress?.addressLine1,
              addressLine2: raisedDetails?.quote?.pickUpAddress?.addressLine2,
              country: raisedDetails?.quote?.pickUpAddress?.country,
              state: raisedDetails?.quote?.pickUpAddress?.state,
              city: raisedDetails?.quote?.pickUpAddress?.city,
              zipCode: raisedDetails?.quote?.pickUpAddress?.zipCode,
            },
            delivery_address: [
              {
                addressLine1: '',
                addressLine2: '',
                country: '',
                state: '',
                city: '',
                zipCode: '',
              },
            ],
            package_dimension: raisedDetails?.quote?.packageDimensions || [],
            details: ``,
            expected_price: '',
            expected_delivery_time: '',
            rfq_expiry_date: '',
            // further_negotiable: 'Yes',
          }}
          enableReinitialize
          onSubmit={(values) => {
            console.log('values', values);
            handleSubmit(values);
            // router.push('/app/rfq');
          }}
          validationSchema={raiseRfqValidation}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleSubmit,
            setFieldValue,
          }: /* and other goodies */
          any) => (
            <>
              <form onSubmit={handleSubmit} className="p-2">
                <div className="container m-0 p-0">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-5">
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Product Name
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="product_name"
                          disabled
                          className="form-control custom-input"
                          name="product_name"
                          onChange={handleChange}
                          value={values.product_name}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Overall Estimated Invoice amount ($)
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="overall_invoice_amount"
                          disabled
                          className="form-control custom-input"
                          name="overall_invoice_amount"
                          onChange={handleChange}
                          value={values.overall_invoice_amount}
                          required
                        />
                      </div>
                      <label
                        htmlFor="textarea-input"
                        className="form-big-label mb-3"
                      >
                        Pick Up Address
                      </label>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.addressLine1"
                          onChange={handleChange}
                          value={values.pickup_address.addressLine1}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.addressLine2"
                          onChange={handleChange}
                          value={values.pickup_address.addressLine2}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.country"
                          onChange={handleChange}
                          value={values.pickup_address.country}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.state"
                          onChange={handleChange}
                          value={values.pickup_address.state}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.city"
                          onChange={handleChange}
                          value={values.pickup_address.city}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.zipCode"
                          onChange={handleChange}
                          value={values.pickup_address.zipCode}
                          required
                        />
                      </div>
                      <FieldArray name="delivery_address">
                        {({ push, remove }) => (
                          <div>
                            {values.delivery_address.map(
                              (address: any, index: number) => (
                                <div key={index}>
                                  <label
                                    htmlFor="textarea-input"
                                    className="form-big-label mb-3"
                                  >
                                    Delivery Address {index + 1}
                                  </label>
                                  <div className="mb-3">
                                    <input
                                      type="text"
                                      id="name"
                                      placeholder="Address Line 1"
                                      className="form-control custom-input"
                                      name={`delivery_address.${index}.addressLine1`}
                                      onChange={handleChange}
                                      value={
                                        values.delivery_address[index]
                                          .addressLine1
                                      }
                                      required
                                    />
                                  </div>
                                  <div className="mb-3">
                                    <input
                                      type="text"
                                      id="name"
                                      placeholder="Address Line 2"
                                      className="form-control custom-input"
                                      name={`delivery_address.${index}.addressLine2`}
                                      onChange={handleChange}
                                      value={
                                        values.delivery_address[index]
                                          .addressLine2
                                      }
                                    />
                                  </div>
                                  <div className="mb-3 custom-select-dropdown">
                                    <select
                                      placeholder="Country"
                                      className="form-control custom-input"
                                      name={`delivery_address.${index}.country`}
                                      onChange={handleChange}
                                      value={
                                        values.delivery_address[index].country
                                      }
                                      required
                                    >
                                      <option value="">Select Country</option>
                                      {countriesAndStates?.map((item: any) => (
                                        <option
                                          key={item?.id}
                                          value={item?.name}
                                        >
                                          {item?.name}
                                        </option>
                                      ))}
                                    </select>
                                    <img
                                      src={dropdown.src}
                                      className="dropdown-icon"
                                      alt="dropdown"
                                    />
                                  </div>
                                  <div className="mb-3 custom-select-dropdown">
                                    <select
                                      placeholder="State"
                                      className="form-control custom-input"
                                      name={`delivery_address.${index}.state`}
                                      onChange={(e: any) => {
                                        handleChange(e);
                                        fetchCity(
                                          values.delivery_address[index]
                                            .country,
                                          e?.target?.value
                                        );
                                      }}
                                      value={
                                        values.delivery_address[index].state
                                      }
                                      required
                                      disabled={
                                        !values.delivery_address[index].country
                                          ?.length
                                      }
                                    >
                                      <option value="">Select State</option>
                                      {countriesAndStates
                                        ?.find(
                                          (item1: any) =>
                                            item1.name ===
                                            values.delivery_address[index]
                                              .country
                                        )
                                        ?.states?.map((item: any) => (
                                          <option
                                            key={item?.id}
                                            value={item?.name}
                                          >
                                            {item?.name}
                                          </option>
                                        ))}
                                    </select>
                                    <img
                                      src={dropdown.src}
                                      className="dropdown-icon"
                                      alt="dropdown"
                                    />
                                  </div>
                                  <div className="mb-3 custom-select-dropdown">
                                    <select
                                      placeholder="City"
                                      className="form-control custom-input"
                                      name={`delivery_address.${index}.city`}
                                      onChange={handleChange}
                                      value={
                                        values.delivery_address[index].city
                                      }
                                      disabled={
                                        !values.delivery_address[index].state
                                          ?.length || cityLoader
                                      }
                                      required
                                    >
                                      <option value="">
                                        {cityLoader
                                          ? 'Loading...'
                                          : 'Select City'}
                                      </option>
                                      {cities?.map((item: any) => (
                                        <option key={item?.id} value={item}>
                                          {item}
                                        </option>
                                      ))}
                                    </select>
                                    <img
                                      src={dropdown.src}
                                      className="dropdown-icon"
                                      alt="dropdown"
                                    />
                                  </div>
                                  <div className="mb-3">
                                    <input
                                      type="text"
                                      id="name"
                                      placeholder="Zip Code"
                                      className="form-control custom-input"
                                      name={`delivery_address.${index}.zipCode`}
                                      onChange={handleChange}
                                      value={
                                        values.delivery_address[index].zipCode
                                      }
                                      required
                                    />
                                  </div>
                                  {index !== 0 && (
                                    <button
                                      type="button"
                                      className="btn-reject mb-5 w-100"
                                      onClick={() => remove(index)}
                                      style={{ height: '40px' }}
                                    >
                                      Remove Address
                                    </button>
                                  )}
                                </div>
                              )
                            )}
                            <button
                              type="button"
                              className="btn-contained mb-5 w-100"
                              onClick={() =>
                                push({
                                  addressLine1: '',
                                  addressLine2: '',
                                  country: '',
                                  state: '',
                                  city: '',
                                  zipCode: '',
                                })
                              }
                            >
                              Add more delivery address
                            </button>
                          </div>
                        )}
                      </FieldArray>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <label
                    htmlFor="textarea-input"
                    className="form-big-label mb-3"
                  >
                    Package Dimension/Weight
                  </label>
                  {values?.package_dimension.map((item: any) => {
                    return (
                      <div key={item} className="container p-0 m-0 mt-2">
                        <div className="row p-0 m-0">
                          <div className="col-12 col-sm-6 m-0 p-0">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom">
                                Dimension (L x W x H Per Box)
                              </span>
                              {/* <span className="form-label-required">*</span> */}
                            </label>
                            <div className="d-flex align-items-center">
                              <span className="form-label-custom me-2">L</span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 me-2"
                                name="length"
                                onChange={handleChange}
                                value={item.length}
                                required
                              />
                              <span className="form-label-custom me-2">W</span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 me-2"
                                name="width"
                                onChange={handleChange}
                                value={item.width}
                                required
                              />
                              <span className="form-label-custom me-2">H</span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 me-2"
                                name="height"
                                onChange={handleChange}
                                value={item.height}
                                required
                              />
                              <div className="custom-select-dropdown w-50">
                                <select
                                  className="form-control"
                                  name="measurementUnit"
                                  onChange={handleChange}
                                  value={item.measurementUnit}
                                  required
                                  disabled
                                >
                                  <option value="cm">CM</option>
                                  <option value="in">IN</option>
                                </select>
                                <img
                                  src={dropdown.src}
                                  className="dropdown-icon"
                                  alt="dropdown"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="col-12 col-sm-3 p-0 m-0 mt-2 mt-sm-0">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom ms-2">
                                Weight(Per Box)
                              </span>
                              {/* <span className="form-label-required">*</span> */}
                            </label>
                            <div className="d-flex align-items-center">
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 ms-2 me-2"
                                name="weight"
                                onChange={handleChange}
                                value={item.weight}
                                required
                              />
                              <div className="custom-select-dropdown w-50">
                                <select
                                  className="form-control"
                                  name="unit"
                                  onChange={handleChange}
                                  value={item.unit}
                                  required
                                  disabled
                                >
                                  <option value="kg">KG</option>
                                  <option value="lbs">LBS</option>
                                </select>
                                <img
                                  src={dropdown.src}
                                  className="dropdown-icon"
                                  alt="dropdown"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="col-12 col-sm-2 p-0 m-0 mt-2 mt-sm-0">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom ms-2">
                                # of Boxes
                              </span>
                              {/* <span className="form-label-required">*</span> */}
                            </label>
                            <input
                              type="text"
                              id="quantity"
                              disabled
                              className="form-control custom-input w-50 ms-2"
                              name="boxCount"
                              onChange={handleChange}
                              value={item.boxCount}
                              required
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mb-3 mt-2 add-raise-details">
                  <div className="d-flex align-items-center">
                    <label
                      htmlFor="textarea-input"
                      className="form-big-label me-2"
                    >
                      Additional notes
                    </label>
                    <ToolTip text="aaa">
                      <div>
                        <span className="form-label-custom me-2 fw-bold">
                          Make sure you include:
                        </span>
                        <ul>
                          <li>
                            <span className="form-label-custom me-2">
                              Packaging Requirements Size (in terms of shape
                              dimensions) Count (how many packs required)
                            </span>
                          </li>
                          <li>
                            <span className="form-label-custom me-2">
                              Upload Required Assets (logos, designs etc)
                            </span>
                          </li>
                          <li>
                            <span className="form-label-custom me-2">
                              How many packs/boxes to be delivered to which
                              location (important!)
                            </span>
                          </li>
                        </ul>
                      </div>
                    </ToolTip>
                  </div>
                  {/* <span className="form-label-required">*</span> */}
                  <div className="mt-0">
                    <DynamicBundledEditor
                      defaultContent={''}
                      setFieldValue={setFieldValue}
                    />
                  </div>
                </div>
                <div className="container m-0 p-0 mt-2">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-5">
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Price ($)
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="number"
                          id="expected_price"
                          className="form-control custom-input"
                          name="expected_price"
                          onChange={handleChange}
                          value={values.expected_price}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Delivery Time (Days)
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="number"
                          id="expected_delivery_time"
                          className="form-control custom-input"
                          name="expected_delivery_time"
                          onChange={handleChange}
                          value={values.expected_delivery_time}
                          required
                        />
                      </div>
                      <div className="mb-3 add-vehicle">
                        <label className="form-label" htmlFor="email">
                          <span className="form-label-custom">
                            RFQ Expiry Date
                          </span>
                        </label>
                        <div className="w-100">
                          <label className="w-100">
                            <DatePicker
                              showIcon
                              required
                              showTimeSelect
                              timeFormat="HH:mm:ss"
                              autoComplete="off"
                              timeIntervals={15}
                              // minDate=}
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
                                values.rfq_expiry_date
                                  ? new Date(values.rfq_expiry_date)
                                  : null
                              } // Set selected prop to value in Formik's state
                              onChange={(date) => {
                                console.log('aa', date);
                                setFieldValue('rfq_expiry_date', date); // Update Formik's state with selected date
                              }}
                            />
                          </label>
                        </div>
                        {/* {errors.reg_date && touched.reg_date && errors.reg_date && (
                <p className="text-danger">{errors?.reg_date}</p>
              )} */}
                      </div>
                      {/* <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Further Negotiation Possible
                        </span>
                  
                      </label>
                      <div className="mb-3">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="further_negotiable"
                            value="Yes"
                            checked={values.further_negotiable === 'Yes'} 
                            id="inlineRadio1"
                            onChange={(e) => {
                              setFieldValue('further_negotiable', 'Yes');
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
                            name="further_negotiable"
                            value="No"
                            id="inlineRadio2"
                            checked={values.further_negotiable === 'No'} // Check if the value matches 'No'
                            onChange={(e) => {
                              setFieldValue('further_negotiable', 'No'); // Set value to 'No' when selected
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            No
                          </label>
                        </div>
                      </div> */}
                      <div className="mt-5">
                        <button
                          className="btn-filled"
                          type="submit"
                          disabled={loading}
                        >
                          {!loading ? (
                            'Raise RFQ to PPD'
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
                  </div>
                </div>
              </form>
            </>
          )}
        </Formik>
      </div>
    </Spinner>
  );
};

export default RaiseRFQ;
