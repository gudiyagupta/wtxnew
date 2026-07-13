'use client';
import { Toaster, toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import PhoneInput from 'react-phone-number-input';
import { DynamicInput, DynamicSelect, DynamicTextarea } from '@wtx/shared/ui';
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

  const { data: productCategories, loading: categoriesLoading } = useQuery(
    LIST_PRODUCT_CATEGORIES,
    {
      variables: {
        input: {
          // limit: 100,
        },
      },
    }
  );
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

  // Skeleton shimmer helpers (used while profile / categories data loads)
  const skeletonShimmer: React.CSSProperties = {
    background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)',
    backgroundSize: '1200px 100%',
    animation: 'buyerEditProfileShimmer 1.4s ease-in-out infinite',
    borderRadius: 8,
    display: 'block',
  };
  const bone = (
    w: string | number,
    h: string | number,
    extra?: React.CSSProperties
  ): React.CSSProperties => ({
    ...skeletonShimmer,
    width: w,
    height: h,
    ...extra,
  });

  const formSkeleton = (
    <div className={styles.form}>
      {/* Profile */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <span style={bone(80, 20, { borderRadius: 6 })} />
        </div>
        <div className={styles.profileBlock}>
          <span style={bone(88, 88, { borderRadius: '50%' })} />
        </div>
      </section>

      {/* Personal Details */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <span style={bone(130, 20, { borderRadius: 6 })} />
        </div>
        <div className={clsx(styles.fieldGrid, styles.personalDetailsGrid)}>
          {[0, 1, 2].map((i) => (
            <div key={i} className={styles.fieldGroup}>
              <span style={bone(90, 14, { borderRadius: 4 })} />
              <span style={bone('100%', 46, { borderRadius: 12 })} />
            </div>
          ))}
        </div>
      </section>

      {/* Company Information */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <span style={bone(170, 20, { borderRadius: 6 })} />
        </div>
        <div className={styles.fieldGrid}>
          <div className={styles.fieldGroup}>
            <span style={bone(110, 14, { borderRadius: 4 })} />
            <span style={bone('100%', 46, { borderRadius: 12 })} />
          </div>
          <div className={clsx(styles.fieldGroup, styles.fieldGroupWide)}>
            <span style={bone(170, 14, { borderRadius: 4 })} />
            <span style={bone('100%', 120, { borderRadius: 12 })} />
          </div>
        </div>
      </section>

      {/* Business Address */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <span style={bone(150, 20, { borderRadius: 6 })} />
        </div>
        <div className={styles.fieldGrid}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={clsx(
                styles.fieldGroup,
                i < 2 && styles.fieldGroupWide
              )}
            >
              <span style={bone(100, 14, { borderRadius: 4 })} />
              <span style={bone('100%', 46, { borderRadius: 12 })} />
            </div>
          ))}
        </div>
      </section>

      {/* Business Additional Details */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <span style={bone(200, 20, { borderRadius: 6 })} />
        </div>
        <div className={styles.fieldGrid}>
          <div className={styles.fieldGroup}>
            <span style={bone(80, 14, { borderRadius: 4 })} />
            <span style={bone('100%', 46, { borderRadius: 12 })} />
          </div>
        </div>
        <div className={styles.fieldGroup}>
          <span style={bone(160, 14, { borderRadius: 4, margin: '0 20px' })} />
          <div className={styles.tagGroup}>
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                style={bone(90 + (i % 3) * 25, 34, { borderRadius: 999 })}
              />
            ))}
          </div>
        </div>
        <div className={styles.fieldGroup}>
          <span style={bone(110, 14, { borderRadius: 4, margin: '0 20px' })} />
          <div className={styles.tagGroup}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span
                key={i}
                style={bone(100 + (i % 3) * 30, 34, { borderRadius: 999 })}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );

  return (
    <>
      <style>{`@keyframes buyerEditProfileShimmer{0%{background-position:-1200px 0}100%{background-position:1200px 0}}`}</style>
      <div>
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
                {/* <p className={styles.pageSubtitle}>
                  Update your personal and business information.
                </p> */}
              </div>
            </div>
          </header>
          {getProfileLoader ? (
            formSkeleton
          ) : (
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
                    {/* <div className={styles.profileDetails}>
                      <p className={styles.profileName}>
                        {values.full_name || buyerData?.fullName || 'Buyer'}
                      </p>
                      {buyerData?.email && (
                        <p className={styles.profileEmail}>{buyerData.email}</p>
                      )}
                    </div> */}
                  </div>
                </section>

                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Personal Details</h2>
                  </div>
                  <div className={clsx(styles.fieldGrid, styles.personalDetailsGrid)}>
                    <div className={styles.fieldGroup}>
                      <DynamicInput
                        name="full_name"
                        label="Full Name"
                        isRequired
                        fullWidth
                        inputClassName={styles.input}
                        field={{ name: 'full_name', value: values.full_name, onChange: handleChange, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <DynamicSelect
                        name="country"
                        label="Country"
                        isRequired
                        fullWidth
                        selectClassName={clsx(styles.input, styles.select)}
                        options={countriesList?.map((country: any) => ({
                          label: country.name,
                          value: country.code,
                        })) || []}
                        field={{ name: 'country', value: values.country, onChange: handleChange, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    <div
                      className={clsx(styles.fieldGroup, styles.fieldGroupWide)}
                    >
                      <PhoneInput
                        name="mobileNumber"
                        placeholder="Phone Number*"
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
                      <DynamicInput
                        name="name"
                        label="Business Name"
                        isRequired
                        fullWidth
                        disabled
                        inputClassName={styles.input}
                        field={{ name: 'name', value: values.name, onChange: handleChange, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    <div
                      className={clsx(styles.fieldGroup, styles.fieldGroupWide)}
                    >
                      <DynamicTextarea
                        name="description"
                        id="description"
                        label="Business Description (Optional)"
                        placeholder="Enter description"
                        fullWidth
                        textareaClassName={styles.textarea}
                        field={{ name: 'description', value: values.description, onChange: handleChange, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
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
                      <DynamicInput
                        name="address.addressLine1"
                        id="addressLine1"
                        label="Address Line 1"
                        placeholder="Street address"
                        fullWidth
                        inputClassName={styles.input}
                        field={{ name: 'address.addressLine1', value: values?.address?.addressLine1, onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              addressLine1: e.target.value,
                            },
                          }));
                        }, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    <div
                      className={clsx(styles.fieldGroup, styles.fieldGroupWide)}
                    >
                      <DynamicInput
                        name="address.addressLine2"
                        id="addressLine2"
                        label="Address Line 2"
                        placeholder="Apartment, suite, etc."
                        fullWidth
                        inputClassName={styles.input}
                        field={{ name: 'address.addressLine2', value: values?.address?.addressLine2, onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              addressLine2: e.target.value,
                            },
                          }));
                        }, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <DynamicSelect
                        name="address.country"
                        label="Country"
                        fullWidth
                        selectClassName={clsx(styles.input, styles.select)}
                        options={countriesAndStates?.map((item: any, index: number) => ({
                          label: item?.name,
                          value: item?.name,
                        })) || []}
                        field={{ name: 'address.country', value: values?.address?.country, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
                          handleChange(e);
                          handleCountryChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              country: e.target.value,
                            },
                          }));
                        }, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <DynamicSelect
                        name="address.state"
                        label="State"
                        fullWidth
                        selectClassName={clsx(styles.input, styles.select)}
                        options={states?.map((item: any, index: number) => ({
                          label: item?.name,
                          value: item?.name,
                        })) || []}
                        field={{ name: 'address.state', value: values?.address?.state, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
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
                        }, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <DynamicSelect
                        name="address.city"
                        label="City"
                        fullWidth
                        selectClassName={clsx(styles.input, styles.select)}
                        options={cities?.map((item: any, index: number) => ({
                          label: item,
                          value: item,
                        })) || []}
                        field={{ name: 'address.city', value: values?.address?.city, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
                          handleChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              city: e.target.value,
                            },
                          }));
                        }, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <DynamicInput
                        name="address.zipCode"
                        id="zipCode"
                        label="Zip Code"
                        placeholder="358896"
                        fullWidth
                        inputClassName={styles.input}
                        field={{ name: 'address.zipCode', value: values?.address?.zipCode, onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setInitialValues((prevValues) => ({
                            ...prevValues,
                            address: {
                              ...prevValues.address,
                              zipCode: e.target.value,
                            },
                          }));
                        }, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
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
                      <DynamicInput
                        name="business_type"
                        id="business_type"
                        label="User Type"
                        isRequired
                        fullWidth
                        disabled
                        inputClassName={styles.input}
                        field={{ name: 'business_type', value: values.business_type, onChange: handleChange, onBlur: handleBlur }}
                        form={{ touched, errors } as any}
                      />
                    </div>
                    {values.business_type === 'Other' && (
                      <div className={styles.fieldGroup}>
                        <DynamicInput
                          name="other_reason"
                          id="other_reason"
                          label="Enter business type"
                          placeholder="Enter business type"
                          isRequired
                          fullWidth
                          inputClassName={styles.input}
                          field={{ name: 'other_reason', value: values.other_reason, onChange: handleChange, onBlur: handleBlur }}
                          form={{ touched, errors } as any}
                        />
                      </div>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <label className={styles.label} htmlFor="categories">
                      Categories of Interest
                    </label>
                    <div className={styles.tagGroup}>
                      {categoriesLoading
                        ? Array.from({ length: 8 }).map((_, i) => (
                            <span
                              key={i}
                              style={bone(90 + (i % 3) * 25, 34, {
                                borderRadius: 999,
                              })}
                            />
                          ))
                        : categories?.map((category: any, index: any) => {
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
                      'Save'
                    )}
                  </button>
                </div>
              </form>
            )}
          </Formik>
          )}
        </div>
        <Toaster />
      </div>
    </>
  );
}
