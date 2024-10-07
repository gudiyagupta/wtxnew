'use client';
import dynamic from 'next/dynamic';
import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import trash from '../../../../assets/trash.png';
import DatePicker from 'react-datepicker';
import { useMutation, useQuery } from '@apollo/client';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import ToolTip from '../../../../components/tooltip';
import datepickerImage from '../../../../assets/datepicker.png';
import dropdown from '../../../../assets/dropdown.png';
import raiseRfqValidation from '../../../../validations/raiseRfqValidation';
import { RAISE_RFQ_PPD } from '../../../../graphql/mutation';
import { GET_RAISED_RFQ_DETAIL } from '../../../../graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import RFQDetails from '../view-details';
interface Dimension {
  length: string;
  width: string;
  height: string;
  unit: string;
}
interface Weight {
  noOfboxes: string;
  unit: string;
}

interface Package {
  id: number;
  dimension: Dimension;
  weight: Weight;
  numberOfBoxes: string;
}

const DynamicBundledEditor = dynamic(
  () => import('../../../../components/text-editor/variant'),
  {
    ssr: false,
  }
);

const RaiseRFQ = (props: any) => {
  const router = useRouter();
  const [createRaiseRfqPpd] = useMutation(RAISE_RFQ_PPD);
  const [productData, setProductData] = useState<any>({});
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [isLoading, setIsLoading] = useState<any>(false);
  const [states, setStates] = useState<any>([]);
  const [files, setFiles] = useState<any>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [Notes, setNotes] = useState('');
  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    },
  ]);

  const addPackage = () => {
    const newPackage = {
      id: packages.length + 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    };
    setPackages([...packages, newPackage]);
  };

  const removePackage = (index: any) => {
    const updatedPackages = packages.filter((_, i) => i !== index);
    setPackages(updatedPackages);
  };
  const handleDimensionChange = (
    index: number,
    key: keyof Dimension,
    value: string
  ) => {
    const updatedPackages = [...packages];
    updatedPackages[index].dimension[key] = value;
    setPackages(updatedPackages);
  };

  const handleWeightChange = (
    index: number,
    key: keyof Weight,
    value: string
  ) => {
    const updatedPackages = [...packages];
    updatedPackages[index].weight[key] = value;
    setPackages(updatedPackages);
  };

  const handleNumberOfBoxesChange = (index: number, value: string) => {
    const updatedPackages = [...packages];
    updatedPackages[index].numberOfBoxes = value;
    setPackages(updatedPackages);
  };

  const { loading: detailsLoader, data } = useQuery(GET_RAISED_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: productData?.id,
        rfqType: !productData?.openRFQ ? 'Invited' : 'Open',
      },
    },
    skip: !productData?.id,
  });
  const raisedDetails = data?.getRFQDetails?.data;
  const { productName, quote, additionalNotes, estimateTime, expiryDate } =
    raisedDetails || '';

  const [initialValues, setInitialValues] = useState({
    product_name: productName,
    overall_invoice_amount: quote?.overallPrice,
    pickup_address: {
      addressLine1: quote?.pickUpAddress?.addressLine1,
      addressLine2: quote?.pickUpAddress?.addressLine2,
      country: quote?.pickUpAddress?.country,
      state: quote?.pickUpAddress?.state,
      city: quote?.pickUpAddress?.city,
      zipCode: quote?.pickUpAddress?.zipCode,
    },
    attachments: files,
    delivery_address: {
      addressLine1: '',
      addressLine2: '',
      country: '',
      state: '',
      city: '',
      zipCode: '',
    },

    package_dimension: quote?.packageDimensions || [],
    details: '',
    expected_price: '',
    expected_delivery_time: estimateTime,
    rfq_expiry_date: expiryDate,
    // further_negotiable
  });

  // Get raised rfq api call

  // const { setFieldValue } = useFormikContext();

  // Get list of countries and states
  useEffect(() => {
    const details = JSON.parse(
      window.localStorage.getItem('raise-rfq-details') || '{}'
    );
    setProductData(details);

    // Get list of countries and states logic start here
  }, []);
  useEffect(() => {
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
      delivery_address: {
        ...prevValues.delivery_address,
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

  // Create Raise Rfq PPD api call

  useEffect(() => {
    setInitialValues({
      product_name: raisedDetails?.productName,
      overall_invoice_amount: raisedDetails?.quote?.overallPrice,
      pickup_address: {
        addressLine1: raisedDetails?.quote?.pickUpAddress?.addressLine1,
        addressLine2: raisedDetails?.quote?.pickUpAddress?.addressLine2,
        country: raisedDetails?.quote?.pickUpAddress?.country,
        state: raisedDetails?.quote?.pickUpAddress?.state,
        city: raisedDetails?.quote?.pickUpAddress?.city,
        zipCode: raisedDetails?.quote?.pickUpAddress?.zipCode,
      },
      attachments: files,
      delivery_address: {
        addressLine1: '',
        addressLine2: '',
        country: '',
        state: '',
        city: '',
        zipCode: '',
      },

      package_dimension: raisedDetails?.quote?.packageDimensions || [],
      details: '',
      expected_price: '',
      expected_delivery_time: '',
      rfq_expiry_date: '',
    });
  }, [raisedDetails]);
  const handleSubmit = async (values: any) => {
    setLoading(true);
    const {
      details,
      delivery_address,
      expected_delivery_time,
      expected_price,
      rfq_expiry_date,
    } = values;
    for (const pkg of packages) {
      if (
        !pkg.dimension.length ||
        !pkg.dimension.height ||
        !pkg.dimension.width ||
        !pkg.dimension.unit ||
        !pkg.weight.noOfboxes ||
        !pkg.weight.unit ||
        !pkg.numberOfBoxes
      ) {
        setError('All fields are required to enter');
        return;
      }
    }
    const newPackageDimensions = packages.map((obj) => ({
      length: parseFloat(obj.dimension.length),
      height: parseFloat(obj.dimension.height),
      width: parseFloat(obj.dimension.width),
      measurementUnit: obj.dimension.unit,
      weight: parseFloat(obj.weight.noOfboxes),
      unit: obj.weight.unit,
      boxCount: parseFloat(obj.numberOfBoxes),
    }));
    const body = {
      additionalNotes: Notes,
      deliveryAddress: [delivery_address],
      estimateTime: expected_delivery_time,
      expectedPrice: expected_price,
      expiryDate: rfq_expiry_date,
      attachments: files,
      // furtherNegotiationPossible: further_negotiable === 'Yes',
      rfqId: productData?.id,
      rfqType: !productData?.openRFQ ? 'Invited' : 'Open',
    };
    console.log('body', body);
    // return;
    try {
      const { data } = await createRaiseRfqPpd({
        variables: {
          input: body,
        },
      });
      if (data?.raiseRFQPPD?.success) {
        toast.success(data?.raiseRFQPPD?.message);
        window.location.href = '/app/rfq';
        // GTI
        // routerr.push('/app/rfq');
      } else {
        toast.error(data?.raiseRFQPPD?.message);
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };
  console.log('raisedDetails', raisedDetails);
  console.log('initialvalues', initialValues);
  useEffect(() => {
    setTimeout(() => {
      const autocomplete: any = new google.maps.places.Autocomplete(
        document.getElementById('addressLine1') as HTMLInputElement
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
              setInitialValues((prevValues) => ({
                ...prevValues,
                attachments: files,
                delivery_address: {
                  ...prevValues.delivery_address,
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
                attachments: files,
                delivery_address: {
                  ...prevValues.delivery_address,
                  state: item.long_name,
                },
              }));
              // formik.setFieldValue('state', item.long_name);
              break;
            }
            case 'locality': {
              setInitialValues((prevValues) => ({
                ...prevValues,
                attachments: files,
                delivery_address: {
                  ...prevValues.delivery_address,
                  city: item.long_name,
                },
              }));
              // formik.setFieldValue('city', item.long_name);
              break;
            }
            case 'postal_code': {
              setInitialValues((prevValues) => ({
                ...prevValues,
                attachments: files,
                delivery_address: {
                  ...prevValues.delivery_address,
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
        let selectedCountryData: any = await temp.find(
          (item: any) => item?.name === country
        );
        setStates(selectedCountryData?.states || []);
        getCities(state, country);
      });
    }, 1000);
    // autoComplete.addListener("place_changed", handlePlaceSelect)
  }, []);
  useEffect(() => {
    setInitialValues({
      product_name: productName,
      overall_invoice_amount: quote?.overallPrice,
      pickup_address: {
        addressLine1: quote?.pickUpAddress?.addressLine1,
        addressLine2: quote?.pickUpAddress?.addressLine2,
        country: quote?.pickUpAddress?.country,
        state: quote?.pickUpAddress?.state,
        city: quote?.pickUpAddress?.city,
        zipCode: quote?.pickUpAddress?.zipCode,
      },
      delivery_address: {
        addressLine1: '',
        addressLine2: '',
        country: '',
        state: '',
        city: '',
        zipCode: '',
      },
      attachments: files,
      package_dimension: quote?.packageDimensions || [],
      details: '',
      expected_price: '',
      expected_delivery_time: estimateTime,
      rfq_expiry_date: expiryDate,
    });
  }, [raisedDetails]);
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      if (e.target.files[0].size > 10485760) {
        toast.error('The file is too large.');
        return;
      }
      if (e.target.files[0].type === 'application/msword') {
        toast.error('File type not supported');
        return;
      }
      console.log('e.target.files', e.target.files[0]);
      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(values?.attachments);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        newState?.push(temp);
        toast.success('Uploaded');
        setFiles(newState);
        setFieldValue('attachments', newState);
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };
  return (
    <Spinner show={detailsLoader}>
      <div className="table-tabs rounded rf-det-container position-relative mt-2">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">PPD Request for Quotation</h5>
          </div>
        </div>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          onSubmit={(values) => {
            console.log('values', values);
            handleSubmit(values);
            // routerr.push('/app/rfq');
          }}
          // validationSchema={raiseRfqValidation}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleSubmit,
            setFieldValue,
          }: /* and other goodies */
          any) => (
            <>
              <form onSubmit={handleSubmit} className="p-2">
                <div className="container m-0 p-0">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-6">
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Product Name
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <input
                          type="text"
                          id="productName"
                          className="form-control custom-input"
                          name="productName"
                          onChange={handleChange}
                          value={values.productName}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Source Quantity
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <div className="d-flex">
                          <input
                            id="quantity"
                            className="form-control custom-input w-50 me-2"
                            name="quantity"
                            placeholder="Please Enter"
                            type="number"
                            value={values.quantity}
                            min="1"
                            max="9999999999"
                            step="1"
                            required
                            onChange={(e) => {
                              const inputValue = e.target.value;
                              // Check if the input is not negative
                              if (
                                inputValue === '' ||
                                (parseInt(inputValue) >= 1 &&
                                  parseInt(inputValue) <= 9999999999)
                              ) {
                                setFieldValue('quantity', inputValue);
                              }
                            }}
                            onKeyDown={(event) => {
                              if (event.key == '.' || event.key === '-') {
                                event.preventDefault();
                              }
                            }}
                          />
                          <div className="custom-select-dropdown w-50">
                            <select
                              className="form-control"
                              name="unit"
                              onChange={handleChange}
                              value={values.unit}
                              required
                            >
                              <option value="tons">tons</option>
                              <option value="kilograms">kilograms</option>
                              <option value="meters">meters</option>
                              <option value="units">units</option>
                              <option value="Litres">Litres</option>
                            </select>
                            <img
                              src={dropdown.src}
                              className="dropdown-icon"
                              alt="dropdown"
                            />
                          </div>
                        </div>
                      </div>
                      {/* <label
                        htmlFor="textarea-input"
                        className="form-big-label mb-3"
                      >
                        Pick Up Address
                      </label>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.addressLine1"
                          onChange={handleChange}
                          value={values.pickup_address.addressLine1}
                          required
                        />
                      </div> */}
                      {/* <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.addressLine2"
                          onChange={handleChange}
                          value={values.pickup_address.addressLine2}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.country"
                          onChange={handleChange}
                          value={values.pickup_address.country}
                          required
                        />
                      </div> */}
                      {/* <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.state"
                          onChange={handleChange}
                          value={values.pickup_address.state}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.city"
                          onChange={handleChange}
                          value={values.pickup_address.city}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="pickup_address.zipCode"
                          onChange={handleChange}
                          value={values.pickup_address.zipCode}
                          required
                        />
                      </div> */}

                      {/* <div>
                        <div>
                          <label
                            htmlFor="textarea-input"
                            className="form-big-label mb-3"
                          >
                            Delivery Address
                          </label>
                          <div className="mb-3">
                            <input
                              type="text"
                              id="addressLine1"
                              className="form-control custom-input"
                              placeholder="2 Street"
                              name={`delivery_address.addressLine1`}
                              value={values?.delivery_address?.addressLine1}
                              onChange={(e) => {
                                handleChange(e);
                                setInitialValues((prevValues) => ({
                                  ...prevValues,
                                  delivery_address: {
                                    ...prevValues.delivery_address,
                                    addressLine1: e.target.value,
                                  },
                                }));
                              }}
                              // onChange={handleChange}
                              // required
                            />
                          </div>
                          <div className="mb-3">
                            <input
                              type="text"
                              id="addressLine2"
                              className="form-control custom-input"
                              placeholder="2 Street"
                              name={`delivery_address.addressLine2`}
                              value={values?.delivery_address?.addressLine2}
                              onChange={(e) => {
                                handleChange(e);
                                setInitialValues((prevValues) => ({
                                  ...prevValues,
                                  delivery_address: {
                                    ...prevValues.delivery_address,
                                    addressLine2: e.target.value,
                                  },
                                }));
                              }}
                              // onChange={handleChange}
                            />
                          </div>
                          <div className="mb-3 custom-select-dropdown">
                            <select
                              className="form-control custom-input"
                              name={`delivery_address.country`}
                              onChange={(e) => {
                                handleChange(e);
                                handleCountryChange(e);
                                setInitialValues((prevValues) => ({
                                  ...prevValues,
                                  delivery_address: {
                                    ...prevValues.delivery_address,
                                    country: e.target.value,
                                  },
                                }));
                              }}
                              // onChange={(e: any) => {
                              //   handleChange(e);
                              //   handleCountryChange(e);
                              // }}
                              value={values?.delivery_address?.country}
                              required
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
                            <img
                              src={dropdown.src}
                              className="dropdown-icon"
                              alt="dropdown"
                            />
                          </div>
                          <div className="mb-3 custom-select-dropdown">
                            <select
                              className="form-control"
                              name={`delivery_address.state`}
                              value={values?.delivery_address?.state}
                              onChange={(e) => {
                                handleChange(e);
                                getCities(
                                  e.target.value,
                                  initialValues?.delivery_address?.country
                                );
                                // fetchCity(
                                //       values?.addresss?.country,
                                //       e.target.value
                                //     );
                                setInitialValues((prevValues) => ({
                                  ...prevValues,
                                  delivery_address: {
                                    ...prevValues.delivery_address,
                                    state: e.target.value,
                                    // city: '',
                                  },
                                }));
                              }}
                              // onChange={(e) => {
                              //   handleChange(e);
                              //   // handleCountryChange(e);
                              //   setInitialValues((prevValues) => ({
                              //     ...prevValues,
                              //     delivery_address: {
                              //       ...prevValues.delivery_address,
                              //       state: e.target.value,
                              //     },
                              //   }));
                              // }}
                              // onChange={async (e: any) => {
                              //   handleChange(e);
                              //   await fetchCity(
                              //     values?.delivery_address?.country,
                              //     e.target.value
                              //   );
                              //   setInitialValues((prevValues) => ({
                              //     ...prevValues,
                              //     delivery_address: {
                              //       ...prevValues.delivery_address,
                              //       city: '',
                              //     },
                              //   }));
                              // }}
                              required
                            >
                              <option value="">Select</option>
                              {countriesAndStates
                                ?.find(
                                  (item1: any) =>
                                    item1.name ===
                                    values.delivery_address?.country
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
                              className="form-control"
                              name={`delivery_address.city`}
                              value={values?.delivery_address?.city}
                              onChange={(e) => {
                                handleChange(e);
                                // getCities( e.target.value,initialValues?.delivery_address?.country)
                                // fetchCity(
                                //       values?.addresss?.country,
                                //       e.target.value
                                //     );
                                setInitialValues((prevValues) => ({
                                  ...prevValues,
                                  delivery_address: {
                                    ...prevValues.delivery_address,
                                    city: e.target.value,
                                    // city: '',
                                  },
                                }));
                              }}
                              // onChange={handleChange}
                            >
                              <option value="">Select</option>
                              {cities?.map((item: any, index: number) => (
                                <option key={index} value={item}>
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
                              id="zipCode"
                              className="form-control"
                              placeholder="22002"
                              name={`delivery_address.zipCode`}
                              value={values.delivery_address.zipCode}
                              onChange={(e) => {
                                handleChange(e);

                                setInitialValues((prevValues) => ({
                                  ...prevValues,
                                  delivery_address: {
                                    ...prevValues.delivery_address,
                                    zipCode: e.target.value,
                                    // city: '',
                                  },
                                }));
                              }}
                              // onChange={handleChange}
                              required
                            />
                          </div>
                        </div>
                      </div> */}
                    </div>
                  </div>
                </div>
                {/* <div className="mb-3">
                  <label
                    htmlFor="textarea-input"
                    className="form-big-label mb-3"
                  >
                    Package Dimension/Weight
                  </label>
                  {values?.package_dimension.map((item: any) => {
                    return (
                      <div key={item} className="container p-0 m-0 mt-2">
                        <div className="row p-0 m-0">
                          <div className="col-12 col-sm-6 m-0 p-0">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom">
                                Dimension (L x W x H Per Box)
                              </span>
                             
                            </label>
                            <div className="d-flex align-items-center">
                              <span className="form-label-custom me-2">L</span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 me-2"
                                name="length"
                                onChange={handleChange}
                                value={item.length}
                                required
                              />
                              <span className="form-label-custom me-2">W</span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 me-2"
                                name="width"
                                onChange={handleChange}
                                value={item.width}
                                required
                              />
                              <span className="form-label-custom me-2">H</span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 me-2"
                                name="height"
                                onChange={handleChange}
                                value={item.height}
                                required
                              />
                              <div className="custom-select-dropdown w-50">
                                <select
                                  className="form-control"
                                  name="measurementUnit"
                                  onChange={handleChange}
                                  value={item.measurementUnit}
                                  required
                                  disabled
                                >
                                  <option value="cm">CM</option>
                                  <option value="in">IN</option>
                                </select>
                                <img
                                  src={dropdown.src}
                                  className="dropdown-icon"
                                  alt="dropdown"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="col-12 col-sm-3 p-0 m-0 mt-2 mt-sm-0">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom ms-2">
                                Weight(Per Box)
                              </span>
                           
                            </label>
                            <div className="d-flex align-items-center">
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 ms-2 me-2"
                                name="weight"
                                onChange={handleChange}
                                value={item.weight}
                                required
                              />
                              <div className="custom-select-dropdown w-50">
                                <select
                                  className="form-control"
                                  name="unit"
                                  onChange={handleChange}
                                  value={item.unit}
                                  required
                                  disabled
                                >
                                  <option value="kg">KG</option>
                                  <option value="lbs">LBS</option>
                                </select>
                                <img
                                  src={dropdown.src}
                                  className="dropdown-icon"
                                  alt="dropdown"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="col-12 col-sm-2 p-0 m-0 mt-2 mt-sm-0">
                            <label className="form-label-custom" htmlFor="name">
                              <span className="form-label-custom ms-2">
                                # of Boxes
                              </span>
                      
                            </label>
                            <input
                              type="text"
                              id="quantity"
                              disabled
                              className="form-control custom-input w-50 ms-2"
                              name="boxCount"
                              onChange={handleChange}
                              value={item.boxCount}
                              required
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div> */}

                <div className="mb-3 mt-2 add-raise-details">
                  <div className="d-flex align-items-center">
                    <label
                      htmlFor="textarea-input"
                      className="form-big-label me-2"
                    >
                      Additional notes
                    </label>
                    <ToolTip text="aaa">
                      <div>
                        <span className="form-label-custom me-2 fw-bold">
                          Make sure you include:
                        </span>
                        <ul>
                          <li>
                            <span className="form-label-custom me-2">
                              Packaging Requirements Size (in terms of shape
                              dimensions) Count (how many packs required)
                            </span>
                          </li>
                          <li>
                            <span className="form-label-custom me-2">
                              Upload Required Assets (logos, designs etc)
                            </span>
                          </li>
                          <li>
                            <span className="form-label-custom me-2">
                              How many packs/boxes to be delivered to which
                              location (important!)
                            </span>
                          </li>
                        </ul>
                      </div>
                    </ToolTip>
                  </div>
                  {/* <span className="form-label-required">*</span> */}
                  <div className="mt-0">
                    <DynamicBundledEditor
                      defaultContent={''}
                      setFieldValue={setFieldValue}
                      setNotes={setNotes}
                    />
                  </div>
                  <div className="mb-3">
                    <label
                      htmlFor="textarea-input"
                      className="form-label-custom"
                    >
                      Attachments
                    </label>
                    <p className="text-danger font-size-14">
                      Max File Size: 10MB, Types Supported: jpg, jpeg, png, pdf,
                      mp4
                    </p>
                    <label
                      htmlFor={'idx_reg'}
                      // style={{ cursor: 'pointer' }}
                      className="bg-white d-block w-100"
                    ></label>
                    <div>
                      <input
                        id={'idx_reg'}
                        type="file"
                        disabled={isLoading}
                        style={{ display: 'none' }}
                        accept=".png, .jpeg, .pdf, .jpg, .mp4 "
                        onChange={(e) =>
                          handleUploadDocx(e, values, setFieldValue)
                        }
                      />
                      <>
                        <label
                          htmlFor={'idx_reg'}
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
                            <i className="fs-5 bi bi-upload" />{' '}
                          </strong>
                        </label>
                        <label
                          htmlFor={'idx_reg'}
                          style={{ cursor: 'pointer' }}
                          className="bg-white d-block"
                        >
                          <p className="upload-text ms-2">Upload</p>
                        </label>
                      </>
                      <div className="d-flex flex-row gap-4 cursor-pointer flex-wrap">
                        {values?.attachments?.map((media: any, i: any) => (
                          <div key={i} className="mb-6">
                            {media?.type === 'image' ? (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={media?.url}
                                    height={100}
                                    width={100}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'cover',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                                <i
                                  className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );

                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            ) : media?.type === 'video' ? (
                              <div className="h-100  image-container1 d-flex rfq-details2">
                                <div className="d-block">
                                  <a
                                    href={media?.url}
                                    target="_blank"
                                    className="d-flex gap-2 mx-2 position-relative rounded-2 text-dark  overflow-auto "
                                    key={i}
                                  >
                                    <video
                                      autoPlay
                                      muted
                                      loop
                                      className="d-block object-fit-contain w-auto company_profile_images"
                                      height={100}
                                      style={{
                                        cursor: 'pointer',
                                        borderRadius: 7,
                                      }}
                                    >
                                      <source
                                        src={media?.url}
                                        type="video/mp4"
                                      />
                                    </video>
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={
                                      'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                    }
                                    height={100}
                                    width={100}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'contain',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                                <i
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* {values?.attachments?.map((media: any, i: any) => (
                          <div key={i} className="mb-6">
                            {media?.type === 'image' ? (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={media?.url}
                                    height={100}
                                    width={100}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'cover',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                                <i
                                  className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );

                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            ) : (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={
                                      'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                    }
                                    height={100}
                                    width={100}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'contain',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                                <i
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            )}
                          </div>
                        ))} */}
                    </div>
                  </div>
                </div>
                <div className="row">
                  <div className="col-12 col-md-12 col-lg-12 mt-3">
                    <div className="row mb-2">
                      <div className="">
                        <h5 className="mt-5">Packaging Requirements</h5>
                        {packages.map((packageItem, index) => (
                          <>
                            <div className="row align-items-center mb-3 dimensions_section position-relative">
                              <div className="col-md-6">
                                <label htmlFor="dimension" className="py-2">
                                  Dimension (L x W x H Per Box)
                                </label>
                                <div className="d-flex ">
                                  <div className="d-flex align-items-center input-group me-1">
                                    <label htmlFor="length" className="me-2">
                                      L
                                    </label>
                                    <input
                                      type="number"
                                      id="length"
                                      className="form-control "
                                      placeholder="L"
                                      value={packageItem.dimension.length}
                                      onChange={(e) =>
                                        handleDimensionChange(
                                          index,
                                          'length',
                                          e.target.value
                                        )
                                      }
                                    />
                                  </div>
                                  <div className="d-flex align-items-center input-group me-1">
                                    <label htmlFor="width" className="me-2">
                                      W
                                    </label>
                                    <input
                                      type="number"
                                      id="width"
                                      className="form-control"
                                      placeholder="W"
                                      onChange={(e) =>
                                        handleDimensionChange(
                                          index,
                                          'width',
                                          e.target.value
                                        )
                                      }
                                    />
                                  </div>
                                  <div className="d-flex align-items-center input-group me-1">
                                    <label htmlFor="height" className="me-2">
                                      H
                                    </label>
                                    <input
                                      type="number"
                                      id="height"
                                      className="form-control"
                                      placeholder="H"
                                      onChange={(e) =>
                                        handleDimensionChange(
                                          index,
                                          'height',
                                          e.target.value
                                        )
                                      }
                                    />
                                  </div>
                                  <select
                                    className="input-group-text dropdown_small_screen"
                                    id="lengthUnit"
                                    onChange={(e) =>
                                      handleDimensionChange(
                                        index,
                                        'unit',
                                        e.target.value
                                      )
                                    }
                                  >
                                    <option value="">Select</option>
                                    <option value="centimeter">CM</option>
                                    <option value="inch">INCH</option>
                                  </select>
                                </div>
                              </div>
                              <div className="col-md-5 d-flex justify-items-evenly">
                                <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
                                  <label htmlFor="weight-div" className="py-2">
                                    Weight (Per Box)
                                  </label>
                                  <div
                                    id="weight-div"
                                    className="d-flex flex-row"
                                  >
                                    <input
                                      type="number"
                                      id="weight"
                                      className="form-control me-2 w-50"
                                      placeholder=""
                                      value={packageItem.weight.noOfboxes}
                                      onChange={(e) =>
                                        handleWeightChange(
                                          index,
                                          'noOfboxes',
                                          e.target.value
                                        )
                                      }
                                    />
                                    <select
                                      className="input-group-text dropdown_small_screen"
                                      id="weightUnit"
                                      value={packageItem.weight.unit}
                                      onChange={(e) =>
                                        handleWeightChange(
                                          index,
                                          'unit',
                                          e.target.value
                                        )
                                      }
                                    >
                                      <option value="">Select</option>
                                      <option value="ounce">OUNCE</option>
                                      <option value="pound">POUND</option>
                                      <option value="gram">GRAM</option>
                                      <option value="kilogram">KG</option>
                                    </select>
                                  </div>
                                </div>
                                <div className="col-lg-6">
                                  <label htmlFor="boxes" className="py-2">
                                    # No. of Boxes
                                  </label>
                                  <input
                                    type="number"
                                    id="boxes"
                                    className="form-control"
                                    value={packageItem.numberOfBoxes}
                                    onChange={(e) =>
                                      handleNumberOfBoxesChange(
                                        index,
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                              </div>
                              {/* Put delete and other icon here...  */}
                              {/* This one is for smaller devices... */}
                              <div className="col-md-1 d-flex position-absolute d-md-none top-0 end-0 justify-content-end">
                                <img
                                  src={trash.src}
                                  onClick={() => removePackage(index)}
                                  className="cursor-pointer"
                                />
                              </div>
                              {/* This one is for bigger screens... */}
                              <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0">
                                <img
                                  src={trash.src}
                                  alt="del icon"
                                  onClick={() => removePackage(index)}
                                  className="cursor-pointer"
                                />
                              </div>
                            </div>
                          </>
                        ))}
                        <div
                          className="col-3 d-flex my-4 tit-11 cursor-pointer package_container"
                          onClick={() => addPackage()}
                        >
                          <i className="bi bi-plus mx-2 add_package_icon"></i>
                          <p className="mb-0 mt-1"> Add another package</p>
                        </div>
                      </div>
                      {/* {error && <p className="text-danger">{error}</p>} */}
                    </div>
                  </div>
                </div>
                <div className="container m-0 p-0 mt-2">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-5">
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Price ($)
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="number"
                          id="expected_price"
                          className="form-control custom-input"
                          name="expected_price"
                          // onChange={handleChange}
                          value={values.expected_price}
                          onChange={(e) => {
                            let inputValue = e.target.value;
                            // Remove any non-numeric characters except period
                            inputValue = inputValue.replace(/[^0-9.]/g, '');
                            // Check if there is more than one decimal point
                            const decimalCount =
                              inputValue.split('.').length - 1;
                            if (decimalCount <= 1) {
                              // Check if there are more than two digits after the decimal point
                              const decimalIndex = inputValue.indexOf('.');
                              if (
                                decimalIndex !== -1 &&
                                inputValue.substring(decimalIndex + 1).length >
                                  2
                              ) {
                                // If there are more than two digits, truncate the input
                                inputValue = inputValue.substring(
                                  0,
                                  decimalIndex + 3
                                );
                              }
                              setInitialValues((prev: any) => ({
                                ...prev,
                                attachments: files,
                                expected_price: Number(inputValue),
                              }));
                            }
                          }}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Delivery Time (Days)
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="number"
                          id="expected_delivery_time"
                          className="form-control custom-input"
                          name="expected_delivery_time"
                          value={values.expected_delivery_time}
                          min={0}
                          max={999}
                          step={1}
                          onChange={(e) => {
                            if (e?.target?.value?.length <= 3) {
                              setInitialValues((prev: any) => ({
                                ...prev,
                                attachments: files,
                                expected_delivery_time: Number(e.target.value),
                              }));
                            }
                          }}
                          onKeyDown={(event) => {
                            if (event.key == '.' || event.key === '-') {
                              event.preventDefault();
                            }
                          }}
                          onWheel={(e) => e.currentTarget.blur()}
                          required
                        />
                      </div>
                      <div className="mb-3 add-vehicle">
                        <label className="form-label" htmlFor="email">
                          <span className="form-label-custom">
                            RFQ Expiry Date
                          </span>
                        </label>
                        <div className="w-100">
                          <label className="w-100">
                            <DatePicker
                              showIcon
                              required
                              showTimeSelect
                              timeIntervals={15}
                              minDate={new Date()}
                              timeFormat="HH:mm:ss"
                              autoComplete="off"
                              // minDate=}
                              name="reg_date"
                              dateFormat="MM/dd/yyyy HH:mm"
                              icon={
                                <img
                                  src={datepickerImage.src}
                                  alt="datepicker"
                                  className="cursor-pointer"
                                />
                              }
                              selected={
                                values.rfq_expiry_date
                                  ? new Date(values.rfq_expiry_date)
                                  : null
                              } // Set selected prop to value in Formik's state
                              onChange={(date) => {
                                console.log('aa', date);
                                setFieldValue('rfq_expiry_date', date); // Update Formik's state with selected date
                              }}
                            />
                          </label>
                        </div>
                        {/* {errors.reg_date && touched.reg_date && errors.reg_date && (
                <p className="text-danger">{errors?.reg_date}</p>
              )} */}
                      </div>
                      {/* <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Further Negotiation Possible
                        </span>
                  
                      </label>
                      <div className="mb-3">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="further_negotiable"
                            value="Yes"
                            checked={values.further_negotiable === 'Yes'} 
                            id="inlineRadio1"
                            onChange={(e) => {
                              setFieldValue('further_negotiable', 'Yes');
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Yes
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="further_negotiable"
                            value="No"
                            id="inlineRadio2"
                            checked={values.further_negotiable === 'No'} // Check if the value matches 'No'
                            onChange={(e) => {
                              setFieldValue('further_negotiable', 'No'); // Set value to 'No' when selected
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            No
                          </label>
                        </div>
                      </div> */}
                      <div className="mt-5">
                        <button
                          className="btn-filled"
                          type="submit"
                          disabled={loading}
                        >
                          {!loading ? (
                            'Raise RFQ to PPD'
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
                    </div>
                  </div>
                </div>
              </form>
            </>
          )}
        </Formik>
      </div>
    </Spinner>
  );
};

export default RaiseRFQ;
