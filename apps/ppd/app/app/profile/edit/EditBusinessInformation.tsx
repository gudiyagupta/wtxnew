'use client';
// third party
import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@apollo/client';
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
import { Building2 } from 'lucide-react';
import Select from 'react-select';
// custom
import { EditProfileProps } from '../interface';
import {
  CityOption,
  CountryOption,
  fetchCities,
  fetchCountriesStates,
  fetchStates,
  StateOption,
} from 'apps/ppd/utils';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
} from 'apps/ppd/components';
import stepOneValidationSchema from 'apps/ppd/validations/onboarding/stepOneValidation';
// api
import { STEP_WISE_ONBOARDING_ACTION } from 'apps/ppd/graphql/mutation/auth';
import CustomAddressInput from 'apps/ppd/app/(auth)/onboarding/CustomAddressInput';
import Tooltip from 'apps/ppd/components/tooltip/DynamicTooltip';

const serviceProvidedInSelectStyles = {
  menuPortal: (base: Record<string, unknown>) => ({
    ...base,
    zIndex: 9999,
  }),
};

const EditBusinessInfo: React.FC<EditProfileProps> = ({ details }) => {
  const primaryAddress = details?.addresses?.[0];
  const stepOneInitialValues = {
    registeredBusinessName: details?.registeredBusinessName || '',
    addressLine: primaryAddress?.addressLine1 || '',
    country: primaryAddress?.country || '',
    provinceState: primaryAddress?.state || '',
    city: primaryAddress?.city || '',
    zipPostalCode: primaryAddress?.zipCode || '',
    serviceProvidedIn: details?.serviceProvidedIn || [],
    businessAssociationNumber: details?.businessAssociationNumber || '',
  };

  const addressRef = useRef<HTMLInputElement>(null);

  // address dropdown
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);
  const [stateOptions, setStateOptions] = useState<StateOption[]>([]);
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);

  // api - step vise onboarding
  const [stepWiseOnboardingAction, { loading: stepWiseOnboardingLoading }] =
    useMutation(STEP_WISE_ONBOARDING_ACTION);

  // handle redirection
  const redirectToProfile = () => {
    window.location.href = '/app/profile';
  };

  // handle submit step 1
  const handleSubmitStepOne = async (values: any) => {
    // call onboarding api to submit step 1
    try {
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_1',
            skipStep: false,
            step1Data: {
              usdaNumber: values?.usdaNumber,
              registeredBusinessName: values?.registeredBusinessName,
              serviceProvidedIn: values?.serviceProvidedIn,
              businessAssociationNumber: values?.businessAssociationNumber,
              addresses: [
                {
                  addressLine1: values?.addressLine,
                  country: values?.country,
                  state: values?.provinceState,
                  city: values?.city,
                  zipCode: values?.zipPostalCode,
                },
              ],
            },
          },
        },
      });

      // handle response
      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        // redirect to profile
        setTimeout(() => {
          redirectToProfile();
        }, 2000); // 2s
      } else {
        toast.error(data?.stepWiseOnboarding?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.message);
    }
  };

  // handle country change
  const handleCountryChange = async (selectedValue: string) => {
    setCityOptions([]);
    const tempList = await fetchStates(selectedValue, countryOptions);
    setStateOptions(tempList);
  };

  // handle state change
  const handleStateChange = async (state: string, country: string) => {
    const tempList = await fetchCities(state, country);
    setCityOptions(tempList);
  };

  // handle fetch country
  useEffect(() => {
    const fetchData = async () => {
      const countriesData = await fetchCountriesStates();
      setCountryOptions([...countriesData]);
    };

    fetchData();
  }, []);

  // fetch address dropdown values
  useEffect(() => {
    const fetchList = async () => {
      if (primaryAddress?.country && countryOptions?.length > 0) {
        await handleCountryChange(primaryAddress.country);
        if (primaryAddress?.state) {
          await handleStateChange(primaryAddress.state, primaryAddress.country);
        }
      }
    };

    fetchList();
  }, [primaryAddress?.country, primaryAddress?.state, countryOptions]);

  return (
    <div>
      <Formik
        initialValues={stepOneInitialValues}
        validationSchema={stepOneValidationSchema}
        enableReinitialize
        onSubmit={(values, { resetForm }) => {
          handleSubmitStepOne(values);
        }}
      >
        {({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
          <>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Registered Business Name - Required */}
                <Field
                  component={CustomInput}
                  label={
                    <span>
                      <Building2 size={16} className="me-1" />
                      Registered Business Name
                    </span>
                  }
                  name="registeredBusinessName"
                  placeHolder="Enter your registered business name"
                  className="form-control"
                  type="string"
                  showLabel
                  showInputBelow
                />

                <Field
                  component={CustomInput}
                  label={
                    <span className="d-flex align-items-center gap-1">
                      Business Association Number
                      <span className="text-danger">*</span>
                      <Tooltip>If your business is registered with a trade body, cooperative, or industry association for packers, processors, or distributors, enter the membership number here. If you are not a member, you may leave this blank.</Tooltip>
                    </span>
                  }
                  name="businessAssociationNumber"
                  placeHolder="Enter your business association number"
                  className="form-control"
                  type="string"
                  showLabel
                  showInputBelow
                />

                <div className="d-flex flex-column mt-3">
                  <div className="col-4">
                    <label className="form-label-custom fw-semibold text-nowrap">
                      Service Provided In <span className="form-label-required">*</span>
                    </label>
                  </div>
                  <div className="col-12">
                    <Select
                      isMulti
                      name="serviceProvidedIn"
                      options={countryOptions}
                      menuPortalTarget={
                        typeof window !== 'undefined' ? document.body : undefined
                      }
                      menuPosition="fixed"
                      styles={serviceProvidedInSelectStyles}
                      value={countryOptions.filter(option =>
                        values.serviceProvidedIn.includes(option.value)
                      )}
                      onChange={(selectedOptions) => {
                        setFieldValue(
                          'serviceProvidedIn',
                          selectedOptions ? selectedOptions.map((opt: any) => opt.value) : []
                        );
                      }}
                      className="basic-multi-select"
                      classNamePrefix="select"
                      placeholder="Select countries"
                      onBlur={() => setFieldValue('serviceProvidedIn', values.serviceProvidedIn)}
                    />
                    {/* Show validation error */}
                    {touched.serviceProvidedIn && errors.serviceProvidedIn && (
                      <div className="text-danger mt-1">
                        {typeof errors.serviceProvidedIn === 'string'
                          ? errors.serviceProvidedIn
                          : Array.isArray(errors.serviceProvidedIn)
                            ? errors.serviceProvidedIn.join(', ')
                            : null}
                      </div>
                    )}
                  </div>
                </div>

                {/* Registered Business Address - Required */}
                {/* title */}
                <h5 className="fw-bold my-6">
                  Registered Business Address{' '}
                  <span className="form-label-required">*</span>
                </h5>
                <>
                  {/* Address Line */}
                  <CustomAddressInput
                    innerRef={addressRef}
                    label="Address Line"
                    name="addressLine"
                    id="address_line"
                    placeHolder="123 business street"
                    className="form-control"
                    type="string"
                    showLabel
                    showInputBelow
                    countryOptions={countryOptions}
                    handleCountryChange={handleCountryChange}
                    handleStateChange={handleStateChange}
                  />

                  <div className="">
                    {/* Country */}
                    <Field
                      component={CustomDropdown}
                      label="Country"
                      name="country"
                      value={values?.country}
                      placeHolder="Country"
                      className="form-control"
                      type="string"
                      showLabel
                      showInputBelow
                      options={countryOptions}
                      handleChange={(e: any) => {
                        handleChange(e);
                        handleCountryChange(e?.target?.value);
                      }}
                    />

                    {/* Province/State */}
                    <Field
                      component={CustomDropdown}
                      label="Province/State"
                      name="provinceState"
                      value={values?.provinceState}
                      placeHolder="Province/State"
                      className="form-control"
                      type="string"
                      showLabel
                      showInputBelow
                      options={stateOptions}
                      handleChange={(e: any) => {
                        handleChange(e);
                        handleStateChange(e?.target?.value, values?.country);
                      }}
                    />
                  </div>

                  {/* d-flex gap-2 justify-content-between */}
                  <div className="">
                    {/* City */}
                    <Field
                      component={CustomDropdown}
                      label="City"
                      name="city"
                      value={values?.city}
                      placeHolder="City"
                      className="form-control"
                      type="string"
                      showLabel
                      showInputBelow
                      options={cityOptions}
                      handleChange={handleChange}
                    />

                    {/* Zip/Postal Code */}
                    <Field
                      component={CustomInput}
                      label="Zip/Postal Code"
                      name="zipPostalCode"
                      placeHolder="Zip/Postal Code"
                      className="form-control"
                      type="string"
                      showLabel
                      showInputBelow
                    />
                  </div>
                </>
              </div>

              {/* skip & next button */}
              <div className={`mt-5 d-flex gap-3 w-100`}>
                {/* Submit */}
                <button
                  className="btn_dark_blue flex-grow-1"
                  type="submit"
                  disabled={stepWiseOnboardingLoading}
                >
                  {stepWiseOnboardingLoading ? <ButtonSpinner /> : 'Submit'}
                </button>
                {/* Cancel */}
                <button
                  className="btn_light_blue flex-grow-1"
                  type="button"
                  onClick={redirectToProfile}
                  disabled={stepWiseOnboardingLoading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
    </div>
  );
};

export default EditBusinessInfo;
