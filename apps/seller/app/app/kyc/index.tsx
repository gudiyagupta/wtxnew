'use client';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast'
import { Storage } from 'aws-amplify'

// Static imports
import Tabs from '../../../components/tabs';

const BulkUpload = () => {
  const [documents, setDocuments] = useState<any>([]);
  const [options, setOptions] = useState([
    {
      name: 'Basic Details',
      status: false,
    },
    {
      name: 'Company Details',
      status: false,
    },
    {
      name: 'Company Overview',
      status: false,
    },
    {
      name: 'Bank Details',
      status: false,
    },
    {
      name: 'KYC',
      status: true,
    },
  ]);

  console.log("docs", documents);

//   const handleChangeProfile = async (e: any, name:string) => {
//     if (e.target.files && e.target.files[0]) {
//         const toastId = toast.loading('Uploading...');
//         try {
//             e.preventDefault()
//         const file = e.target.files[0]
//         const result: any = await Storage.put(`WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]}`, file, { contentType: file.type });
//         const url = await Storage.get(result.key, { level: 'public' })
//         const imgUrl = url.split('?')[0]
//         console.log("aa", imgUrl);
        
//         const isFieldAvailable = documents.find((o: any) => o.name === name);
//         const obj = {
//             name,
//             previews: isFieldAvailable ? [...isFieldAvailable.previews, preview] : [preview],
//             files: isFieldAvailable
//               ? [...isFieldAvailable.files, e.target.files[0]]
//               : [e.target.files[0]],
//           };
//         setDocuments([...profileImg1, imgUrl])
//         setFieldValue("applicant_id_document", [...profileImg1, imgUrl])
//         toast.success("Uploaded")
//     }
//     catch (error) {
//         toast.error("Failed to Uploaded.Try Again !")
//     } finally { toast.dismiss(toastId) }
// }

// }
  

  const handleChangeProfile1 = (e: any, name: string) => {
    console.log('aa', e);
    try {
      if (e.target.files && e.target.files[0]) {
        const preview = URL.createObjectURL(e.target.files[0])
        const isFieldAvailable = documents.find((o: any) => o.name === name);
        const obj = {
          name,
          previews: isFieldAvailable ? [...isFieldAvailable.previews, preview] : [preview],
          files: isFieldAvailable
            ? [...isFieldAvailable.files, e.target.files[0]]
            : [e.target.files[0]],
        };
        if(!isFieldAvailable){
            setDocuments([...documents, obj])
        }
        else{
            const updatedDocs = documents.map((item:any) => {
                if(item.name === name) return obj
                else return item 
            })
            setDocuments(updatedDocs);
        }
      }
    } catch (err) {
      console.log('err', err);
    }
  };

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };
  return (
    <div className="table-tabs">
      <Tabs options={options} updateState={updateOptions} />
      <div className="mt-5">
        <div className="">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Identification Proof</span>
              <span className="form-label-required">*</span>
            </label>
          </div>
          <div>
            <input
              name="image"
              style={{ display: 'none' }}
              className="form-control"
              //   accept="image/*"
              width={100}
              type="file"
              id="profile1"
            //   onChange={(e) => handleChangeProfile(e, 'id_proof')}
            />
            <label
              htmlFor="profile1"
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
              htmlFor="profile1"
              style={{ cursor: 'pointer' }}
              className="bg-white d-block w-100"
            >
              <p className="upload-text">Upload</p>
            </label>
            <div className="d-flex gap-2">
              {documents["id_proof"]?.previews?.map((img: any, ind: any) => (
                <div key={img} className="mx-2 position-relative mb-3">
                  <div className="d-flex gap-2">
                    <a href={img} target="_blank">
                      <img
                        alt="product_image"
                        src={img}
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
                      key={ind}
                      //   onClick={() => handleRemoveImage(img, setdocuments)}
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* {errors.id_document && touched.id_document && errors.id_document && (
            <p className="text-danger">{errors?.id_document}</p>
          )} */}
        </div>
        <div className="">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Address</span>
              <span className="form-label-required">*</span>
            </label>
          </div>
          <div>
            <input
              name="image"
              style={{ display: 'none' }}
              className="form-control"
              accept="image/*"
              width={100}
              type="file"
              id="profile2"
            //   onChange={(e) => handleChangeProfile(e, 'address')}
            />
            <label
              htmlFor="profile2"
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
              htmlFor="profile1"
              style={{ cursor: 'pointer' }}
              className="bg-white d-block w-100"
            >
              <p className="upload-text">Upload</p>
            </label>
            <div className="d-flex gap-2">
              {documents?.map((img: any, ind: any) => (
                <div key={img} className="mx-2 position-relative mb-3">
                  <div className="d-flex gap-2">
                    <a href={img} target="_blank">
                      <img
                        alt="product_image"
                        src={img}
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
                      key={ind}
                      //   onClick={() => handleRemoveImage(img, setdocuments)}
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* {errors.id_document && touched.id_document && errors.id_document && (
            <p className="text-danger">{errors?.id_document}</p>
          )} */}
        </div>
        <div className="">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Income Proof</span>
              <span className="form-label-required">*</span>
            </label>
          </div>
          <div>
            <input
              name="image"
              style={{ display: 'none' }}
              className="form-control"
              accept="image/*"
              width={100}
              type="file"
              id="profile1"
            //   onChange={(e) => handleChangeProfile(e, 'income_proof')}
            />
            <label
              htmlFor="profile1"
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
              htmlFor="profile1"
              style={{ cursor: 'pointer' }}
              className="bg-white d-block w-100"
            >
              <p className="upload-text">Upload</p>
            </label>
            <div className="d-flex gap-2">
              {documents?.map((img: any, ind: any) => (
                <div key={img} className="mx-2 position-relative mb-3">
                  <div className="d-flex gap-2">
                    <a href={img} target="_blank">
                      <img
                        alt="product_image"
                        src={img}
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
                      key={ind}
                      //   onClick={() => handleRemoveImage(img, setdocuments)}
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* {errors.id_document && touched.id_document && errors.id_document && (
            <p className="text-danger">{errors?.id_document}</p>
          )} */}
        </div>
        <div className="">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">
                Farming Related Documents
              </span>
              <span className="form-label-required">*</span>
            </label>
          </div>
          <div>
            <input
              name="image"
              style={{ display: 'none' }}
              className="form-control"
              accept="image/*"
              width={100}
              type="file"
              id="profile1"
            //   onChange={(e) => handleChangeProfile(e, 'farming_documents')}
            />
            <label
              htmlFor="profile1"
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
              htmlFor="profile1"
              style={{ cursor: 'pointer' }}
              className="bg-white d-block w-100"
            >
              <p className="upload-text">Upload</p>
            </label>
            <div className="d-flex gap-2">
              {documents?.map((img: any, ind: any) => (
                <div key={img} className="mx-2 position-relative mb-3">
                  <div className="d-flex gap-2">
                    <a href={img} target="_blank">
                      <img
                        alt="product_image"
                        src={img}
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
                      key={ind}
                      //   onClick={() => handleRemoveImage(img, setdocuments)}
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* {errors.id_document && touched.id_document && errors.id_document && (
            <p className="text-danger">{errors?.id_document}</p>
          )} */}
        </div>
        <div className="">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Photo Identity Proof</span>
              <span className="form-label-required">*</span>
            </label>
          </div>
          <div>
            <input
              name="image"
              style={{ display: 'none' }}
              className="form-control"
              accept="image/*"
              width={100}
              type="file"
              id="profile1"
            //   onChange={(e) => handleChangeProfile(e, 'photo_id_proof')}
            />
            <label
              htmlFor="profile1"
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
              htmlFor="profile1"
              style={{ cursor: 'pointer' }}
              className="bg-white d-block w-100"
            >
              <p className="upload-text">Upload</p>
            </label>
            <div className="d-flex gap-2">
              {documents?.map((img: any, ind: any) => (
                <div key={img} className="mx-2 position-relative mb-3">
                  <div className="d-flex gap-2">
                    <a href={img} target="_blank">
                      <img
                        alt="product_image"
                        src={img}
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
                      key={ind}
                      //   onClick={() => handleRemoveImage(img, setdocuments)}
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* {errors.id_document && touched.id_document && errors.id_document && (
            <p className="text-danger">{errors?.id_document}</p>
          )} */}
        </div>
        <div className="">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">
                Other Documents (If Required)
              </span>
              <span className="form-label-required">*</span>
            </label>
          </div>
          <div>
            <input
              name="image"
              style={{ display: 'none' }}
              className="form-control"
              accept="image/*"
              width={100}
              type="file"
              id="profile1"
            //   onChange={(e) => handleChangeProfile(e, 'other_documents')}
            />
            <label
              htmlFor="profile1"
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
              htmlFor="profile1"
              style={{ cursor: 'pointer' }}
              className="bg-white d-block w-100"
            >
              <p className="upload-text">Upload</p>
            </label>
            <div className="d-flex gap-2">
              {documents?.map((img: any, ind: any) => (
                <div key={img} className="mx-2 position-relative mb-3">
                  <div className="d-flex gap-2">
                    <a href={img} target="_blank">
                      <img
                        alt="product_image"
                        src={img}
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
                      key={ind}
                      //   onClick={() => handleRemoveImage(img, setdocuments)}
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* {errors.id_document && touched.id_document && errors.id_document && (
            <p className="text-danger">{errors?.id_document}</p>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default BulkUpload;
