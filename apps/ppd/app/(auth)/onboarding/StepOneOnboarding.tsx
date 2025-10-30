'use client';
// third party
import { useEffect, useRef, useState } from 'react';
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
import { Building2 } from 'lucide-react';
import Select from 'react-select';
// custom
import useOnboarding from './useOnboarding';

import { StepOnboardingProps } from './interface';
import stepOneValidationSchema from 'apps/ppd/validations/onboarding/stepOneValidation';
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
import CustomAddressInput from './CustomAddressInput';
import Tooltip from 'apps/ppd/components/tooltip/DynamicTooltip';

const StepOneOnboarding: React.FC<StepOnboardingProps> = ({
  currentStep,
  handleStepChange,
  isStepCompleted,
  stepData,
  refetchUserDetail,
}) => {
  const {
    stepWiseOnboardingAction,
    stepWiseOnboardingLoading,
    skipStep,
    setSkipStep,
  } = useOnboarding();

  // form values - step 1
  const stepOneInitialValues = {
    registeredBusinessName: stepData?.registeredBusinessName || '',
    addressLine: stepData?.addressLine || '',
    country: stepData?.country || '',
    provinceState: stepData?.provinceState || '',
    city: stepData?.city || '',
    zipPostalCode: stepData?.zipPostalCode || '',
    serviceProvidedIn: stepData?.serviceProvidedIn || [],
    businessAssociationNumber: stepData?.businessAssociationNumber || '',
  };

  const addressRef = useRef<HTMLInputElement>(null);

  // address dropdown
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);
  const [stateOptions, setStateOptions] = useState<StateOption[]>([]);
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);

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
              registeredBusinessName: values?.registeredBusinessName,
              addressLine: values?.addressLine,
              country: values?.country,
              provinceState: values?.provinceState,
              city: values?.city,
              zipPostalCode: values?.zipPostalCode,
              serviceProvidedIn: values?.serviceProvidedIn,
              businessAssociationNumber: values?.businessAssociationNumber,
            },
          },
        },
      });

      // handle response
      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        refetchUserDetail();
        // go to next step
        handleStepChange(currentStep + 1);
      } else {
        toast.error(data?.stepWiseOnboarding?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.message);
    }
  };

  // function to handle skip
  const handleSkipStep = async () => {
    if (isStepCompleted) {
      // go to next step
      handleStepChange(currentStep + 1);
      return;
    }

    // call onboarding api to skip step 1
    try {
      setSkipStep(true);
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_1',
            skipStep: true,
          },
        },
      });

      // handle response
      if (data?.stepWiseOnboarding?.success) {
        // toast.success(data?.stepWiseOnboarding?.message);
        // go to next step
        handleStepChange(currentStep + 1);
      } else {
        toast.error(data?.stepWiseOnboarding?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.message);
    } finally {
      setSkipStep(false);
    }
  };

  // handle country change
  const handleCountryChange = async (selectedValue: string) => {
    setCityOptions([]);
    setStateOptions([]);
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
      if (stepData?.country && countryOptions?.length > 0) {
        await handleCountryChange(stepData?.country);
        if (stepData?.provinceState) {
          handleStateChange(stepData?.provinceState, stepData?.country);
        }
      }
    };

    fetchList();
  }, [stepData?.country, stepData?.provinceState, countryOptions]);

  return (
    <>
      {/* title */}
      <h4 className="fw-bold info-title text-center">Business Information</h4>

      <Formik
        initialValues={stepOneInitialValues}
        validationSchema={stepOneValidationSchema}
        enableReinitialize
        onSubmit={(values) => {
          handleSubmitStepOne(values);
        }}
      >
        {({ values, setFieldValue, handleChange, handleSubmit, errors, touched }) => (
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
                  isRequired={false}
                />
                {/* Service Provided In - Multi Select using react-select */}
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
              <div className="mt-5 d-flex flex-wrap gap-3 w-100">
                {/* Next */}
                <button
                  className="flex-grow-1 btn_dark_blue"
                  type="submit"
                  disabled={stepWiseOnboardingLoading}
                >
                  {!skipStep && stepWiseOnboardingLoading ? (
                    <ButtonSpinner />
                  ) : (
                    'Next'
                  )}
                </button>
                {/* Skip & Go Next */}
                <button
                  className="flex-grow-1 btn_light_blue"
                  type="button"
                  onClick={handleSkipStep}
                  disabled={stepWiseOnboardingLoading}
                >
                  {skipStep && stepWiseOnboardingLoading ? (
                    <ButtonSpinner />
                  ) : (
                    'Skip & Go Next'
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
    </>
  );
};

export default StepOneOnboarding;
