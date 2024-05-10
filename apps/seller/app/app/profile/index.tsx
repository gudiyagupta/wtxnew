'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { Spinner } from '@wtx/shared/ui';
import { API, Amplify, Auth } from 'aws-amplify';
import { useEffect, useState } from 'react';
import awsmobile from 'src/aws-exports';
import dummyUser from '../../../assets/dummyUser.jpg';
import verifiedTag from '../../../assets/verifiedTag.png';
import Gallery from '../../../assets/Gallery.png';
import trash from '../../../assets/trash.png';
import companyLogo from '../../../assets/companyLogo.png';
import AddFarm from '../../../components/modal/add-farm';
import ForgotPassword from '../../../components/modal/change-password';
import { useRouter } from 'next/navigation';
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
      createdAt
      updatedAt
      __typename
    }
  }
`;

interface UserDataProps {
  id?: string;
  name?: string;
  photo?: string | null;
  phone?: string | null;
  email: string;
  role: string | null;
  deleted?: boolean | null;
}
interface UserProps {
  getUser: UserDataProps;
}

const UserProfile = () => {
  const [spinner, showSpinner] = useState<boolean>(true);
  const [profile, setProfile] = useState<UserDataProps>();
  const [addOpenFarm, setAddOpenFarm] = useState<boolean>(false);
  const [openChangePassword, setOpenChangePassword] = useState<boolean>(false);
  const router = useRouter();
  // useEffect(() => {
  //     Amplify.configure(awsmobile)
  //     handleGetUser()
  // }, [])

  // const handleGetUser = async () => {
  //     try {
  //         showSpinner(true)
  //     let user: any = await Auth.currentAuthenticatedUser()
  //     const currentUser = await API.graphql<GraphQLQuery<UserProps>>({
  //         query: customGetUser,
  //         variables: {
  //             id: user?.username
  //         }
  //     })
  //     if(currentUser?.data?.getUser === null){
  //         window.location.href = "/"
  //     }
  //     setProfile({
  //         name: currentUser.data?.getUser?.name ? currentUser.data?.getUser?.name : '',
  //         photo: currentUser?.data?.getUser?.photo ? currentUser?.data?.getUser?.photo : '',
  //         email: currentUser?.data?.getUser?.email ? currentUser?.data?.getUser?.email :'',
  //         role: currentUser?.data?.getUser?.role ? currentUser?.data?.getUser?.role : null,
  //     })
  //     } catch (error) {
  //         console.log(error)
  //         window.location.href = "/"
  //     }finally{showSpinner(false)}

  // }

  // async function handleLogout() {
  //     try {
  //         await Auth.signOut()
  //         window.localStorage.clear()
  //         window.location.href = "/"
  //     } catch (error) {
  //         console.log(error)
  //     }
  // }

  const handleGoBack = () => {
    history.go(-1);
  };

  return (
    <section className="">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="card mt-3">
              <div className="card-body ">
                <div className="row py-5 px-5">
                  <div className="header-body profile_header">
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="col">
                        <h6 className="header-title mb-0">Seller Details</h6>
                      </div>
                      <div className="mb-2">
                        <div className="d-flex align-items-center">
                          <button
                            className="btn-internal-1  pb-1"
                            onClick={() => setOpenChangePassword(true)}
                          >
                            Update Password
                          </button>
                          <button
                            className="btn-add cursor-pointer"
                            type="button"
                            onClick={() => {
                              console.log('<<<<<<<<<<<<<<<<<<<<');
                              router.push('/app/edit-profile');
                            }}
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row py-0 px-5">
                  <div className="col-lg-2 col-md-3 d-none d-md-block">
                    <img
                      src={dummyUser.src}
                      className="user_profile_img"
                      alt="..."
                      data-aos="fade-up"
                      data-aos-delay="100"
                    />
                  </div>
                  <div className="col-12 col-md-6 col-lg-5">
                    <h5>Personal Details</h5>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-4">
                        <p className="tit-8">Product Name</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-2-a">
                          Rush Farms{' '}
                          <img
                            src={verifiedTag.src}
                            className="img-fluid"
                            alt="..."
                            data-aos="fade-up"
                            data-aos-delay="100"
                          />
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-4">
                        <p className="tit-8">Email ID</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-2-a">wyfive.socam.me</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-4">
                        <p className="tit-8">Position</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-2-a">Manager</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-4">
                        <p className="tit-8">Registered On</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-2-a">17th March, 2024</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-4">
                        <p className="tit-8">Identity Document</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-11">
                          <img
                            src={Gallery.src}
                            className="img-fluid"
                            alt="..."
                            data-aos="fade-up"
                            data-aos-delay="100"
                          />
                          Passport Front <br />
                          <img
                            src={Gallery.src}
                            className="img-fluid"
                            alt="..."
                            data-aos="fade-up"
                            data-aos-delay="100"
                          />
                          Passport Back{' '}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-6 col-lg-5 ps-2">
                    <h5>Business Details</h5>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Business Name</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-2-a">Test Company</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">USDA (FSA) Farm Number</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-2-a">123456789</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Registered Address</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-2-a">
                          New York-New York Hotel & Casino 3790,1red street, Las
                          Vegas,891091
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Type Of Business</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-2-a">Proprietorship</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Type of Industry</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-1">Corps dealer</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Business Email</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-1">test@yopmail.com</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Business Contact Number</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-1">+91 **********</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Company Website</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-1">www.testcompany.com</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row py-5 px-5">
                  <div className="col-md-12">
                    <div className="d-block">
                      <div className="">
                        <h4>About Company</h4>
                      </div>
                      <div className="px-4 profile_descp">
                        <p>
                          Lorem ipsum dolor sit amet, consectetur adipisicing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Ut enim ad minim veniam, quis
                          nostrud exercitation ullamco laboris nisi ut aliquip
                          ex ea commodo consequat. Duis aute irure dolor in
                          reprehenderit in voluptate velit esse cillum dolore eu
                          fugiat nulla pariatur. Excepteur sint occaecat
                          cupidatat non proident, sunt in culpa qui ofcia
                          deserunt mollit anim
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row py-5 px-5">
                  <h4 className="table-title1 mt-4">Company Logo</h4>
                  <div className="h-100  image-container1 d-flex rfq-details2">
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                  </div>
                  <h4 className="table-title1 mt-4">Company Registration Certificate</h4>
                  <div className="h-100  image-container1 d-flex rfq-details2">
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                  </div>
                  <h4 className="table-title1 mt-4">Company Images/Videos</h4>
                  <div className="h-100  image-container1 d-flex rfq-details2">
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                  </div>
                  <h4 className="table-title1 mt-4">Awards & Recognition</h4>
                  <div className="h-100  image-container1 d-flex rfq-details2">
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                  </div>
                  <h4 className="table-title1 mt-4">Additional Certificate</h4>
                  <div className="h-100  image-container1 d-flex rfq-details2">
                    <div className="d-block">
                      <img
                        className="company_profile_images"
                        src={companyLogo.src}
                        alt="product"
                      />
                    </div>
                  </div>
                </div>
                <div className="row py-5 px-5 mb-7">
                  <div className="col-md-12">
                    <div className="row">
                      <div className="col-lg-6 col-md-8">
                        <div className="d-flex justify-content-between">
                          <h4>Farms Details</h4>
                          <button
                            className="btn-internal-1 btn_internal_1a"
                            onClick={() => setAddOpenFarm(true)}
                          >
                            Add New Farm
                          </button>
                        </div>
                        <div className="d-flex align-items-center mt-2">
                          <div className="farm_details">
                            <div className="d-block">
                              <p className=" tit-1 mb-1">Farm 1</p>
                              <p className="farm_info tit-1 mb-1">
                                USDA (FSA) Farm Number
                              </p>
                              <p className=" tit-1 mb-0">
                                Address line 1, Address line 2, country, state,
                                city, Zipcode
                              </p>
                            </div>
                          </div>
                          <img src={trash.src} alt="trash" className="ms-2" />
                        </div>
                        <div className="d-flex align-items-center mt-2">
                          <div className="farm_details">
                            <div className="d-block">
                              <p className=" tit-1 mb-1">Farm 1</p>
                              <p className=" tit-1 mb-1">
                                USDA (FSA) Farm Number
                              </p>
                              <p className=" tit-1 mb-0">
                                Address line 1, Address line 2, country, state,
                                city, Zipcode
                              </p>
                            </div>
                          </div>
                          <img src={trash.src} alt="trash" className="ms-2" />
                        </div>
                        <div className="d-flex align-items-center mt-2">
                          <div className="farm_details">
                            <div className="d-block">
                              <p className="tit-1 mb-1">Farm 1</p>
                              <p className=" tit-1 mb-1">
                                USDA (FSA) Farm Number
                              </p>
                              <p className="tit-1 mb-0">
                                Address line 1, Address line 2, country, state,
                                city, Zipcode
                              </p>
                            </div>
                          </div>
                          <img src={trash.src} alt="trash" className="ms-2" />
                        </div>
                      </div>
                      <div className="col-lg-5 col-md-8 bank_info">
                        <div className="d-flex justify-content-between">
                          <h4>Bank Details</h4>
                          <button className="btn-internal-1">Update</button>
                        </div>
                        <div>
                          <div className="mt-2">
                            <label className="tit-1">Bank Name</label>
                            <input
                              type="text"
                              className="form-control"
                              value="HSBC Bank"
                            />
                          </div>
                          <div className="mt-2">
                            <label className="tit-1">Account Holder Name</label>
                            <input
                              type="text"
                              className="form-control"
                              value="Test Company"
                            />
                          </div>
                          <div className="mt-2">
                            <label className="tit-1">Account Number</label>
                            <input
                              type="text"
                              className="form-control"
                              value="HS000012345678"
                            />
                          </div>
                          <div className="mt-2">
                            <label className="tit-1">Routing Number</label>
                            <input
                              type="text"
                              className="form-control"
                              value="00014582769134452"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="col-md-1"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {addOpenFarm && <AddFarm onClose={() => setAddOpenFarm(false)} />}
      {openChangePassword && (
        <ForgotPassword onClose={() => setOpenChangePassword(false)} />
      )}
    </section>
  );
};

export default UserProfile;
