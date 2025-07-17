import React, { useState } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import dropdown from '../../../assets/dropdown.png';

const S3URL = 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/';
const EditAdditionalBusinessInfo = (props: any) => {
  const {
    handleChange,
    values,
    isValid,
    touched,
    errors,
    setFieldValue,
    additionalDocuments,
    setAdditionalDocuments,
    // additionalDetails,
    // setAdditionalDetails,
    noError,
  } = props;
  const certificateNames = [
    'Trade Certificate',
    'FSSAI Certificate',
    'Agriculture Certificate',
  ];

  const additionalDetails = ['Trade Certificate'];

  // Upload additional documents
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: any
  ) => {
    if (e.target.files && e.target.files[0] && e.target.files.length > 0) {
      let toastId;
      try {
        // setIsLoading(true);
        toastId = toast.loading('Uploading...');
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

        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState[idx].medias.pop()
        // newState[0].medias.push(temp);
        toast.success('Uploaded');
        setAdditionalDocuments([
          ...additionalDocuments,
          {
            url: temp.url,
            desc: 'additional_certificate_document',
          },
        ]);
        // const updatedDetails = additionalDetails.map((d: any, i: any) => {
        //   if (i === idx) {
        //     return {
        //       ...d,
        //       additional_certificate_document: newState,
        //     };
        //   } else return d;
        // });
        // setAdditionalDetails(updatedDetails);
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
    if (e.target.files && e.target.files[0] && e.target.files.length > 0) {
      const toastId = toast.loading('Uploading...');
      try {
        e.preventDefault();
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
    // setAdditionalDetails([
    //   ...additionalDetails,
    //   {
    //     additional_certificate: '',
    //     additional_certificate_document: [
    //       {
    //         id: Math.random().toString(36),
    //         documentName: 'Additional Certificate',
    //         documentNumber: '',
    //         medias: [],
    //       },
    //     ],
    //     certificate_number: '',
    //   },
    // ]);
  };

  // Upload Company logo
  const handleChangeProfile = async (e: any) => {
    if (e.target.files && e.target.files[0]) {
      const toastId = toast.loading('Uploading...');
      try {
        e.preventDefault();
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const imgUrl = url.split('?')[0];
        setFieldValue('company_logo', imgUrl);
        toast.success('Uploaded');
      } catch (error) {
        toast.error('Failed to Uploaded.Try Again !');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  return (
    <div>
      {/* <h5 className="title-disclaimer mb-0">
        Adding at least one additional certificate is required.
      </h5>
      <p className="upload-text1" onClick={addMoreCertificate}>
        Add more certificate
      </p> */}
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
            accept="image/*,video/mp4"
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
          <label
            htmlFor="VideoUpload"
            style={{ cursor: 'pointer' }}
            className="bg-white d-block w-100"
          >
            <p className="upload-text">Upload</p>
          </label>
        </div>
        {values?.company_images_videos?.map((item: any, index: any) =>
          item?.type === 'video' ? (
            <a
              href={
                item?.url?.startsWith('http')
                  ? item?.url
                  : `${S3URL}${item?.url}`
              }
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
                  objectFit: 'cover',
                  borderRadius: 7,
                }}
              >
                <source
                  src={
                    item?.url?.startsWith('http')
                      ? item?.url
                      : `${S3URL}${item?.url}`
                  }
                  type="video/mp4"
                />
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
                <a
                  href={
                    item?.url?.startsWith('http')
                      ? item?.url
                      : `${S3URL}${item?.url}`
                  }
                  target="_blank"
                >
                  <img
                    alt="product_image"
                    src={
                      item?.url?.startsWith('http')
                        ? item?.url
                        : `${S3URL}${item?.url}`
                    }
                    height={100}
                    width={160}
                    style={{
                      cursor: 'pointer',
                      objectFit: 'cover',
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
      <div className="form-group d-flex flex-wrap gap-2 mb-3">
        <label className="form-label-custom w-100" htmlFor="name">
          <span className="form-label-custom">Awards & Recognition</span>
        </label>
        <div className="">
          <>
            <input
              id="fileUpload"
              type="file"
              style={{ display: 'none' }}
              // multiple
              accept="image/*,video/mp4"
              onChange={(e) => handleUploadImg(e, 'awards_recognition')}
            />
            <div className="">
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
            </div>

            <label
              htmlFor="fileUpload"
              style={{ cursor: 'pointer' }}
              className="bg-white d-block w-100"
            >
              <p className="upload-text">Upload</p>
            </label>
          </>
        </div>
        {values?.awards_recognition?.map((item: any, index: any) =>
          item?.type === 'video' ? (
            <a
              href={
                item?.url?.startsWith('http')
                  ? item?.url
                  : `${S3URL}${item?.url}`
              }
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
                  objectFit: 'cover',
                  borderRadius: 7,
                }}
              >
                <source
                  src={
                    item?.url?.startsWith('http')
                      ? item?.url
                      : `${S3URL}${item?.url}`
                  }
                  type="video/mp4"
                />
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
                <a
                  href={
                    item?.url?.startsWith('http')
                      ? item?.url
                      : `${S3URL}${item?.url}`
                  }
                  target="_blank"
                >
                  <img
                    alt="product_image"
                    src={
                      item?.url?.startsWith('http')
                        ? item?.url
                        : `${S3URL}${item?.url}`
                    }
                    height={100}
                    width={160}
                    style={{
                      cursor: 'pointer',
                      objectFit: 'cover',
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

export default EditAdditionalBusinessInfo;
