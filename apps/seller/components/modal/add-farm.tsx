/* eslint-disable */
'use client';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';
import searchIcon from '../../assets/searchIcon.png';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import { ADD_NEW_FARM } from '../../graphql/mutation/product';
import { useMutation } from '@apollo/client';
import { Formik, Form } from 'formik';
import addFarmValidation from '../../validations/addFarmValidation';
import dropdown from '../../assets/dropdown.png';

const mapContainerStyle = {
  width: '467px',
  height: '300px',
};
const center = {
  lat: 7.2905715, // default latitude
  lng: 80.6337262, // default longitude
};

const AddFarm = (props: any) => {
  const [addFarm, { error }] = useMutation(ADD_NEW_FARM);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [coordinates, setCoordinates] = useState(center);
  const [loading, setLoading] = useState(false);
  const { cities, countriesAndStates, setCities } = props;
  const [newErrors, setNewErrors] = useState({
    country: '',
    state: '',
    city: '',
  });

  const handleMapClick = (event: any) => {
    // event.stopPropagation()
    const clickedLat = event.latLng.lat();
    const clickedLng = event.latLng.lng();
    setCoordinates({
      lat: clickedLat,
      lng: clickedLng,
    });
  };

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4',
  });

  if (loadError) {
    return <div>Error loading maps</div>;
  }

  if (!isLoaded) {
    return <div>Loading maps</div>;
  }

  const handleAddNewFarm = async (values: any) => {
    let countryError = '';
    let stateError = '';
    let cityError = '';

    if (!values.location.country || /[0-9]/.test(values.location.country)) {
      countryError = 'Country name cant contain numbers';
    }
    if (!values.location.state || /[0-9]/.test(values.location.state)) {
      stateError = 'State name cant contain numbers';
    }
    if (!values.location.city || /[0-9]/.test(values.location.city)) {
      cityError = 'City name cant contain numbers';
    }
    if (countryError || stateError || cityError) {
      setNewErrors({
        ...newErrors,
        country: countryError,
        state: stateError,
        city: cityError,
      });
      return;
    }
    const toastId = toast.loading('Loading...');
    try {
      setLoading(true);

      const FarmInput = {
        ...values,
        farmNumber: values.farmNumber.toString(),
        location: {
          ...values.location,
          zipCode: values.location.zipCode.toString(),
          longitude: coordinates.lat,
          latitude: coordinates.lng,
        },
      };
      if (
        FarmInput.location.latitude === 80.6337262 &&
        FarmInput.location.longitude === 7.2905715
      ) {
        toast.error('Please choose a location on the map!');
        return;
      }

      const { data } = await addFarm({
        variables: {
          input: FarmInput,
          sellerId: currentSeller,
        },
      });
      toast.success('Farm Added Successfully');
      props.onClose();
      setLoading(false);
    } catch (err: any) {
      toast.error(err?.networkError?.result?.errors?.[0]?.message);
      toast.dismiss(toastId);
      setLoading(false);
    } finally {
      {
        toast.dismiss(toastId);
        setLoading(false);
      }
    }
  };
  const fetchCity = (country: string, state: string) => {
    const mappingOfCountryCode = countriesAndStates.find(
      (item: any) => item?.iso2 === country
    );
    const mappingOfStateCode = mappingOfCountryCode?.states?.find(
      (item1: any) => item1?.state_code === state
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
      })
      .catch((error) => console.log('error', error));
  };

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div
              className="position-absolute close_icon"
              style={{ left: '93%' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={() => {
                  props.onClose();
                  props.setShowFarmModal(false);
                }}
              />
            </div>
            <Formik
              initialValues={{
                farmName: '',
                farmNumber: '',
                location: {
                  // longitude: coordinates.lat,
                  // latitude: coordinates.lng,
                  addressLine1: '',
                  addressLine2: '',
                  country: '',
                  city: '',
                  state: '',
                  zipCode: '',
                },
              }}
              enableReinitialize
              validationSchema={addFarmValidation}
              onSubmit={(values) => {
                handleAddNewFarm(values);
              }}
            >
              {({
                values,
                errors,
                touched,
                handleChange,
                handleSubmit,
                /* and other goodies */
              }) => (
                <form onSubmit={handleSubmit}>
                  <div className="modal-header p-6 pb-2 justify-content-center border-0">
                    <h5 className="" id="exampleModalLongTitle ">
                      Add New Farm
                    </h5>
                  </div>

                  <div className="modal-body">
                    {/* farm name */}
                    <div className="row mt-3 ">
                      <div className="col-6">
                        <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                            Farm Name{' '}
                              <span className="text-danger">*</span>
                            </span>
                          </label>
                      </div>
                      <div className="col-6">
                        <input
                          type="text"
                          className="form-control"
                          onChange={handleChange}
                          name="farmName"
                          id="farmName"
                          value={values.farmName}
                        />
                        {errors.farmName && touched.farmName && (
                          <p className="text-danger">{errors?.farmName}</p>
                        )}
                      </div>
                    </div>
                    {/* divider */}
                    <hr className=""></hr>
                    {/* map */}
                    <div className="container">
                      <div className="row mb-3">
                        <div className="col-lg-5 mx-auto">
                          <div className="position-relative search-container">
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Map Search"
                            />
                            <button className="search-button position-absolute">
                              <img src={searchIcon.src} alt="search-icon" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="container">
                      <div className="row mb-3">
                        <div className="col-lg-12 w-50 p-0">
                          <div>
                            <GoogleMap
                              mapContainerStyle={mapContainerStyle}
                              zoom={10}
                              center={coordinates || center}
                              onClick={handleMapClick}
                            >
                              <Marker position={coordinates} />
                            </GoogleMap>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3">
                      <div className="row pb-3">
                        <div className="col-6">
                          <label
                            className="form-label-custom m-0"
                            htmlFor="name"
                          >
                            <span className="form-label-custom">
                              USDA (FSA) Farm Number{' '}
                              <span className="text-danger">*</span>
                            </span>
                          </label>
                          <p className="m-0 p-0 modal_desc">
                            (Applicable for US farms only)
                          </p>
                        </div>

                        <div className="col-6">
                          <input
                            type="number"
                            id="farmNumber"
                            className="form-control"
                            name="farmNumber"
                            onChange={handleChange}
                            value={values.farmNumber}
                          />
                          {errors.farmNumber &&
                            touched.farmNumber &&
                            errors.farmNumber && (
                              <p className="text-danger">
                                {errors?.farmNumber}
                              </p>
                            )}
                        </div>
                      </div>
                      <div className="row pb-3">
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Address Line 1{' '}
                              <span className="text-danger">*</span>
                            </span>
                          </label>
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            id="addressLine1"
                            className="form-control"
                            name="location.addressLine1"
                            onChange={handleChange}
                            value={values.location.addressLine1}
                          />
                          {errors.location &&
                            errors.location.addressLine1 &&
                            touched.location &&
                            touched.location.addressLine1 &&
                            errors.location && (
                              <p className="text-danger">
                                {errors?.location?.addressLine1}
                              </p>
                            )}
                        </div>
                      </div>
                      <div className="row pb-3">
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Address Line 2{' '}
                              <span className="text-danger">*</span>
                            </span>
                          </label>
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            id="addressLine2"
                            className="form-control"
                            name="location.addressLine2"
                            value={values.location.addressLine2}
                            onChange={handleChange}
                          />
                          {errors.location &&
                            errors.location.addressLine2 &&
                            touched.location &&
                            touched.location.addressLine2 &&
                            errors.location && (
                              <p className="text-danger">
                                {errors?.location?.addressLine2}
                              </p>
                            )}
                        </div>
                      </div>
                      {/* <div className="row pb-3">
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">Country{' '}
                              <span className="text-danger">*</span></span>
                          </label>
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            id="country"
                            className="form-control"
                            name="location.country"
                            value={values.location.country}
                            onChange={handleChange}
                          />
                          {errors.location &&
                            errors.location.country &&
                            touched.location &&
                            touched.location.country &&
                            errors.location && (
                              <p className="text-danger">
                                {errors?.location?.country}
                              </p>
                            )}
                            {newErrors.country &&  <p className="text-danger">
                                {newErrors.country}
                              </p> }
                        </div>
                      </div>
                      <div className="row pb-3">
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">City{' '}
                              <span className="text-danger">*</span></span>
                          </label>
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            id="city"
                            className="form-control"
                            name="location.city"
                            value={values.location.city}
                            onChange={handleChange}
                          />
                          {errors.location &&
                            errors.location.city &&
                            touched.location &&
                            touched.location.city &&
                            errors.location && (
                              <p className="text-danger">
                                {errors?.location?.city}
                              </p>
                            )}
                            {newErrors.city &&  <p className="text-danger">
                                {newErrors.city}
                              </p> }
                        </div>
                      </div>
                      <div className="row pb-3">
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">State{' '}
                              <span className="text-danger">*</span></span>
                          </label>
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            id="state"
                            className="form-control"
                            name="location.state"
                            value={values.location.state}
                            onChange={handleChange}
                          />
                          {errors.location &&
                            errors.location.state &&
                            touched.location &&
                            touched.location.state &&
                            errors.location && (
                              <p className="text-danger">
                                {errors?.location?.state}
                              </p>
                            )}
                            {newErrors.state &&  <p className="text-danger">
                                {newErrors.state}
                              </p> }
                        </div>
                      </div> */}
                      <div className='row pb-3"'>
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Country <span className="text-danger">*</span>
                            </span>
                          </label>
                        </div>
                        <div className="col-6">
                          <div className="mb-3 custom-select-dropdown">
                            <select
                              placeholder="Country"
                              className="form-control custom-input"
                              name={`location.country`}
                              onChange={handleChange}
                              value={values.location.country}
                              required
                            >
                              <option value="">Select Country</option>
                              {countriesAndStates?.map((item: any) => (
                                <option key={item?.id} value={item?.iso2}>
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
                        </div>
                      </div>
                      <div className='row pb-3"'>
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              State <span className="text-danger">*</span>
                            </span>
                          </label>
                        </div>
                        <div className="col-6">
                          {' '}
                          <div className="mb-3 custom-select-dropdown">
                            <select
                              placeholder="State"
                              className="form-control custom-input"
                              name={`location.state`}
                              onChange={(e: any) => {
                                handleChange(e);
                                fetchCity(
                                  values.location.country,
                                  e?.target?.value
                                );
                              }}
                              value={values.location.state}
                              required
                              disabled={!values.location.country?.length}
                            >
                              <option value="">Select State</option>
                              {countriesAndStates
                                ?.find(
                                  (item1: any) =>
                                    item1.iso2 === values.location.country
                                )
                                ?.states?.map((item: any) => (
                                  <option
                                    key={item?.id}
                                    value={item?.state_code}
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
                        </div>
                      </div>
                      <div className='row pb-3"'>
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              City <span className="text-danger">*</span>
                            </span>
                          </label>
                        </div>
                        <div className="col-6">
                          <div className="mb-3 custom-select-dropdown">
                            <select
                              placeholder="City"
                              className="form-control custom-input"
                              name={`location.city`}
                              onChange={handleChange}
                              value={values.location.city}
                              disabled={!values.location.state?.length}
                              required
                            >
                              <option value="">Select City</option>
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
                        </div>
                      </div>

                      <div className="row pb-3">
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Zip Code <span className="text-danger">*</span>
                            </span>
                          </label>
                        </div>
                        <div className="col-6">
                          <input
                            type="number"
                            id="zipCode"
                            className="form-control"
                            name="location.zipCode"
                            value={values.location.zipCode}
                            onChange={handleChange}
                          />
                          {errors.location &&
                            errors.location.zipCode &&
                            touched.location &&
                            touched.location.zipCode &&
                            errors.location && (
                              <p className="text-danger">
                                {errors?.location?.zipCode}
                              </p>
                            )}
                        </div>
                      </div>
                      <div className="d-flex justify-content-center align-items-center">
                        {/* <button
                          type="submit"
                          className="btn-custom mt-6 w-30 "
                          data-dismiss="modal"
                        >
                          Save
                        </button> */}
                        <button
                          type="submit"
                          className="btn-custom mt-6 w-30 "
                          data-dismiss="modal"
                          disabled={loading}
                        >
                          {!loading ? (
                            'Save Changes'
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
                </form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddFarm;
