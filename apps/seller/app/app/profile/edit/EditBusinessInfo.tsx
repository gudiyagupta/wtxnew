'use client';
// third party
import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@apollo/client';
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
import { Hash, Building2 } from 'lucide-react';
// custom
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
} from 'apps/seller/components';
import stepOneValidationSchema from 'apps/seller/validations/onboarding/stepOneValidation';
import { EditProfileProps } from '../interface';
import {
  CityOption,
  CountryOption,
  fetchCities,
  fetchCountriesStates,
  fetchStates,
  StateOption,
} from 'apps/seller/utils';
// api
import { STEP_WISE_ONBOARDING_ACTION } from 'apps/seller/graphql/mutation/auth';
import CustomAddressInput from 'apps/seller/app/(auth)/onboarding/CustomAddressInput';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';

const EditBusinessInfo: React.FC<EditProfileProps> = ({ details }) => {
  const primaryAddress = details?.addresses?.[0];
  // form values
  const stepOneInitialValues = {
    usdaNumber: details?.usdaNumber || '',
    registeredBusinessName: details?.registeredBusinessName || '',
    addressLine:
      primaryAddress?.addressLine1 ||
      primaryAddress?.addressLine ||
      details?.addressLine ||
      '',
    country: primaryAddress?.country || details?.country || '',
    provinceState:
      primaryAddress?.provinceState || details?.provinceState || '',
    city: primaryAddress?.city || details?.city || '',
    zipPostalCode:
      primaryAddress?.zipPostalCode || details?.zipPostalCode || '',
  };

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
 const addressRef = useRef<HTMLInputElement>(null);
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
      setCountryOptions(countriesData);
    };

    fetchData();
  }, []);

  // fetch address dropdown values
  useEffect(() => {
    const fetchList = async () => {
      if (details?.country && countryOptions?.length > 0) {
        await handleCountryChange(details?.country);
        if (details?.provinceState) {
          await handleStateChange(details?.provinceState, details?.country);
        }
      }
    };

    fetchList();
  }, [details?.country, details?.provinceState, countryOptions]);

  return (
    <div>
      <Formik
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
        {({ values, errors, touched, handleChange, handleSubmit }) => (
          <>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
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
                  name="usdaNumber"
                  placeHolder="Enter USDA farm number"
                  className="form-control"
                  type="number"
                  icon={<Hash size={16} />}
                  showLabel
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
                  label="Registered Business Name"
                  name="registeredBusinessName"
                  placeHolder="Enter your registered business name"
                  className="form-control"
                  type="string"
                  icon={<Building2 size={16} />}
                  showLabel
                  showInputBelow
                />

             
                {/* new com */}
                <>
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
