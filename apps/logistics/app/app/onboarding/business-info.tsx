/* eslint-disable react/no-unescaped-entities */
import React, {useState } from 'react';
import { Storage } from 'aws-amplify'
import { toast } from 'react-hot-toast'

const BusinessInfo = (props:any) => {
  const { handleChange, values, touched, errors, setFieldValue} = props;
  const [isLoading, setIsLoading] = useState(false);
  const [documents, setDocuments] = useState<any>([
    {
        id: Math.random().toString(36),
        documentName: "Trade Certificate",
        documentNumber: "",
        medias: []
    }
])
const [vat_documents, setVatDocuments] = useState<any>([
    {
        id: Math.random().toString(36),
        documentName: "VAT Certificate",
        documentNumber: "",
        medias: []
    }
])
const [profileImg, setProfileImg] = useState<any>("")

const handleChangeProfile = async (e: any) => {
  const toastId = toast.loading('Uploading...');
  try {
      e.preventDefault()
      if (e.target.files) {
          const file = e.target.files[0]
          const result: any = await Storage.put(`WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]}`, file, { contentType: file.type });
          const url = await Storage.get(result.key, { level: 'public' })
          const imgUrl = url.split('?')[0]

          setProfileImg(imgUrl)
          setFieldValue("company_logo", imgUrl)
          toast.success("Uploaded")
      }
  } catch (error) {
      toast.error("Failed to Uploaded.Try Again !")
  } finally { toast.dismiss(toastId) }

}

//   console.log("bb", values);

  const handleUploadDocx = async (e: React.ChangeEvent<HTMLInputElement>, idx: any) => {
    const toastId = toast.loading('Uploading...');
    if (e.target.files) {
        try {
            setIsLoading(true);
            const file = e.target.files[0]
            const result: any = await Storage.put(`WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]}`, file, { contentType: file.type });
            const url = await Storage.get(result.key, { level: 'public' })
            const ImageUrl = url.split('?')[0]

            const newState = structuredClone(documents)
            const temp: any = {};
            temp.id = result.key;
            temp.name = result.key;
            temp.type = file?.type.substring(0, file?.type.indexOf("/"));
            temp.url = ImageUrl

            newState[idx].medias.push(temp)
            setDocuments(newState)
            toast.success("Uploaded")
            setFieldValue("reg_certificate", newState)
            setIsLoading(false);
        } catch (error) {
            console.log(error)
            setIsLoading(false);
            toast.error("Failed to upload ! Try again .")
        } finally { toast.dismiss(toastId) }
    }

}

const handleUploadVatDocx = async (e: React.ChangeEvent<HTMLInputElement>, idx: any) => {
    const toastId = toast.loading('Uploading...');
    if (e.target.files) {
        try {
            setIsLoading(true);
            const file = e.target.files[0]
            const result: any = await Storage.put(`WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]}`, file, { contentType: file.type });
            const url = await Storage.get(result.key, { level: 'public' })
            const ImageUrl = url.split('?')[0]

            const newState1 = structuredClone(vat_documents)
            const temp: any = {};
            temp.id = result.key;
            temp.name = result.key;
            temp.type = file?.type.substring(0, file?.type.indexOf("/"));
            temp.url = ImageUrl

            newState1[idx].medias.push(temp)
            setVatDocuments(newState1)
            toast.success("Uploaded")
            setFieldValue("gst_certificate", newState1)
            setIsLoading(false);
        } catch (error) {
            console.log(error)
            setIsLoading(false);
            toast.error("Failed to upload ! Try again .")
        } finally { toast.dismiss(toastId) }
    }

}


  return (
    <div>
        <h3 className='info-title'>Business Information</h3>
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
            />
            {errors.business_name && touched.business_name && errors.business_name && (
            <p className="text-danger">{errors?.business_name}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">Registered Business Address</span>
            </label>
            <h5 className='title-disclaimer'>Enter the company address shown on your business registration. If there is a discrepancy with the official records, you will be required to provide supporting documents.</h5>
        </div>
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
            />
            {errors.address_line && touched.address_line && errors.address_line && (
            <p className="text-danger">{errors?.address_line}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">Province/State</span>
            <span className="form-label-required">*</span>
            </label>
            <input
            type="text"
            id="state"
            className="form-control custom-input"
            name="state"
            onChange={handleChange}
            value={values.state} 
            />
            {errors.state && touched.state && errors.state && (
            <p className="text-danger">{errors?.state}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">City</span>
            <span className="form-label-required">*</span>
            </label>
            <input
            type="text"
            id="city"
            className="form-control custom-input"
            name="city"
            onChange={handleChange}
            value={values.city} 
            />
            {errors.city && touched.city && errors.city && (
            <p className="text-danger">{errors?.city}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">Zip/Postal Code</span>
            <span className="form-label-required">*</span>
            </label>
            <input
            type="number"
            id="zipcode"
            className="form-control custom-input"
            name="zipcode"
            onChange={handleChange}
            value={values.zipcode} 
            />
            {errors.zipcode && touched.zipcode && errors.zipcode && (
            <p className="text-danger">{errors?.zipcode}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">Business Registration Certificate</span>
            <span className="form-label-required">*</span>
            </label>
            <h5 className='title-disclaimer'>Please upload up to three scanned documents or high resolution as .png, .jpeg or .pdf smaller than 5MB</h5>
        </div>
        <div>
        { documents?.map((item: any, index: any)  => 
        <div key={index} className='d-flex gap-2 cursor-pointer flex-wrap'>
            <input
                id={index + "idx"}
                type='file'
                disabled={isLoading}
                style={{ display: 'none' }}
                accept='image/*,.pdf'
                onChange={(e) =>
                    handleUploadDocx(e, index)
                }
            />
            {  item?.medias?.length < 3 &&  <label htmlFor={index + "idx"} style={{ height: 60, width: 60, borderRadius: "50%", boxShadow: "0px 4px 4px 0px #00000012", border: "1px solid #00000012", cursor: "pointer" }} className='bg-white d-flex justify-content-center align-items-center'>
                <strong ><i className="fs-5 pe-1 bi bi-upload" /> </strong>
            </label> }
            {  item?.medias?.length < 3 && <label htmlFor={index + "idx"} style={{cursor: "pointer" }} className='bg-white d-block w-100'>
                <p className='upload-text'>Upload</p>
            </label> }
            {item?.medias?.map((media: any, i: any) => ( 
                <div  key={i} className='mb-6'>
                    {media?.type === "image" ?
                        <div className='position-relative '>
                            <a href={media?.url} target='_blank'>
                                <img alt='docx' src={media?.url} height={100} width={100} style={{ cursor: 'pointer', objectFit: "cover", borderRadius: 7 }} />
                            </a>
                            <i className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer" onClick={() => {
                                const temp = structuredClone(documents)
                                temp[index].medias = temp[index]?.medias.filter((item: any) => item.url !== media?.url)
                                setDocuments(temp)
                            }}></i>

                        </div> :
                        <div className='position-relative '>
                            <a href={media?.url} target='_blank'>
                                <img alt='docx' src={"https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"} height={100} width={100} style={{ cursor: 'pointer', objectFit: "contain", borderRadius: 7 }} />
                            </a>
                            <i className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer" onClick={() => {
                                const temp = structuredClone(documents)
                                temp[index].medias = temp[index]?.medias.filter((item: any) => item.url !== media?.url)
                                setDocuments(temp)
                            }}></i>

                        </div>}
                </div>
                    ))}
            {index !== 0 && (
                <i className="bi bi-trash-fill ms-auto text-danger cursor-pointer" onClick={() => {
                    let temp = structuredClone(documents)
                    temp = temp.filter((x: any) => x.id !== item.id)
                    setDocuments(temp)
                }}></i>
            )}
        </div>
        )}
        {errors.reg_certificate && touched.reg_certificate && errors.reg_certificate && (
            <p className="text-danger">{errors?.reg_certificate}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">Business Registration Number</span>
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
            {errors.business_email && touched.business_email && errors.business_email && (
            <p className="text-danger">{errors?.business_email}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">Business Phone</span>
            <span className="form-label-required">*</span>
            </label>
            <input
            type="number"
            id="business_phone"
            className="form-control custom-input"
            name="business_phone"
            onChange={handleChange}
            value={values.business_phone} 
            />
            {errors.business_phone && touched.business_phone && errors.business_phone && (
            <p className="text-danger">{errors?.business_phone}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">Company Website</span>
            </label>
            <input
            type="text"
            id="company_website"
            className="form-control custom-input"
            name="company_website"
            onChange={handleChange}
            value={values.company_website} 
            />
            {errors.company_website && touched.company_website && errors.company_website && (
            <p className="text-danger">{errors?.company_website}</p>
            )}
        </div>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">About Company</span>
            <span className="form-label-required">*</span>
            </label>
            <input
            type="text"
            id="company_description"
            className="form-control custom-input"
            name="company_description"
            onChange={handleChange}
            value={values.company_description} 
            />
            {errors.company_description && touched.company_description && errors.company_description && (
            <p className="text-danger">{errors?.company_description}</p>
            )}
        </div>
        <div>
            <label className="form-label-custom" htmlFor="name">
                <span className="form-label-custom">Company Logo</span>
            </label>
            <input name='image'
                style={{ display: 'none' }}
                className='form-control' accept=".png, .jpg, .jpeg" width={100} type='file' id='profile' onChange={(e) => handleChangeProfile(e)} 
            />
                <label htmlFor="profile" style={{ height: 60, width: 60, borderRadius: "50%", boxShadow: "0px 4px 4px 0px #00000012", border: "1px solid #00000012", cursor: "pointer" }} className='bg-white d-flex justify-content-center align-items-center'>
                    <strong ><i className="fs-5 pe-1 bi bi-upload" /> </strong>
                </label>
                <label htmlFor="profile" style={{cursor: "pointer" }} className='bg-white d-block w-100'>
                    <p className='upload-text'>Upload</p>
                </label>            {
                profileImg &&
                <div className='pb-2'>
                    <img src={profileImg} height={100} width={100} style={{ cursor: 'pointer', objectFit: "contain", borderRadius: 7 }} alt="" className='preview' />
                </div>
            }
        </div>
    </div>
  )
}

export default BusinessInfo