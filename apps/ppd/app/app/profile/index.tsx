'use client';
// third party
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useQuery, useMutation } from '@apollo/client';
import Cookies from 'js-cookie';
// custom
import BankDetails from './bankdetails';
import AdditionalInfo from './AdditionalInfo';
import BusinessDetails from './BusinessDetails';
import BusinessDocuments from './BusinessDocuments';
import OnboardingWarning from './OnboardingWarning';
import PersonalDetails from './PersonalDetails';
import Reviews from './reviews';
import { Spinner } from '@wtx/shared/ui';
import { SELLER_URL } from 'apps/ppd/constants/env';
import {
  BankListModal,
  ButtonSpinner,
  PayXLoginModal,
} from 'apps/ppd/components';
import BankDetailsModal from 'apps/ppd/components/modal/BankDetailModal';
import {
  clearAllCookies,
  formatDate,
  getKycStatus,
  handleRequestKyc,
  KycStatus,
  MixpanelUserReset,
  slugify,
} from 'apps/ppd/utils';
// api
import {
  GET_USER_DATA,
  SWITCH_TO_SELLER_ACTION,
} from '../../../graphql/queries/index';
import { LOGOUTFCMTOEKN } from 'apps/ppd/graphql/mutation/auth';
import { REQUEST_KYC } from 'apps/ppd/graphql/mutation/shufti-pro';
import { GET_ONBOARDING_PROGRESS } from 'apps/ppd/graphql/queries/profile';
import ForgotPassword from 'apps/ppd/components/modal/forgot-password';
import RevokeConsentModal from 'apps/ppd/components/IntegrityTracker/revokeModal';
import { GDPR_DELETE_USER, LOGIN_PAYX_USER, VERIFY_PAYX_TOKEN } from 'apps/ppd/graphql/queries/gdpr';
import ManageAccountModal from 'apps/ppd/components/modal/gdpr/ManageAccountModal';
import DeleteAccountModal from 'apps/ppd/components/modal/gdpr/DeleteAccountModal';
import BankPayoutModal from 'apps/ppd/components/modal/selectbankmodal';

