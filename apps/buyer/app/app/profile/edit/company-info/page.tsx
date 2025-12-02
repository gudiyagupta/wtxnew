'use client';
import { Toaster, toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import PhoneInput from 'react-phone-number-input';
import { Spinner } from '@wtx/shared/ui';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { NO_IMAGE_AVAILABLE_ICON } from 'apps/buyer/assets';
import styles from './page.module.css';
// Static imports
import validationSchema from '../../../../../validations/updateProfileValidation';
import { UPDATE_BUYER } from '../../../../../graphql/mutation/index';
import {
  GET_PROFILE_INFO,
  LIST_PRODUCT_CATEGORIES,
} from '../../../../../graphql/queries';
import countriesList from '../../../../../data/countries.json';
import Cookies from 'js-cookie';

export default function RegisterControl() {
  const router = useRouter();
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
  const [buyerId, setBuyerId] = useState('');
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [updateBuyer] = useMutation(UPDATE_BUYER);
  const { data, loading: getProfileLoader } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });
  const buyerData = data?.getBuyer?.data;
  const {
    fullName,
    country,
    businessName,
    categoryIds: categoriesList,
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
  const profileImage =
    buyerData?.image || NO_IMAGE_AVAILABLE_ICON?.src || '';

  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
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
  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCountry = e.target.value;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
    setInitialValues((prevValues) => ({
      ...prevValues,
      address: {
        ...prevValues.address,
        country: selectedCountry,
        state: '', // Reset state
        city: '', // Reset city
      },
    }));
  };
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
  const getCities = async (state: string, country: string) => {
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

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/state/cities',
        requestOptions
      );
      const result = await response.json();
      setCities(result?.data);
    } catch (error) {
      console.log('error', error);
    }
  };
  useEffect(() => {
    setTimeout(() => {
      const autocomplete: any = new google.maps.places.Autocomplete(
        document.getElementById('addressLine1') as HTMLInputElement
      );
      let state: any;
      let country: any;
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        const address: any = place.address_components;
        const newAdd: any = [];
        const newAdd1: any = [];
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
        } catch (error) {
          console.log('error', error);
        }
        for (const item of place.address_components) {
          switch (item.types[0]) {
            case 'floor': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'neighborhood': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'premise': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'room': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'route': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'street_number': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'subpremise': {
              newAdd.push(item?.long_name);
              break;
            }

            case 'intersection': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'landmark': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_1': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_2': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_3': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_4': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_5': {
              newAdd1.push(item?.long_name);
              break;
            }

            case 'country': {
              country = item?.long_name;
              setInitialValues((prevValues) => ({
                ...prevValues,
                address: {
                  ...prevValues.address,
                  country: item.long_name,
                  addressLine1:
                    newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
                  addressLine2: newAdd1.join(' '),
                },
              }));

              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              setInitialValues((prevValues) => ({
                ...prevValues,
                address: {
                  ...prevValues.address,
                  state: item.long_name,
                },
              }));
              // formik.setFieldValue('state', item.long_name);
              break;
            }
            case 'locality': {
              setInitialValues((prevValues) => ({
                ...prevValues,
                address: {
                  ...prevValues.address,
                  city: item.long_name,
                },
              }));
              // formik.setFieldValue('city', item.long_name);
              break;
            }
            case 'postal_code': {
              setInitialValues((prevValues) => ({
                ...prevValues,
                address: {
                  ...prevValues.address,
                  zipCode: item.long_name,
                },
              }));
              // formik.setFieldValue('zipCode', item.long_name);
              break;
            }
            default:
              break;
          }
        }
        const selectedCountryData: any = await temp.find(
          (item: any) => item?.name === country
        );
        setStates(selectedCountryData?.states || []);
        getCities(state, country);
      });
    }, 1000);
    // autoComplete.addListener("place_changed", handlePlaceSelect)
  }, []);

  useEffect(() => {
    if (
      countriesAndStates?.length &&
      initialValues?.address?.country
    ) {
      const selectedCountryData = countriesAndStates.find(
        (item: any) => item?.name === initialValues?.address?.country
      );
      setStates(selectedCountryData?.states || []);
    }
  }, [countriesAndStates, initialValues?.address?.country]);

  useEffect(() => {
    if (
      initialValues?.address?.country &&
      initialValues?.address?.state
    ) {
      getCities(
        initialValues?.address?.state,
        initialValues?.address?.country
      );
    }
  }, [initialValues?.address?.country, initialValues?.address?.state]);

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
      const body = {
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
      };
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
        <div className={styles.page}>
          <header className={styles.pageHeader}>
            <div className={styles.headerContent}>
              <button
                type="button"
                onClick={() => router.push('/app/profile')}
                className={styles.backButton}
                aria-label="Go back"
              >
                <ArrowLeft size={20} />
              </button>
              <div className={styles.titleWrapper}>
                <h1 className={styles.pageTitle}>Edit Profile</h1>
                <p className={styles.pageSubtitle}>
                  Update your personal and business information.
                </p>
              </div>
            </div>
          </header>
          <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validationSchema}
            onSubmit={(values) => {
              submitForm(values);
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleSubmit,
              handleBlur,
              setFieldValue,
              isValid,
              dirty,
            }: any) => (
              <form className={styles.form} onSubmit={handleSubmit}>
                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Profile</h2>
                  </div>
                  <div className={styles.profileBlock}>
                    <div className={styles.avatarWrapper}>
                      <img
                        src={profileImage}
                        alt="Profile avatar"
                        className={styles.avatarImage}
                      />
                    </div>
                    <div className={styles.profileDetails}>
                      <p className={styles.profileName}>
                        {values.full_name || buyerData?.fullName || 'Buyer'}
                      </p>
                      {buyerData?.email && (
                        <p className={styles.profileEmail}>{buyerData.email}</p>
                      )}
                    </div>
                  </div>
                </section>

                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Personal Details</h2>
                  </div>
                  <div className={styles.fieldGrid}>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="full_name">
                        Full Name<span className={styles.required}>*</span>
                      </label>
                      <input
                        type="text"
                        id="full_name"
                        className={styles.input}
                        name="full_name"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.full_name}
                      />
                      {errors.full_name && touched.full_name && (
                        <p className={styles.error}>{errors.full_name}</p>
                      )}
                    </div>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="country">
                        Country<span className={styles.required}>*</span>
                      </label>
                      <select
                        className={clsx(styles.input, styles.select)}
                        name="country"
                        onChange={handleChange}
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
                      {errors.country && touched.country && (
                        <p className={styles.error}>{errors.country}</p>
                      )}
                    </div>
                    <div
                      className={clsx(styles.fieldGroup, styles.fieldGroupWide)}
                    >
                      <label className={styles.label} htmlFor="mobileNumber">
                        Phone Number<span className={styles.required}>*</span>
                      </label>
                      <PhoneInput
                        name="mobileNumber"
                        placeholder="Eg. 9999065439"
                        defaultCountry="US"
                        className={styles.phoneInput}
                        value={values.mobileNumber}
                        onChange={(e) => setFieldValue('mobileNumber', e)}
                      />
                      {errors.mobileNumber && touched.mobileNumber && (
                        <p className={styles.error}>{errors?.mobileNumber}</p>
                      )}
                    </div>
                  </div>
                </section>

                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Company Information</h2>
                  </div>
                  <div className={styles.fieldGrid}>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="name">
                        Business Name<span className={styles.required}>*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        className={styles.input}
                        name="name"
                        onChange={handleChange}
                        disabled
                        value={values.name}
                      />
                      {errors.name && touched.name && (
                        <p className={styles.error}>{errors?.name}</p>
                      )}
                    </div>
                    <div
                      className={clsx(styles.fieldGroup, styles.fieldGroupWide)}
                    >
                      <label className={styles.label} htmlFor="description">
                        Business Description{' '}
                        <span className={styles.optional}>(Optional)</span>
                      </label>
                      <textarea
                        name="description"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.description}
                        className={styles.textarea}
                        id="description"
                        placeholder="Enter description"
                      />
                      {errors.description && touched.description && (
                        <p className={styles.error}>{errors?.description}</p>
                      )}
                    </div>
                  </div>
                </section>

                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Business Address</h2>
                  </div>
                  <div className={styles.fieldGrid}>
                    <div
                      className={clsx(styles.fieldGroup, styles.fieldGroupWide)}
                    >
                      <label className={styles.label} htmlFor="addressLine1">
                        Address Line 1
                      </label>
                      <input
                        type="text"
                        id="addressLine1"
                        className={styles.input}
                        placeholder="Street address"
                        name={`address.addressLine1`}
                        value={values?.address?.addressLine1}
                        onChange={(e) => {
                          handleChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              addressLine1: e.target.value,
                            },
                          }));
                        }}
                        onBlur={handleBlur}
                      />
                    </div>
                    <div
                      className={clsx(styles.fieldGroup, styles.fieldGroupWide)}
                    >
                      <label className={styles.label} htmlFor="addressLine2">
                        Address Line 2
                      </label>
                      <input
                        type="text"
                        id="addressLine2"
                        className={styles.input}
                        placeholder="Apartment, suite, etc."
                        name={`address.addressLine2`}
                        onChange={(e) => {
                          handleChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              addressLine2: e.target.value,
                            },
                          }));
                        }}
                        value={values?.address?.addressLine2}
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="address.country">
                        Country
                      </label>
                      <select
                        className={clsx(styles.input, styles.select)}
                        name={`address.country`}
                        onChange={(e) => {
                          handleChange(e);
                          handleCountryChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              country: e.target.value,
                            },
                          }));
                        }}
                        value={values?.address?.country}
                      >
                        <option value="">Select</option>
                        {countriesAndStates?.map(
                          (item: any, index: number) => (
                            <option key={index} value={item?.name}>
                              {item?.name}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="address.state">
                        State
                      </label>
                      <select
                        className={clsx(styles.input, styles.select)}
                        name={`address.state`}
                        value={values?.address?.state}
                        onChange={(e) => {
                          handleChange(e);
                          getCities(
                            e.target.value,
                            initialValues?.address?.country
                          );
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              state: e.target.value,
                            },
                          }));
                        }}
                      >
                        <option value="">Select</option>
                        {states?.map((item: any, index: number) => (
                          <option key={index} value={item?.name}>
                            {item?.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="address.city">
                        City
                      </label>
                      <select
                        className={clsx(styles.input, styles.select)}
                        name={`address.city`}
                        value={values?.address?.city}
                        onChange={(e) => {
                          handleChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              city: e.target.value,
                            },
                          }));
                        }}
                      >
                        <option value="">Select</option>
                        {cities?.map((item: any, index: number) => (
                          <option key={index} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="address.zipCode">
                        Zip Code
                      </label>
                      <input
                        type="text"
                        id="zipCode"
                        className={styles.input}
                        placeholder="358896"
                        name={`address.zipCode`}
                        value={values?.address?.zipCode}
                        onChange={(e) => {
                          handleChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              zipCode: e.target.value,
                            },
                          }));
                        }}
                      />
                    </div>
                  </div>
                </section>

                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>
                      Business Additional Details
                    </h2>
                  </div>
                  <div className={styles.fieldGrid}>
                    <div className={styles.fieldGroup}>
                      <label className={styles.label} htmlFor="business_type">
                        User Type<span className={styles.required}>*</span>
                      </label>
                      <input
                        type="text"
                        id="business_type"
                        className={styles.input}
                        name="business_type"
                        onChange={handleChange}
                        disabled
                        value={values.business_type}
                      />
                      {errors.business_type && touched.business_type && (
                        <p className={styles.error}>
                          {errors?.business_type as string}
                        </p>
                      )}
                    </div>
                    {values.business_type === 'Other' && (
                      <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="other_reason">
                          Enter business type
                        </label>
                        <input
                          type="text"
                          id="other_reason"
                          required
                          className={styles.input}
                          placeholder="Enter business type"
                          name="other_reason"
                          onChange={handleChange}
                          value={values.other_reason}
                        />
                        {errors.other_reason && touched.other_reason && (
                          <p className={styles.error}>
                            {errors?.other_reason as string}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <label className={styles.label} htmlFor="categories">
                      Categories of Interest
                    </label>
                    <div className={styles.tagGroup}>
                      {categories?.map((category: any, index: any) => {
                        const selected = values.categories.includes(
                          category?.id
                        );
                        return (
                          <button
                            key={index}
                            className={clsx(
                              styles.chip,
                              selected && styles.chipSelected
                            )}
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
                    {errors.categories && touched.categories && (
                      <p className={styles.error}>{errors?.categories}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <label className={styles.label} htmlFor="markets">
                      Main Market<span className={styles.required}>*</span>
                    </label>
                    <div className={styles.tagGroup}>
                      {markets?.map((market: any, index: any) => {
                        const selected = values.markets.includes(market);
                        return (
                          <button
                            key={index}
                            className={clsx(
                              styles.chip,
                              selected && styles.chipSelected
                            )}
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
                    {errors.markets && touched.markets && (
                      <p className={styles.error}>{errors?.markets}</p>
                    )}
                  </div>
                </section>

                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => {
                      window.location.href = '/app/profile';
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !(isValid && dirty)}
                    className={styles.primaryButton}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Saving
                      </>
                    ) : (
                      'Save Changes'
                    )}
                  </button>
                </div>
              </form>
            )}
          </Formik>
        </div>
        <Toaster />
      </Spinner>
    </>
  );
}
