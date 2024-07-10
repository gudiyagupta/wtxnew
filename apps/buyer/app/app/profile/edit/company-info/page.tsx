'use client';
import { Toaster, toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import PhoneInput from 'react-phone-number-input';
import { Spinner } from '@wtx/shared/ui';

// Static imports
import validationSchema from '../../../../../validations/updateProfileValidation';
import { UPDATE_BUYER } from '../../../../../graphql/mutation/index';
import {
  GET_PROFILE_INFO,
  LIST_PRODUCT_CATEGORIES,
} from '../../../../../graphql/queries';
import countriesList from '../../../../../data/countries.json';
import dropdown from '../../../../../assets/dropdown.png';

export default function RegisterControl() {
  // List out of all categories api call
  const { data: productCategories } = useQuery(LIST_PRODUCT_CATEGORIES, {
    variables: {
      input: {
        // limit: 100,
      },
    },
  });
  const categories = productCategories?.listProductCategories?.items || [];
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
  const router = useRouter();
  const [buyerId, setBuyerId] = useState('');
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [updateBuyer] = useMutation(UPDATE_BUYER);
  const { data, loading: getProfileLoader } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
  });
  const buyerData = data?.getBuyer?.data;
  const {
    fullName,
    country,
    businessName,
    categories: categoriesList,
    mainMarket,
    phone,
    businessType,
    businessDescription,
    address,
    otherBusinessType,
  } = buyerData || '';
  const [initialValues, setInitialValues] = useState({
    business_type: businessType,
    description: businessDescription,
    name: businessName,
    full_name: fullName,
    address: {
      addressLine1: '',
      addressLine2: '',
      country: '',
      state: '',
      city: '',
      zipCode: '',
    },
    categories: categoriesList?.length ? categoriesList : [],
    markets: mainMarket?.length ? mainMarket : [],
    mobileNumber: phone,
    country: country,
    other_reason: otherBusinessType,
  });

  const [loading, setLoading] = useState(false);

  const getBuyerID = () => {
    const userID = window.localStorage.getItem('userId') || '';
    setBuyerId(userID);
  };

  useEffect(() => {
    getBuyerID();

    // Get list of countries and states logic start here
    const requestOptions: any = {
      method: 'GET',
      redirect: 'follow',
    };

    fetch(
      'https://countriesnow.space/api/v0.1/countries/states',
      requestOptions
    )
      .then((response) => response?.json())
      .then((result) => {
        setCountriesAndStates(result?.data);
      })
      .catch((error) => console.log('error', error));
    // Get list of countries and states logic end here
  }, []);

  // Get list of cities based on country and state
  const fetchCity = (country: string, state: string) => {
    const mappingOfCountryCode = countriesAndStates?.find(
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
      .then((response) => response?.json())
      .then((result) => {
        setCities(result?.data);
      })
      .catch((error) => console.log('error', error));
  };

  useEffect(() => {
    if (address?.city) {
      fetchCity(address?.country, address?.state);
    }
    setInitialValues({
      business_type: businessType,
      description: businessDescription,
      name: businessName,
      full_name: fullName,
      categories: categoriesList?.length ? categoriesList : [],
      markets: mainMarket?.length ? mainMarket : [],
      mobileNumber: phone,
      country: country,
      address: address,
      other_reason: otherBusinessType,
    });
  }, [buyerData]);

  const handleSelectCategories = (
    categoryName: any,
    setFieldValue: any,
    listCategories: any
  ) => {
    const isCategorySelected = listCategories.includes(categoryName);
    if (isCategorySelected) {
      const updatedCategories = listCategories.filter(
        (category: any) => category != categoryName
      );
      setFieldValue('categories', updatedCategories);
    } else {
      setFieldValue('categories', [...listCategories, categoryName]);
    }
  };

  const handleSelectMarkets = (
    marketName: any,
    setFieldValue: any,
    listMarkets: any
  ) => {
    const isMarketSelected = listMarkets.includes(marketName);
    if (isMarketSelected) {
      const updatedMarkets = listMarkets.filter(
        (market: any) => market != marketName
      );
      setFieldValue('markets', updatedMarkets);
    } else {
      setFieldValue('markets', [...listMarkets, marketName]);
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
        country,
        mobileNumber,
        full_name,
        address,
        other_reason,
      } = values;
      setLoading(true);
      const { data } = await updateBuyer({
        variables: {
          input: {
            id: buyerId,
            fullName: full_name,
            country,
            phone: mobileNumber,
            businessName: name,
            businessDescription: description,
            businessType: business_type,
            mainMarket: markets,
            categories: categories.length ? categories : '',
            address,
            otherBusinessType: other_reason,
          },
        },
      });
      if (!data?.updateBuyer?.success) {
        toast.error(data?.updateBuyer?.message);
        setLoading(false);
      } else {
        toast.success('Profile Updated Successfully!');
        window.location.href = '/app/profile';
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <Spinner show={getProfileLoader}>
        <div className="col-12 col-md-12 col-xl-12">
          <div className="row col-12 z-index-100 d-flex">
            <div className="col-lg-12">
              <div
                className="mb-10 mt-1 ms-3"
                style={{ borderBottom: '1px solid #E0E0E0' }}
              >
                <h2 className="d-flex align-items-end">
                  <span>Edit Profile</span>
                </h2>
              </div>
              <div className="row col-12 col-md-10 col-xl-6 z-index-100 d-flex rounded ms-0 mt-n5">
                <Formik
                  initialValues={initialValues}
                  enableReinitialize
                  validationSchema={validationSchema}
                  onSubmit={(values, { setSubmitting }) => {
                    console.log('values', values);
                    submitForm(values);
                  }}
                >
                  {({
                    values,
                    errors,
                    touched,
                    handleChange,
                    handleSubmit,
                    setFieldValue,
                    isValid,
                    dirty,
                  }: /* and other goodies */
                  any) => (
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
                        {errors.full_name &&
                          touched.full_name &&
                          errors.full_name && (
                            <p className="text-danger">{errors.full_name}</p>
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
                          {countriesList?.map((country: any) => (
                            <option key={country.code} value={country.code}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                        {errors.country &&
                          touched.country &&
                          errors.country && (
                            <p className="text-danger">{errors.country}</p>
                          )}
                      </div>

                      <div className="mb-4 col-lg-12 d-flex custom-pinput">
                        <div className="w-100">
                          <label className="form-label-custom" htmlFor="email">
                            <span className="form-label-custom">
                              Phone Number
                            </span>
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
                            errors.mobileNumber && (
                              <p className="text-danger">
                                {errors?.mobileNumber}
                              </p>
                            )}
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
                          <span className="form-label-custom">
                            Business Name
                          </span>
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
                      <div>
                        <label
                          htmlFor="textarea-input"
                          className="form-big-label mb-3"
                        >
                          Business Address
                        </label>
                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            placeholder="Address Line 1"
                            className="form-control custom-input"
                            name="address.addressLine1"
                            onChange={handleChange}
                            value={values.address?.addressLine1}
                            // required
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            placeholder="Address Line 2"
                            className="form-control custom-input"
                            name="address.addressLine2"
                            onChange={handleChange}
                            value={values.address?.addressLine2}
                          />
                        </div>
                        <div className="mb-3 custom-select-dropdown">
                          <select
                            placeholder="Country"
                            className="form-control custom-input"
                            name={`address.country`}
                            onChange={handleChange}
                            value={values.address?.country}
                            // required
                          >
                            <option value="">Select Country</option>
                            {countriesAndStates?.map((item: any) => (
                              <option key={item?.id} value={item?.name}>
                                {item?.name}
                              </option>
                            ))}
                          </select>
                          <img
                            src={dropdown.src}
                            className="dropdown-icon"
                            alt="dropdown"
                          />
                        </div>
                        <div className="mb-3 custom-select-dropdown">
                          <select
                            placeholder="State"
                            className="form-control custom-input"
                            name={`address.state`}
                            onChange={(e: any) => {
                              handleChange(e);
                              fetchCity(
                                values.address?.country,
                                e?.target?.value
                              );
                            }}
                            value={values.address?.state}
                            required
                            disabled={!values.address?.country?.length}
                          >
                            <option value="">Select State</option>
                            {countriesAndStates
                              ?.find(
                                (item1: any) =>
                                  item1.name === values.address?.country
                              )
                              ?.states?.map((item: any) => (
                                <option key={item?.id} value={item?.name}>
                                  {item?.name}
                                </option>
                              ))}
                          </select>
                          <img
                            src={dropdown.src}
                            className="dropdown-icon"
                            alt="dropdown"
                          />
                        </div>
                        <div className="mb-3 custom-select-dropdown">
                          <select
                            placeholder="City"
                            className="form-control custom-input"
                            name={`address.city`}
                            onChange={handleChange}
                            value={values?.address?.city}
                            disabled={!values?.address?.state?.length}
                            // required
                          >
                            {console.log("cities",cities)}
                            <option value="">Select City</option>
                            {cities?.map((item: any) => (
                              <option key={item?.id} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                          <img
                            src={dropdown.src}
                            className="dropdown-icon"
                            alt="dropdown"
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            placeholder="zipCode"
                            className="form-control custom-input"
                            name={`address.zipCode`}
                            onChange={handleChange}
                            value={values.address?.zipCode}
                            // required
                          />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">
                            Business Type
                          </span>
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
                          <option value="Trading">Trading</option>
                          <option value="Manufacturer">Manufacturer</option>
                          <option value="Individual">Individual</option>
                        </select>
                        {errors.business_type &&
                          touched.business_type &&
                          errors.business_type && (
                            <p className="text-danger">
                              {errors?.business_type}
                            </p>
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
                                  values.categories.includes(category?.id)
                                    ? 'chip-btn-selected'
                                    : ''
                                }`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleSelectCategories(
                                    category?.id,
                                    setFieldValue,
                                    values.categories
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
                                  values.markets.includes(market)
                                    ? 'chip-btn-selected'
                                    : ''
                                }`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleSelectMarkets(
                                    market,
                                    setFieldValue,
                                    values.markets
                                  );
                                }}
                              >
                                {market}
                              </button>
                            );
                          })}
                        </div>
                        {errors.markets &&
                          touched.markets &&
                          errors.markets && (
                            <p className="text-danger">{errors?.markets}</p>
                          )}
                      </div>
                      <div className="d-grid gap-2">
                        <button
                          type="submit"
                          disabled={loading || !(isValid && dirty)}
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
      </Spinner>
    </>
  );
}