const ProfileControl = () => {
  // states
  const [onboardingPending, setOnboardingPending] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'reviews'>('profile');

  const [userId, setUserId] = useState<string | null>(null);
  const [addbankModal, setAddBankModal] = useState(false);
   const [openConsentModal, setOpenConsenrModal] = useState<boolean>(false);
  const [buyerToken, setbuyerToken] = useState('');
  const [payXButtonText, setPayXButtonText] = useState<string>('Link PayX');
  const [openPayXLoginModal, setOpenPayXLoginModal] = useState<boolean>(false);
  const [openPayXBankList, setOpenPayXBankList] = useState<boolean>(false);
  const [countriesList, setCountrieesList] = useState<any>([]);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [deleteAccount, setdeleteAccount] = useState(false);
  const [manageAccount, setManageAccount] = useState(false);
    const [payxloading, setpayxLoading] = useState(false);
  const [selectBankOption,setSelectBankOption]=useState(false)
  const [openplaid,setopenplaid]=useState(false)
  const [SignIn] = useMutation(LOGIN_PAYX_USER, {
    context: { clientName: 'payx' }, // Set the endpoint context
  });
  const [verifyAndLinkPayxAccount] = useMutation(VERIFY_PAYX_TOKEN);
  // api
  const [deleteFCMToken] = useMutation(LOGOUTFCMTOEKN);
  const [switchToSellerAction, { loading: switchToSellerLoading }] =
    useMutation(SWITCH_TO_SELLER_ACTION);
  const [RequestKYC] = useMutation(REQUEST_KYC);
   const [CreateGDPRDeleteRequest] = useMutation(GDPR_DELETE_USER, {
    context: { clientName: 'gdpr' },
  });

  // api - get user details
  const {
    data,
    loading,
    refetch: refetchUserDetails,
  } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
    errorPolicy: 'all',
    fetchPolicy: 'network-only',
  });

  // api - get onboarding progress
  const {
    data: onboardingProgressData,
    loading: onboardingProgressDataLoading,
  } = useQuery(GET_ONBOARDING_PROGRESS);

  const handleAddBankClick = () => {
    setSelectBankOption(true)
    // setAddBankModal(true); // Open the modal
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = Cookies.get('accessToken') || '';
      setUserId(Cookies.get('userId') ?? null);
      setbuyerToken(token);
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

  // function to handle switch to seller profile
  const handleSwitchToSellerProfile = async () => {
    const switchToSellerToast = toast.loading('switching to seller profile...');

    // api call - switch to seller
    const { data: response } = await switchToSellerAction();

    // handle response
    if (response?.switchToSellerProfile?.success === true) {
      // if generateAuthToken available
      if (response?.switchToSellerProfile?.generateAuthToken) {
        const generateAuthToken = response?.switchToSellerProfile?.generateAuthToken;
        // delete fcm token
        const id = Cookies.get('FcmTokenId');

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
     setOpenPayXLoginModal(true);
    // else setOpenPayXBankList(true);
    // if payxUserId - update payX

    //
  };

  // function to handle PayX Login success & open acc list
  const handledeleteAction = async () => {
    setIsLoading(true)
    try {
      const { data } = await CreateGDPRDeleteRequest({
        variables: {
          input: {
            userId: userId,
            userType: 'Ppd',
          },
        },
      });
      if (data?.createGDPRDeleteRequest?.success) {
        toast.success(data.createGDPRDeleteRequest.message);
        setdeleteAccount(false);
        setManageAccount(false);
        localStorage.clear();
        sessionStorage.clear();
        clearAllCookies();
        MixpanelUserReset();
        window.location.href="/login"
        setIsLoading(false)
      } else {
        toast.error(data?.createGDPRDeleteRequest?.message);
        setdeleteAccount(false);
        setManageAccount(false);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    }
    setIsLoading(false)
  };
    useEffect(() => {
    if (  data?.getUser?.data?.payxAccountId) {
      setPayXButtonText('Update PayX');
    }
  }, [  data?.getUser?.data]);
    const handleSuccessPayXLogin = async (values: any) => {
    setpayxLoading(true);

    try {
      const { data } = await SignIn({
        variables: {
          input: {
            email: values?.email,
            password: values?.password,
            grantType: 'PASSWORD',
            platformType: 'wtx',
            wtxUserId: userId,
            wtxJwtToken: buyerToken,
          },
        },
      });

      if (data?.signIn?.status === 'success') {
        toast.success(data?.signIn?.message);
            setOpenPayXLoginModal(false);

        // Call verifyAndLinkPayxAccount mutation
        try {
          const response = await verifyAndLinkPayxAccount({
            variables: {
              input: {
                token: data?.signIn?.token,
                refreshAccessToken: data?.signIn?.refreshToken,
                tokenExpiredIn: data?.signIn?.tokenExpiredIn,
                refreshTokenExpiresIn: data?.signIn?.refreshTokenExpiresIn,
              },
            },
          });

          if (response?.data?.verifyAndLinkPayxAccount?.success) {
            // toast.success(response?.data?.verifyAndLinkPayxAccount?.message);
              setOpenPayXLoginModal(false);
            refetchUserDetails();
          } else {
            toast.error(response?.data?.verifyAndLinkPayxAccount?.message);
          }
            setOpenPayXLoginModal(false);
          setpayxLoading(false);
        } catch (linkError: any) {
          console.error('PayX link error:', linkError);
          toast.error(linkError.message || 'Error linking PayX account');
            setOpenPayXLoginModal(false);
        }

        setpayxLoading(false);
      } else {
        toast.error(data?.signIn?.message);
        setpayxLoading(false);
          setOpenPayXLoginModal(false);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setpayxLoading(false);
    }
  };
  // function to handle success link account
  const handleLinkAccount = () => {
    setPayXButtonText('Update PayX');
    // toast.success('Bank account linked successfully');
    // setOpenPayXBankList(false);
  };

  useEffect(() => {
    if (
      onboardingProgressData &&
      onboardingProgressData?.getOnboardingProgress?.completedSteps !==
      onboardingProgressData?.getOnboardingProgress?.totalSteps
    ) {
      setOnboardingPending(true);
    }
  }, [onboardingProgressData]);

  return (
    <>
      {/* new code */}
      <Spinner show={loading || onboardingProgressDataLoading}>
        <section className="">
          <div className="container">
            <div className="row">
              <div className="col-12 col-md-12 col-lg-12">
                <div className="card mt-10">
                  <div className="card-body ">
                    <div className="container my-5">
                      {/* Tabs */}
                      <ul className="nav nav-tabs mb-4" role="tablist">
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
                            onClick={() => setActiveTab('profile')}
                            type="button"
                            role="tab"
                          >
                            Profile Details
                          </button>
                        </li>
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reviews')}
                            type="button"
                            role="tab"
                          >
                            Reviews
                          </button>
                        </li>
                      </ul>

                      {/* Profile Details Tab */}
                      {activeTab === 'profile' && (
                        <>
                          <div className="d-flex justify-content-between align-items-center align-items-baseline mb-4">
                            <h3 className="fw-bold">Profile Details</h3>
                            {/* profile buttons */}
                            <div className="btn-group gap-2">
                          {/* switch to seller button */}
                           {getKycStatus(data?.getUser?.data?.kyc) === false && (
                    <button
                      type="submit"
                      onClick={() => {
                        setManageAccount(true);
                      }}
                      className="btn_dark_blue"
                    >
                      Manage Account
                    </button>)}
                        {getKycStatus(data?.getUser?.data?.kyc) === false && data?.getUser?.data?.onboardedStatus && (
                        <button
                          className="btn_dark_blue"
                          onClick={() => {
                            setOpenConsenrModal(true);
                          }}
                        >
                          {data?.getUser?.data?.ssoConsent === true ? 'Revoke' : data?.getUser?.data?.ssoConsent === false ? 'Re-Grant' : data?.getUser?.data?.ssoConsent === null ? 'Grant' : ''} Consent
                        </button>
                        )}
                          <button
                            id="profile_btn"
                            className="btn_dark_blue"
                            onClick={() => handleSwitchToSellerProfile()}
                            disabled={switchToSellerLoading}
                          >
                            {switchToSellerLoading ? <ButtonSpinner /> : ''}{' '}
                            Switch To Seller Profile
                          </button>

                          {/* PayX */}
                          {/* {getKycStatus(data?.getUser?.data?.kyc) === false && data?.getUser?.data?.onboardedStatus && (
                          <button
                            className="btn_dark_blue"
                            onClick={handlePayXModal}
                          >
                            {payXButtonText}
                          </button>)} */}

                          {/* edit profile button */}
                          {/* <button
                            className="btn-edit edit-profile-btn d-block"
                            onClick={() => {
                              window.location.href = '/app/edit-profile';
                            }}
                          >
                            Edit Profile
                          </button> */}

                          {/* Edit Bank */}
                          {getKycStatus(data?.getUser?.data?.kyc) === false && (
                            <button
                              type="button"
                              onClick={handleAddBankClick}
                              className="btn_dark_blue"
                            >
                  
                                Bank Payouts
                            </button>
                          )}

                           {getKycStatus(data?.getUser?.data?.kyc) === false && data?.getUser?.data?.onboardedStatus && (
                            <button
                              type="button"
                              onClick={() => {
                                window.location.href = `/storefront/${slugify(data?.getUser?.data?.step1Data?.registeredBusinessName)}`
                              }}
                              className="btn_dark_blue"
                            >
                              View Storefront
                            </button>
                          )}

                          {/* Update Password */}
                          <button
                            className="btn_dark_blue"
                            onClick={() => setForgotPasswordOpen(true)}
                          >
                            Update Password
                          </button>
                        </div>
                      </div>

                      {/* personal details  */}
                      <PersonalDetails
                        onboardStatus={data?.getUser?.data?.onboardedStatus}
                        userImage={data?.getUser?.data?.image}
                        fullName={data?.getUser?.data?.fullName}
                        email={data?.getUser?.data?.email}
                        registeredOn={formatDate(
                          data?.getUser?.data?.createdAt
                        )}
                        kycStatus={KycStatus(data?.getUser?.data?.kyc?.status)}
                        handleVerifyProfile={() => {
                          handleRequestKyc(RequestKYC);
                        }}
                      />

                          {/* onboarding warning */}
                          {onboardingPending && <OnboardingWarning />}

                          {/* business details */}
                          {onboardingProgressData?.getOnboardingProgress
                            ?.step1Data && (
                              <BusinessDetails
                                details={
                                  onboardingProgressData?.getOnboardingProgress
                                    ?.step1Data
                                }
                                handleEditDetails={() => {
                                  window.location.href = `/app/profile/edit?details=business-info`;
                                }}
                              />)}
                          {/* additional details */}
                          {onboardingProgressData?.getOnboardingProgress
                            ?.step2Data && (
                              <AdditionalInfo
                                details={
                                  onboardingProgressData?.getOnboardingProgress
                                    ?.step2Data
                                }
                                handleEditDetails={() => {
                                  window.location.href = `/app/profile/edit?details=business-profile`;
                                }}
                              />)}
                          {/* business documents */}
                          {onboardingProgressData?.getOnboardingProgress
                            ?.step3Data && (
                              <BusinessDocuments
                                details={
                                  onboardingProgressData?.getOnboardingProgress
                                    ?.step3Data
                                }
                                handleEditDetails={() => {
                                  window.location.href = `/app/profile/edit?details=business-documents`;
                                }}
                              />)}
                        </>
                      )}

                      {/* Reviews Tab */}
                      {activeTab === 'reviews' && (
                        <Reviews
                          averageRating={data?.getUser?.data?.averageRating}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </Spinner>

      {/* old code - remove once new changes are verified */}
      {/* <>
      <div className="mt-10 me-5 d-flex justify-content-between">
        <AdminPageHeader name="Profile Details" />
        <div className="d-flex">
          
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
         
          <button
            id="profile_btn"
            onClick={handlePayXModal}
            className="btn-edit edit-profile-btn d-block"
            style={{ background: '#183B59' }}
          >
            {payXButtonText}
          </button>
         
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
              {data?.getUser?.data?.isAccountAdded ? 'Edit Bank' : 'Add bank'}
            </button>
          )}
        </div>
      </div>
      <div className="table-tabs rounded profile mt-3 mx-5 ">
        <div className="position-relative w-100">
          <Tabs options={options} updateState={updateOptions} />
        </div>

        {options[0]?.status && (
          <div className="mt-7 d-flex flex-row-reverse">
            <div className="container table-list">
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
                            <p className="tit-7 text-break text-md-nowrap">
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
                      <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Password</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">*******</p>
                        </div>
                      </div>
                    </div>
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
                            <p className="tit-7 text-break text-md-nowrap">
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
                                <p className="tit-7 text-break text-md-nowrap">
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
                            <p className="tit-7 text-break text-md-nowrap">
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
                              {data?.getUser?.data?.serviceProvidedIn?.map(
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
        
        {options[3]?.status && (
          <Reviews averageRating={data?.getUser?.data?.averageRating} />
        )}
      </div>
      </> */}

      {/* payX login */}
      {openPayXLoginModal && (
         <PayXLoginModal
            handleClose={() => setOpenPayXLoginModal(false)}
            handleSuccess={handleSuccessPayXLogin}
            payxloading={payxloading}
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
          onClose={() => setAddBankModal(false)}
          countriesList={countriesList}
          isAccountAdded={data?.getUser?.data?.isAccountAdded}
          refetchUserDetails={refetchUserDetails}
        />
      )}
        <RevokeConsentModal
        show={openConsentModal}
        sellerDetails={data?.getUser?.data}
        onClose={() => {
          setOpenConsenrModal(false);
        }}
      />
      {
        selectBankOption &&
        <BankPayoutModal
         onClose={() => setSelectBankOption(false)}
         UserData={data?.getUser?.data}
         setAddBankModal={setAddBankModal}
         setopenplaid={setopenplaid}
        />
      }
        {manageAccount && (
          <ManageAccountModal
            successHandler={() => setdeleteAccount(true)}
            requestHandler={() => (window.location.href = '/app/data-request')}
            handleClose={() => setManageAccount(false)}

          />
        )}
        <DeleteAccountModal
          show={deleteAccount}
          onClose={() => {
            setdeleteAccount(false);
            setManageAccount(false);
          }}
          isloading={isLoading}
          onConfirmDelete={() => {
            handledeleteAction();
          }}
        />
{ openplaid &&
 < BankDetails
   onClose={() => setopenplaid(false)}
 />
}
      {forgotPasswordOpen && (
        <ForgotPassword
          email={data?.getUser?.data?.email}
          onClose={() => setForgotPasswordOpen(false)}
        />
      )}
    </>
  );
};

export default ProfileControl;
