'use client'
import { GraphQLQuery } from '@aws-amplify/api';
import { LoadScript } from '@react-google-maps/api';
import { Spinner } from '@wtx/shared/ui';
import { API, Auth, Storage } from 'aws-amplify';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { NumericFormat } from 'react-number-format';
import PlacesAutocomplete, { geocodeByPlaceId } from 'react-places-autocomplete';

type getUser = {
    id: string
    name: string
    photo: string
    phone: string
    email: string
    role: string
    deleted: string
    createdAt: string
    updatedAt: string
    __typename: string
}

type ImageProps = {
    profileImage: string,
    companyImages: string[]
    awards: string[]
    businessCertificates: {
        documentName: string
        documentNumber: string
        image: string
    }[]
}

type FormProps = {
    business_name: string
    business_email: string
    business_phone: number | string
    bank_name: string
    account_name: string
    account_number: string
    routing_number: number | string
    address: {
        address_line1: string
        address_line2: string
        lat: number | string
        long: number | string
        state: string
        city: string
        country: string
        zip_code: number | string
    }
    about_company: string
}

// try {
//     if (user?.attributes?.sub) {
//         const userCreate = await API.graphql<GraphQLQuery<any>>({
//             query: createUser,
//             variables: {
//                 input: {
//                     id: user?.attributes?.sub,
//                     email: user?.attributes?.email,
//                     phone: user?.attributes?.phone_number,
//                     name: user?.attributes?.name,
//                     deleted: false,
//                     role: 'OWNER'
//                 }
//             }
//         })
//         if (userCreate?.data?.createUser?.id) {
//             const createSellerData = await API.graphql<GraphQLQuery<any>>({
//                 query: createSeller,
//                 variables: {
//                     input: {
//                         name: user?.attributes?.given_name
//                     }
//                 }
//             })
//             if (createSellerData?.data?.createSeller?.id) {
//                 sellerId = createSellerData?.data?.createSeller?.id
//                 const createSellerUserData = await API.graphql<GraphQLQuery<any>>({
//                     query: createSellerUser,
//                     variables: {
//                         input: {
//                             userId: user?.attributes?.sub,
//                             sellerId: createSellerData?.data?.createSeller?.id
//                         }
//                     }
//                 })
//                 if (createSellerUserData?.data?.createSellerUser?.id) {
//                     window.location.href = `/onboarding/${sellerId}`
//                 }
//             }
//         }
//     }
//     showSpinner(false)
// } catch (error) {
//     console.log(error)
//     showSpinner(false)
// }

