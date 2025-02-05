'use client';
// third party
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Field, Formik } from 'formik';
import PhoneInput, { parsePhoneNumber } from 'react-phone-number-input';
// custom
import useConfirmShipment from './useConfirmShipment';
import {
  AddressComponent,
  CustomInput,
  ModalHeader,
  PrimaryButton,
} from 'apps/buyer/components';
import payerDetailValidationSchemaSchema from 'apps/buyer/validations/payerDetailValidation';
// api
import { SET_BUYER_DATA } from 'apps/buyer/app/(store)/constant';

interface PayerProps {
  handleClose: () => void;
}

const PayerModal: React.FC<PayerProps> = ({ handleClose }) => {
  const dispatch = useDispatch();

  const { buyerDetails, buyerIdInfo, payerInitialValues } =
    useConfirmShipment();

  // define payer initial values using useMemo
  const initialValues = useMemo(() => {
    return (
      buyerDetails || {
        ...payerInitialValues,
        personName: buyerIdInfo?.fullName ?? '',
        emailAddress: buyerIdInfo?.email ?? '',
        phoneNumber: buyerIdInfo?.phone ?? '',
        phoneExtension: '',
        payerAddressLine1: buyerIdInfo?.address?.addressLine1 ?? '',
        payerAddressLine2: buyerIdInfo?.address?.addressLine2 ?? '',
        payerCountry: buyerIdInfo?.address?.country ?? '',
        payerState: buyerIdInfo?.address?.state ?? '',
        payerCity: buyerIdInfo?.address?.city ?? '',
        payerZipCode: buyerIdInfo?.address?.zipCode ?? '',
        companyName: buyerIdInfo?.businessName ?? '',
      }
    );
  }, [buyerDetails, buyerIdInfo]);

  // manage which address to update
  const payerAddressRef = useRef<HTMLInputElement>(null);

  // states for address
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [formData, setFormData] = useState<any>({
    payerAddressLine1: '',
    payerAddressLine2: '',
    payerCountry: '',
    payerState: '',
    payerCity: '',
    payerZipCode: '',
  });

  const fetchData = async () => {
    const requestOptions = {
      method: 'GET',
      redirect: 'follow' as RequestRedirect,
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/states',
        requestOptions
      );
      const result = await response.json();

      const formattedCountries = result?.data?.map((item: any) => ({
        id: item?.iso2,
        label: item?.name,
        value: item?.name,
        states: item?.states,
      }));
      setCountriesAndStates(formattedCountries);
    } catch (error) {
      console.log('error', error);
    }
  };

  // function call when change country from dropdown
  const handleCountryChange = (e: string, prefix: string) => {
    const selectedCountry = e;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.value === selectedCountry
    );

    const formattedStates = selectedCountryData?.states?.map((item: any) => ({
      label: item?.name,
      value: item?.name,
      state_code: item?.state_code,
    }));
    setStates(formattedStates || []);
    setCities([]);
  };

  // function to get cities once we get country & state, require prefix to update
  const getCities = async (state: string, country: string, prefix: string) => {
    const raw = {
      country: country,
      state: state,
    };

    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    await fetch(
      'https://countriesnow.space/api/v0.1/countries/state/cities',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        const formattedCities = result?.data?.map((city: any) => ({
          label: city,
          value: city,
        }));
        setCities(formattedCities);
      })
      .catch((error) => console.log('error', error));
  };

  // handles address value changes
  useEffect(() => {
    setTimeout(() => {
      console.log('location');
      // Ensure the ref exists before initializing Google Autocomplete
      if (payerAddressRef.current) {
        console.log('searching location');
        const autocompletePayer: any = new google.maps.places.Autocomplete(
          payerAddressRef.current
        );

        const handlePlaceChanged = async (
          autocomplete: any,
          prefix: string
        ) => {
          const place = autocomplete.getPlace();
          const address = place.address_components;
          const addressLine1Parts: string[] = [];
          const addressLine2Parts: string[] = [];
          let state: any;
          let country: any;
          let temp: any;

          const requestOptions = {
            method: 'GET',
            redirect: 'follow' as RequestRedirect,
          };

          try {
            const response = await fetch(
              'https://countriesnow.space/api/v0.1/countries/states',
              requestOptions
            );
            const result = await response.json();
            temp = result?.data;
            const formattedCountries = result?.data?.map((item: any) => ({
              id: item?.iso2,
              label: item?.name,
              value: item?.name,
              states: item?.states,
            }));
            setCountriesAndStates(formattedCountries);
          } catch (error) {
            console.log('error', error);
          }

          for (const item of address) {
            switch (item.types[0]) {
              case 'floor': {
                addressLine1Parts.push(item?.long_name);
                break;
              }
              case 'neighborhood': {
                addressLine1Parts.push(item?.long_name);
                break;
              }
              case 'premise': {
                addressLine1Parts.push(item?.long_name);
                break;
              }
              case 'room': {
                addressLine1Parts.push(item?.long_name);
                break;
              }
              case 'route': {
                addressLine1Parts.push(item?.long_name);
                break;
              }
              case 'street_number': {
                addressLine1Parts.push(item?.long_name);
                break;
              }
              case 'subpremise': {
                addressLine1Parts.push(item?.long_name);
                break;
              }

              case 'intersection': {
                addressLine2Parts.push(item?.long_name);
                break;
              }
              case 'landmark': {
                addressLine2Parts.push(item?.long_name);
                break;
              }
              case 'sublocality': {
                addressLine2Parts.push(item?.long_name);
                break;
              }
              case 'sublocality_level_1': {
                addressLine2Parts.push(item?.long_name);
                break;
              }
              case 'sublocality_level_2': {
                addressLine2Parts.push(item?.long_name);
                break;
              }
              case 'sublocality_level_3': {
                addressLine2Parts.push(item?.long_name);
                break;
              }
              case 'sublocality_level_4': {
                addressLine2Parts.push(item?.long_name);
                break;
              }
              case 'sublocality_level_5': {
                addressLine2Parts.push(item?.long_name);
                break;
              }

              case 'country': {
                country = item?.long_name;
                setFormData((prev: any) => ({
                  ...prev,
                  [`${prefix}AddressLine1`]: addressLine1Parts.join(' '),
                  [`${prefix}AddressLine2`]: addressLine2Parts.join(' '),
                  [`${prefix}Country`]: country,
                }));
                break;
              }
              case 'administrative_area_level_1': {
                state = item?.long_name;
                setFormData((prev: any) => ({
                  ...prev,
                  [`${prefix}State`]: state,
                }));
                break;
              }
              case 'locality': {
                setFormData((prev: any) => ({
                  ...prev,
                  [`${prefix}City`]: item.long_name,
                }));
                break;
              }
              case 'postal_code': {
                setFormData((prev: any) => ({
                  ...prev,
                  [`${prefix}ZipCode`]: item.long_name,
                }));
                break;
              }
              default:
                break;
            }
          }
          const selectedCountryData: any = await temp.find(
            (item: any) => item?.name === country
          );

          const formattedStates = selectedCountryData?.states?.map(
            (item: any) => ({
              label: item?.name,
              value: item?.name,
              state_code: item?.state_code,
            })
          );
          setStates(formattedStates || []);

          getCities(state, country, prefix);
        };

        google.maps.event.addListener(autocompletePayer, 'place_changed', () =>
          handlePlaceChanged(autocompletePayer, 'payer')
        );
      }
    }, 1200);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  // useEffect(() => {
  //   console.log('buyerDetails', buyerDetails);
  // }, [buyerDetails]);

  // function to save payer data in redux
  const handleSavePayerData = (values: any) => {
    dispatch({
      type: SET_BUYER_DATA,
      payload: values,
    });
    handleClose();
  };

  return (
    <>
      <div>
        <div
          className="modal show d-block"
          id="exampleModalCenter"
          role="dialog"
          aria-labelledby="exampleModalCenterTitle"
          aria-hidden="true"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content position-relative">
              {/* modal header */}
              <ModalHeader title="Payer Details" handleClose={handleClose} />

              {/* form */}
              <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={payerDetailValidationSchemaSchema}
                onSubmit={(values, { resetForm }) => {
                  handleSavePayerData(values);
                  // setPayerDataInput({
                  //   contact: {
                  //     personName: values?.personName,
                  //     emailAddress: values?.emailAddress,
                  //     phoneNumber: values?.phoneNumber,
                  //     phoneExtension: values?.phoneExtension,
                  //     companyName: values?.companyName,
                  //   },
                  //   address: {
                  //     // usda: null,
                  //     addressLine1: values?.payerAddressLine1,
                  //     addressLine2: values?.payerAddressLine2,
                  //     city: values?.payerCity,
                  //     state: values?.payerState,
                  //     country: values?.payerCountry,
                  //     zipCode: values?.payerZipCode,
                  //     // longitude: null,
                  //     // latitude: null,
                  //   },
                  // });
                }}
              >
                {({
                  values,
                  errors,
                  touched,
                  setFieldValue,
                  handleChange,
                  handleSubmit,
                }) => (
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                      {/* personName - Person Name */}
                      <Field
                        component={CustomInput}
                        label="Name"
                        name="personName"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* emailAddress - Email Address */}
                      <Field
                        component={CustomInput}
                        label="Email"
                        name="emailAddress"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* phoneNumber, phoneExtension */}
                      <div className="row mt-3">
                        <div className="col-4">
                          <label className="form-label-custom" htmlFor="">
                            <span className="form-label-custom">
                              Phone Number{' '}
                              <span className="text-danger">*</span>
                            </span>
                          </label>
                        </div>
                        <div className="col-8">
                          <PhoneInput
                            name="phoneNumber"
                            defaultCountry="US"
                            onChange={(value) => {
                              if (value) {
                                try {
                                  const parsedNumber = parsePhoneNumber(value);
                                  const phoneNumber =
                                    parsedNumber?.nationalNumber || '';
                                  const phoneExtension = `+${
                                    parsedNumber?.countryCallingCode || ''
                                  }`;

                                  setFieldValue('phoneNumber', phoneNumber);
                                  setFieldValue(
                                    'phoneExtension',
                                    phoneExtension
                                  );
                                } catch (error) {
                                  console.error('Invalid phone number:', error);
                                  setFieldValue('phoneNumber', '');
                                  setFieldValue('phoneExtension', '');
                                }
                              } else {
                                setFieldValue('phoneNumber', '');
                                setFieldValue('phoneExtension', '');
                              }
                            }}
                          />
                          {errors?.phoneNumber && touched?.phoneNumber && (
                            <p className="text-danger">
                              {errors?.phoneNumber as string}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* address */}
                      <AddressComponent
                        values={values}
                        errors={errors}
                        touched={touched}
                        handleChange={handleChange}
                        handleCountryChange={handleCountryChange}
                        countriesAndStates={countriesAndStates}
                        getCities={getCities}
                        setFormData={setFormData}
                        states={states}
                        cities={cities}
                        prefix="payer"
                        addressRef={payerAddressRef}
                      />

                      {/* companyName */}
                      <Field
                        component={CustomInput}
                        label="Company Name"
                        name="companyName"
                        className="form-control"
                        showLabel
                      />

                      {/* accountNumber */}
                      <Field
                        component={CustomInput}
                        label="Account Number"
                        name="accountNumber"
                        className="form-control"
                        showLabel
                        isRequired={false}
                      />

                      {/* tinsNumber */}
                      <Field
                        component={CustomInput}
                        label="TINS Number"
                        name="tinsNumber"
                        className="form-control"
                        showLabel
                      />

                      {/* tinsType */}
                      <Field
                        component={CustomInput}
                        label="TINS Type"
                        name="tinsType"
                        className="form-control"
                        showLabel
                      />
                    </div>

                    {/* submit button */}
                    <PrimaryButton
                      btnText="Submit"
                      isLoading={false}
                      mainClassName="py-5"
                    />
                  </form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PayerModal;
