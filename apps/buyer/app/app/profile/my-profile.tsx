/* eslint-disable*/
'use client';
import { useEffect, useState } from 'react';
import { API, Auth, Storage } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { toast } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';

import OtpPage from '../../../components/modal/otp-modal';
import UpdateEmailModal from '../../../components/modal/update-email-modal';
export interface ProfileProps {}

interface getBuyerByUserProps {
  buyerUsersByUserId: {
    userId: string;
    items: any;
  };
}
interface getBuyerProps {
  getBuyer: {
    id: string;
    name: string;
    phone: string;
    email: string;
    gender: string;
    image: string;
    age: number;
  };
}

interface updateBuyerProps {
  getBuyer: {
    id: string;
    name: string;
    phone: string;
    email: string;
    gender: string;
    image: string;
    age: string;
  };
}

const BuyerProfile = () => {
  // const reduxState = useSelector((state: any) => state.slice)
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [spinner, setSpinner] = useState(false);
  const [disabled, setDisabled] = useState(true);
  const [buyerData, setBuyerData] = useState<any>();
  const [phone, setphone] = useState<any>();
  const [showVerification, setShowVerification] = useState(false);
  const [email, setEmail] = useState('');
  const [formData, setFormData] = useState<any>({
    name: '',
    email: '',
    gender: '',
    image: '',
    age: '',
  });

  const backToSignup = () => {
    setShowVerification(false);
    setOpen(true);
  };

  const successHandler = () => {
    // setShowVerification(false);
    // setInitialValues({ ...initialValues, isMobileVerified: true });
    setShowVerification(false);
    setOpen(false);
    toast.success("Email Updated successfully!")
  };

  // useEffect(() => {
  //   Auth.currentUserInfo().then((user: any) => {
  //     if(user?.attributes?.sub){
  //       async function getbuyerId(){
  //         const res = await API.graphql<GraphQLQuery<getBuyerByUserProps>>({
  //           query: buyerUsersByUserId,
  //           variables: {
  //             userId: user?.attributes?.sub,
  //           }
  //         })

  //         if(res?.data?.buyerUsersByUserId?.items[0].buyerId){

  //           const buyer = await API.graphql<GraphQLQuery<getBuyerProps>>({
  //             query: getBuyer,
  //             variables: {
  //                 id: res?.data?.buyerUsersByUserId?.items[0].buyerId,
  //             }
  //           })
  //           if(buyer?.data?.getBuyer){
  //             const data = {
  //               id: buyer?.data?.getBuyer?.id,
  //               name:  buyer?.data?.getBuyer?.name,
  //               email:  buyer?.data?.getBuyer?.email,
  //               gender:  buyer?.data?.getBuyer?.gender,
  //               image:  buyer?.data?.getBuyer?.image,
  //               age:  buyer?.data?.getBuyer?.age
  //             }
  //             if(buyer?.data?.getBuyer?.phone){
  //               setphone(buyer?.data?.getBuyer?.phone)
  //             }
  //             setBuyerData(data)
  //           }
  //         }
  //       }
  //       getbuyerId()
  //     }
  // })

  // },[])

  // useEffect(() => {
  //   if(buyerData){
  //     setSpinner(true)
  //     setFormData({
  //       id: buyerData?.id,
  //       name: buyerData?.name,
  //       email: buyerData?.email,
  //       gender: buyerData?.gender,
  //       image: buyerData?.image,
  //       age: buyerData?.age
  //     })
  //   setSpinner(false)
  //   }
  // },[buyerData])

  const handleChange = (e: any) => {
    setFormData((prev: any) => ({ ...prev, [e.target.name]: e.target.value }));
    setDisabled(false);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files) {
      const file = e.target.files[0];
      const stored = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${
          file.name.split('.')[1]
        }`,
        file,
        { contentType: file.type }
      );
      const url = await Storage.get(stored.key, { level: 'public' });
      let ImageUrl = url.split('?')[0];
      if (ImageUrl) {
        setFormData((prev: any) => ({
          ...prev,
          image: ImageUrl,
        }));
        setDisabled(false);
      }
    }
  };

  const handlePhoneChange = (e: any) => {
    setphone(e);
    setDisabled(false);
  };

  const onSubmit = async (e: any) => {
    e.preventDefault();
    setSpinner(true);
    try {
      await API.graphql<GraphQLQuery<updateBuyerProps>>({
        query: updateBuyer,
        variables: {
          input: {
            id: buyerData?.id,
            name: formData?.name,
            phone: phone,
            email: formData?.email,
            gender: formData?.gender,
            image: formData?.image,
            age: formData?.age,
          },
        },
      });
      toast.success('Profile updated!!');
      setSpinner(false);
      setDisabled(true);
    } catch (error: any) {
      console.log(error);
      toast.error(error);
      setSpinner(false);
    }
  };

  return (
    <Spinner show={spinner}>
      <div className="container">
        <div className="row">
          <div className="col-lg-12 col-12">
            {/* card */}
            {/* card body */}
            <div className="">
              {/* <h2>Buyer Profile</h2> */}
              <div className="mb-4 d-flex position-relative profile-card card pb-5">
                <div className="d-flex align-items-start">
                  <img
                    className="image icon-shape icon-xxxl bg-light rounded-50"
                    style={{ objectFit: 'cover' }}
                    src={
                      formData?.image
                        ? formData?.image
                        : 'https://img.freepik.com/premium-photo/old-farmer-with-mustache-handsome-man-looking-camera_184353-2670.jpg'
                    }
                    alt="Image"
                  />
                  <div className="ms-3">
                    <h4 className="h5 ms-2 font-size-22">John Smith</h4>
                    <h4 className="h5 ms-2 font-size-16 d-flex align-items-center">
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/0/619.png"
                        alt="location"
                        className="location-icon"
                      />
                      India
                    </h4>
                    <h4 className="h5 ms-2 font-size-12 text-grey mb-1 mt-5">
                      Joined WorldTradeX in 2024
                    </h4>
                    <h4 className="h5 ms-2 font-size-12 text-grey mt-0">
                      Main Products
                    </h4>
                    <div>
                      <button
                        className="basic-button mt-2 mt-sm-0"
                        style={{ marginLeft: '10px' }}
                      >
                        Apple
                      </button>
                      <button
                        className="basic-button mt-2 mt-sm-0"
                        style={{ marginLeft: '10px' }}
                      >
                        Orange
                      </button>
                    </div>
                  </div>
                  {/* <div className="file-upload position-absolute end-0 top-0 mt-n2 me-n1">
                  <input type="file" id='profile' className="file-input" onChange={(e) => handleImageChange(e)} />
                    <span className="icon-shape icon-sm rounded-circle bg-white">
                      <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-pencil-fill text-muted" viewBox="0 0 16 16">
                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                      </svg>
                    </span>
                  </div> */}
                </div>
                <div className="container max-width-none mt-5">
                  <div className="row">
                    <div className="col-lg-5">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 p-0">
                          Contact Information
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Email</p>
                            </div>
                            <div className="col-8 d-flex align-items-center">
                              <p className="tit-7">farmer@gmail.com</p>
                              <button
                                type="submit"
                                onClick={() => setOpen(true)}
                                className="btn-contained h-30"
                              >
                                Change Email
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Phone Number</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">+1 360-909-9355</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <h2 className="table-title1 mt-n-15 p-0 ms-0 mt-5">
                  Company Information
                </h2>
                <div className="container max-width-none">
                  <div className="row">
                    <div className="col-lg-5">
                      <div className="w-100">
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Company Name</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">Solulab</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Business Type</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">None</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Registered Address</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">United States</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="container max-width-none">
                  <div className="row">
                    <div className="col-lg-12">
                      <div className="w-100">
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-2">
                              <p className="tit-8">Business Description</p>
                            </div>
                            <div className="col-10">
                              <p
                                className="tit-7 text-justify"
                                style={{ marginLeft: '-8px' }}
                              >
                                {' '}
                                Lorem ipsum dolor sit amet, consectetur
                                adipisicing elit, sed do eiusmod tempor
                                incididunt ut labore et dolore magna aliqua. Ut
                                enim ad minim veniam, quis nostrud exercitation
                                Lorem ipsum dolor sit amet, consectetur
                                adipisicing elit, sed do eiusmod tempor
                                incididunt ut labore et dolore magna aliqua. Ut
                                enim ad minim veniam, quis nostrud exercitation
                                Lorem ipsum dolor sit amet, consectetur
                                adipisicing elit, sed do eiusmod tempor
                                incididunt ut labore et dolore magna aliqua. Ut
                                enim ad minim veniam, quis nostrud exercitation
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  onClick={() => router.push('/app/profile/edit/company-info')}
                  className="btn-absol  btn-mob-absol btn-save top-10"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>
        {open && (
          <UpdateEmailModal
            onClose={() => setOpen(false)}
            setEmail={setEmail}
            setOpenOtp={setShowVerification}
          />
        )}
        {showVerification && (
          <OtpPage
            title="Validate OTP"
            backButton={backToSignup}
            email={email}
            successHandler={successHandler}
            onClose={() => {
              setShowVerification(false);
              setOpen(false);
            }}
          />
        )}
      </div>
    </Spinner>
  );
};

export default BuyerProfile;

const buyerUsersByUserId = /* GraphQL */ `
  query BuyerUsersByUserId(
    $userId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelBuyerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    buyerUsersByUserId(
      userId: $userId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        buyerId
        userId
        role
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;

const getBuyer = /* GraphQL */ `
  query GetBuyer($id: ID!) {
    getBuyer(id: $id) {
      id
      buyerType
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
      categories
      cart {
        id
        items
        subTotal
        taxTotal
        deliveryTotal
        total
        lock
        createdAt
        updatedAt
        cartBuyerId
      }
      rating
      age
      gender
      orders {
        nextToken
      }
      users {
        nextToken
      }
      chats {
        nextToken
      }
      messages {
        nextToken
      }
      createdAt
      updatedAt
      buyerCartId
    }
  }
`;

const updateBuyer = /* GraphQL */ `
  mutation UpdateBuyer(
    $input: UpdateBuyerInput!
    $condition: ModelBuyerConditionInput
  ) {
    updateBuyer(input: $input, condition: $condition) {
      id
      buyerType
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
      categories
      cart {
        id
        items
        subTotal
        taxTotal
        deliveryTotal
        total
        lock
        createdAt
        updatedAt
        cartBuyerId
      }
      rating
      age
      gender
      orders {
        nextToken
      }
      users {
        nextToken
      }
      chats {
        nextToken
      }
      messages {
        nextToken
      }
      createdAt
      updatedAt
      buyerCartId
    }
  }
`;
