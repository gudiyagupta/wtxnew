'use client';
import { Spinner } from '@wtx/shared/ui';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { useQuery } from '@apollo/client';

// static imports
import dummyUser from '../../../assets/dummyUser.jpg';
import verifiedTag from '../../../assets/verifiedTag.png';
import Gallery from '../../../assets/Gallery.png';
import trash from '../../../assets/trash.png';
import companyLogo from '../../../assets/companyLogo.png';
import AddFarm from '../../../components/modal/add-farm';
import ForgotPassword from '../../../components/modal/change-password';
import { GET_USER_DETAILS } from '../../../graphql/queries/profile';

interface CompanyProps {
  emailid: string;
  fullname: string;
  identityDocument: string;
  position: string;
  registerdon: string;
}

interface BusinessProp {
  businessContactNumber: string | null;
  businessEmail: string | null;
  companyWebsite: string;
  name: string | null;
  registeredAddress: string | null;
  registeredNumber: string | null;
  typeOfBusiness: string;
  typeOfIndustry: string;
}
interface UserProps {
  aboutCompany: string | null;
}

const UserProfile = () => {
  const [spinner, showSpinner] = useState<boolean>(true);
  const [companyDetails, setCompanyDetails] = useState<CompanyProps>();
  const [businessDetails, setBusinessDetails] = useState<BusinessProp>();
  const [additionalCertificate, setAdditionalCertificate] = useState([]);
  const [comapniesLogo, setCompaniesLogo] = useState([]);
  const [registrationCertificate, setRegistartionCertificate] = useState([]);
  const [imagesVideos, setImagesVideos] = useState([]);
  const [awardsRecognition, setAwardsRecongnition] = useState([]);
  const [userInfo, setUserInfo] = useState<UserProps>();
  const [addOpenFarm, setAddOpenFarm] = useState<boolean>(false);
  const [farmDetails, setFarmDetails] = useState([])
  const [bankDetails, setBankDetails] = useState()

  const [openChangePassword, setOpenChangePassword] = useState<boolean>(false);
  const router = useRouter();
  const [currentSeller, setcurrentSeller] = useState<any>(null);

  useEffect(() => {
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setcurrentSeller(decoded);
    }
  }, []);

  const { data } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller?.userId,
    },
  });

  useEffect(() => {
    if (data) {
      handleGetUser();
    }
  }, [data]);

  const handleGetUser = async () => {
    showSpinner(true);
    try {
      const res = data?.getSellerDetailsById?.data[0];
      setCompanyDetails(res?.companyDetails);
      setBusinessDetails(res?.businessDetails);
      setUserInfo(res);
      setAdditionalCertificate(res?.additionalCertificates);
      setCompaniesLogo(res?.companyLogo);
      setRegistartionCertificate(res?.companyRegistrationCertificate);
      setImagesVideos(res?.companyImagesVideos);
      setAwardsRecongnition(res?.awardsAndRecognition);
      showSpinner(false);
    } catch (error) {
      console.log(error);
      // window.location.href = '/';
      showSpinner(false);
    } finally {
      showSpinner(false);
    }
  };

  console.log(data, 'data of the user');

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
                          {companyDetails?.fullname
                            ? companyDetails?.fullname
                            : 'N/A'}{' '}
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
                        <p className="tit-2-a">
                          {companyDetails?.emailid
                            ? companyDetails?.emailid
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-4">
                        <p className="tit-8">Position</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-2-a">
                          {companyDetails?.position
                            ? companyDetails?.position
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-4">
                        <p className="tit-8">Registered On</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-2-a">
                          {companyDetails?.registerdon
                            ? companyDetails?.registerdon
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-4">
                        <p className="tit-8">Identity Document</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        {/* when the data in the api available will dipslay it accrdingly */}
                        {/* <p className="tit-11">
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
                        </p> */}
                        {companyDetails?.identityDocument
                          ? companyDetails?.identityDocument
                          : 'N/A'}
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
                        <p className="tit-2-a">
                          {businessDetails?.name
                            ? businessDetails?.name
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">USDA (FSA) Farm Number</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        {/* static data */}
                        <p className="tit-2-a">123456789</p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Registered Address</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-2-a">
                          {businessDetails?.registeredAddress
                            ? businessDetails?.registeredAddress
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Type Of Business</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-2-a">
                          {businessDetails?.typeOfBusiness
                            ? businessDetails?.typeOfBusiness
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Type of Industry</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-1">
                          {businessDetails?.typeOfIndustry
                            ? businessDetails?.typeOfIndustry
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Business Email</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-1">
                          {businessDetails?.businessEmail
                            ? businessDetails?.businessEmail
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Business Contact Number</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-1">
                          {businessDetails?.businessContactNumber
                            ? businessDetails?.businessContactNumber
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6 col-lg-5">
                        <p className="tit-8">Company Website</p>
                      </div>
                      <div className="col-md-6 col-6 col-lg-6">
                        <p className="tit-1">
                          {businessDetails?.companyWebsite
                            ? businessDetails?.companyWebsite
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {userInfo?.aboutCompany ? (
                  <div className="row py-5 px-5">
                    <div className="col-md-12">
                      <div className="d-block">
                        <div className="">
                          <h4>About Company</h4>
                        </div>
                        <div className="px-4 profile_descp">
                          <p>{userInfo?.aboutCompany}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  ''
                )}
                <div className="row py-5 px-5">
                  {comapniesLogo?.length > 0 ? (
                    <>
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
                    </>
                  ) : (
                    ''
                  )}
                  {registrationCertificate?.length > 0 ? (
                    <>
                      <h4 className="table-title1 mt-4">
                        Company Registration Certificate
                      </h4>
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
                    </>
                  ) : (
                    ''
                  )}
                  {imagesVideos?.length > 0 ? (
                    <>
                      <h4 className="table-title1 mt-4">
                        Company Images/Videos
                      </h4>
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
                    </>
                  ) : (
                    ''
                  )}
                  {awardsRecognition?.length > 0 ? (
                    <>
                      <h4 className="table-title1 mt-4">
                        Awards & Recognition
                      </h4>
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
                    </>
                  ) : (
                    ''
                  )}
                  {additionalCertificate?.length > 0 ? (
                    <>
                      <h4 className="table-title1 mt-4">
                        Additional Certificate
                      </h4>
                      <div className="h-100  image-container1 d-flex rfq-details2">
                        <div className="d-block">
                          <img
                            className="company_profile_images"
                            src={companyLogo.src}
                            alt="product"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    ''
                  )}
                </div>
                 {/* static data */}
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
