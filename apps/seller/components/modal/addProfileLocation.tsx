/* eslint-disable */
'use client';
import { useMutation } from '@apollo/client';
import { Formik } from 'formik';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';

import CloseIcon from '../../assets/Close.png';
import {
  GoogleMap,
  Marker,
  Libraries,
  StandaloneSearchBox,
} from '@react-google-maps/api';
import { ADD_NEW_FARM } from '../../graphql/mutation/product';
import addFarmValidation from '../../validations/addFarmValidation';
import Cookies from 'js-cookie';

const mapContainerStyle = {
  width: '100%',
  height: '400px', // default height for desktop
};
const center = {
  lat: 7.2905715, // default latitude
  lng: 80.6337262, // default longitude
};

const AddFarm = (props: any) => {
  const [addFarm] = useMutation(ADD_NEW_FARM);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { cities, countriesAndStates, setCities } = props;

  const [newErrors, setNewErrors] = useState({
    country: '',
    state: '',
    city: '',
  });

  const [initialValues, setInitialValues] = useState({
    farmName: '',
    farmNumber: '',
    location: {
      addressLine1: '',
      addressLine2: '',
      country: '',
      city: '',
      state: '',
      zipCode: '',
    },
  });

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  // map -----------------
  const libraries: Libraries = ['places'];
  const [coordinates, setCoordinates] = useState(center);
  const [placeDetails, setPlaceDetails] = useState(null);
  const searchBoxRef: any = useRef(null);

  const fetchCity = (country: string, state: string) => {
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
      })
      .catch((error) => console.log('error', error));
  };

const updateAddressFields = (
  addressValues: any,
  setFieldValue: any,
  // fetchCity: (country: string, state: string) => void
) => {
  if (addressValues) {
    let detectedCountry = "";
    let detectedState = "";
    let streetNumber = "";
    let route = "";
    let fallbackAddress = "";

    addressValues.forEach((component: any) => {
      if (component.types.includes("street_number")) {
        streetNumber = component.long_name;
      } else if (component.types.includes("route")) {
        route = component.long_name;
      } else if (component.types.includes("premise")) {
        setFieldValue("location.addressLine1", component.long_name);
      } else if (
        component.types.includes("sublocality") &&
        component.types.includes("sublocality_level_1")
      ) {
        setFieldValue("location.addressLine2", component.long_name);
      } else if (component.types.includes("administrative_area_level_3")) {
        setFieldValue("location.city", component.long_name);
      } else if (component.types.includes("administrative_area_level_1")) {
        detectedState = component.long_name;
        setFieldValue("location.state", detectedState);
      } else if (
        component.types.includes("country") &&
        component.types.includes("political")
      ) {
        detectedCountry = component.long_name;
        setFieldValue("location.country", detectedCountry);
      } else if (component.types.includes("postal_code")) {
        setFieldValue("location.zipCode", component.long_name);
      }
    });

  
    if (streetNumber || route) {
      setFieldValue("location.addressLine1", `${streetNumber} ${route}`.trim());
    } else if (!streetNumber && !route) {
      // fallback to formatted_address if nothing else
      setFieldValue(
        "location.addressLine1",
        fallbackAddress || "Address not available"
      );
    }

    //  Trigger fetchCity only when both are available
    if (detectedCountry && detectedState) {
      fetchCity(detectedCountry, detectedState);
    }
  }
};


  const onSearchBoxLoad = (ref: any) => {
    searchBoxRef.current = ref;
  };

  const onPlacesChanged = (setFieldValue: any) => {
    if (searchBoxRef.current) {
      const places = searchBoxRef.current.getPlaces();
      if (places.length === 0) return;

      const place = places[0];
      const location = place.geometry.location;
      setCoordinates({
        lat: location.lat(),
        lng: location.lng(),
      });
      setPlaceDetails(place);
      updateAddressFields(place.address_components, setFieldValue);
    }
  };

