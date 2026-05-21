'use client';
// third party
import { useEffect, useRef, useState, useMemo } from 'react';
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
// custom
import useOnboarding from './useOnboarding';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
} from 'apps/seller/components';
import { Hash, Building2 } from 'lucide-react';
import stepOneValidationSchema from 'apps/seller/validations/onboarding/stepOneValidation';
import { StepOnboardingProps } from './interface';
import {
  fetchCities,
  fetchCountriesStates,
  fetchStates,
  CityOption,
  CountryOption,
  StateOption,
} from 'apps/seller/utils';
import CustomAddressInput from './CustomAddressInput';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import layoutStyles from './OnboardingLayout.module.css';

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

  // Use useMemo to ensure addressFromStepData updates when stepData changes
  // Handle both formats: API returns addresses[0], SSO consent returns flat structure
  const addressFromStepData = useMemo(() => {
    // If stepData has addresses array, use first item
    if (stepData?.addresses && stepData?.addresses?.[0]) {
      return stepData?.addresses?.[0];
    }
    // Otherwise, return stepData directly (SSO consent format)
    return stepData;
  }, [stepData?.addresses, stepData]);

  // form values - step 1
  const stepOneInitialValues = {
    usdaNumber: stepData?.usdaNumber || '',
    registeredBusinessName: stepData?.registeredBusinessName || '',
    addressLine:
      addressFromStepData?.addressLine1 ||
      addressFromStepData?.addressLine ||
      '',
    country: addressFromStepData?.country || '',
    provinceState: addressFromStepData?.provinceState || addressFromStepData?.state || '',
    city: addressFromStepData?.city || '',
    zipPostalCode: addressFromStepData?.zipPostalCode || addressFromStepData?.zipCode || '',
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
              usdaNumber: values?.usdaNumber?.toString(),
              registeredBusinessName: values?.registeredBusinessName,
              addresses: [
                {
                  addressLine1: values?.addressLine,
                  country: values?.country,
                  provinceState: values?.provinceState,
                  city: values?.city,
                  zipPostalCode: values?.zipPostalCode,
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
        setTimeout(() => {
          handleStepChange(currentStep + 1);
        }, 2000); // 2s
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
    setStateOptions([]);
    setCityOptions([]);
    const tempList = fetchStates(selectedValue, countryOptions);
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
      setCountryOptions(countriesData);
    };

    fetchData();
  }, []);

  // fetch address dropdown values when stepData and countryOptions are available
  useEffect(() => {
    const fetchList = async () => {
      const country = addressFromStepData?.country;
      const provinceState = addressFromStepData?.provinceState || addressFromStepData?.state;

      if (!country || countryOptions?.length === 0) {
        return;
      }

      const tempList = countryOptions?.find((c: any) => c?.value === country);
      if (tempList?.states) {
        const formattedStates = tempList?.states?.map((state: any) => ({
          label: state?.name,
          value: state?.name,
          state_code: state.state_code,
        }));
        setStateOptions(formattedStates);
      }

      if (provinceState) {
        const tempList = await fetchCities(provinceState, country);
        setCityOptions(tempList);
      }
    };

    fetchList();
  }, [stepData, countryOptions]);

  // Generate a key based on stepData to force Formik re-initialization
  const formKey = stepData ? JSON.stringify(stepData) : 'initial';

  return (
    <>
      {/* title */}
      <div className="d-flex align-items-center gap-2">
        <h4 className="fw-bold info-title mb-0">Business Identification </h4>
        <Tooltip>
          Please enter the official business name, registered address, and (if you’re a U.S. seller) the USDA Farm Number exactly as they appear on your legal documents; this helps us verify your identity before progressing to document uploads.
        </Tooltip>
      </div>

      <Formik
        key={formKey}
        initialValues={stepOneInitialValues}
        validationSchema={stepOneValidationSchema}
        enableReinitialize
        onSubmit={(values) => {
          handleSubmitStepOne(values);
        }}
        // onKeyDown={(e: any) => {
        //   if (e?.key === 'Enter') {
        //     e?.preventDefault();
        //   }
        // }}
      >
        {({ values, setFieldValue, handleChange, handleSubmit }) => (
          <form onSubmit={handleSubmit} className={layoutStyles.form}>
            <div className={`modal-body ${layoutStyles.scrollArea}`}>
              {/* USDA (FSA) Farm Number - Required */}

              <Field
                component={CustomInput}
                label={
                  <span>
                    <Hash size={16} className="me-1" />
                    USDA Farm Number
                    <Tooltip>For U.S. farmers only. Enter your USDA Farm Service Agency number. Sellers outside the U.S. can leave this blank.</Tooltip>
                  </span>
                }
                // label="USDA Farm Number"
                name="usdaNumber"
                placeHolder="USDA Farm Number"
                className="form-control"
                type="number"
                isRequired={false}
                showInputBelow
                onKeyDown={(e: any) => {
                  if (e?.key == '.' || e?.key === '-') {
                    e?.preventDefault();
                  }
                }}
                onWheel={(e: any) => e.currentTarget.blur()}
                
              />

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
                placeHolder="Registered Business Name"
                className="form-control"
                type="string"
                showInputBelow
              />

              {/* Registered Business Address - Required */}
              {/* title */}
              <h5 className="fw-bold my-2">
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
                  placeHolder="Address Line"
                  className="form-control"
                  type="string"
                  showLabel={false}
                  showInputBelow
                  countryOptions={countryOptions}
                  handleCountryChange={handleCountryChange}
                  handleStateChange={handleStateChange}
                />

                <div className="">
                  {/* Country */}
                  <Field
                    component={CustomDropdown}
                    name="country"
                    value={values?.country}
                    placeHolder="Country"
                    className="form-control"
                    type="string"
                    showInputBelow
                    options={countryOptions}
                    isRequired={false}
                    handleChange={(e: any) => {
                      handleChange(e);
                      handleCountryChange(e?.target?.value);
                    }}
                    showSelect
                  />

                  {/* Province/State */}
                  <Field
                    component={CustomDropdown}
                    name="provinceState"
                    value={values?.provinceState}
                    placeHolder="Province/State"
                    className="form-control"
                    type="string"
                    showInputBelow
                    options={stateOptions}
                    isRequired={false}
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
                    showInputBelow
                    options={cityOptions}
                    isRequired={false}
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
                    showInputBelow
                  />
                </div>
              </>
            </div>

            {/* skip & next button */}
            <div className={`${layoutStyles.actions} d-flex flex-nowrap w-100`}>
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
              {/* Next */}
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
