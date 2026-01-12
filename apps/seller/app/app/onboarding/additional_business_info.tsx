import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import PhoneInputWithCountrySelect from 'react-phone-number-input';

const AdditionalBusinessInfo = (props: any) => {
  const aboutCompanyLimit = 800;
  const {
    handleChange,
    values,
    isValid,
    touched,
    errors,
    setFieldValue,
    additionalDocuments,
    setAdditionalDocuments,
    additionalDetails,
    setAdditionalDetails,
    noError,
  } = props;
  const certificateNames = [
    'Trade Certificate',
    'FSSAI Certificate',
    'Agriculture Certificate',
  ];

  // Upload additional documents
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      const toastId = toast.loading('Uploading...');
      try {
        // setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(
          additionalDetails[idx].additional_certificate_document
        );
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState[idx].medias.pop()
        newState[0].medias.push(temp);
        toast.success('Uploaded');
        setAdditionalDocuments([
          ...additionalDocuments,
          {
            url: temp.url,
            desc: 'additional_certificate_document',
            id: temp.id,
            name: temp.name,
            type: temp.type,
          },
        ]);
        const updatedDetails = additionalDetails.map((d: any, i: any) => {
          if (i === idx) {
            return {
              ...d,
              additional_certificate_document: newState,
            };
          } else return d;
        });
        setAdditionalDetails(updatedDetails);
        // setFieldValue("additional_certificate_document", newState)
        // setIsLoading(false);
      } catch (error) {
        console.log(error);
        // setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  // Remove additional documents
  const handleRemoveImage = (url: any, type: string) => {
    const updatedFiles = values[`${type}`].filter(
      (item: any) => item?.url !== url
    );
    setFieldValue(type, updatedFiles);
  };

  // Upload Company images videos and Award/Recognition documents
  const handleUploadImg = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      const toastId = toast.loading('Uploading...');
      try {
        e.preventDefault();
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(values[`${type}`]);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;

        newState.push(temp);
        setFieldValue(type, newState);
        toast.success('Uploaded');
      } catch (error) {
        toast.error('Failed to Uploaded.Try Again !');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  // Add more certificate button handler
  const addMoreCertificate = () => {
    setAdditionalDetails([
      ...additionalDetails,
      {
        additional_certificate: '',
        additional_certificate_document: [
          {
            id: Math.random().toString(36),
            documentName: 'Additional Certificate',
            documentNumber: '',
            medias: [],
          },
        ],
        certificate_number: '',
      },
    ]);
  };

  // Upload Company logo
  const handleChangeProfile = async (e: any) => {
    if (e.target.files && e.target.files[0]) {
      const toastId = toast.loading('Uploading...');
      try {
        e.preventDefault();
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const imgUrl = url.split('?')[0];
        const newState = structuredClone(values[`company_logo`]);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = imgUrl;
        setFieldValue('company_logo', temp);
        toast.success('Uploaded');
      } catch (error) {
        console.log('err', error);

        toast.error('Failed to Uploaded.Try Again !');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  return (
    <div>
      <h3 className="info-title">Additional Business Information</h3>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Type of Business</span>
          <span className="form-label-required">*</span>
        </label>
        <select
          id="business_type"
          className="form-control custom-input"
          name="business_type"
          onChange={handleChange}
          value={values.business_type}
        >
          <option value="">Select Type</option>
          <option value="Sole Proprietorship">Sole Proprietorship</option>
          <option value="Partnership">Partnership</option>
          <option value="Corporation">Corporation</option>
          <option value="Limited Liability Company (LLC)">
            Limited Liability Company (LLC)
          </option>
          <option value="Cooperative">Cooperative</option>
          <option value="Other">Other</option>
        </select>
        {errors.business_type &&
          touched.business_type &&
          errors.business_type && (
            <p className="text-danger">{errors?.business_type}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Type of Industry</span>
          <span className="form-label-required">*</span>
        </label>
        <select
          id="industry_type"
          className="form-control custom-input"
          name="industry_type"
          onChange={handleChange}
          value={values.industry_type}
        >
          <option value="">Select Industry</option>
          <option value="Crop Farming">Crop Farming</option>
          <option value="Livestock & Dairy">Livestock & Dairy</option>
          <option value="Poultry & Eggs">Poultry & Eggs</option>
          <option value="Fisheries & Aquaculture">Fisheries & Aquaculture</option>
          <option value="Forestry & Timber">Forestry & Timber</option>
          <option value="Fruits & Vegetables">Fruits & Vegetables</option>
          <option value="Grains, Pulses & Oilseeds">Grains, Pulses & Oilseeds</option>
          <option value="Nuts & Seeds">Nuts & Seeds</option>
          <option value="Spices & Herbs">Spices & Herbs</option>
          <option value="Flowers & Plants">Flowers & Plants</option>
          <option value="Food Processing">Food Processing</option>
          <option value="Dairy Products">Dairy Products</option>
          <option value="Beverages">Beverages</option>
          <option value="Packaged Foods & Snacks">Packaged Foods & Snacks</option>
          <option value="Condiments & Sauces">Condiments & Sauces</option>
          <option value="Export / Import Trader">Export / Import Trader</option>
          <option value="Wholesale Distribution">Wholesale Distribution</option>
          <option value="Cooperative / Collective">Cooperative / Collective</option>
          <option value="Organic / Certified Farming">Organic / Certified Farming</option>
          <option value="Agri-Tech / Input Supplier">Agri-Tech / Input Supplier</option>
          <option value="Other">Other</option>
        </select>
        {errors.industry_type &&
          touched.industry_type &&
          errors.industry_type && (
            <p className="text-danger">{errors?.industry_type}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Business Email ID</span>
          <span className="form-label-required">*</span>
        </label>
        <input
          type="email"
          id="business_email"
          className="form-control custom-input"
          name="business_email"
          onChange={handleChange}
          value={values.business_email}
        />
        {errors.business_email &&
          touched.business_email &&
          errors.business_email && (
            <p className="text-danger">{errors?.business_email}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Business Phone</span>
          <span className="form-label-required">*</span>
        </label>
        <PhoneInputWithCountrySelect
          name="business_phone"
          defaultCountry="US"
          placeholder="Eg. 9999065439"
          value={values.business_phone}
          onChange={(e) => setFieldValue('business_phone', e)}
        />
        {errors.business_phone &&
          touched.business_phone &&
          errors.business_phone && (
            <p className="text-danger">{errors?.business_phone}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">Company Website </span>
        </label>
        <input
          type="text"
          id="company_website"
          className="form-control custom-input"
          name="company_website"
          onChange={handleChange}
          value={values.company_website}
        />
        {errors.company_website &&
          touched.company_website &&
          errors.company_website && (
            <p className="text-danger">{errors?.company_website}</p>
          )}
      </div>
      <div className="mb-3">
        <label className="form-label-custom" htmlFor="name">
          <span className="form-label-custom">About your business </span>
          <span className="form-label-required">*</span>
          <Tooltip>Briefly describe what your business does, the products you sell, and your main market focus (e.g., farmer growing organic vegetables, dairy producer supplying local markets, or exporter of grains).</Tooltip>
        </label>
        <textarea
          id="company_description"
          className="form-control custom-input"
          name="company_description"
          rows={4}
          onChange={handleChange}
          value={values.company_description}
          maxLength={aboutCompanyLimit}
        />
        <div className="text-muted text-end small">
          {(values.company_description?.length || 0)}/{aboutCompanyLimit}
        </div>
        {errors.company_description &&
          touched.company_description &&
          errors.company_description && (
            <p className="text-danger">{errors?.company_description}</p>
          )}
      </div>
      {additionalDetails?.map((item: any, mainIndex: any) => (
        <>
          <div className="mb-3 position-relative">
            <label className="form-label-custom" htmlFor="email">
              <span className="form-label-custom">Additional Certificate</span>
              {/* <span className="form-label-required">*</span> */}
              {mainIndex !== 0 && (
                <i
                  className="bi bi-trash-fill ms-auto text-danger cursor-pointer remove-image"
                  onClick={() => {
                    // const updatedDetails = additionalDetails?.splice(mainIndex,1)
                    setAdditionalDetails([
                      ...additionalDetails.slice(0, mainIndex),
                      ...additionalDetails.slice(mainIndex + 1),
                    ]);
                  }}
                ></i>
              )}
            </label>
            <select
              className="form-control"
              name="additional_certificate"
              onChange={(e: any) => {
                const updatedDetails = additionalDetails.map(
                  (d: any, i: any) => {
                    if (i === mainIndex) {
                      return {
                        ...d,
                        additional_certificate: e.target.value,
                      };
                    } else return d;
                  }
                );
                setAdditionalDetails(updatedDetails);
              }}
              // onBlur={handleBlur}
              value={item.additional_certificate}
            >
              <option value="" disabled>
                Select
              </option>
              {certificateNames?.map((cert) => (
                <option key={cert} value={cert}>
                  {cert}
                </option>
              ))}
            </select>
            {/* {!item.additional_certificate && isValid && (
              <p className="text-danger">Please select any certificate</p>
            )} */}
          </div>
          {item?.additional_certificate_document?.map(
            (item1: any, index1: any) => (
              <>
                <div
                  key={index1}
                  className="d-flex flex-column gap-2 flex-wrap"
                >
                  <input
                    id={mainIndex + 'idxt'}
                    type="file"
                    // disabled={isLoading}
                    style={{ display: 'none' }}
                    accept="image/*,.pdf"
                    onChange={(e) => handleUploadDocx(e, mainIndex)}
                  />
                  {item1?.medias?.length < 3 && (
                    <label
                      htmlFor={mainIndex + 'idxt'}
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
                  {item1?.medias?.length < 3 && (
                    <label
                      htmlFor={mainIndex + 'idxt'}
                      className="bg-white d-block w-5"
                    >
                      <p className="upload-text">Upload</p>
                    </label>
                  )}
                  {item1?.medias?.map((media: any, i: any) => (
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
                              const temp = structuredClone(
                                additionalDetails[mainIndex]
                                  .additional_certificate_document
                              );
                              temp[0].medias = temp[0]?.medias.filter(
                                (item2: any) => item2.url !== media?.url
                              );
                              const updatedDetails = additionalDetails.map(
                                (d: any, i: any) => {
                                  if (i === mainIndex) {
                                    return {
                                      ...d,
                                      additional_certificate_document: temp,
                                    };
                                  } else return d;
                                }
                              );
                              setAdditionalDetails(updatedDetails);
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
                            className="bi bi-x-circle-fill p-1 position-absolute top-0 cursor-pointer"
                            onClick={() => {
                              const temp = structuredClone(
                                additionalDetails[mainIndex]
                                  .additional_certificate_document
                              );
                              temp[0].medias = temp[0]?.medias.filter(
                                (item2: any) => item2.url !== media?.url
                              );
                              // setDocuments(temp)
                              const updatedDetails = additionalDetails.map(
                                (d: any, i: any) => {
                                  if (i === mainIndex) {
                                    return {
                                      ...d,
                                      additional_certificate_document: temp,
                                    };
                                  } else return d;
                                }
                              );
                              setAdditionalDetails(updatedDetails);
                            }}
                          ></i>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {/* {!item1?.medias?.length && isValid && (
                  <p className="text-danger">
                    Please upload any additional certificate document
                  </p>
                )} */}
              </>
            )
          )}

          {/* Certificate Number */}
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Certificate Number</span>
              {/* <span className="form-label-required">*</span> */}
              <Tooltip>Enter the unique number shown on your uploaded certificate.</Tooltip>
            </label>
            <input
              type="text"
              id="certificate_number"
              className="form-control custom-input"
              name="certificate_number"
              // onChange={handleChange}
              onChange={(e: any) => {
                const updatedDetails = additionalDetails.map(
                  (d: any, i: any) => {
                    if (i === mainIndex) {
                      return {
                        ...d,
                        certificate_number: e.target.value,
                      };
                    } else return d;
                  }
                );
                setAdditionalDetails(updatedDetails);
              }}
              value={item.certificate_number}
            />
            {/* {!item.certificate_number && isValid && (
              <p className="text-danger">Certificate Number is required</p>
            )} */}
          </div>
        </>
      ))}
      <h5 className="title-disclaimer mb-0">
        Adding at least one additional certificate is required.
      </h5>
      <p className="upload-text1" onClick={addMoreCertificate}>
        Add more certificate
      </p>
      {/* Company Logo */}
      <div className="form-group d-flex flex-wrap gap-2 mb-3">
        <label className="form-label-custom w-100" htmlFor="name">
          <span className="form-label-custom">Company Logo</span>
        </label>
        <div>
          <input
            name="image"
            style={{ display: 'none' }}
            className="form-control"
            accept="image/*"
            // width={100}
            type="file"
            id="profile"
            onChange={(e) => handleChangeProfile(e)}
          />
          <label
            htmlFor="profile"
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
          <label htmlFor="profile" className="bg-white d-block w-10">
            <p className="upload-text">Upload</p>
          </label>
        </div>
        {values?.company_logo && (
          <img
            src={values?.company_logo?.url}
            height={100}
            width={160}
            style={{
              cursor: 'pointer',
              objectFit: 'contain',
              borderRadius: 7,
            }}
            alt=""
            className="preview"
          />
        )}
      </div>

      {/* Company Images/Videos */}
      <div className="form-group d-flex flex-wrap gap-2 mb-3">
        <label className="form-label-custom w-100" htmlFor="name">
          <span className="form-label-custom">Company Images/Videos</span>
        </label>
        <div>
          <input
            id="VideoUpload"
            type="file"
            style={{ display: 'none' }}
            // multiple
            accept="image/*,video/*"
            onChange={(e) => handleUploadImg(e, 'company_images_videos')}
          />
          <label
            htmlFor="VideoUpload"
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
          <label htmlFor="VideoUpload" className="bg-white d-block w-10">
            <p className="upload-text">Upload</p>
          </label>
        </div>
        {values?.company_images_videos?.map((item: any, index: any) =>
          item?.type === 'video' ? (
            <a
              href={item?.url}
              target="_blank"
              className="d-flex gap-2 mx-2 position-relative bg-light rounded-2 text-dark"
              key={index}
            >
              <video
                autoPlay
                muted
                loop
                className="d-block "
                height={100}
                width={160}
                style={{
                  cursor: 'pointer',
                  objectFit: 'contain',
                  borderRadius: 7,
                }}
              >
                <source src={item?.url} type="video/mp4" />
              </video>
              <i
                className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                key={item?.url}
                onClick={() =>
                  handleRemoveImage(item?.url, 'company_images_videos')
                }
              ></i>
            </a>
          ) : (
            <div key={index} className="mx-2 position-relative ">
              <div className="d-flex gap-2">
                <a href={item?.url} target="_blank">
                  <img
                    alt="product_image"
                    src={item?.url}
                    height={100}
                    width={160}
                    style={{
                      cursor: 'pointer',
                      objectFit: 'contain',
                      borderRadius: 7,
                    }}
                  />
                </a>
                <i
                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                  key={item?.id}
                  onClick={() =>
                    handleRemoveImage(item?.url, 'company_images_videos')
                  }
                ></i>
              </div>
            </div>
          )
        )}
      </div>

      {/* Awards & Recognition */}
      <div className="form-group d-flex flex-wrap gap-2 mb-3">
        <label className="form-label-custom w-100" htmlFor="name">
          <span className="form-label-custom">Awards & Recognition</span>
        </label>
        <div>
          <input
            id="fileUpload"
            type="file"
            style={{ display: 'none' }}
            // multiple
            accept="image/*,video/*,.pdf"
            onChange={(e) => handleUploadImg(e, 'awards_recognition')}
          />
          <label
            htmlFor="fileUpload"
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
          <label htmlFor="fileUpload" className="bg-white d-block w-10">
            <p className="upload-text">Upload</p>
          </label>
        </div>
        {values?.awards_recognition?.map((item: any, index: any) =>
          item?.type === 'video' ? (
            <a
              href={item?.url}
              target="_blank"
              className="d-flex gap-2 mx-2 position-relative bg-light rounded-2 text-dark"
              key={index}
            >
              <video
                autoPlay
                muted
                loop
                className="d-block "
                height={100}
                width={160}
                style={{
                  cursor: 'pointer',
                  objectFit: 'contain',
                  borderRadius: 7,
                }}
              >
                <source src={item?.url} type="video/mp4" />
              </video>
              <i
                className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                key={item?.url}
                onClick={() =>
                  handleRemoveImage(item?.url, 'awards_recognition')
                }
              ></i>
            </a>
          ) : (
            <div key={index} className="mx-2 position-relative ">
              <div className="d-flex gap-2">
                <a href={item?.url} target="_blank">
                  <img
                    alt="product_image"
                    src={item?.url}
                    height={100}
                    width={160}
                    style={{
                      cursor: 'pointer',
                      objectFit: 'contain',
                      borderRadius: 7,
                    }}
                  />
                </a>
                <i
                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                  key={item?.id}
                  onClick={() =>
                    handleRemoveImage(item?.url, 'awards_recognition')
                  }
                ></i>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default AdditionalBusinessInfo;
