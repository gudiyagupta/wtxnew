'use client';
// third party
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
import PhoneInputWithCountrySelect from 'react-phone-number-input';
import { PiBuildingsBold , PiHashBold } from "react-icons/pi";
import { MdEmail } from "react-icons/md";
import { IoGlobeSharp } from "react-icons/io5";
import { FaPhone } from "react-icons/fa6";
import { FaFileAlt } from "react-icons/fa";
// custom
import { EditProfileProps } from '../interface';
import useProfile from '../useProfile';
import stepTwoValidationSchema from 'apps/ppd/validations/onboarding/stepTwoValidation';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
} from 'apps/ppd/components';
import {
  businessTypeDropdown,
  industryTypeDropdown,
} from '../../../(auth)/onboarding/constant';
import Tooltip from 'apps/ppd/components/tooltip/DynamicTooltip';

const EditBusinessProfile: React.FC<EditProfileProps> = ({ details }) => {
  const { stepWiseOnboardingAction, stepWiseOnboardingLoading } = useProfile();
  const aboutCompanyLimit = 800;

  // form values - step 2
  const stepTwoInitialValues = {
    businessRegistrationNumber: details?.businessRegistrationNumber || '',
    typeOfBusiness: details?.typeOfBusiness || '',
    typeOfIndustry: details?.typeOfIndustry || '',
    businessEmailId: details?.businessEmailId || '',
    businessPhoneNumber: details?.businessPhoneNumber || '',
    companyWebsite: details?.companyWebsite || '',
    aboutCompany: details?.aboutCompany || '',
  };

  // handle redirection
  const redirectToProfile = () => {
    window.location.href = '/app/profile';
  };

  // handle submit
  const handleSubmitStepTwo = async (values: any) => {
    try {
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_2',
            skipStep: false,
            step2Data: {
              businessRegistrationNumber: values?.businessRegistrationNumber,
              typeOfBusiness: values?.typeOfBusiness,
              businessEmailId: values?.businessEmailId,
              typeOfIndustry: values?.typeOfIndustry,
              businessPhoneNumber: values?.businessPhoneNumber,
              companyWebsite: values?.companyWebsite,
              aboutCompany: values?.aboutCompany,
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

  return (
    <div>
      <Formik
        initialValues={stepTwoInitialValues}
        validationSchema={stepTwoValidationSchema}
        enableReinitialize
        onSubmit={(values) => {
          handleSubmitStepTwo(values);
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
              {/* Business Registration Number - Required */}
              <Field
                component={CustomInput}
                label="Business Registration Number"
                name="businessRegistrationNumber"
                placeHolder="Business Registration Number"
                className="form-control"
                type="string"
                icon={<PiHashBold size={16}/>}
                showLabel
                showInputBelow
              />

              {/* Type of Business (Input field) - Required */}
              <Field
                component={CustomDropdown}
                label="Type of Business"
                name="typeOfBusiness"
                placeHolder="Type of Business"
                className="form-control"
                type="string"
                icon={<PiBuildingsBold size={16} />}
                showLabel
                showInputBelow
                options={businessTypeDropdown}
                handleChange={handleChange}
              />

              {/* Type of Industry - Required */}
              <Field
                component={CustomDropdown}
                label="Type of Industry"
                name="typeOfIndustry"
                placeHolder="Type of Industry"
                className="form-control"
                type="string"
                showLabel
                showInputBelow
                options={industryTypeDropdown}
                handleChange={handleChange}
              />

              {/* Business Email ID - Not Required */}
              <Field
                component={CustomInput}
                label="Business Email ID"
                name="businessEmailId"
                placeHolder="Business Email ID"
                className="form-control"
                type="string"
                icon={<MdEmail size={16}/>}
                showLabel
                showInputBelow
                isRequired={false}
              />

              {/* Business Phone Number - Not Required */}
              <div className="my-3">
                <label className="form-label-custom" htmlFor="name">
                  <FaPhone className='me-1'/>
                  <span className="form-label-custom fw-semibold">
                    Business Phone
                  </span>
                </label>
                <PhoneInputWithCountrySelect
                  name="businessPhoneNumber"
                  defaultCountry="US"
                  placeholder="Eg. 9999065439"
                  value={values?.businessPhoneNumber}
                  onChange={(e) => {
                    setFieldValue('businessPhoneNumber', e);
                  }}
                />
                {errors.businessPhoneNumber && touched.businessPhoneNumber && errors.businessPhoneNumber && (
                  <p className='text-danger ms-8'>
                    {errors?.businessPhoneNumber as string}
                  </p>
                )}
              </div>

              {/* Company Website (Input field) - Not Required */}
              <Field
                component={CustomInput}
                label="Company Website"
                name="companyWebsite"
                placeHolder="Company Website"
                className="form-control"
                type="string"
                icon={<IoGlobeSharp size={16}/>}
                showLabel
                showInputBelow
                isRequired={false}
              />

              {/* About Company  (Input field) - Not Required */}
              <Field
                component={CustomInput}
                label={
                  <span className="d-flex align-items-center gap-1">
                    <FaFileAlt size={16}/>
                    About your business
                    <Tooltip>Describe your core business activities, products/services, and target customers.</Tooltip>
                  </span>
                }
                name="aboutCompany"
                placeHolder="About Company"
                className="form-control"
                type="string"
                showLabel
                showInputBelow
                isRequired={false}
                maxLength={aboutCompanyLimit}
              />
              <div className="text-muted text-end small">
                {(values?.aboutCompany?.length || 0)}/{aboutCompanyLimit}
              </div>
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
        )}
      </Formik>
    </div>
  );
};

export default EditBusinessProfile;
