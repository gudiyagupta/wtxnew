'use client';
import { Toaster, toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useMutation } from '@apollo/client';
import PhoneInput from 'react-phone-number-input';

// Static imports
import validationSchema from '../../../../../validations/onboardingValidation';
import { ONBOARDING_USER } from '../../../../../graphql/mutation/auth';
import countriesList from '../../../../../data/countries.json';

export default function RegisterControl() {
  const categories = [
    'Chemicals',
    'Metal & Alloys',
    'Rubber',
    'Plastics',
    'Fabric & Textile',
    'Agriculture',
  ];
  const markets = [
    'North America',
    'South America',
    'Western Europe',
    'Eastern Europe',
    'Asia',
    'Southeast Asia',
    'Pacific Asia',
    'Middle East',
    'Africa',
  ];
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'Chemicals',
  ]);
  const [onboardingUser] = useMutation(ONBOARDING_USER);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([
    'North America',
  ]);
  const [initialValues, setInitialValues] = useState({
    business_type: 'LLC',
    description: `Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation`,
    name: 'Solulab',
    full_name: "John Smith",
    categories: ['Chemicals'],
    markets: ['North America'],
    mobileNumber: "+918789202542",
    country: "US",
  });

  const validateAuth = () => {
    const loggedIn = localStorage.getItem('accessToken');
    return loggedIn;
  };

  useEffect(() => {
    if (!validateAuth()) {
      router.push('/login');
    }
  }, []);

  const handleSelectCategories = (categoryName: any, setFieldValue: any) => {
    const isCategorySelected = selectedCategories.includes(categoryName);
    if (isCategorySelected) {
      const updatedCategories = selectedCategories.filter(
        (category: any) => category != categoryName
      );
      setSelectedCategories(updatedCategories);
      setFieldValue('categories', updatedCategories);
    } else {
      setSelectedCategories([...selectedCategories, categoryName]);
      setFieldValue('categories', [...selectedCategories, categoryName]);
    }
  };

  const handleSelectMarkets = (marketName: any, setFieldValue: any) => {
    const isMarketSelected = selectedMarkets.includes(marketName);
    if (isMarketSelected) {
      const updatedMarkets = selectedMarkets.filter(
        (market: any) => market != marketName
      );
      setSelectedMarkets(updatedMarkets);
      setFieldValue('markets', updatedMarkets);
    } else {
      setSelectedMarkets([...selectedMarkets, marketName]);
      setFieldValue('markets', [...selectedMarkets, marketName]);
    }
  };

  const submitForm = async (values: any) => {
    try {
      const { business_type, description, name, categories, markets } = values;
      setLoading(true);
      const { data } = await onboardingUser({
        variables: {
          input: {
            businessName: name,
            businessDescription: description,
            businessType: business_type,
            mainMarket: markets[0],
            mainProduct: categories.length ? categories[0] : '',
          },
        },
      });
      if (!data?.buyerOnboarding?.success) {
        toast.error(data?.buyerOnboarding?.message);
        setLoading(false);
      } else {
        toast.success(data?.buyerOnboarding?.message);
        // localStorage.setItem("accessToken", "temp-value");
        router.push('/app/dashboard');
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <div className="col-12 col-md-12 col-xl-12">
        <div className="row col-12 z-index-100 d-flex">
          <div className="col-lg-12">
            <div
              className="mb-10 mt-1 ms-3"
              style={{ borderBottom: '1px solid #E0E0E0' }}
            >
              <h2 className="d-flex align-items-end">
                <span>Edit Profile</span>
                {/* <span className="font-size-14 text-grey ms-5 mb-1">
                  Let suppliers know more about your company&apos;s background
                  and strengths
                </span> */}
              </h2>
            </div>
            <div className="row col-12 col-md-10 col-xl-6 z-index-100 d-flex rounded ms-0 mt-n5">
              <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={validationSchema}
                onSubmit={(values, { setSubmitting }) => {
                  console.log('values', values);
                  // submitForm(values);
                  toast.success("Profile Updated Successfully!");
                  router.back();
                }}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  isSubmitting,
                  setFieldValue,
                  isValid,
                  dirty,
                  /* and other goodies */
                }) => (
                  <form onSubmit={handleSubmit}>
                     <label
                      htmlFor="textarea-input"
                      className="form-big-label mb-3"
                    >
                      Profile Information
                    </label>
                    <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Full Name</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="text"
                      id="full_name"
                      className="form-control custom-input"
                      // placeholder="email@example.com"
                      name="full_name"
                      onChange={handleChange}
                      // onBlur={handleBlur}
                      value={values.full_name}
                    />
                    {errors.full_name && touched.full_name && errors.full_name && (
                      <p className="text-danger">{errors?.full_name}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Country</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <select
                      className="form-control"
                      name="country"
                      onChange={handleChange}
                      // onBlur={handleBlur}
                      value={values.country}
                      required
                    >
                      <option value="">Select</option>
                      {countriesList?.map((country:any) => (
                        <option key={country.code} value={country.code}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                    {errors.country && touched.country && errors.country && (
                      <p className="text-danger">{errors?.country}</p>
                    )}
                  </div>

                  <div className="mb-4 col-lg-12 d-flex custom-pinput">
                    <div className='w-100'>
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Phone Number</span>
                      <span className="form-label-required">*</span>
                    </label>
                      <PhoneInput
                        name="mobileNumber"
                        // placeholder="Enter phone number"
                        placeholder="Eg. 9999065439"
                        defaultCountry="US"
                        value={values.mobileNumber}
                        onChange={(e) => setFieldValue('mobileNumber', e)}
                      />
                      {errors.mobileNumber &&
                        touched.mobileNumber &&
                        errors.mobileNumber &&
                          <p className="text-danger">{errors?.mobileNumber}</p>
                        }
                      {/* {(values?.mobileNumber?.length >= 8 && values?.mobileNumber?.length <= 13) && !values.isMobileVerified && (
                      <p className="text-danger">Mobile Number not verified!</p>
                    )} */}
                    </div>
                  </div>

                    <label
                      htmlFor="textarea-input"
                      className="form-big-label mb-3"
                    >
                      Company Information
                    </label>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Business Name</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        className="form-control custom-input"
                        name="name"
                        onChange={handleChange}
                        // onBlur={handleBlur}
                        value={values.name}
                      />
                      {errors.name && touched.name && errors.name && (
                        <p className="text-danger">{errors?.name}</p>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Business Description
                        </span>
                        {/* <span className="form-label-required">*</span> */}
                      </label>
                      <textarea
                        name="description"
                        onChange={handleChange}
                        // onBlur={handleBlur}
                        value={values.description}
                        className="form-control mt-2"
                        id="textarea-input"
                        rows={8}
                        placeholder="Enter Description"
                      />
                      {errors.description &&
                        touched.description &&
                        errors.description && (
                          <p className="text-danger">{errors?.description}</p>
                        )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Business Type</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <select
                        className="form-control"
                        name="business_type"
                        onChange={handleChange}
                        // onBlur={handleBlur}
                        value={values.business_type}
                      >
                        <option value="">Select</option>
                        <option value="Others">Others</option>
                        <option value="Corporation">Corporation</option>
                        <option value="Sole Proprietorship">
                          Sole Proprietorship
                        </option>
                        <option value="LLC">LLC</option>
                      </select>
                      {errors.business_type &&
                        touched.business_type &&
                        errors.business_type && (
                          <p className="text-danger">{errors?.business_type}</p>
                        )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Categories of Interest
                        </span>
                        {/* <span className="form-label-required">*</span> */}
                      </label>
                      <div className="d-flex flex-wrap justify-content-start">
                        {categories?.map((category: any, index: any) => {
                          return (
                            <button
                              key={index}
                              className={`btn-outline-secondary mb-2 me-2 chip-btn ${
                                selectedCategories.includes(category)
                                  ? 'chip-btn-selected'
                                  : ''
                              }`}
                              onClick={(e) => {
                                e.preventDefault();
                                handleSelectCategories(category, setFieldValue);
                              }}
                            >
                              {category}
                            </button>
                          );
                        })}
                      </div>
                      {errors.categories &&
                        touched.categories &&
                        errors.categories && (
                          <p className="text-danger">{errors?.categories}</p>
                        )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Main Market</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="d-flex flex-wrap justify-content-start">
                        {markets?.map((market: any, index: any) => {
                          return (
                            <button
                              key={index}
                              className={`btn-outline-secondary mb-2 me-2 chip-btn ${
                                selectedMarkets.includes(market)
                                  ? 'chip-btn-selected'
                                  : ''
                              }`}
                              onClick={(e) => {
                                e.preventDefault();
                                handleSelectMarkets(market, setFieldValue);
                              }}
                            >
                              {market}
                            </button>
                          );
                        })}
                      </div>
                      {errors.markets && touched.markets && errors.markets && (
                        <p className="text-danger">{errors?.markets}</p>
                      )}
                    </div>
                    <div className="d-grid gap-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-custom mb-10 mt-6"
                      >
                        {!loading ? (
                          'Update'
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
                  </form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </>
  );
}
