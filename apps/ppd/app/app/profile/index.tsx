'use client';

import { AdminPageHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useQuery, useMutation } from '@apollo/client';
import Cookies from 'js-cookie';
// Static imports
import Tabs from '../../../components/tabs';
import Files from './files';
import BankDetails from './bankdetails';
import { SELLER_URL } from 'apps/ppd/constants/env';
// api
import {
  GET_USER_DATA,
  SWITCH_TO_SELLER_ACTION,
} from '../../../graphql/queries/index';
import { LOGOUTFCMTOEKN } from 'apps/ppd/graphql/mutation/auth';
import { getKycStatus, handleRequestKyc, KycStatus } from 'apps/ppd/utils';
import { REQUEST_KYC } from 'apps/ppd/graphql/mutation/shufti-pro';
import { BankListModal, PayXLoginModal } from 'apps/ppd/components';
import Reviews from './reviews';
import BankDetailsModal from 'apps/ppd/components/modal/BankDetailModal';
import { GET_BANK_ACCOUNT_DETAIL } from 'apps/ppd/graphql/queries/disputes';

const ProfileControl = () => {
  const router = useRouter();
  // api
  const [deleteFCMToken] = useMutation(LOGOUTFCMTOEKN);
  const [switchToSellerAction, { loading: switchToSellerLoading }] =
    useMutation(SWITCH_TO_SELLER_ACTION);
  const [RequestKYC] = useMutation(REQUEST_KYC);
  const [userId, setUserId] = useState<string | null>(null);
  const [addbankModal, setAddBankModal] = useState(false);
  const [options, setOptions] = useState([
    {
      name: 'Personal Details',
      status: true,
    },
    {
      name: 'Professional Details',
      status: false,
    },
    {
      name: 'Media Files',
      status: false,
    },
    // {
    //   name: 'Bank Details',
    //   status: false,
    // },
    {
      name: 'Reviews',
      status: false,
    },
  ]);

  const [payXButtonText, setPayXButtonText] = useState<string>('Link PayX');
  const [openPayXLoginModal, setOpenPayXLoginModal] = useState<boolean>(false);
  const [openPayXBankList, setOpenPayXBankList] = useState<boolean>(false);
  const [Notes, setNotes] = useState('');
  const [countriesList, setCountrieesList] = useState<any>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const handleAddBankClick = () => {
    setModalLoading(true); // Show loader immediately
    setAddBankModal(true); // Open the modal

    setTimeout(() => {
      setModalLoading(false); // After 1 second, hide loader
    }, 1000);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserId(window.localStorage.getItem('userId'));
    }
  }, []);
  useEffect(() => {
    // Get list of countries and states logic start here
    const requestOptions: any = {
      method: 'GET',
      redirect: 'follow',
    };

    fetch(
      'https://countriesnow.space/api/v0.1/countries/states',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        const mappedCountries = result?.data?.map((country: any) => ({
          name: country.name,
          label: country.name,
        }));
        setCountrieesList(mappedCountries);
      })
      .catch((error) => console.log('error', error));
    // Get list of countries and states logic end here
  }, []);

  const { data, loading, error } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
    errorPolicy: 'all',
  });
  const { data: BankDetailData } = useQuery(GET_BANK_ACCOUNT_DETAIL, {});
  const AccountData = BankDetailData?.getBankAccount?.data;
  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  // function to handle switch to seller profile
  const handleSwitchToSellerProfile = async () => {
    const switchToSellerToast = toast.loading('switching to seller profile...');

    // api call - switch to seller
    const { data: response } = await switchToSellerAction();

    // handle response
    if (response?.switchToSellerProfile?.success === true) {
      // if generateAuthToken available
      if (response?.switchToSellerProfile?.generateAuthToken) {
        const generateAuthToken =
          response?.switchToSellerProfile?.generateAuthToken;

        // delete fcm token
        const id = localStorage.getItem('FcmTokenId');

        await deleteFCMToken({
          variables: {
            deleteUserDeviceId: id,
          },
        });

        // clear cookies & localstorage
        window.localStorage.clear();
        Cookies.remove('accessToken');
        Cookies.remove('googtrans');

        toast.success('Redirecting to Seller', {
          id: switchToSellerToast,
        });

        // redirect to seller panel
        setTimeout(() => {
          window.location.href = `${SELLER_URL}/switch-to-seller/${generateAuthToken}`;
        }, 2000);
      } else {
        toast.error('authtoken not available');
      }
    } else {
      toast.error(response?.switchToSellerProfile?.message, {
        id: switchToSellerToast,
      });
    }
  };

  // function to handle which payX modal to open
  const handlePayXModal = () => {
    // if payxUserId null - login to payX
    if (payXButtonText === 'Link PayX') setOpenPayXLoginModal(true);
    else setOpenPayXBankList(true);
    // if payxUserId - update payX

    //
  };

  // function to handle PayX Login success & open acc list
  const handleSuccessPayXLogin = () => {
    setOpenPayXLoginModal(false);
    toast.success('Logged in successfully');
    setTimeout(() => {
      setOpenPayXBankList(true);
    }, 1000);
  };

  // function to handle success link account
  const handleLinkAccount = () => {
    setPayXButtonText('Update PayX');
    toast.success('Bank account linked successfully');
    setOpenPayXBankList(false);
  };

  return (
    <>
      <div className="mt-10 me-5 d-flex justify-content-between">
        <AdminPageHeader name="Profile Details" />
        <div className="d-flex">
          {/* switch to seller button */}
          <button
            id="profile_btn"
            onClick={() => handleSwitchToSellerProfile()}
            className="btn-edit edit-profile-btn d-block"
            style={{ background: '#183B59' }}
            disabled={switchToSellerLoading}
          >
            {switchToSellerLoading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm loader-btn"
                  role="status"
                  aria-hidden="true"
                >
                  {' '}
                </span>
              </>
            ) : (
              ''
            )}{' '}
            Switch To Seller Profile
          </button>
          {/* link payX */}
          <button
            id="profile_btn"
            onClick={handlePayXModal}
            className="btn-edit edit-profile-btn d-block"
            style={{ background: '#183B59' }}
          >
            {payXButtonText}
          </button>
          {/* edit profile button */}
          <button
            id="profile_btn"
            onClick={() => router.push('/app/edit-profile')}
            className="btn-edit edit-profile-btn d-block"
            style={{ background: '#183B59' }}
          >
            Edit Profile
          </button>
          {getKycStatus(data?.getUser?.data?.kyc) === false && (
            <button
              id="profile_btn"
              type="submit"
              onClick={handleAddBankClick}
              className="btn-edit edit-profile-btn d-block"
              style={{ background: '#183B59' }}
            >
              {AccountData?.country ? 'Edit Bank' : 'Add bank'}
            </button>
          )}
        </div>
      </div>
      <div className="table-tabs rounded profile mt-3 mx-5">
        <div className="position-relative w-100">
          <Tabs options={options} updateState={updateOptions} />
        </div>

        {options[0]?.status && (
          <div className="mt-7 d-flex flex-row-reverse">
            <div className="container table-list">
              {/* <h2 className="table-title1 mt-2">Details</h2> */}
              <div className="container">
                <div className="row">
                  <div className="col-lg-4">
                    <div className="w-100">
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Full Name</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              {data?.getUser?.data?.fullName}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center   info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Email Address</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              {data?.getUser?.data?.email}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center   info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Phone Number</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              {data?.getUser?.data?.phone}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center   info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Country</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              {data?.getUser?.data?.country}
                            </p>
                          </div>
                        </div>
                      </div>
                      {/* <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Password</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">*******</p>
                        </div>
                      </div>
                    </div> */}
                    </div>
                  </div>
                </div>
              </div>

              <h2 className="table-title1 mt-7">
                Company Representative Information
              </h2>
              <div className="container mb-10">
                <div className="row">
                  <div className="col-lg-6">
                    <div className="w-100">
                      <div className="d-flex align-items-center info-item1 ">
                        <div className="row w-100 mt-3">
                          <div className="col-6">
                            <p className="tit-8">Position</p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {
                                data?.getUser?.data?.representativeInformation
                                  ?.position
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-6">
                            <p className="tit-8">Business Email Address</p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {
                                data?.getUser?.data?.representativeInformation
                                  ?.email
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-6">
                            <p className="tit-8">Identity Document Number</p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {
                                data?.getUser?.data?.representativeInformation
                                  ?.identityDocumentNo
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <h2 className="table-title1 mt-7">KYB Status</h2>
              <div className="container mb-10">
                <div className="row">
                  <div className="col-lg-6">
                    <div className="w-100">
                      <div className="d-flex align-items-center info-item1 ">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">KYB Status</p>
                          </div>
                          <div className="col-4">
                            <p className="tit-7 mt-2">
                              {KycStatus(data?.getUser?.data?.kyc?.status)}
                            </p>
                          </div>
                          {getKycStatus(data?.getUser?.data?.kyc) && (
                            <div className="col-4">
                              <button
                                className="btn-filled width-100px"
                                onClick={() => {
                                  handleRequestKyc(RequestKYC);
                                }}
                              >
                                Verify Profile
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {data?.getUser?.data?.aboutYouInformation?.email && (
                <>
                  <h2 className="table-title1 mt-7">Your Information</h2>
                  <div className="container mb-10">
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="w-100">
                          <div className="d-flex align-items-center info-item1 ">
                            <div className="row w-100 mt-3">
                              <div className="col-6">
                                <p className="tit-8">Position</p>
                              </div>
                              <div className="col-6">
                                <p className="tit-7">
                                  {
                                    data?.getUser?.data?.aboutYouInformation
                                      ?.position
                                  }
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100 mt-3">
                              <div className="col-6">
                                <p className="tit-8">Business Email Address</p>
                              </div>
                              <div className="col-6">
                                <p className="tit-7">
                                  {
                                    data?.getUser?.data?.aboutYouInformation
                                      ?.email
                                  }
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100 mt-3">
                              <div className="col-6">
                                <p className="tit-8">
                                  Identity Document Number
                                </p>
                              </div>
                              <div className="col-6">
                                <p className="tit-7">
                                  {
                                    data?.getUser?.data?.aboutYouInformation
                                      ?.identityDocumentNo
                                  }
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        {options[1]?.status && (
          <div className="mt-7">
            <div className="container table-list">
              <h2 className="table-title1 mt-2">Business Information</h2>
              <div className="container">
                <div className="row">
                  <div className="col-lg-12">
                    <div className="w-100">
                      <div className="d-flex align-items-center   info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Business Association Number</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              {data?.getUser?.data?.businessAssociationNumber}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center  info-item1 ">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Type of Business</p>
                          </div>
                          <div className="col-5">
                            <p className="tit-7">
                              {
                                data?.getUser?.data
                                  ?.additionalBusinessInformation
                                  ?.typeOfBusiness
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center   info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Type of Industry</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              {
                                data?.getUser?.data
                                  ?.additionalBusinessInformation
                                  ?.typeOfIndustry
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center  info-item1 ">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Business Email ID</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              {
                                data?.getUser?.data
                                  ?.additionalBusinessInformation
                                  ?.businessEmailId
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center   info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Business Phone</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              {
                                data?.getUser?.data
                                  ?.additionalBusinessInformation?.businessPhone
                              }
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center  info-item1 ">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Company Website</p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {
                                data?.getUser?.data
                                  ?.additionalBusinessInformation
                                  ?.companyWebsite
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                      {/* <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Additional Certificate</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {' '}
                            {data?.getUser?.data?.additionalBusinessInformation?.additionalCertificate?.map(
                              (certificate: string) => certificate
                            )}
                            <br />
                            (Certificate Number :{' '}
                            {data?.getUser?.data?.additionalBusinessInformation?.certificateNo?.map(
                              (certificateNo: string) => certificateNo
                            )}
                            )
                          </p>
                        </div>
                      </div>
                    </div> */}

                      <div className="d-flex align-items-center   info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">About Company</p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {
                                data?.getUser?.data
                                  ?.additionalBusinessInformation?.aboutCompany
                              }
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center mb-7  info-item1">
                        <div className="row w-100 mt-3">
                          <div className="col-4">
                            <p className="tit-8">Services Provided In </p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {data?.getUser?.data?.serviceProvidedIn.map(
                                (item: any, idx: number) => (
                                  <span key={idx} className="">
                                    {item}{' '}
                                    {data?.getUser?.data?.serviceProvidedIn
                                      .length ===
                                    idx + 1
                                      ? ''
                                      : ','}{' '}
                                  </span>
                                )
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <h2 className="table-title1 mt-4">Registration Information</h2>
              <div className="container">
                <div className="row">
                  <div className="col-lg-6">
                    <div className="w-100">
                      <div className="d-flex align-items-center  mt-3 info-item1">
                        <div className="row w-100">
                          <div className="col-6">
                            <p className="tit-8">Registered Business Name</p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {' '}
                              {
                                data?.getUser?.data?.registrationInformation
                                  ?.businessName
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center  mt-3 info-item1">
                        <div className="row w-100">
                          <div className="col-6">
                            <p className="tit-8">Registered Business Address</p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {
                                data?.getUser?.data?.registrationInformation
                                  ?.street
                              }
                              ,{' '}
                              {
                                data?.getUser?.data?.registrationInformation
                                  ?.city
                              }
                              ,{' '}
                              {
                                data?.getUser?.data?.registrationInformation
                                  ?.state
                              }
                              ,{' '}
                              {
                                data?.getUser?.data?.registrationInformation
                                  ?.country
                              }
                              ,{' '}
                              {
                                data?.getUser?.data?.registrationInformation
                                  ?.zipcode
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center mt-3 info-item1">
                        <div className="row w-100">
                          <div className="col-6">
                            <p className="tit-8">
                              Business Registration Number
                            </p>
                          </div>
                          <div className="col-6">
                            <p className="tit-7">
                              {
                                data?.getUser?.data?.registrationInformation
                                  ?.businessRegistrationNo
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {data?.getUser?.data?.taxInformation?.vatGstApplicable !==
                'NO' && (
                <>
                  <h2 className="table-title1 mt-4">Tax Information</h2>
                  <div className="container">
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="w-100">
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100">
                              <div className="col-6">
                                <p className="tit-8">
                                  VAT/GST Registration Number
                                </p>
                              </div>
                              <div className="col-6">
                                <p className="tit-7">
                                  {
                                    data?.getUser?.data?.taxInformation
                                      ?.vatGstRegistrationNo
                                  }
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        {options[2]?.status && (
          <Files data={data?.getUser?.data} loading={loading} error={error} />
        )}
        {/* {options[3]?.status && <BankDetails />} */}
        {options[4]?.status && (
          <Reviews averageRating={data?.getUser?.data?.averageRating} />
        )}
        {/* payX login */}
        {openPayXLoginModal && (
          <PayXLoginModal
            handleSuccess={handleSuccessPayXLogin}
            handleClose={() => setOpenPayXLoginModal(false)}
          />
        )}

        {/* payX bank-list */}
        {openPayXBankList && (
          <BankListModal
            banks={[]}
            btnText="Link Bank Account"
            handleLinkAccount={handleLinkAccount}
            onClose={() => setOpenPayXBankList(false)}
          />
        )}
        {addbankModal && (
          <BankDetailsModal
            modalLoading={modalLoading}
            onClose={() => setAddBankModal(false)}
            countriesList={countriesList}
            notes={Notes}
            setnotes={setNotes}
            AccounData={AccountData}
          />
        )}
      </div>
    </>
  );
};

export default ProfileControl;
