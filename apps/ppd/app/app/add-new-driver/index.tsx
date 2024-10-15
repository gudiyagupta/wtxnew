'use client';

import React, { useEffect, useState } from 'react';
import { ErrorMessage, Formik, useFormikContext } from 'formik';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import PhoneInput from 'react-phone-number-input';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import Select from 'react-select';
import makeAnimated from 'react-select/animated';

// Static imports
import {
  ADD_NEW_DRIVER,
  UPDATE_DRIVER,
  UPDATE_DRIVER_PASSWORD,
} from 'apps/ppd/graphql/mutation/query';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import { GET_DRIVER_DETAILS, GET_VEHICLE_LIST } from 'apps/ppd/graphql/queries';
import editDriverValidation from 'apps/ppd/validations/editDriverValidation';
import addDriverValidation from '../../../validations/addDriverValidation';
import dropdown from '../../../assets/dropdown.png';
import datepickerImage from '../../../assets/datepicker.png';

import 'react-datepicker/dist/react-datepicker.css';
import { isValidImageFileUploaded } from 'apps/ppd/utils';

interface LicenseAndProfilePhotoUpdaterProps {
  license: any[];
  profilePhoto: any[];
  allVehicles: any[];
}

interface AddressUpdaterProps {
  address1: any;
  address2: any;
  country: any;
  state: any;
  city: any;
  pincode: any;
}