const OnboardingControl = () => {
    const params = useParams()
    const [step, setStep] = useState('business')
    const [errors, showErrors] = useState<boolean>(false)
    const [spinner, showSpinner] = useState<boolean>(false)

    const [images, setImages] = useState<ImageProps>({
        profileImage: '',
        companyImages: [],
        awards: [],
        businessCertificates: [{
            documentName: '',
            documentNumber: '',
            image: ''
        }]
    })
    const [formData, setFormData] = useState<FormProps>({
        business_name: '',
        business_email: '',
        business_phone: '',
        bank_name: '',
        account_name: '',
        account_number: '',
        routing_number: '',
        address: {
            address_line1: '',
            address_line2: '',
            lat: '',
            long: '',
            state: '',
            city: '',
            country: '',
            zip_code: '',
        },
        about_company: '',
    })

    useEffect(() => {
        handleGetSellerDetails()
    }, [])

    const handleGetSellerDetails = async () => {
        let user = await Auth.currentAuthenticatedUser()
        if (user?.attributes?.sub) {
            const sellerData = await API.graphql<GraphQLQuery<any>>({
                query: sellerUsersBySellerId,
                variables: {
                    filter: { userId: { eq: user?.attributes?.sub } },
                    sellerId: params?.id
                }
            })
            console.log(sellerData?.data, 'hello data')
            if (sellerData?.data?.sellerUsersBySellerId?.items[0]?.user?.id) {
                setFormData((prevData) => ({
                    ...prevData,
                    business_email: sellerData?.data?.sellerUsersBySellerId?.items[0]?.user?.email,
                    business_name: sellerData?.data?.sellerUsersBySellerId?.items[0]?.seller?.name
                }));
            }
        }
    }

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
        e.preventDefault()
        if (e.target.files) {
            const file = e.target.files[0]
            const stored = await Storage.put(`WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]}`, file, { contentType: file.type });
            const url = await Storage.get(stored.key, { level: 'public' })
            let ImageUrl = url.split('?')[0]
            console.log(ImageUrl, 'ImageUrl ImageUrl')
            if (ImageUrl) {
                if (type === 'award') {
                    setImages((prevImages) => ({
                        ...prevImages,
                        awards: [...prevImages.awards, ImageUrl]
                    }));
                } else if (type === 'company') {
                    setImages((prevImages) => ({
                        ...prevImages,
                        companyImages: [...prevImages.companyImages, ImageUrl]
                    }));
                } else if (type === 'profile') {
                    setImages((prevImages) => ({
                        ...prevImages,
                        profileImage: ImageUrl
                    }));
                }
            }
        }
    }

    const handleUploadBusinessDocuments = async (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, index: number, fieldName: string) => {
        const updatedBusinessCertificates = [...images.businessCertificates];
        const updatedItem = { ...updatedBusinessCertificates[index] };

        if (fieldName === 'documentName') {
            updatedItem.documentName = e.target.value;
        } else if (fieldName === 'image') {
            const file = (e.target as HTMLInputElement).files?.[0];
            const stored = await Storage.put(`WTX-${Math.random().toString(36).substring(2, 15)}.${file?.name.split('.')[1]}`, file, { contentType: file?.type });
            const url = await Storage.get(stored.key, { level: 'public' });
            let imageUrl = url.split('?')[0];
            updatedItem.image = imageUrl;
        } else if (fieldName === 'documentNumber') {
            updatedItem.documentNumber = e.target.value;
        }
        updatedBusinessCertificates[index] = updatedItem;
        const updatedImages = {
            ...images,
            businessCertificates: updatedBusinessCertificates,
        };
        setImages(updatedImages);
    };

    const handleRemoveImage = (index: number, type: string) => {
        if (type === 'company_image') {
            setImages((prevImages) => {
                const updateCompany = [...prevImages.companyImages];
                updateCompany.splice(index, 1);
                return {
                    ...prevImages,
                    companyImages: updateCompany,
                };
            });
        } else if (type === 'awards') {
            setImages((prevImages) => {
                const updatedAwards = [...prevImages.awards];
                updatedAwards.splice(index, 1);
                return {
                    ...prevImages,
                    awards: updatedAwards,
                };
            });
        }
    }

    const handleAddressChange = (address: any) => {
        setFormData((prevData) => ({
            ...prevData,
            address: {
                ...prevData.address,
                address_line1: address,
            },
        }));
    }

    const handleAddressSelect = async (address: any, placeId: any) => {
        let results = await geocodeByPlaceId(placeId);
        if (results.length > 0) {
            setFormData((prevData) => ({
                ...prevData,
                address: {
                    ...prevData.address,
                    address_line1: results[0].formatted_address,
                    lat: results[0].geometry.location.lat(),
                    long: results[0].geometry.location.lng(),
                    city: results[0].address_components.filter((x) => x.types.includes('locality'))[0]?.long_name,
                    state: results[0].address_components.filter((x) => x.types.includes('administrative_area_level_1'))[0]?.long_name,
                    country: results[0].address_components.filter((x) => x.types.includes('country'))[0]?.long_name,
                    zip_code: results[0].address_components.filter((x) => x.types.includes('postal_code'))[0]?.long_name,
                },
            }));
        }
    };

    const handleAddMore = () => {
        let temp = [...images?.businessCertificates]
        temp.push({ documentName: '', documentNumber: '', image: '' })
        setImages((prevImages) => ({
            ...prevImages,
            businessCertificates: temp
        }));
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>, name: string) => {
        setFormData((prev) => ({
            ...prev,
            [name]: e.target.value,
        }));
    }

    const handleContinue = () => {
        if (step === 'business') {
            if (images?.profileImage && formData?.business_name && formData?.business_email && formData?.business_phone) {
                setStep('bank')
                showErrors(false)
            } else {
                showErrors(true)
            }
        }
        if (step === 'bank') {
            if (formData?.bank_name && formData?.account_name && formData?.account_number && formData?.routing_number && formData?.address?.address_line1 && formData?.address?.state && formData?.address?.city && formData?.address?.zip_code) {
                setStep('kyc')
                showErrors(false)
            }
            else {
                showErrors(true)
            }
        }
    }

    const handleSubmit = async () => {
        showErrors(true)
        if (formData?.business_name && formData?.business_email && formData?.business_phone && formData?.bank_name && formData?.account_name && formData?.account_number
            && formData?.routing_number && formData?.address?.address_line1 && formData?.address?.lat && formData?.address?.long
            && formData?.about_company && images?.awards?.length && images?.profileImage) {
            let errors = images?.businessCertificates?.map((data) => {
                if (data?.documentNumber && data?.documentName && data?.image) {
                    return false
                }
                return true
            })
            if (!errors[0]) {
                showSpinner(true)
                try {
                    let sellerData = await API.graphql<GraphQLQuery<any>>({
                        query: updateSeller,
                        variables: {
                            input: {
                                id: params?.id,
                                name: formData?.business_name,
                                email: formData?.business_email,
                                phone: `+1${formData?.business_phone}`,
                                image: images?.profileImage,
                                profile: formData?.about_company,
                                images: JSON.stringify({ certificates: images?.companyImages, gallery: images?.awards }),
                                documents: JSON.stringify(images?.businessCertificates),
                                address: JSON.stringify({
                                    address_line1: formData?.address?.address_line1,
                                    state: formData?.address?.state,
                                    city: formData?.address?.city,
                                    postal_code: formData?.address?.zip_code,
                                    country: formData?.address?.country,
                                    latitude: formData?.address?.lat,
                                    longitude: formData?.address?.long
                                }),
                                bank: JSON.stringify({
                                    bank_name: formData?.bank_name,
                                    account_name: formData?.account_name,
                                    account_number: formData?.account_number,
                                    routing_number: formData?.routing_number
                                })
                            }
                        }
                    })
                    setTimeout(async () => {
                        try {
                            if (sellerData?.data?.updateSeller?.id) {
                                toast.success('seller created successfully')
                                window.location.href = '/login'
                            }
                        } catch (err) {
                            console.log(err)
                        }
                    }, 1000)
                } catch (err) {
                    console.log(err)
                }

            }
        } else {
            toast.error('Please Fill all the details')
        }
    }

    return (
        <div className='col-12 col-md-6 col-xl-4 my-5 offset-md-3 offset-xl-4'>

            <form onSubmit={(e) => e.preventDefault()}>
                {
                    step === 'business' && <section>
                        <div className='text-center'>
                            <h2 className='text-dark mb-6'>Complete Business Profile</h2>
                        </div>

                        <div className='form-group mb-3'>
                            <label>Business Name</label>
                            <input type='text' className='form-control bg-light' onChange={(e) => handleChange(e, 'business_name')} placeholder='Business Name' defaultValue={formData?.business_name} disabled />
                            <div className={`${(!formData?.business_name && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                        </div>

                        <div className='form-group mb-3'>
                            <label>Business Email</label>
                            <input type='email' className='form-control bg-light' onChange={(e) => handleChange(e, 'business_email')} placeholder='Business Email' disabled defaultValue={formData?.business_email} />
                            <div className={`${(!formData?.business_email && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                        </div>

                        <div className='my-1 text-dark mb-3'>
                            <label className='sr-only'>Business Phone <span className='text-danger'>*</span></label>
                            <div className='input-group'>
                                <div className='input-group-prepend'>
                                    <div className='input-group-text' style={{ borderRadius: '10px 0px 0px 10px' }}>+1</div>
                                </div>
                                <NumericFormat maxLength={10} className='form-control' id='inlineFormInputGroupUsername' onChange={(e) => handleChange(e, 'business_phone')} placeholder='9999999999' defaultValue={formData?.business_phone} />
                            </div>
                            <div className={`${(!formData?.business_phone && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                        </div>
                    </section>
                }
                {
                    step === 'bank' &&
                    <section className='bank'>
                        <div className='row mb-3'>
                            <div className='col-lg-6'>
                                <label className='text-dark'>Bank Name <span className='text-danger'>*</span></label>
                                <input type='text' className='form-control' onChange={(e) => handleChange(e, 'bank_name')} placeholder='Bank Name' defaultValue={formData?.bank_name} />
                                <div className={`${(!formData?.bank_name && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                            </div>
                            <div className='col-lg-6'>
                                <label className='text-dark'>Account Name <span className='text-danger'>*</span></label>
                                <input type='text' className='form-control' onChange={(e) => handleChange(e, 'account_name')} placeholder='Account Name' defaultValue={formData?.account_name} />
                                <div className={`${(!formData?.account_name && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                            </div>
                        </div>

                        <div className='row mb-3'>
                            <div className='col-lg-6'>
                                <label className='text-dark'>Account Number <span className='text-danger'>*</span></label>
                                <NumericFormat className='form-control' onChange={(e) => handleChange(e, 'account_number')} placeholder='Account Number' defaultValue={formData?.account_number} />
                                <div className={`${(!formData?.account_number && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                            </div>
                            <div className='col-lg-6'>
                                <label className='text-dark'>Routing Number <span className='text-danger'>*</span></label>
                                <NumericFormat className='form-control' onChange={(e) => handleChange(e, 'routing_number')} placeholder='Routing Number' defaultValue={formData?.routing_number} />
                                <div className={`${(!formData?.routing_number && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                            </div>
                        </div>

                        <label className='text-dark'>Business Registered Address <span className='text-danger'>*</span> </label>

                        <div>
                            <div className='mb-3'>
                                <LoadScript googleMapsApiKey={'AIzaSyD6ejCRm3Z3wcbKPt4qZrNTEMc0E-S_8hc'} libraries={['places']}>
                                    <PlacesAutocomplete value={formData?.address?.address_line1} onChange={handleAddressChange} onSelect={handleAddressSelect}>
                                        {({ getInputProps, suggestions, getSuggestionItemProps }) => (
                                            <div>
                                                <input {...getInputProps({ className: 'form-control' })} placeholder='select address' />
                                                <div className='autocomplete-container rounded'>
                                                    {suggestions.map((suggestion, index) => {
                                                        return (
                                                            <div key={index} className='px-2 border bg-light cursor-pointer py-2'>
                                                                <div {...getSuggestionItemProps(suggestion)} className='suggestion-item'>
                                                                    {suggestion.description}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </PlacesAutocomplete>
                                </LoadScript>
                                <div className={`${(!formData?.address?.address_line1 && !formData?.address?.state && !formData?.address?.city && !formData?.address?.zip_code && errors) ? 'd-block text-danger' : 'd-none text-danger'} `}>Please select valid address.</div>
                            </div>
                            <div className='row mb-3'>
                                <div className='col-md-6'>
                                    <label className='text-gray'>Country</label>
                                    <input type='text' className='form-control bg-light' defaultValue={formData?.address?.country} placeholder='City' disabled />
                                </div>
                                <div className='col-md-6'>
                                    <label className='text-gray'>Zip Code</label>
                                    <input type='text' className='form-control bg-light' defaultValue={formData?.address?.zip_code} placeholder='Zip Code' disabled />
                                </div>
                            </div>
                            <div className='row mb-3'>
                                <div className='col-md-6'>
                                    <label className='text-gray'>State</label>
                                    <input type='text' className='form-control bg-light' defaultValue={formData?.address?.state} placeholder='City' disabled />
                                </div>
                                <div className='col-md-6'>
                                    <label className='text-gray'>City</label>
                                    <input type='text' className='form-control bg-light' defaultValue={formData?.address?.city} placeholder='Country' disabled />
                                </div>

                            </div>
                        </div>
                    </section>
                }
                {
                    step === 'kyc' &&
                    <section className='kyc'>
                        <div className='form-group mb-3 text-dark'>
                            <label>About the Company<span className='text-danger'>*</span></label>
                            <textarea className='form-control' id='exampleFormControlTextarea1' onChange={(e) => handleChange(e, 'about_company')} defaultValue={formData?.about_company} rows={4} />
                            <div className={`${(!formData?.about_company && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                        </div>

                        <div className='mb-3 text-dark' >
                            <label className='form-label'>Company Images and videos <span className='text-danger'>*</span></label>
                            <div className='form-group d-flex'>
                                <label htmlFor='VideoUpload' className='bg-gray'>
                                    <img src='https://wtx-cdn.s3.amazonaws.com/img/upload.png' alt='' style={{ width: '100px', height: '100px', cursor: 'pointer' }} />
                                </label>
                                <input
                                    id='VideoUpload'
                                    type='file'
                                    style={{ display: 'none' }}
                                    multiple
                                    accept='image/*,video/mp4'
                                    onChange={(e) => handleImageChange(e, 'company')}
                                />
                                {images?.companyImages?.map((imageSrc, index) => (
                                    (imageSrc.substring(imageSrc?.length - 3) === 'mp4') ?
                                        <div className='rounded-2 border border-1 mb-1 ms-1 p-2 border-box img-wrap' style={{ width: '100px', height: '100px' }} key={index}>
                                            <div className='d-flex' style={{ minWidth: 0, overflow: 'hidden', maxHeight: '100%' }}>
                                                <span className='close cursor-pointer' onClick={() => handleRemoveImage(index, 'company_image')}>&times;</span>
                                                <video autoPlay muted loop className='d-block ' style={{ width: '100px', height: '100px' }}>
                                                    <source src={imageSrc} type='video/mp4' className='d-block' />
                                                </video>
                                            </div>
                                        </div>
                                        :
                                        <div className=' rounded-2 border border-1 mb-1 ms-1 p-2 border-box img-wrap' style={{ width: '100px', height: '100px' }} key={index}>
                                            <div className='d-flex' style={{ minWidth: 0, overflow: 'hidden', maxHeight: '100%' }}>
                                                <span className='close cursor-pointer' onClick={() => handleRemoveImage(index, 'company_image')}>&times;</span>
                                                <img alt='product_image' src={imageSrc} style={{ width: '100px', height: '100px' }} />
                                            </div>
                                        </div>
                                ))}
                            </div>
                            <div className={`${(!images?.companyImages?.length && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                        </div>

                        <div className='mb-3 text-dark' id='fileUploadDiv'>
                            <label className='form-label'>Images of Awards and Recognitions<span className='text-danger'>*</span></label>
                            <div className='form-group d-flex'>
                                <label htmlFor='fileUpload'>
                                    <img src='https://wtx-cdn.s3.amazonaws.com/img/upload.png' alt='' style={{ width: '100px', height: '100px', cursor: 'pointer' }} />
                                </label>
                                <input
                                    id='fileUpload'
                                    type='file'
                                    style={{ display: 'none' }}
                                    multiple
                                    accept='image/*'
                                    onChange={(e) => handleImageChange(e, 'award')}
                                />
                                {images?.awards?.map((imageSrc, index) => (
                                    <div className=' rounded-2 border border-1 mb-1 ms-1 p-2 border-box img-wrap' style={{ width: '100px', height: '100px' }} key={index}>
                                        <div className='d-flex' style={{ minWidth: 0, overflow: 'hidden', maxHeight: '100%' }}>
                                            <span className='close cursor-pointer' onClick={() => handleRemoveImage(index, 'awards')}>&times;</span>
                                            <img alt='product_image' src={imageSrc} style={{ width: '100px', height: '100px' }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className={`${(!images?.awards?.length && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                        </div>

                        {images?.businessCertificates?.map((item, index) =>
                            <div className='bg-light form-group p-5 rounded mb-3' key={index}>
                                {
                                    images?.businessCertificates?.length > 1 &&
                                    <div className='d-flex justify-content-end px-3'>
                                        <h5 onClick={() => {
                                            let temp = [...images?.businessCertificates];
                                            temp = temp.filter((item, i) => i !== index)
                                            setImages((prevImages) => ({
                                                ...prevImages,
                                                businessCertificates: temp
                                            }));
                                        }}>
                                            <i className='bi bi-trash cursor-pointer' />
                                        </h5>
                                    </div>
                                }
                                <div className='mb-3'>
                                    <label htmlFor='certificates' className='form-label text-dark'>Business Registration Certificates <span className='text-danger'>*</span></label>
                                    <select name='certificates' onChange={(e) => handleUploadBusinessDocuments(e, index, 'documentName')} className='form-control' id='certificates' defaultValue={item?.documentName} >
                                        <option className='d-none text-light'>Select</option>
                                        <option value='trade' className='form-group'>Trade Certificate</option>
                                        <option value='fssai' className='form-group'>FSSAI Certificates</option>
                                    </select>
                                    <div className={`${(!images?.businessCertificates[index]?.documentName && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                                </div>

                                <div className='mb-3 text-dark mb-3'>
                                    <label className='form-label text-dark'>Images of Awards and Recognitions <span className='text-danger'>*</span></label>
                                    <div className='form-group'>
                                        <input type='file' accept='image/*' defaultValue={item?.image} onChange={(e) => handleUploadBusinessDocuments(e, index, 'image')} />
                                        {
                                            item?.image &&
                                            <div className=' rounded-2 border border-1 mb-1 ms-1 p-2 border-box img-wrap' style={{ width: '100px', height: '100px' }}>
                                                <div className='d-flex' style={{ minWidth: 0, overflow: 'hidden', maxHeight: '100%' }}>
                                                    <img alt='product_image' src={item?.image} style={{ width: '100px', height: '100px' }} />
                                                </div>
                                            </div>
                                        }
                                    </div>
                                    <div className={`${(!images?.businessCertificates[index]?.image && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                                </div>

                                <div className='form-group'>
                                    <label className='form-label text-dark'>Certificate Number <span className='text-danger'>*</span></label>
                                    <input type='number' defaultValue={item?.documentNumber} onChange={(e) => handleUploadBusinessDocuments(e, index, 'documentNumber')} className='form-control' />
                                    <div className={`${(!images?.businessCertificates[index]?.documentNumber && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                                </div>
                            </div>
                        )}

                        <div className='d-flex justify-content-end text-blue py-2'>
                            <span className='cursor-pointer' onClick={() => handleAddMore()}>+Add More</span>
                        </div>

                        <div className='text-center my-3'>
                            <Spinner show={spinner}>
                                <button className='btn btn-dark px-10 fs-6' type='submit' onClick={handleSubmit}>
                                    Submit
                                </button>
                            </Spinner>
                        </div>
                    </section>
                }
            </form>
            {
                step !== 'kyc' &&
                <div className='text-center my-3'>
                    <button className='btn btn-dark px-10 fs-6' onClick={() => handleContinue()} >
                        Continue
                    </button>
                </div>
            }
        </div>
    )
}

export default OnboardingControl

const sellerUsersBySellerId = /* GraphQL */ `query SellerUsersBySellerId(
  $sellerId: ID!
  $sortDirection: ModelSortDirection
  $filter: ModelSellerUserFilterInput
  $limit: Int
  $nextToken: String
) {
  sellerUsersBySellerId(
    sellerId: $sellerId
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      sellerId
      userId
      role
      seller {
        name
        email
      }
      user {
        name
        email
        deleted
        id
      }
      __typename
    }
    nextToken
    __typename
  }
}
`

const updateSeller = /* GraphQL */ `mutation UpdateSeller(
  $input: UpdateSellerInput!
  $condition: ModelSellerConditionInput
) {
  updateSeller(input: $input, condition: $condition) {
    id
    name
    profile
    image
    taxId
    active
    verified
    phone
    email
    website
    address
    attributes
    images
    documents
    rating
    bank
    age
    gender
    products {
      nextToken
      __typename
    }
    orders {
      nextToken
      __typename
    }
    users {
      nextToken
      __typename
    }
    chats {
      nextToken
      __typename
    }
    messages {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    __typename
  }
}
`