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
import layoutStyles from './OnboardingLayout.module.css';
import headerTooltipStyles from './StepOneOnboarding.module.css';
import stepOneStyles from './StepOneOnboarding.module.css';

const StepOneOnboarding: React.FC<StepOnboardingProps> = ({
  currentStep,
  handleStepChange,
  onStepComplete,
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
  const primaryAddress = stepData?.addresses?.[0];
  const stepOneInitialValues = {
    registeredBusinessName: stepData?.registeredBusinessName || '',
    addressLine: primaryAddress?.addressLine1 || stepData?.addressLine || '',
    country: primaryAddress?.country || stepData?.country || '',
    provinceState: primaryAddress?.provinceState || primaryAddress?.state || stepData?.provinceState || '',
    city: primaryAddress?.city || stepData?.city || '',
    zipPostalCode: primaryAddress?.zipPostalCode || primaryAddress?.zipCode || stepData?.zipPostalCode || '',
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
        refetchUserDetail();
        onStepComplete(currentStep);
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
      const defaultCountry = primaryAddress?.country || stepData?.country;
      const defaultState = primaryAddress?.provinceState || primaryAddress?.state || stepData?.provinceState;
      if (defaultCountry && countryOptions?.length > 0) {
        await handleCountryChange(defaultCountry);
        if (defaultState) {
          handleStateChange(defaultState, defaultCountry);
        }
      }
    };

    fetchList();
  }, [primaryAddress?.country, primaryAddress?.provinceState, primaryAddress?.state, stepData?.country, stepData?.provinceState, countryOptions]);

  return (
    <>
      {/* title */}
      <div className="d-flex align-items-center gap-2 mb-3">
        <h4 className="fw-bold info-title mb-0">Business Identification</h4>
        {/* <div className={headerTooltipStyles.tooltipWrapper}>
          <button
            type="button"
            className={headerTooltipStyles.tooltipIcon}
            aria-describedby="step1-header-tooltip"
          >
            ?
          </button>
          <div
            className={headerTooltipStyles.tooltipTip}
            role="tooltip"
            id="step1-header-tooltip"
          >
            <p className="mb-0">
              Please enter the official business name, registered address, and (if you&apos;re a
              U.S. seller) the USDA Farm Number exactly as they appear on your legal documents; this
              helps us verify your identity before progressing to document uploads.
            </p>
          </div>
        </div> */}
      </div>

      <Formik
        initialValues={stepOneInitialValues}
        validationSchema={stepOneValidationSchema}
        enableReinitialize
        onSubmit={(values) => {
          handleSubmitStepOne(values);
        }}
      >
        {({ values, setFieldValue, handleChange, handleSubmit, errors, touched }) => (
          <form onSubmit={handleSubmit} className={layoutStyles.form}>
            <div className={`modal-body ${layoutStyles.scrollArea}`}>
              <div className="d-flex flex-column gap-3">
                <Field
                  component={CustomInput}
                  label={
                    <span className="d-flex align-items-center gap-1">
                      <Building2 size={16} />
                      Registered Business Name
                    </span>
                  }
                  name="registeredBusinessName"
                  placeHolder="Registered Business Name"
                  className="form-control"
                  type="string"
                  showInputBelow
                />

                <div className={stepOneStyles.aboutCompanyWrapper}>
                  <Field
                    component={CustomInput}
                    label={
                      <span className="d-flex align-items-center gap-1">
                        Business Association Number
                        <span className="text-danger">*</span>
                      </span>
                    }
                    name="businessAssociationNumber"
                    placeHolder="Business Association Number"
                    className="form-control"
                    type="string"
                    showInputBelow
                    isRequired={false}
                  />
                  <div className={stepOneStyles.tooltipWrapper}>
                    <button
                      type="button"
                      aria-label="Business Association Number guidance"
                      aria-describedby="business-association-tooltip"
                      className={stepOneStyles.tooltipIcon}
                    >
                      ?
                    </button>
                    <div
                      className={stepOneStyles.tooltipTip}
                      role="tooltip"
                      id="business-association-tooltip"
                    >
                      <p className="mb-0">
                        If your business is registered with a trade body, cooperative, or industry association for packers, processors, or distributors, enter the membership number here. If you are not a member, you may leave this blank.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-column gap-1">
                  <label className="form-label-custom fw-semibold text-nowrap">
                    Service Provided In <span className="form-label-required">*</span>
                  </label>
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

              <h5 className="fw-bold mt-5 mb-3">
                Registered Business Address <span className="form-label-required">*</span>
              </h5>

              <div className="d-flex flex-column gap-3">
                <CustomAddressInput
                  innerRef={addressRef}
                  label="Address Line"
                  name="addressLine"
                  id="address_line"
                  placeHolder="Address Line"
                  className="form-control"
                  type="string"
                  showLabel={false}
                  showInputBelow
                  countryOptions={countryOptions}
                  handleCountryChange={handleCountryChange}
                  handleStateChange={handleStateChange}
                />

                <Field
                  component={CustomDropdown}
                  label="Country"
                  name="country"
                  value={values?.country}
                  placeHolder="Country"
                  className="form-control"
                  type="string"
                  showLabel={false}
                  showInputBelow
                  options={countryOptions}
                  handleChange={(e: any) => {
                    handleChange(e);
                    handleCountryChange(e?.target?.value);
                  }}
                  showSelect
                />

                <Field
                  component={CustomDropdown}
                  label="Province/State"
                  name="provinceState"
                  value={values?.provinceState}
                  placeHolder="Province/State"
                  className="form-control"
                  type="string"
                  showLabel={false}
                  showInputBelow
                  options={stateOptions}
                  handleChange={(e: any) => {
                    handleChange(e);
                    handleStateChange(e?.target?.value, values?.country);
                  }}
                  showSelect
                />

                <Field
                  component={CustomDropdown}
                  label="City"
                  name="city"
                  value={values?.city}
                  placeHolder="City"
                  className="form-control"
                  type="string"
                  showLabel={false}
                  showInputBelow
                  options={cityOptions}
                  handleChange={handleChange}
                  showSelect
                />

                <Field
                  component={CustomInput}
                  label="Zip/Postal Code"
                  name="zipPostalCode"
                  placeHolder="Zip/Postal Code"
                  className="form-control"
                  type="string"
                  showLabel={false}
                  showInputBelow
                />
              </div>
            </div>

            <div className={`${layoutStyles.actions}`}>
              <button
                className={`${layoutStyles.actionButton} btn_light_blue`}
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
              <button
                className={`${layoutStyles.actionButton} btn_dark_blue`}
                type="submit"
                disabled={stepWiseOnboardingLoading}
              >
                {!skipStep && stepWiseOnboardingLoading ? (
                  <ButtonSpinner />
                ) : (
                  'Next'
                )}
              </button>
            </div>
          </form>
        )}
      </Formik>
    </>
  );
};

export default StepOneOnboarding;
