'use client';
import { Toaster, toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';

// Static imports
import validationSchema from '../../../validations/onboardingValidation';
import { ONBOARDING_USER } from '../../../graphql/mutation/auth';
import {
  GET_PROFILE_INFO,
  LIST_PRODUCT_CATEGORIES,
} from '../../../graphql/queries';
import FcmTokenComp from 'apps/buyer/components/firebaseForeground/firebaseForeground';

export default function RegisterControl() {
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
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [onboardingUser] = useMutation(ONBOARDING_USER);
  const [loading, setLoading] = useState(false);
  const [buyerId, setBuyerId] = useState<any>('');
  const [fcmCalled, setFCMCalled] = useState(false);
  const [user, setUser] = useState<any>({});
  const router = useRouter();
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);

  // List out of all categories api call
  const { data: productCategories } = useQuery(LIST_PRODUCT_CATEGORIES, {
    variables: {
      input: {
        // limit: 100,
      },
    },
  });
  const categories = productCategories?.listProductCategories?.items || [];

  const { data: buyerData, refetch: refetchBuyerDetails } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });

  // const buyerData = data?.getBuyer?.data;

  // const validateAuth = () => {
  //   const loggedIn = window.localStorage.getItem('accessToken');
  //   const id = window.localStorage.getItem('userId');
  //   setBuyerId(id);
  //   return loggedIn;
  // };
  useEffect(() => {
    const id = window.localStorage.getItem('userId');
    if (id) {
      setBuyerId(id);
    }
  }, []);


  // useEffect(() => {
  //   if (!validateAuth()) {
  //     router.push('/');
  //   }
  // }, []);

  const [initialValues, setInitialValues] = useState({
    business_type: '',
    description: '',
    name: '',
    categories: [],
    markets: [],
    other_reason: '',
  });

  useEffect(() => {
    console.log("name updating",buyerData)
    if (buyerData?.getBuyer?.data?.businessName) {
      setInitialValues({
        ...initialValues,
        name: buyerData?.getBuyer?.data?.businessName,
      });
    }
  }, [buyerData]);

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
      const {
        business_type,
        description,
        name,
        categories,
        markets,
        other_reason,
      } = values;
      setLoading(true);
      const { data } = await onboardingUser({
        variables: {
          input: {
            businessName: name,
            businessDescription: description,
            businessType: business_type,
            mainMarket: markets,
            categories: categories.length ? categories : '',
            otherBusinessType: other_reason ? other_reason : '',
          },
        },
      });
      if (!data?.buyerOnboarding?.success) {
        toast.error(data?.buyerOnboarding?.message);
        setLoading(false);
      } else {
        setFCMCalled(true);
        refetchBuyerDetails()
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
      <div className="col-12 col-md-12 col-xl-12 onboarding_container p-4">
      {fcmCalled && <FcmTokenComp />}
        <div
          className="row col-12 col-md-10 col-xl-10 z-index-100 d-flex align-items-center justify-content-center rounded inner-container mt-15"
          style={{ margin: '20px 20px' }}
        >
          <div className="col-lg-12 mx-auto bac pad-container">
            <div
              className="mb-10 mt-6"
              style={{ borderBottom: '1px solid #E0E0E0' }}
            >
              <h2 className="fs-1 header-main-2">Buyer Onboarding</h2>
            </div>
            <div
              className="row col-12 col-md-10 col-xl-6 z-index-100 d-flex align-items-center justify-content-center rounded"
              style={{ margin: '20px auto' }}
            >
              <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={validationSchema}
                onSubmit={(values, { setSubmitting }) => {
                  console.log('values', values);
                  submitForm(values);
                  // toast.success("Profile Created Successfully!")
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
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Business Name</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        disabled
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
                      <input
                        type="text"
                        id="description"
                        className="form-control custom-input"
                        // placeholder="email@example.com"
                        name="description"
                        onChange={handleChange}
                        // onBlur={handleBlur}
                        value={values.description}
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
                        <option value="Other">Other</option>
                        <option value="Farmer">Farmer</option>
                        <option value="Producer">Producer</option>
                        <option value="Distributor">Distributor</option>
                        <option value="Reseller">Reseller</option>
                        <option value="Retailer">Retailer</option>
                        <option value="Trading Company">Trading Company</option>
                        <option value="Manufacturer">Manufacturer</option>
                        <option value="Individual">Individual</option>
                      </select>
                      {errors.business_type &&
                        touched.business_type &&
                        errors.business_type && (
                          <p className="text-danger">{errors?.business_type}</p>
                        )}
                    </div>

                    {values.business_type === 'Other' && (
                      <div className="mb-3">
                        <input
                          type="text"
                          id="description"
                          required
                          className="form-control custom-input"
                          placeholder="Enter business type"
                          name="other_reason"
                          onChange={handleChange}
                          // onBlur={handleBlur}
                          value={values.other_reason}
                        />
                        {errors.other_reason &&
                          touched.other_reason &&
                          errors.other_reason && (
                            <p className="text-danger">
                              {errors?.other_reason}
                            </p>
                          )}
                      </div>
                    )}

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
                                selectedCategories.includes(category?.id)
                                  ? 'chip-btn-selected'
                                  : ''
                              }`}
                              onClick={(e) => {
                                e.preventDefault();
                                !loading &&
                                  handleSelectCategories(
                                    category?.id,
                                    setFieldValue
                                  );
                              }}
                            >
                              {category?.name}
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
                                !loading &&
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
                          'Submit'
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
