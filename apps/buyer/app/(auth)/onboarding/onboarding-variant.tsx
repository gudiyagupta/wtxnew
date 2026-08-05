'use client';
import { Toaster, toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { Formik } from 'formik';
import { useState, useEffect, useRef } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import PhoneInput from 'react-phone-number-input';
// Static imports
import validationSchema from '../../../validations/onboardingValidation';
import { ONBOARDING_USER } from '../../../graphql/mutation/auth';
import {
  GET_PROFILE_INFO,
  LIST_PRODUCT_CATEGORIES,
} from '../../../graphql/queries';
import FcmTokenComp from 'apps/buyer/components/firebaseForeground/firebaseForeground';
import { COUNTRIES_STATES_API } from 'apps/buyer/constants/env';
import Cookies from 'js-cookie';
import { REQUEST_KYC } from '../../../graphql/mutation/shufti-pro';
import { DynamicInput, DynamicSelect } from '@wtx/shared/ui';
import '../components/auth-layout.css';
import MockDashboard from '../components/MockDashboard';
interface CountryState {
  name: string;
  states: { name: string }[];
}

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
  const [RequestKYC] = useMutation(REQUEST_KYC);
  const [loading, setLoading] = useState(false);
  const [kycLoading, setKycLoading] = useState(false);
  const [buyerId, setBuyerId] = useState<any>('');
  const [countriesAndStates, setCountriesAndStates] = useState<CountryState[]>(
    []
  );
  const [states, setStates] = useState<{ name: string }[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const router = useRouter();
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);
  // const [showKycModal, setShowKycModal] = useState(false);
  const [selectedBusinessType, setSelectedBusinessType] = useState<string>('');
  const setFieldValueRef = useRef<any>(null);

  // List out of all categories api call
  const { data: productCategories, loading: productCategoriesLoading } = useQuery(LIST_PRODUCT_CATEGORIES, {
    variables: {
      input: {
        // limit: 100,
      },
    },
  });
  const categories = productCategories?.listProductCategories?.items || [];

  const { data: buyerData, refetch: refetchBuyerDetails } = useQuery(
    GET_PROFILE_INFO,
    {
      variables: {
        getBuyerId: buyerId,
      },
      skip: !buyerId,
    }
  );

  useEffect(() => {
    const id = Cookies.get('userId');
    if (id) {
      setBuyerId(id);
    }
  }, []);
  const fetchCountriesAndStates = async () => {
    try {
      const response = await fetch(COUNTRIES_STATES_API as string);

      const result = await response.json();

      setCountriesAndStates(result?.data);
    } catch (error) {
      toast.error('Failed to load countries and states. Please try again.');
    }
  };

  useEffect(() => {
    fetchCountriesAndStates();
  }, []);

  const handleCountryChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
    setFieldValue: any
  ) => {
    const selectedCountry = e.target.value;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
    setFieldValue('address.country', selectedCountry);
    setFieldValue('address.state', '');
    setFieldValue('address.city', '');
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
      console.log('error');
    }
  };
  // useEffect(() => {
  //   setTimeout(() => {
  //     const autocomplete: any = new google.maps.places.Autocomplete(
  //       document.getElementById('addressLine1') as HTMLInputElement
  //     );
  //     let state: any;
  //     let country: any;
  //     google.maps.event.addListener(autocomplete, 'place_changed', async () => {
  //       const place = autocomplete.getPlace();
  //       const address: any = place.address_components;
  //       const newAdd: any = [];
  //       const newAdd1: any = [];
  //       let temp: any;
  //       const requestOptions = {
  //         method: 'GET',
  //         redirect: 'follow' as RequestRedirect,
  //       };

  //       try {
  //         const response = await fetch(
  //           'https://countriesnow.space/api/v0.1/countries/states',
  //           requestOptions
  //         );
  //         const result = await response.json();
  //         temp = result?.data;
  //       } catch (error) {
  //         console.log('error');
  //       }
  //       for (const item of place.address_components) {
  //         switch (item.types[0]) {
  //           case 'floor': {
  //             newAdd.push(item?.long_name);
  //             break;
  //           }
  //           case 'neighborhood': {
  //             newAdd.push(item?.long_name);
  //             break;
  //           }
  //           case 'premise': {
  //             newAdd.push(item?.long_name);
  //             break;
  //           }
  //           case 'room': {
  //             newAdd.push(item?.long_name);
  //             break;
  //           }
  //           case 'route': {
  //             newAdd.push(item?.long_name);
  //             break;
  //           }
  //           case 'street_number': {
  //             newAdd.push(item?.long_name);
  //             break;
  //           }
  //           case 'subpremise': {
  //             newAdd.push(item?.long_name);
  //             break;
  //           }

  //           case 'intersection': {
  //             newAdd1.push(item?.long_name);
  //             break;
  //           }
  //           case 'landmark': {
  //             newAdd1.push(item?.long_name);
  //             break;
  //           }
  //           case 'sublocality': {
  //             newAdd1.push(item?.long_name);
  //             break;
  //           }
  //           case 'sublocality_level_1': {
  //             newAdd1.push(item?.long_name);
  //             break;
  //           }
  //           case 'sublocality_level_2': {
  //             newAdd1.push(item?.long_name);
  //             break;
  //           }
  //           case 'sublocality_level_3': {
  //             newAdd1.push(item?.long_name);
  //             break;
  //           }
  //           case 'sublocality_level_4': {
  //             newAdd1.push(item?.long_name);
  //             break;
  //           }
  //           case 'sublocality_level_5': {
  //             newAdd1.push(item?.long_name);
  //             break;
  //           }

  //           case 'country': {
  //             country = item?.long_name;
  //             setInitialValues((prevValues) => ({
  //               ...prevValues,
  //               address: {
  //                 ...prevValues.address,
  //                 country: item.long_name,
  //                 addressLine1:
  //                   newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
  //                 addressLine2: newAdd1.join(' '),
  //               },
  //             }));

  //             break;
  //           }
  //           case 'administrative_area_level_1': {
  //             state = item?.long_name;
  //             setInitialValues((prevValues) => ({
  //               ...prevValues,
  //               address: {
  //                 ...prevValues.address,
  //                 state: item.long_name,
  //               },
  //             }));
  //             // formik.setFieldValue('state', item.long_name);
  //             break;
  //           }
  //           case 'locality': {
  //             setInitialValues((prevValues) => ({
  //               ...prevValues,
  //               address: {
  //                 ...prevValues.address,
  //                 city: item.long_name,
  //               },
  //             }));
  //             // formik.setFieldValue('city', item.long_name);
  //             break;
  //           }
  //           case 'postal_code': {
  //             setInitialValues((prevValues) => ({
  //               ...prevValues,
  //               address: {
  //                 ...prevValues.address,
  //                 zipCode: item.long_name,
  //               },
  //             }));
  //             // formik.setFieldValue('zipCode', item.long_name);
  //             break;
  //           }
  //           default:
  //             break;
  //         }
  //       }
  //       const selectedCountryData: any = await temp.find(
  //         (item: any) => item?.name === country
  //       );
  //       setStates(selectedCountryData?.states || []);
  //       getCities(state, country);
  //     });
  //   }, 1000);
  //   // autoComplete.addListener("place_changed", handlePlaceSelect)
  // }, []);

  const [initialValues, setInitialValues] = useState({
    business_type: '',
    description: '',
    name: '',
    mobileNumber: '',
    categories: [],
    markets: [],
    other_reason: '',
    address: {
      addressLine1: '',
      addressLine2: '',
      country: '',
      state: '',
      city: '',
      zipCode: '',
    },
  });
  console.log('initailvalues', initialValues);
  useEffect(() => {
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
        mobileNumber,
        name,
        categories,
        markets,
        address,
        other_reason,
      } = values;
      setLoading(true);
      const { data } = await onboardingUser({
        variables: {
          input: {
            businessName: name,
            businessDescription: description,
            ...(buyerData?.isSocialSignedUp && {
              phone: mobileNumber,
            }),
            businessType: business_type,
            mainMarket: markets,
            categories: categories.length ? categories : '',
            otherBusinessType: other_reason ? other_reason : '',
            address,
          },
        },
      });
      if (!data?.buyerOnboarding?.success) {
        toast.error(data?.buyerOnboarding?.message);
        setLoading(false);
      } else {
        refetchBuyerDetails();
        toast.success(data?.buyerOnboarding?.message);
        Cookies.set('onboardedStatus', "true", {
          expires: 1,
          secure: true,
        });
        window.location.href = '/app/dashboard';
        setSelectedBusinessType(business_type);
        // setShowKycModal(true);
        setLoading(false);
        return;
      }
    } catch (err: any) {
      console.log('error During form submission', err);
      toast.error(err.message);
      setLoading(false);
    }
  };
  const isFormFilled = (values: typeof initialValues): boolean => {
    const isAddressFilled = Object.values(values.address).some(
      (val) => val !== ''
    );
    return (
      values.business_type !== '' ||
      values.description !== '' ||
      values.name !== '' ||
      values.mobileNumber !== '' ||
      values.other_reason !== '' ||
      values.categories.length > 0 ||
      values.markets.length > 0 ||
      isAddressFilled
    );
  };

  useEffect(() => {
    setTimeout(() => {
      const addressInput = document.getElementById('addressLine1') as HTMLInputElement;
      if (!addressInput) return;
      
      const autocomplete: any = new google.maps.places.Autocomplete(addressInput);
      let state: any;
      let country: any;
      let city: any;
      let postalCode: any;
      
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

        // Reset variables
        state = '';
        country = '';
        city = '';
        postalCode = '';

        try {
          const response = await fetch(
            'https://countriesnow.space/api/v0.1/countries/states',
            requestOptions
          );
          const result = await response.json();
          temp = result?.data;
        } catch (error) {
          console.log('error');
        }
        
        for (const item of place.address_components) {
          switch (item.types[0]) {
            case 'floor':
            case 'neighborhood':
            case 'premise':
            case 'room':
            case 'route':
            case 'street_number':
            case 'subpremise':
              newAdd.push(item?.long_name);
              break;
            case 'intersection':
            case 'landmark':
            case 'sublocality':
            case 'sublocality_level_1':
            case 'sublocality_level_2':
            case 'sublocality_level_3':
            case 'sublocality_level_4':
            case 'sublocality_level_5':
              newAdd1.push(item?.long_name);
              break;
            case 'country': {
              country = item?.long_name;
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              break;
            }
            case 'locality': {
              city = item?.long_name;
              break;
            }
            case 'postal_code': {
              postalCode = item?.long_name;
              break;
            }
            default:
              break;
          }
        }
        
        // Set address line 1
        const addressLine1 = newAdd.length > 0 ? newAdd.join(' ') : (address[0]?.long_name || '');
        const addressLine2 = newAdd1.join(' ');
        
        // Use setFieldValue from ref to update form values
        if (setFieldValueRef.current) {
          setFieldValueRef.current('address.addressLine1', addressLine1);
          if (addressLine2) {
            setFieldValueRef.current('address.addressLine2', addressLine2);
          }
          if (country) {
            setFieldValueRef.current('address.country', country);
          }
          if (state) {
            setFieldValueRef.current('address.state', state);
          }
          if (city) {
            setFieldValueRef.current('address.city', city);
          }
          if (postalCode) {
            setFieldValueRef.current('address.zipCode', postalCode);
          }
        }
        
        // Update states and cities dropdowns
        if (country) {
          const selectedCountryData: any = temp?.find(
            (item: any) => item?.name === country
          );
          setStates(selectedCountryData?.states || []);
          
          if (state) {
            getCities(state, country);
          }
        }
      });
    }, 1000);
  }, []);

  return (
    <>
      {/* Onboarding is the landing page of every signup / social / OTP login,
          i.e. the first authenticated screen those flows reach, so the device is
          registered here on mount. It was previously gated on `!fcmCalled`,
          which unmounted it the moment onboarding was submitted. */}
      <FcmTokenComp />

      <MockDashboard />
        <div style={{
          position:"fixed",
          inset:0,
          backgroundColor:"#0005",
          display:"flex",
          alignItems:"center",
          justifyContent:"center"
        }}>
          <div className="onboarding-modal-card" style={{height:"90%", maxHeight:"900px", overflowX:"hidden", overflowY:"auto", width:"90%"}}>
            <div className="onboarding-modal-header">
              <h4 className="onboarding-title mb-2">Buyer Onboarding</h4>
            </div>
          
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
                handleBlur,
                handleSubmit,
                setFieldValue,
                /* and other goodies */
              }) => {
                // Store setFieldValue in ref for autocomplete listener
                setFieldValueRef.current = setFieldValue;
                
                return (
                  <form className="onboarding-form d-flex flex-column gap-4" onSubmit={handleSubmit}>
                    <section>
              
                      <div className="field-stack onboarding-modal-field-stack">
                        <DynamicInput
                          name="name"
                          label="Business Name"
                          isRequired
                          fullWidth
                          inputClassName="auth-form-input"
                          field={{ name: 'name', value: values.name, onChange: handleChange, onBlur: handleBlur }}
                          form={{ touched, errors } as any}
                        />
                      </div>
                      <div className="field-stack onboarding-modal-field-stack mt-2">
                        <DynamicInput
                          name="description"
                          label="Business Description"
                          fullWidth
                          inputClassName="auth-form-input"
                          tooltip="Describe your buying needs and role (e.g., retailer sourcing foods, distributor of beverages, manufacturer buying raw materials)."
                          field={{ name: 'description', value: values.description, onChange: handleChange, onBlur: handleBlur }}
                          form={{ touched, errors } as any}
                        />
                      </div>
                    </section>

                    <section>
                        {/* <h3 className="section-title mb-1">Business Address</h3> */}
                        <p className="section-description mb-0">
                          Let&apos;s get your basic business details in place.
                        </p>
                      <div style={{display:"grid", gap:"10px"}}>
                        <DynamicInput
                          name="address.addressLine1"
                          id="addressLine1"
                          label="Address Line"
                          isRequired
                          fullWidth
                          inputClassName="auth-form-input"
                          field={{ name: 'address.addressLine1', value: values?.address?.addressLine1, onChange: handleChange, onBlur: handleBlur }}
                          form={{ touched, errors } as any}
                        />

                        <DynamicSelect
                          name="address.country"
                          id="country"
                          label="Country"
                          placeholder="Country"
                          isRequired
                          fullWidth
                          selectClassName="auth-form-input onboarding-select"
                          options={countriesAndStates?.map((item: any) => ({ label: item?.name, value: item?.name })) || []}
                          field={{ 
                            name: 'address.country', 
                            value: values?.address?.country, 
                            onChange: (e: any) => {
                              handleCountryChange(e, setFieldValue);
                              setFieldValue('address.country', e.target.value);
                            }, 
                            onBlur: handleBlur 
                          }}
                          form={{ touched, errors } as any}
                        />
                        <DynamicSelect
                          name="address.state"
                          id="state"
                          label="Province/State"
                          placeholder="Province/State"
                          isRequired
                          fullWidth
                          selectClassName="auth-form-input onboarding-select"
                          options={
                            countriesAndStates
                              ?.find((item1: any) => item1.name === values.address?.country)
                              ?.states?.map((item: { name: string }) => ({ label: item?.name, value: item?.name })) || []
                          }
                          field={{ 
                            name: 'address.state', 
                            value: values?.address?.state, 
                            onChange: (e: any) => {
                              getCities(e.target.value, values?.address?.country);
                              setFieldValue('address.state', e.target.value);
                            }, 
                            onBlur: handleBlur 
                          }}
                          form={{ touched, errors } as any}
                        />
                        <DynamicSelect
                          name="address.city"
                          id="city"
                          label="City"
                          placeholder="City"
                          isRequired
                          fullWidth
                          selectClassName="auth-form-input onboarding-select"
                          options={cities?.map((item: any) => ({ label: item, value: item })) || []}
                          field={{ name: 'address.city', value: values?.address?.city, onChange: handleChange, onBlur: handleBlur }}
                          form={{ touched, errors } as any}
                        />

                        <DynamicInput
                          name="address.zipCode"
                          id="zipCode"
                          label="Zip/Postal Code"
                          isRequired
                          fullWidth
                          inputClassName="auth-form-input"
                          field={{ name: 'address.zipCode', value: values?.address?.zipCode, onChange: handleChange, onBlur: handleBlur }}
                          form={{ touched, errors } as any}
                        />
                      </div>

                    </section>

                    <section>
                      
                      <p className="section-description mt-2px">
                        Let&apos;s get your additional business details.
                        </p>
                      <div className="field-stack">
                          <DynamicSelect
                            name="business_type"
                            id="business_type"
                            label="User Type"
                            isRequired
                            fullWidth
                          placeholder="User Type"
                          selectClassName="auth-form-input onboarding-select"
                          options={[
                            { label: 'Other', value: 'Other' },
                            { label: 'Farmer', value: 'Farmer' },
                            { label: 'Producer', value: 'Producer' },
                            { label: 'Distributor', value: 'Distributor' },
                            { label: 'Reseller', value: 'Reseller' },
                            { label: 'Retailer', value: 'Retailer' },
                            { label: 'Manufacturer', value: 'Manufacturer' },
                            { label: 'Individual', value: 'Individual' },
                          ]}
                          field={{ name: 'business_type', value: values.business_type, onChange: handleChange, onBlur: handleBlur }}
                          form={{ touched, errors } as any}
                        />
                      </div>

                      {values.business_type === 'Other' && (
                        <div className="field-stack mt-2">
                          <DynamicInput
                            name="other_reason"
                            id="other_reason"
                            label="Enter business type"
                            placeholder="Enter business type"
                            isRequired
                            fullWidth
                            inputClassName="auth-form-input"
                            field={{ name: 'other_reason', value: values.other_reason, onChange: handleChange, onBlur: handleBlur }}
                            form={{ touched, errors } as any}
                          />
                        </div>
                      )}

                      <div className="field-stack mt-2">
                        <label className="onboarding-label">Categories of Interest</label>
                        {productCategoriesLoading ? (
                          <div className="chip-container">
                            {[1, 2, 3, 4, 5].map((i) => (
                              <div key={i} className="skeleton-chip"></div>
                            ))}
                          </div>
                        ) : (
                          <div className="chip-container">
                            {categories?.map((category: any, index: any) => (
                              <button
                                key={index}
                                type="button"
                                className={`auth-chip ${selectedCategories.includes(category?.id) ? 'auth-chip-selected' : ''} `}
                                onClick={() => {
                                  !loading && handleSelectCategories(category?.id, setFieldValue);
                                }}
                              >
                                {category?.name}
                              </button>
                            ))}
                          </div>
                        )}
                        {errors.categories &&
                          touched.categories &&
                          errors.categories && (
                            <p className="validation-text">{errors?.categories}</p>
                          )}
                      </div>

                      <div className="field-stack mt-2">
                        <label className="onboarding-label">
                          Main Market<span className="required-indicator">*</span>
                        </label>
                        <div className="chip-container">
                          {markets?.map((market: any, index: any) => (
                            <button
                              key={index}
                              type="button"
                              className={`auth-chip ${selectedMarkets.includes(market) ? 'auth-chip-selected' : ''}`}
                              onClick={() => {
                                !loading && handleSelectMarkets(market, setFieldValue);
                              }}
                            >
                              {market}
                            </button>
                          ))}
                        </div>
                        {errors.markets && touched.markets && errors.markets && (
                          <p className="validation-text">{errors?.markets}</p>
                        )}
                      </div>
                    </section>

                    <div className="action-row d-flex flex-column flex-sm-row gap-3 mt-2">
                      <button
                        type="button"
                        disabled={loading || isFormFilled(values)}
                        className="auth-btn-secondary flex-fill"
                        onClick={() => {
                          Cookies.set('onboardedStatus', "true", {
                            expires: 1,
                            secure: true,
                          });
                          window.location.href = '/app/dashboard';
                        }}
                      >
                        Skip
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="auth-btn-primary flex-fill"
                      >
                        {!loading ? (
                          'Complete'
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
                );
              }}
            </Formik>
          </div>
        </div>
      <Toaster />
    </>
  );
}