const handleMapClick = useCallback(
  // eslint-disable-next-line
  (event: any, setFieldValue: any) => {
    const clickedLat = event.latLng.lat();
    const clickedLng = event.latLng.lng();
    setCoordinates({
      lat: clickedLat,
      lng: clickedLng,
    });

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode(
      { location: { lat: clickedLat, lng: clickedLng } },
      (results: any, status) => {
        if (status === 'OK' && results[0]) {
          const addressComponents = results[0].address_components;

          let addressLine1 = "";
          let addressLine2 = "";
          let city = "";
          let state = "";
          let country = "";
          let zipCode = "";

          addressComponents.forEach((component: any) => {
            if (component.types.includes("premise")) {
              addressLine1 = component.long_name;
            } else if (component.types.includes("street_number")) {
              addressLine1 = component.long_name + " " + addressLine1;
            } else if (component.types.includes("route")) {
              addressLine1 = addressLine1
                ? `${addressLine1}, ${component.long_name}`
                : component.long_name;
            } else if (component.types.includes("sublocality_level_1")) {
              addressLine2 = component.long_name;
            } else if (component.types.includes("locality")) {
              city = component.long_name;
            } else if (component.types.includes("administrative_area_level_2")) {
              if (!city) city = component.long_name; // fallback if locality missing
            } else if (component.types.includes("administrative_area_level_1")) {
              state = component.long_name;
            } else if (component.types.includes("country")) {
              country = component.long_name;
            } else if (component.types.includes("postal_code")) {
              zipCode = component.long_name;
            }
          });

          // Set fallback if line1 is still empty
          if (!addressLine1 && results[0].formatted_address) {
            addressLine1 = results[0].formatted_address.split(",")[0];
          }

          setFieldValue("location.addressLine1", addressLine1);
          setFieldValue("location.addressLine2", addressLine2);
          setFieldValue("location.city", city);
          setFieldValue("location.state", state);
          setFieldValue("location.country", country);
          setFieldValue("location.zipCode", zipCode);

          // Fetch cities based on detected country and state
          if (country && state) {
            fetchCity(country, state);
          }

          setPlaceDetails(results[0]);
        } else {
          console.error("Geocoder failed due to: " + status);
        }
      }
    );
  },
  [countriesAndStates, setCities]
);



