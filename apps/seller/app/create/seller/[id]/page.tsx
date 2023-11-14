'use client'
import { GraphQLQuery } from '@aws-amplify/api'
import { LoadScript } from '@react-google-maps/api'
import { Spinner } from '@wtx/shared/ui'
import { API, Auth, Storage } from 'aws-amplify'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { NumericFormat } from 'react-number-format'
import PlacesAutocomplete, { geocodeByPlaceId } from 'react-places-autocomplete'
import { toast } from 'react-toastify'
import { Amplify } from 'aws-amplify';
import awsExports from 'src/aws-exports';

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

type createSeller = {
    id: string
    name: string
    profile: string
    image: string
    taxId: string
    active: boolean | null
    verified: boolean | null
    phone: string
    email: string
    website: string
    address: string
    attributes: string
    images: string
    documents: string
    rating: string
    bank: string
    createdAt: string
    updatedAt: string
    __typename: string
}

type createSellerUser = {
    id: string
    sellerId: string
    seller: {
        id: string
        name: string
        profile: string
        image: string
        taxId: string
        active: string
        verified: boolean | null
        phone: string
        email: string
        website: string
        address: string
        attributes: string
        images: string
        documents: string
        rating: string
        bank: string
        age: string
        gender: string
        __typename: string
    }
    userId: string
    user: {
        id: string
        name: string
        __typename: string
    }
    role: string
    __typename: string
}

interface CreateSellerProps {
    createSeller: createSeller
}

interface GetUserProps {
    getUser: getUser
}

interface CreateSellerUserProps {
    createSellerUser: createSellerUser
}

const CreateSeller = () => {
    Amplify.configure(awsExports);
    const params = useParams()

    const [errors, showErrors] = useState<boolean>(false)
    const [spinner, showSpinner] = useState<boolean>(false)
    const [user, setUser] = useState<getUser>()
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
        handleGetUser()
    }, [])

    const handleGetUser = async () => {
        let userId = await Auth.currentAuthenticatedUser()
        let user: any
        if (userId?.attributes?.sub) {
            user = await API.graphql<GraphQLQuery<GetUserProps>>({
                query: customGetUser,
                variables: {
                    id: userId?.attributes?.sub
                }
            })
        } else {
            user = await API.graphql<GraphQLQuery<GetUserProps>>({
                query: customGetUser,
                variables: {
                    id: params?.id
                }
            })
        }
        setUser(user?.data?.getUser)
        setFormData((prevData) => ({
            ...prevData,
            business_email: user?.data?.getUser?.email
        }));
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
                    let sellerData = await API.graphql<GraphQLQuery<CreateSellerProps>>({
                        query: customCreateSeller,
                        variables: {
                            input: {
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
                            if (sellerData?.data?.createSeller?.id) {
                                toast.success('seller created successfully')
                                window.location.href = '/signin'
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

    const handleLogout = () => {
        Auth.signOut()
        window.location.href = '/'
    }

    return (
        <section>
            <div className='p-5 bg-light'>
                <div className='d-lg-flex gap-2 justify-content-between'>
                    <div className='card d-none d-xl-block col-lg-4 sticky-column' style={{ boxShadow: 'rgba(0, 0, 0, 0.24) 0px 3px 8px' }}>
                        <div className='card-body'>
                            <div className='text-center'>
                                <div className='mb-2'>
                                    <img src="/favicon.png" width={200} alt="" />
                                </div>
                                <h4>Welcome to WorldTradeX</h4>
                                <div>
                                    <strong className='text-dark'>Verify Your Account</strong>
                                </div>
                                <button className='btn btn-dark' onClick={() => handleLogout()}>LogOut</button>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-10'>
                        <div className='card' style={{ boxShadow: 'rgba(0, 0, 0, 0.24) 0px 3px 8px' }}>
                            <h2 className='py-2 ps-2 m-0'>KYC Documents</h2>
                            <hr className='p-0 m-0' />
                            <div className='card-body'>
                                <form onSubmit={(e) => e.preventDefault()}>
                                    <div className='form-group mt-3'>
                                        <div>
                                            <div>
                                                {
                                                    images?.profileImage ?
                                                        <div className='pb-2'>
                                                            <img src={images?.profileImage} alt='' className='avatar avatar-md rounded-circle' style={{ width: '110px', height: '106px' }} />
                                                        </div>
                                                        :
                                                        <h1>
                                                            <img src='https://cdn.worldtradex.com/img/profile.png' alt='' className='avatar avatar-md rounded-circle' style={{ width: '110px', height: '106px' }} />
                                                        </h1>
                                                }
                                            </div>
                                            <div className='col-lg-6 mb-3'>
                                                <input name='image' accept='image/*' width={100} type='file' id='profile' defaultValue={images?.profileImage} onChange={(e) => { handleImageChange(e, 'profile') }} />
                                                <div className={`${(!images?.profileImage && errors) ? 'd-block' : 'd-none'} text-danger`}>Required.</div>
                                            </div>

                                            <div className='form-group mb-3'>
                                                <label className='text-dark'>Business Name <span className='text-danger'>*</span></label>
                                                <input type='text' className='form-control' onChange={(e) => handleChange(e, 'business_name')} placeholder='Business Name' defaultValue={formData?.business_name} />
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
                                                        <div className='form-group d-flex'>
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

                                            <div className='mt-3'>
                                                <Spinner show={spinner}>
                                                    <button className='btn btn-dark w-100' type='submit' onClick={handleSubmit}>Submit</button>
                                                </Spinner>
                                            </div>

                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default CreateSeller

const customGetUser = /* GraphQL */ `
  query GetUser($id: ID!) {
    getUser(id: $id) {
      id
      name
      photo
      phone
      email
      role
      deleted
      __typename
    }
  }
`;

const customCreateSeller = /* GraphQL */ `
  mutation CreateSeller(
    $input: CreateSellerInput!
    $condition: ModelSellerConditionInput
  ) {
    createSeller(input: $input, condition: $condition) {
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
      __typename
    }
  }
`;

const customCreateSellerUser = /* GraphQL */ `
  mutation CreateSellerUser(
    $input: CreateSellerUserInput!
    $condition: ModelSellerUserConditionInput
  ) {
    createSellerUser(input: $input, condition: $condition) {
      id
      sellerId
      seller {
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
        __typename
      }
      userId
      user {
        id
        name
        __typename
      }
      role
      __typename
    }
  }
`;