const AddNewDriverControl = (props: any) => {
  // const { params } = props;

  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get('id');
  const animatedComponents = makeAnimated();

  // const [isLoading, setIsLoading] = useState(false);
  const [license, setLicense] = useState<any>([]);
  const [profilePhoto, setProfilePhoto] = useState<any>([]);
  const [allVehicles, setAllVehicles] = useState<any>([]);
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [newPass, setNewPass] = useState<any>('');

  // const [autoComplete, setAutoComplete] = useState<any>('');

  const [location, setLocation] = useState({
    address1: '',
    address2: '',
    country: '',
    state: '',
    city: '',
    pincode: '',
  });

  const LicenseAndProfilePhotoUpdater: React.FC<
    LicenseAndProfilePhotoUpdaterProps
  > = ({ license, profilePhoto }) => {
    const { setFieldValue } = useFormikContext();
    useEffect(() => {
      setFieldValue('license', license);
    }, [license]);

    useEffect(() => {
      setFieldValue('profile_photo', profilePhoto);
    }, [profilePhoto]);

    useEffect(() => {
      setFieldValue('vehicle_type', allVehicles);
    }, [allVehicles]);

    return null;
  };

  const AddressUpdater: React.FC<AddressUpdaterProps> = ({
    address1,
    address2,
    country,
    state,
    city,
    pincode,
  }) => {
    const { setFieldValue } = useFormikContext();
    useEffect(() => {
      setFieldValue('address1', location.address1);
    }, [location.address1]);
    useEffect(() => {
      setFieldValue('address2', location.address2);
    }, [location.address2]);
    useEffect(() => {
      setFieldValue('country', location.country);
    }, [location.country]);
    useEffect(() => {
      setFieldValue('state', location.state);
    }, [location.state]);
    useEffect(() => {
      setFieldValue('city', location.city);
    }, [location.city]);
    useEffect(() => {
      setFieldValue('pincode', location.pincode);
    }, [location.pincode]);

    return null;
  };

  const [addNewDriver] = useMutation(ADD_NEW_DRIVER, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data.addNewPpdDriver.success === false) {
      toast.error(`${data.addNewPpdDriver.message}`);
        return;
      } else {
      toast.success(`${data.addNewPpdDriver.message}`);
        window.location.href = '/app/drivers';
      }
    },
  });

  const [updateDriver] = useMutation(UPDATE_DRIVER, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data.updateDriverData.success === false) {
      toast.error(`${data.updateDriverData.message}`);
        return;
      } else {
      toast.success(`${data.updateDriverData.message}`);

        window.location.href = '/app/drivers';
      }
    },
  });

  const [updateDriverPass] = useMutation(UPDATE_DRIVER_PASSWORD, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data.updateDriverPassword.success === false) {
      toast.error(`${data.updateDriverPassword.message}`);
        return;
      } else {
      toast.success(`${data.updateDriverPassword.message}`);
        window.location.href = '/app/drivers';
      }
    },
  });
  const { data } = useQuery(GET_VEHICLE_LIST, {
    variables: {
      filter: {
        vehicleType: null,
      },
    },
    errorPolicy: 'all',
  });

  const [getDriverDetails, { data: driverData, loading }] = useLazyQuery(
    GET_DRIVER_DETAILS,
    {
      variables: {
        getDriverDataId: id,
      },
    }
  );
  const vehicleData = data?.getAllVehiclesList?.data;
  const getDriveData: any = driverData?.getDriverData?.data;

  useEffect(() => {
    setTimeout(()=>{
      const autocomplete: any = new google.maps.places.Autocomplete(
        document.getElementById('address1') as HTMLInputElement
      );
      let state: any;
      let country: any;
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        let address: any = place.address_components;
        let newAdd: any = [];
        let newAdd1: any = [];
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
              setLocation((prev) => ({
                ...prev,
                address1:
                  newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
                address2: newAdd1.join(' '),
                country: item.long_name,
              }));
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
  
              setLocation((prev) => ({
                ...prev,
                state: item.long_name,
              }));
              break;
            }
            case 'locality': {
              setLocation((prev) => ({
                ...prev,
                city: item.long_name,
              }));
              break;
            }
            case 'postal_code': {
              setLocation((prev) => ({
                ...prev,
                pincode: item.long_name,
              }));
              break;
            }
            default:
              break;
          }
        }
        let selectedCountryData: any = await temp.find(
          (item: any) => item?.name === country
        );
  
        setStates(selectedCountryData?.states || []);
        getCities(state, country);
        // setFieldValue("address1",address[0].long_name)
        // setFieldValue("address2",address[1].long_name)
        // setFieldValue("country",address[7].long_name)
        // setFieldValue("state",address[6].long_name)
        // setFieldValue("city",address[4].long_name)
        // setFieldValue("pincode",address[8].long_name)
      });
    },1000)
    // autoComplete.addListener("place_changed", handlePlaceSelect)
  }, []);

  const fetchData = async () => {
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
      setCountriesAndStates(result?.data);
    } catch (error) {
      console.log('error', error);
    }
  };

  // Get list of countries and states
  useEffect(() => {
    fetchData();
    setAllVehicles(getDriveData?.VehicleType);
    const new_licence = getDriveData?.license?.map((item: any, idx: number) => {
      return {
        id: idx + 1,
        url: item,
      };
    });
    const new_profile = getDriveData?.profilePhoto?.map(
      (item: any, idx: number) => {
        return {
          id: idx + 1,
          url: item,
        };
      }
    );
    if (id) {
      setLicense(new_licence);
      setProfilePhoto(new_profile);
      getDriverDetails();
    }
  }, [getDriveData, id]);

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCountry = e.target.value;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
  };

  const getCities = async (e: any, country: string) => {
    const raw = {
      country: country,
      state: e,
    };

    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    await fetch(
      'https://countriesnow.space/api/v0.1/countries/state/cities',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        setCities(result?.data);
      })
      .catch((error) => console.log('error', error));
  };

  const handleUploadImg = async (
    e: React.ChangeEvent<HTMLInputElement>,
    state: any = {},
    setState: any,
    type:string,
  ) => {
    let toastId;
    try {
      e.preventDefault();
      if (e.target.files && e.target.files.length > 0 && isValidImageFileUploaded(e?.target?.files[0],type)) {
        toastId = toast.loading('Uploading...');

        const file: any = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );

        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = [...state];
        const temp: any = {};
        temp.id = result?.key;
        temp.name = result?.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        console.log('here-2', temp);

        newState.push(temp);
        setState(newState);
        toast.success('Uploaded');
      }else{
        toast.error("Uploaded file is not supported. Please upload again.")
      }
    } catch (error) {
      toast.error('Failed to Uploaded.Try Again !');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const handleRemoveImage = (url: any, setState: any) => {
    setState((prev: any) => prev.filter((item: any) => item?.url !== url));
  };

  const handleUpdatePass = () => {
    console.log('DELETE', newPass);
    if (newPass !== '' && id) {
      updateDriverPass({
        variables: {
          input: {
            newPassword: newPass,
            id: id,
          },
        },
      });
    } else {
      toast.error('Please enter new password.');
    }
  };
  // const selectOptions = [...new Set(vehicleData?.map((item:any) => {
  //   return {
  //     value: item?.vehicleType,
  //     label: item?.vehicleType,
  //   };
  // }))];
  const selectOptions = vehicleData
    ?.filter(
      (a: any, i: any) =>
        vehicleData?.findIndex((s: any) => a.vehicleType === s.vehicleType) ===
        i
    )
    ?.map((item: any) => {
      return {
        value: item?.vehicleType,
        label: item?.vehicleType,
      };
    });

  // const selectOptions = UniqueselectOptions?.map((item: any) => {
  //   return {
  //     value: item?.vehicleType,
  //     label: item?.vehicleType,
  //   };
  // });
  const handleAddDriver = (input: any, setSubmitting: any) => {
    addNewDriver({
      variables: { input },
    })
      .then(() => {
        setSubmitting(false);
      })
      .catch((error) => {
        console.error('Error creating vehicle:', error);
        setSubmitting(false);
      });
  };
  const handleUpdateDriver = (input: any, setSubmitting: any) => {
    console.log("here");
    
    let param = {
      ...input,
      id: id,
    };
    delete param.password;
    updateDriver({
      variables: { input: param },
    })
      .then(() => {
        setSubmitting(false);
      })
      .catch((error) => {
        console.error('Error creating vehicle:', error);
        setSubmitting(false);
      });
  };
  //   const liftFun =(setFieldValue:any)=>{
  // return setFieldValue
  //   }

  return (
    <div className="table-tabs rounded rf-det-container position-relative">
      <div className="d-flex justify-content-between detail-top-box2">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">{id ? 'Edit' : 'New'} Driver</h5>
        </div>
      </div>
      <Formik
        initialValues={{
          first_name: id ? getDriveData?.firstName : '',
          last_name: id ? getDriveData?.lastName : '',
          email: id ? getDriveData?.email : '',
          phone: id ? getDriveData?.phone : undefined,
          date_of_birth: id ? getDriveData?.dateofBirth : '',
          experience: id ? getDriveData?.experience : '',
          license_number: id ? getDriveData?.licenseNumber : '',
          license: id ? getDriveData?.license : license,
          profile_photo: getDriveData
            ? getDriveData?.profilePhoto
            : profilePhoto,
          password: '',
          showPassword: id ? true : false,
          address1: id ? getDriveData?.addressLine1 : location.address1,
          address2: id ? getDriveData?.addressLine2 : location.address2,
          country: id ? getDriveData?.country : location.country,
          state: id ? getDriveData?.state : location.state,
          city: id ? getDriveData?.city : location.city,
          pincode: id ? getDriveData?.city : location.pincode,

          vehicle_type: id ? getDriveData?.VehicleType : allVehicles,
        }}
        enableReinitialize={id ? true : false}
        validationSchema={id ? editDriverValidation : addDriverValidation}
        onSubmit={(values, { setSubmitting }) => {
          const input = {
            firstName: values.first_name,
            lastName: values.last_name,
            phone: values.phone,
            country: id ? getDriveData?.country : values.country,
            state: id ? getDriveData?.state : values.state,
            city: id ? getDriveData?.city : values.city,
            dateofBirth: values.date_of_birth,
            experience: values.experience,
            licenseNumber: values.license_number,
            license: values.license.map((item: any) => item.url),
            profilePhoto: values.profile_photo.map((item: any) => item.url),
            VehicleType: values.vehicle_type,
            email: values.email,
            password: values.password,
            addressLine1: id ? getDriveData?.addressLine1 : values.address1,
            addressLine2: id ? getDriveData?.addressLine2 : values.address2,
            pincode: id ? getDriveData?.pincode : values.pincode,
          };
          {
            id
              ? handleUpdateDriver(input, setSubmitting)
              : handleAddDriver(input, setSubmitting);
          }
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          setFieldValue,
          handleSubmit,
          handleBlur,
          /* and other goodies */
        }) => (
          <form onSubmit={handleSubmit}>
            <div className="container mt-5">
              <div className="row">
                <div className="col-lg-5">
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">First Name</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control custom-input"
                      name="first_name"
                      onChange={handleChange}
                      value={values.first_name}
                    />
                    {errors.first_name &&
                      touched.first_name &&
                      errors.first_name && (
                        <p className="text-danger mt-2">
                          {errors?.first_name as string}
                        </p>
                      )}
                  </div>
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Last Name</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="text"
                      id="last_name"
                      className="form-control custom-input"
                      name="last_name"
                      onChange={handleChange}
                      value={values.last_name}
                    />
                    {errors.last_name &&
                      touched.last_name &&
                      errors.last_name && (
                        <p className="text-danger mt-2">{errors?.last_name as string}</p>
                      )}
                  </div>

                  <div className="mb-4 col-lg-12 d-flex custom-pinput">
                    <div className="w-100">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Mobile Number</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <PhoneInput
                        name="phone"
                        className="rounded"
                        defaultCountry="US"
                        placeholder="Eg. 9999065439"
                        value={values.phone}
                        onChange={(e) => setFieldValue('phone', e)}
                      />
                      
                      {errors.phone && touched.phone && errors.phone && (
                        <p className="text-danger mt-2">{errors?.phone as string}</p>
                      )}
                    </div>
                  </div>
                  <AddressUpdater
                    address1={location.address1}
                    address2={location.address2}
                    country={location.country}
                    state={location.state}
                    city={location.city}
                    pincode={location.pincode}
                  />
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Address Line 1</span>
                    </label>
                    {id ? (
                        <input
                          className="form-control custom-input"
                          id="address1"
                          value={getDriveData?.addressLine1}
                          disabled
                        />
                      ) : (  <input
                      type="text"
                      id="address1"
                      className="form-control custom-input"
                      name="address1"
                      onChange={(e) => {
                        handleChange(e),
                          setLocation((prev) => ({
                            ...prev,
                            address1: e.target.value,
                          }));
                      }}
                      value={values.address1}
                    />)}
                    {errors.address1 && touched.address1 && errors.address1 && (
                      <p className="text-danger mt-2">{errors?.address1 as string}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Address Line 2</span>
                    </label>
                    {id ? (
                        <input
                          className="form-control custom-input"
                          value={getDriveData?.addressLine2
                            
                          }
                          disabled
                        />
                      ) : ( <input
                      type="text"
                      id="address2"
                      className="form-control custom-input"
                      name="address2"
                      onChange={(e) => {
                        handleChange(e),
                          setLocation((prev) => ({
                            ...prev,
                            address2: e.target.value,
                          }));
                      }}
                      value={values.address2}
                    />)}
                    {errors.address2 && touched.address2 && errors.address2 && (
                      <p className="text-danger mt-2">{errors?.address2 as string}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Country</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <div className="custom-select-dropdown">
                      {id ? (
                        <input
                          className="form-control custom-input"
                          value={getDriveData?.country}
                          disabled
                        />
                      ) : (
                        <>
                          <select
                            className="form-control"
                            name="country"
                            onChange={(e: any) => {
                              handleChange(e);
                              setLocation((prev) => ({
                                ...prev,
                                country: e.target.value,
                              }));
                              handleCountryChange(e);
                            }}
                            value={values.country}
                          >
                            <option value="">Select</option>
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
                        </>
                      )}
                    </div>

                    {!id &&
                      errors.country &&
                      touched.country &&
                      errors.country && (
                        <p className="text-danger mt-2">{errors?.country as string}</p>
                      )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">State</span>
                    </label>
                    <div className="custom-select-dropdown">
                      {id ? (
                        <input
                          className="form-control custom-input"
                          value={getDriveData?.state}
                          disabled
                        />
                      ) : (
                        <>
                          <select
                            className="form-control"
                            name="state"
                            onChange={(e) => {
                              handleChange(e),
                                setLocation((prev) => ({
                                  ...prev,
                                  state: e.target.value,
                                }));
                              getCities(e.target.value, values.country);
                            }}
                            value={values.state}
                          >
                            <option value="">Select</option>
                            {states?.map((item: any) => (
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
                        </>
                      )}
                    </div>

                    {!id && errors.state && touched.state && errors.state && (
                      <p className="text-danger mt-2">{errors?.state as string}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">City</span>
                    </label>
                    <div className="custom-select-dropdown">
                      {id ? (
                        <input
                          className="form-control custom-input"
                          value={getDriveData?.city}
                          disabled
                        />
                      ) : (
                        <>
                          <select
                            className="form-control"
                            name="city"
                            onChange={(e) => {
                              handleChange(e),
                                setLocation((prev) => ({
                                  ...prev,
                                  city: e.target.value,
                                }));
                            }}
                            value={values.city}
                          >
                            <option value="">Select</option>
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
                        </>
                      )}
                    </div>

                    {!id && errors.city && touched.city && errors.city && (
                      <p className="text-danger mt-2">{errors?.city as string}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="pincode">
                      <span className="form-label-custom">Pincode</span>
                    </label>
                    {id ? (
                        <input
                          className="form-control custom-input"
                          value={getDriveData?.pincode}
                          disabled
                        />
                      ) : ( <input
                      type="text"
                      id="pincode"
                      className="form-control custom-input"
                      name="pincode"
                      onChange={(e) => {
                        handleChange(e),
                          setLocation((prev) => ({
                            ...prev,
                            pincode: e.target.value,
                          }));
                      }}
                      value={values.pincode}
                    />)}
                    {errors.pincode && touched.pincode && errors.pincode && (
                      <p className="text-danger mt-2">{errors?.pincode as string}</p>
                    )}
                  </div>

                  <div className="mb-3 add-vehicle">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Date of birth</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <div className="cursor-pointer">
                      <label className="w-100">
                        <DatePicker
                          showIcon
                          showYearDropdown
                          yearDropdownItemNumber={100} // Number of years to show in the dropdown
                          maxDate={moment().toDate()}
                          name="date_of_birth"
                          dateFormat="DD/MM/YYYY"
                          icon={
                            <img
                              src={datepickerImage.src}
                              alt="datepicker"
                              className="cursor-pointer"
                            />
                          }
                          value={
                            values.date_of_birth
                              ? moment(values.date_of_birth).format('l')
                              : ''
                          }
                          onChange={(e: any) =>
                            setFieldValue('date_of_birth', e)
                          }
                        />
                      </label>
                    </div>
                    {errors.date_of_birth &&
                      touched.date_of_birth &&
                      errors.date_of_birth && (
                        <p className="text-danger mt-2">
                          {errors?.date_of_birth as string}
                        </p>
                      )}
                  </div>

                  <LicenseAndProfilePhotoUpdater
                    license={license}
                    profilePhoto={profilePhoto}
                    allVehicles={allVehicles}
                  />

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">
                        Experience (Years)
                      </span>
                    </label>
                    <input
                      type="text"
                      id="experience"
                      className="form-control custom-input"
                      name="experience"
                      onChange={handleChange}
                      value={values.experience}
                    />
                    {errors.experience &&
                      touched.experience &&
                      errors.experience && (
                        <p className="text-danger mt-2">
                          {errors?.experience as string}
                        </p>
                      )}
                  </div>
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">License Number</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="text"
                      id="license_number"
                      className="form-control custom-input"
                      name="license_number"
                      onChange={handleChange}
                      value={values.license_number}
                    />
                    {errors.license_number &&
                      touched.license_number &&
                      errors.license_number && (
                        <p className="text-danger mt-2">
                          {errors?.license_number as string}
                        </p>
                      )}
                  </div>
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">License</span>
                      <span className="form-label-required">*</span>
                    </label>
                  </div>
                  <div>
                    <input
                      name="license"
                      style={{ display: 'none' }}
                      className="form-control"
                      accept="image/*"
                      width={100}
                      type="file"
                      id="license"
                      onChange={(e) => handleUploadImg(e, license, setLicense,'1')}
                    />
                    <label
                      htmlFor="license"
                      style={{
                        height: 60,
                        width: 60,
                        borderRadius: '50%',
                        boxShadow: '0px 4px 4px 0px #00000012',
                        border: '1px solid #00000012',
                        cursor: 'pointer',
                      }}
                      className="bg-white d-flex justify-content-center align-items-center"
                    >
                      <strong>
                        <i className="fs-5 pe-1 bi bi-upload" />{' '}
                      </strong>
                    </label>
                    <label
                      htmlFor="license"
                      style={{ cursor: 'pointer' }}
                      className="bg-white d-block w-100 upload-cursor"
                    >
                      <p className="upload-text">Upload</p>
                    </label>
                    <div className="d-flex gap-2">
                      {license?.map((img: any, ind: any) => (
                        <div key={img} className="mx-2 position-relative mb-3">
                          <div className="d-flex gap-2">
                            <a href={img?.url} target="_blank">
                              <img
                                alt="product_image"
                                src={img?.url}
                                height={100}
                                width={160}
                                className="displayed_img"
                              />
                            </a>
                            <i
                              className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                              key={ind}
                              onClick={() =>
                                handleRemoveImage(img?.url, setLicense)
                              }
                            ></i>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {errors.license && touched.license && errors.license && (
                    <p className="text-danger mt-2">
                      {typeof errors.license === 'string'
                        ? errors.license
                        : Array.isArray(errors.license)
                        ? errors.license.join(', ')
                        : 'An error occurred'}
                    </p>
                  )}

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Profile Photo</span>
                      <span className="form-label-required">*</span>
                    </label>
                  </div>
                  <div>
                    <input
                      name="profile_photo"
                      style={{ display: 'none' }}
                      className="form-control"
                      accept="image/*"
                      width={100}
                      type="file"
                      id="profile_photo"
                      onChange={(e) =>
                        handleUploadImg(e, profilePhoto, setProfilePhoto,'1')
                      }
                    />
                    <label
                      htmlFor="profile_photo"
                      style={{
                        height: 60,
                        width: 60,
                        borderRadius: '50%',
                        boxShadow: '0px 4px 4px 0px #00000012',
                        border: '1px solid #00000012',
                        cursor: 'pointer',
                      }}
                      className="bg-white d-flex justify-content-center align-items-center upload_img"
                    >
                      <strong>
                        <i className="fs-5 pe-1 bi bi-upload" />{' '}
                      </strong>
                    </label>
                    <label
                      htmlFor="profile_photo"
                      className="bg-white d-block w-100 upload_cursor"
                    >
                      <p className="upload-text">Upload</p>
                    </label>
                    <div className="d-flex gap-2">
                      {profilePhoto?.map((img: any, ind: any) => (
                        <div key={img} className="mx-2 position-relative mb-3">
                          <div className="d-flex gap-2">
                            <a href={img?.url} target="_blank">
                              <img
                                alt="product_image"
                                src={img?.url}
                                height={100}
                                width={160}
                                className="displayed_img"
                              />
                            </a>
                            <i
                              className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                              key={ind}
                              onClick={() =>
                                handleRemoveImage(img?.url, setProfilePhoto)
                              }
                            ></i>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {errors.profile_photo &&
                    touched.profile_photo &&
                    errors.profile_photo && (
                      <p className="text-danger mt-2">
                        {typeof errors.profile_photo === 'string'
                          ? errors.profile_photo
                          : Array.isArray(errors.profile_photo)
                          ? errors.profile_photo.join(', ')
                          : 'An error occurred'}
                      </p>
                    )}
                </div>
                <div className="col-lg-5">
                  <div className="mb-10">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Vehicle Type</span>
                      <span className="form-label-required">*</span>
                    </label>

                    <Select
                      isMulti
                      name="vehicle_type"
                      options={selectOptions}
                      className="basic-multi-select"
                      classNamePrefix="select"
                      components={animatedComponents}
                      noOptionsMessage={({ inputValue }) =>
                        `No result found for "${inputValue}"`
                      }
                      value={selectOptions?.filter((option: any) =>
                        values?.vehicle_type?.includes(option?.value)
                      )}
                      onChange={(selectedOptions) => {
                        const vehicleValues = selectedOptions
                          ? selectedOptions?.map((option: any) => option?.value)
                          : [];
                        setAllVehicles(vehicleValues);
                        setFieldValue('vehicle_type', vehicleValues);
                      }}
                      onBlur={handleBlur('vehicle_type')}
                    />

                    <ErrorMessage
                      name="vehicle_type"
                      component="p"
                      className="mt-2 text-danger"
                    />
                  </div>

                  <div className="mb-3">
                    <h5>Credentials</h5>
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Email</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="form-control custom-input"
                      name="email"
                      onChange={handleChange}
                      value={values.email}
                    />
                    {errors.email && touched.email && errors.email && (
                      <p className="text-danger mt-2">{errors?.email as string}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Password</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="password"
                      id="password"
                      className="form-control custom-input"
                      name="password"
                      onChange={(e) => {
                        setFieldValue('password', e.target.value);
                        setNewPass(e.target.value);
                      }}
                      value={newPass}
                      autoComplete="off"
                    />

                    {errors.password && touched.password && errors.password && (
                      <p className="text-danger mt-2">{errors?.password}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="add-vehicle-update-btn mt-3"
                    onClick={handleUpdatePass}
                  >
                    Update Password
                  </button>
                </div>
              </div>
              <button type="submit" className="btn-absol btn-save">
                {id ? 'Update' : 'Send Invite'}
              </button>
            </div>
          </form>
        )}
      </Formik>
    </div>
  );
};

export default AddNewDriverControl;
