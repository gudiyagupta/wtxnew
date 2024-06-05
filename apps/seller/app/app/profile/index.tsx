'use client';
import { Spinner } from '@wtx/shared/ui';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';

// static imports
import dummyUser from '../../../assets/dummyUser.jpg';
import verifiedTag from '../../../assets/verifiedTag.png';
import trash from '../../../assets/trash.png';
import AddSellerFarm from '../../../components/modal/addProfileLocation';
import ForgotPassword from '../../../components/modal/change-password';
import {
  GET_USER_DETAILS,
  GET_SELLER_FARM_DETAIL,
  DELETE_SELLER_FARM,
} from '../../../graphql/queries/profile';
import moment from 'moment';
import toast from 'react-hot-toast';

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
  const router = useRouter();
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [companyDetails, setCompanyDetails] = useState<CompanyProps>();
  const [userInfo, setUserInfo] = useState<UserProps>();
  const [addOpenFarm, setAddOpenFarm] = useState<boolean>(false);
  const [openChangePassword, setOpenChangePassword] = useState<boolean>(false);

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);
  const [deleteFarmDetails] = useMutation(DELETE_SELLER_FARM);

  const { loading, data } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller,
    },
  });
  const { loading: farmLoading, data: sellerFarmDetail } = useQuery(
    GET_SELLER_FARM_DETAIL,
    {
      variables: {
        sellerId: currentSeller,
      },
    }
  );
  const SellerDetail = data?.getSellerDetailsById?.data[0];
  const FarmDetail = sellerFarmDetail?.getFarmDetails?.data;
  const deleteFarm = async (FarmId: any) => {
    try {
      const { data } = await deleteFarmDetails({
        variables: {
          farmId: FarmId,
        },
      });
      if (data?.deleteFarmDetails?.success) {
        toast.success(data?.deleteFarmDetails?.message);
        setTimeout(() => {
          window.location.reload();
        }, 100);
      } else {
        toast.error(data?.deleteFarmDetails?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };

  return (
    <Spinner show={loading || farmLoading}>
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
                          <p className="tit-8">Full Name</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-6">
                          <p className="tit-2-a">
                            {SellerDetail?.fullName || 'N/A'}
                            <img
                              src={verifiedTag.src}
                              className="img-fluid ms-2"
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
                            {SellerDetail?.email || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-4">
                          <p className="tit-8">Position</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-6">
                          <p className="tit-2-a">
                            {SellerDetail?.representativeInformation
                              ?.position || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-4">
                          <p className="tit-8">Registered On</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-6">
                          <p className="tit-2-a">
                            {moment(SellerDetail?.createdAt)
                              .local()
                              .format('D-MMM-YY, HH:mm')
                              .toString() || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-4">
                          <p className="tit-8">Identity Number</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-6">
                          {SellerDetail?.representativeInformation
                            ?.identityDocumentNo || 'N/A'}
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
                            {SellerDetail?.businessName || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">USDA (FSA) Farm Number</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-5">
                          {SellerDetail?.usdaNumber || 'N/A'}
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">Registered Address</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-2-a">
                            {SellerDetail?.registrationInformation?.street},
                            {SellerDetail?.registrationInformation?.city},
                            {SellerDetail?.registrationInformation?.state},
                            {SellerDetail?.registrationInformation?.country},
                            {SellerDetail?.registrationInformation?.zipcode}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">Type Of Business</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-2-a">
                            {SellerDetail?.additionalBusinessInformation
                              ?.typeOfBusiness || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">Type of Industry</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-1">
                            {SellerDetail?.additionalBusinessInformation
                              ?.typeOfIndustry || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">Business Email</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-1">
                            {SellerDetail?.additionalBusinessInformation
                              ?.businessEmailId || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">Business Contact Number</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-1">
                            {SellerDetail?.additionalBusinessInformation
                              ?.businessPhone || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">Company Website</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-6">
                          <p className="tit-1">
                            {SellerDetail?.additionalBusinessInformation
                              ?.companyWebsite || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  {SellerDetail?.additionalBusinessInformation
                    ?.aboutCompany && (
                    <div className="row py-5 px-5">
                      <div className="col-md-12">
                        <div className="d-block">
                          <div className="">
                            <h4>About Company</h4>
                          </div>
                          <div className="px-4 profile_descp">
                            <p>
                              {' '}
                              {SellerDetail?.additionalBusinessInformation
                                ?.aboutCompany || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="row py-5 px-5">
                    {SellerDetail?.images?.[0]?.url && (
                      <>
                        <h4 className="table-title1 mt-4">Company Logo</h4>
                        <div className="h-100  image-container1 d-flex rfq-details2">
                          <div className="d-block">
                            <img
                              className="company_profile_images"
                              src={SellerDetail?.images?.[0]?.url}
                              alt={SellerDetail?.images?.[0]?.desc}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {SellerDetail?.images?.[1]?.url && (
                      <>
                        <h4 className="table-title1 mt-4">
                          Company Registration Certificate
                        </h4>
                        <div className="h-100  image-container1 d-flex rfq-details2">
                          <div className="d-block">
                            <img
                              className="company_profile_images"
                              src={SellerDetail?.images?.[1]?.url}
                              alt={SellerDetail?.images?.[1]?.desc}
                            />
                          </div>
                        </div>
                      </>
                    )}
                    {SellerDetail?.images?.[2]?.url && (
                      <>
                        <h4 className="table-title1 mt-4">
                          Company Images/Videos
                        </h4>
                        <div className="h-100  image-container1 d-flex rfq-details2">
                          <div className="d-block">
                            <img
                              className="company_profile_images"
                              src={SellerDetail?.images?.[2]?.url}
                              alt={SellerDetail?.images?.[2]?.desc}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {SellerDetail?.images?.[3]?.url && (
                      <>
                        <>
                          <h4 className="table-title1 mt-4">
                            Awards & Recognition
                          </h4>
                          <div className="h-100  image-container1 d-flex rfq-details2">
                            <div className="d-block">
                              <img
                                className="company_profile_images"
                                src={SellerDetail?.images?.[3]?.url}
                                alt={SellerDetail?.images?.[3]?.desc}
                              />
                            </div>
                          </div>
                        </>
                      </>
                    )}
                    {SellerDetail?.documents?.[0]?.url && (
                      <>
                        <>
                          <h4 className="table-title1 mt-4">
                            Additional Certificate
                          </h4>
                          <div className="h-100  image-container1 d-flex rfq-details2">
                            <div className="d-block">
                              <img
                                className="company_profile_images"
                                src={SellerDetail?.documents?.[0]?.url}
                                alt={SellerDetail?.documents?.[0]?.desc}
                              />
                            </div>
                          </div>
                        </>
                      </>
                    )}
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
                          {FarmDetail?.length > 0 ? (
                            FarmDetail?.map((item: any, index: any) => {
                              return (
                                <>
                                  <div
                                    className="d-flex align-items-center mt-2"
                                    key={index}
                                  >
                                    <div className="farm_details">
                                      <div className="d-block">
                                        <p className=" tit-1 mb-1">
                                          {item?.farmName}
                                        </p>
                                        <p className="farm_info tit-1 mb-1">
                                          {item?.farmNumber}
                                        </p>
                                        <p className=" tit-1 mb-0">
                                          {item?.location?.addressLine1} ,
                                          {item?.location?.addressLine2},
                                          {item?.location?.country},
                                          {item?.location?.state},
                                          {item?.location?.city},
                                          {item?.location?.zipCode}
                                        </p>
                                      </div>
                                    </div>
                                    <div onClick={() => deleteFarm(item?.id)}>
                                      <img
                                        src={trash.src}
                                        alt="trash"
                                        className="ms-2"
                                      />
                                    </div>
                                  </div>
                                </>
                              );
                            })
                          ) : (
                            <div className="d-flex align-items-center justify-content-center py-10">
                              <p className="f-16">No Farm To Display</p>
                            </div>
                          )}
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
                              <label className="tit-1">
                                Account Holder Name
                              </label>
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
        {addOpenFarm && <AddSellerFarm onClose={() => setAddOpenFarm(false)} />}
        {openChangePassword && (
          <ForgotPassword
            onClose={() => setOpenChangePassword(false)}
            email={SellerDetail?.email}
          />
        )}
      </section>
    </Spinner>
  );
};

export default UserProfile;