const handleUseCurrentLocation = (setFieldValue: any) => {
  if (!navigator.geolocation) {
    toast.error('Geolocation is not supported by your browser.');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      setCoordinates({ lat, lng });

      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results: any, status) => {
        if (status === 'OK' && results[0]) {
          const addressComponents = results[0].address_components;
          let detectedCountry = '';
          let detectedState = '';

          addressComponents.forEach((component: any) => {
            if (component.types.includes('premise')) {
              setFieldValue('location.addressLine1', component.long_name);
            } else if (
              component.types.includes('sublocality') &&
              component.types.includes('sublocality_level_1')
            ) {
              setFieldValue('location.addressLine2', component.long_name);
            } else if (
              component.types.includes('administrative_area_level_3')
            ) {
              setFieldValue('location.city', component.long_name);
            } else if (
              component.types.includes('administrative_area_level_1')
            ) {
              detectedState = component.long_name;
              setFieldValue('location.state', detectedState);
            } else if (
              component.types.includes('country') &&
              component.types.includes('political')
            ) {
              detectedCountry = component.long_name;
              setFieldValue('location.country', detectedCountry);
            } else if (component.types.includes('postal_code')) {
              setFieldValue('location.zipCode', component.long_name);
            }
          });

          //  Fetch cities based on detected state and country
          if (detectedCountry && detectedState) {
            fetchCity(detectedCountry, detectedState);
          }

          setPlaceDetails(results[0]);
        } else {
          toast.error('Unable to retrieve your location details.');
        }
      });
    },
    (error) => {
      if (error.code === error.PERMISSION_DENIED) {
        toast.error('Location permission denied.');
      } else {
        toast.error('Unable to fetch your current location.');
      }
    }
  );
};

  useEffect(() => {
    if (initialValues?.location?.country && initialValues?.location?.state) {
      fetchCity(
        initialValues?.location?.country,
        initialValues?.location?.state
      );
    }
  }, [initialValues]);

  // map -----------------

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
          longitude: coordinates?.lat || '',
          latitude: coordinates?.lng || '',
        },
      };
      // if (
      //   FarmInput.location.latitude === 80.6337262 &&
      //   FarmInput.location.longitude === 7.2905715
      // ) {
      //   toast.error('Please choose a location on the map!');
      //   return;
      // }

      const { data } = await addFarm({
        variables: {
          input: FarmInput,
          sellerId: currentSeller,
        },
      });
      toast.success('Farm Added Successfully');
      props.onClose();
      setTimeout(() => {
        window.location.reload()
      }, 1000);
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
          <div className="modal-content position-relative pac-container">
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
              initialValues={initialValues}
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
                setFieldValue,
              }) => (
                <form onSubmit={handleSubmit}>
                  <div className="modal-header p-6 pb-2 justify-content-center border-0">
                    <h5 className="" id="exampleModalLongTitle ">
                      Add New Farm
                    </h5>
                  </div>

                  <div className="modal-body modal-scroll">
                    {/* farm name */}
                    <div className="row mt-3 ">
                      <div className="col-6">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Farm Name <span className="text-danger">*</span>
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
                        <div className="col-lg-12 p-0">
                          <div>
                            {/* search bar of map */}
                              <div className="mb-2 text-end">
                      <button
                        type="button"
                        className="btn btn-dark "
                        onClick={() => handleUseCurrentLocation(setFieldValue)}
                      >
                         Use Current Location
                      </button>
                    </div>
                            <StandaloneSearchBox
                              onLoad={onSearchBoxLoad}
                              onPlacesChanged={() =>
                                onPlacesChanged(setFieldValue)
                              }
                            >
                              <input
                                type="text"
                                placeholder="Map Search"
                                className="mb-3 form-control"
                              />
                            </StandaloneSearchBox>
                            <GoogleMap
                              mapContainerStyle={mapContainerStyle}
                              zoom={10}
                              center={coordinates || center}
                              onClick={(e) => handleMapClick(e, setFieldValue)}
                            >
                              <Marker position={coordinates} />
                            </GoogleMap>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* other details */}
                    <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3 mt-3">
                      {/* USDA (FSA) Farm Number */}
                      <div className="row pb-3">
                        <div className="col-6">
                          <label
                            className="form-label-custom m-0"
                            htmlFor="name"
                          >
                            <span className="form-label-custom">
                              USDA (FSA) Farm Number{' '}
                              {/* <span className="text-danger">*</span> */}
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
                            onChange={(e) => {
                              if (e?.target?.value?.length <= 20) {
                                setFieldValue('farmNumber', e?.target?.value);
                              }
                            }}
                            value={values.farmNumber}
                            maxLength={20}
                            onKeyDown={(event) => {
                              if (event.key == '.' || event.key === '-') {
                                event.preventDefault();
                              }
                            }}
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

                      {/* Address Line 1 */}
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
                            value={values.location.addressLine1}
                            onChange={handleChange}
                          />
                          {!initialValues.location.addressLine1 && (
                            <p className="text-danger">
                              {errors?.location?.addressLine1}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Address Line 2 */}
                      <div className="row pb-3">
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Address Line 2
                              {/* {' '}<span className="text-danger">*</span> */}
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
                          {!initialValues.location.addressLine2 && (
                            <p className="text-danger">
                              {errors?.location?.addressLine2}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Country */}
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
                              value={values.location.country}
                              onChange={handleChange}
                              required
                            >
                              <option value="">Select Country</option>
                              {countriesAndStates?.map((item: any) => (
                                <option key={item?.id} value={item?.name}>
                                  {item?.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* State */}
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
                              value={values.location.state}
                              onChange={(e) => {
                                handleChange(e);
                                fetchCity(
                                  values.location.country,
                                  e?.target?.value
                                );
                              }}
                              disabled={!values.location.country?.length}
                              required
                            >
                              <option value="">Select State</option>
                              {countriesAndStates
                                ?.find(
                                  (item1: any) =>
                                    item1.name === values.location.country
                                )
                                ?.states?.map((item: any) => (
                                  <option key={item?.id} value={item?.name}>
                                    {item?.name}
                                  </option>
                                ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* City */}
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
                              value={values.location.city}
                              onChange={handleChange}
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
                          </div>
                        </div>
                      </div>

                      {/* zip code */}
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
                            type="text"
                            id="zipCode"
                            className="form-control"
                            name="location.zipCode"
                            value={values.location.zipCode}
                            onChange={handleChange}
                          />
                          {!initialValues.location.zipCode && (
                            <p className="text-danger">
                              {errors?.location?.zipCode}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* save changes button */}
                      <div className="d-flex justify-content-center align-items-center">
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
