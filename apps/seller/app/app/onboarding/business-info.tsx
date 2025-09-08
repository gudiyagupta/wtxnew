import React, { useEffect, useState } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';

const BusinessInfo = (props: any) => {
  const {
    handleChange,
    values,
    touched,
    errors,
    setFieldValue,
    handleBlur,
    usdaSignUp,
  } = props;
  const [isLoading, setIsLoading] = useState(false);
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);

  // Upload Registration certificate documents
  const handleUploadDocx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size === 0) {
        toast.error('File size must be greater than 0MB.');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size should not exceed 5MB.');
        return;
      }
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

        const newState = structuredClone(values?.reg_certificate);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState[idx].medias.pop()
        newState.push(temp);
        toast.success('Uploaded');
        console.log('upload', newState);
        setFieldValue('reg_certificate', newState);
        setIsLoading(false);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  // Upload Gst certificate documents
  const handleUploadVatDocx = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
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

        const newState1 = structuredClone(values?.gst_certificate);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState1[idx].medias.pop()
        newState1.push(temp);
        toast.success('Uploaded');
        setFieldValue('gst_certificate', newState1);
        setIsLoading(false);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  useEffect(() => {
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

    fetchData();
  }, []);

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
      return result?.data;
    } catch (error) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      const autocomplete: any = new google.maps.places.Autocomplete(
        document.getElementById('address_line') as HTMLInputElement
      );
      let state: any;
      let country: any;
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        let address: any = place.address_components;
        let newAdd: any = [];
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
              newAdd.push(item?.long_name);
              break;
            }
            case 'landmark': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'sublocality': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'sublocality_level_1': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'sublocality_level_2': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'sublocality_level_3': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'sublocality_level_4': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'sublocality_level_5': {
              newAdd.push(item?.long_name);
              break;
            }

            case 'country': {
              country = item?.long_name;
              setFieldValue('country', item.long_name);
              setFieldValue(
                'address_line',
                newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name
              );

              // setLocation((prev) => ({
              //   ...prev,
              //   address1: newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
              //   address2: newAdd1.join(' '),
              //   country: item.long_name,
              // }));
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              setFieldValue('state', item.long_name);
              break;
            }
            case 'locality': {
              setFieldValue('city', item.long_name);
              break;
            }
            case 'postal_code': {
              setFieldValue('zipcode', item.long_name);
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
    }, 1000);
    // autoComplete.addListener("place_changed", handlePlaceSelect)
  }, []);

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCountry = e.target.value;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
  };

  useEffect(() => {
    if (!usdaSignUp) return;
    if (!values?.country || countriesAndStates?.length === 0) return;

    const initAddressFields = async () => {
      // Set country
      const countryData = countriesAndStates.find(
        (country: any) =>
          country?.name === values?.country || country?.iso2 === values?.country
      );

      if (!countryData) return;

      setFieldValue('country', countryData.name);
      setStates(countryData.states || []);

      // Set state
      const stateData = countryData.states?.find(
        (state: any) =>
          state?.name === values?.state || state?.state_code === values?.state
      );

      if (!stateData) return;

      setFieldValue('state', stateData?.name);
      const fetchedCities = await getCities(stateData?.name, countryData?.name);

      // Set city
      if (values?.city && fetchedCities?.length > 0) {
        const matchedCity = fetchedCities?.find(
          (city: string) => city?.toLowerCase() === values?.city?.toLowerCase()
        );
        if (matchedCity) {
          setFieldValue('city', matchedCity);
        }
      }
    };

    initAddressFields();
  }, [usdaSignUp, values?.country, countriesAndStates]);

  return (
    <div>
      <h3 className="info-title">Business Information</h3>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom me-1">USDA (FSA) Farm Number</span>
          <Tooltip>For U.S. farmers only. Enter your USDA Farm Service Agency number. Sellers outside the U.S. can leave this blank.</Tooltip>
          {/* <span className="form-label-required">*</span> */}
        </label>
        <input
          type="number"
          id="farm_number"
          className="form-control custom-input"
          name="farm_number"
          value={values.farm_number}
          onChange={(e) => {
            if (e?.target?.value?.length <= 20) {
              setFieldValue('farm_number', e?.target?.value);
            }
          }}
          onKeyDown={(event) => {
            if (event.key == '.' || event.key === '-') {
              event.preventDefault();
            }
          }}
          onWheel={(e) => e.currentTarget.blur()}
        />
        {errors.farm_number && touched.farm_number && errors.farm_number && (
          <p className="text-danger">{errors?.farm_number}</p>
        )}
      </div>

      <h3 className="info-title">Registration Information</h3>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Registered Business Name</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="text"
          id="business_name"
          className="form-control custom-input"
          name="business_name"
          onChange={handleChange}
          value={values.business_name}
          disabled
        />
        {errors.business_name &&
          touched.business_name &&
          errors.business_name && (
            <p className="text-danger">{errors?.business_name}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Registered Business Address</span>
        </label>
        <h5 className="title-disclaimer">
          Enter the company address shown on your business registration. If
          there is a discrepancy with the official records, you will be required
          to provide supporting documents.
        </h5>
      </div>

      {/* Address Line */}
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Address Line</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="text"
          id="address_line"
          className="form-control custom-input"
          name="address_line"
          onChange={handleChange}
          value={values.address_line}
          disabled={usdaSignUp}
        />
        {errors.address_line && touched.address_line && errors.address_line && (
          <p className="text-danger">{errors?.address_line}</p>
        )}
      </div>

      {/* Country */}
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="email">
          <span className="form-label-custom">Country</span>
          <span className="form-label-required">*</span>
        </label>
        <div className="custom-select-dropdown">
          <select
            className="form-control"
            name="country"
            onChange={async (e: any) => {
              handleChange(e);
              handleCountryChange(e);
            }}
            value={values.country}
            disabled={usdaSignUp}
          >
            <option value="">Select</option>
            {countriesAndStates?.map((item: any, index: number) => (
              <option key={index} value={item?.name}>
                {item?.name}
              </option>
            ))}
          </select>
        </div>

        {errors.country && touched.country && errors.country && (
          <p className="text-danger">{errors?.country}</p>
        )}
      </div>

      {/* Province/State */}
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Province/State</span>
          <span className="form-label-required">*</span>
        </label>
        <div className="custom-select-dropdown">
          <select
            className="form-control"
            name="state"
            onChange={async (e: any) => {
              handleChange(e);
              await getCities(e.target.value, values.country);
              setFieldValue('city', '');
            }}
            value={values.state}
            disabled={usdaSignUp}
          >
            <option value="">Select</option>
            {states?.map((item: any, index: number) => (
              <option key={index} value={item?.name}>
                {item?.name}
              </option>
            ))}
          </select>
        </div>
        {errors.state && touched.state && errors.state && (
          <p className="text-danger">{errors?.state}</p>
        )}
      </div>

      {/* city */}
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">City</span>
          <span className="form-label-required">*</span>
        </label>
        <div className="custom-select-dropdown">
          <select
            className="form-control"
            name="city"
            value={values.city}
            onChange={handleChange}
            disabled={usdaSignUp}
          >
            <option value="">Select</option>
            {cities?.map((item: any, index: number) => (
              <option key={index} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        {errors.city && touched.city && errors.city && (
          <p className="text-danger">{errors?.city}</p>
        )}
      </div>

      {/* Zip/Postal Code */}
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Zip/Postal Code</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="string"
          id="zipcode"
          className="form-control custom-input"
          name="zipcode"
          onChange={handleChange}
          value={values.zipcode}
          onWheel={(e) => e.currentTarget.blur()}
          disabled={usdaSignUp}
        />
        {errors.zipcode && touched.zipcode && errors.zipcode && (
          <p className="text-danger">{errors?.zipcode}</p>
        )}
      </div>

      {/* Business Registration Certificate */}
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom me-1">
            Business Registration Certificate
          <span className="form-label-required">*</span>
            <Tooltip>Upload your official business registration document. For international sellers, provide the equivalent certificate used in your country.</Tooltip>
          </span>
        </label>
        <h5 className="title-disclaimer">
          Please upload up to three scanned documents or high resolution as
          .png, .jpeg or .pdf smaller than 5MB
        </h5>
      </div>
      <div>
        <div className="d-flex gap-2 flex-wrap flex-column">
          <input
            id={'idx_reg'}
            type="file"
            disabled={isLoading}
            style={{ display: 'none' }}
            accept=".png, .jpeg,.pdf"
            onChange={(e) => handleUploadDocx(e)}
          />
          {values?.reg_certificate?.length < 3 && (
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
                <i className="fs-5 pe-1 bi bi-upload" />{' '}
              </strong>
            </label>
          )}
          {values?.reg_certificate?.length < 3 && (
            <label htmlFor={'idx_reg'} className="bg-white d-block w-5">
              <p className="upload-text">Upload</p>
            </label>
          )}
          {values?.reg_certificate?.map((media: any, i: any) => (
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
                    className="bi bi-x-circle-fill p-1 rounded position-absolute top-0 cursor-pointer"
                    onClick={() => {
                      const updatedMedias = values?.reg_certificate?.filter(
                        (item: any, ind: any) => ind !== i
                      );
                      setFieldValue('reg_certificate', updatedMedias);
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
                    className="bi bi-x-circle-fill p-1 position-absolute top-0  cursor-pointer"
                    onClick={() => {
                      const updatedMedias = values?.reg_certificate?.filter(
                        (item: any, ind: any) => ind !== i
                      );
                      setFieldValue('reg_certificate', updatedMedias);
                    }}
                  ></i>
                </div>
              )}
            </div>
          ))}
        </div>
        {errors.reg_certificate &&
          touched.reg_certificate &&
          errors.reg_certificate && (
            <p className="text-danger">{errors?.reg_certificate}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom me-1">
            Business Registration Number <span className="form-label-required">*</span>
            <Tooltip>Enter the number shown on your official business registration certificate. If your country does not issue a registration number, provide your equivalent identifier.</Tooltip>
          </span>
        </label>
        <input
          type="text"
          id="reg_number"
          className="form-control custom-input"
          name="reg_number"
          onChange={handleChange}
          value={values.reg_number}
        />
        {errors.reg_number && touched.reg_number && errors.reg_number && (
          <p className="text-danger">{errors?.reg_number}</p>
        )}
      </div>
      <h3 className="info-title">Tax Information</h3>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">VAT/GST applicable</span>
        </label>
        <h5 className="title-disclaimer">
          Value-added ("VAT") and Goods and Services Tax ("GST") are indirect
          taxes that are commonly levied on the sales of goods and provision of
          services by the local tax authorities. If you are a VAT/GST registered
          company/person in your jurisdiction, please select "Yes" and provide
          your VAT/GST registration number and VAT/GST certificate for your
          record. If you are only an income tax payer and haven't registered
          VAT/GST in your jurisdiction, or no VAT/GST is levied in your
          jurisdiction, please select "No".
        </h5>
      </div>
      <div className="mb-4">
        <div className="form-check form-check-inline">
          <input
            className="form-check-input"
            onChange={(e) => {
              setFieldValue('gst_yes', 'True');
              setFieldValue('gst_no', 'False');
            }}
            type="radio"
            checked={values?.gst_yes === 'True'}
            name="gst_yes"
            id="customRadio"
            value="True"
          />
          <label className="form-check-label" htmlFor="customRadio">
            Yes
          </label>
        </div>
        <div className="form-check form-check-inline">
          <input
            className="form-check-input"
            onChange={(e) => {
              setFieldValue('gst_no', 'True');
              setFieldValue('gst_yes', 'False');
            }}
            type="radio"
            checked={values?.gst_no === 'True'}
            name="gst_no"
            id="customRadio"
            value="True"
          />
          <label className="form-check-label" htmlFor="customRadio">
            No
          </label>
        </div>
      </div>
      {values?.gst_yes === 'True' && (
        <>
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">
                VAT/GST Registration Number
              </span>
            </label>
            <input
              type="text"
              id="gst_number"
              className="form-control custom-input"
              name="gst_number"
              onChange={handleChange}
              value={values.gst_number}
            />
            {errors.gst_number && touched.gst_number && errors.gst_number && (
              <p className="text-danger">{errors?.gst_number}</p>
            )}
          </div>

          {/* VAT/GST Certificate */}
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">VAT/GST Certificate</span>
            </label>
            <div className="d-flex gap-2 cursor-pointer flex-wrap">
              <input
                id={'idxd_vat'}
                type="file"
                disabled={isLoading}
                style={{ display: 'none' }}
                accept="image/*,.pdf"
                onChange={(e) => handleUploadVatDocx(e)}
              />
              <label
                htmlFor={'idxd_vat'}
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
              <label htmlFor={'idxd_vat'} className="bg-white d-block w-10">
                <p className="upload-text">Upload</p>
              </label>
              {values?.gst_certificate?.map((media: any, i: any) => (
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
                        className="bi bi-x-circle-fill p-1 rounded position-absolute top-0 end-0 cursor-pointer"
                        onClick={() => {
                          const updatedMedias = values?.gst_certificate?.filter(
                            (item: any, ind: any) => ind !== i
                          );
                          setFieldValue('gst_certificate', updatedMedias);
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
                          const updatedMedias = values?.gst_certificate?.filter(
                            (item: any, ind: any) => ind !== i
                          );
                          setFieldValue('gst_certificate', updatedMedias);
                        }}
                      ></i>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default BusinessInfo;
