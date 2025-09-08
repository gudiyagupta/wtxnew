'use client';
import { Spinner } from '@wtx/shared/ui';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';
import verifiedTag from '../../../assets/verifiedTag.png';
import Modal from 'react-bootstrap/Modal';
import { usePlaidLink } from 'react-plaid-link';
import Cookies from 'js-cookie';
// custom
import AddSellerFarm from '../../../components/modal/addProfileLocation';
import ForgotPassword from '../../../components/modal/change-password';
import {
  GET_USER_DETAILS,
  GET_SELLER_FARM_DETAIL,
  DELETE_SELLER_FARM,
  UPDATE_BANK_DETAILS,
  GET_ONBOARDING_PROGRESS,
} from '../../../graphql/queries/profile';
import {
  clearAllCookies,
  formatDate,
  formattedAddress,
  getKycStatus,
  handleRequestKyc,
  KycStatus,
} from 'apps/seller/utils/functions';
import BankListModal from 'apps/seller/components/modal/BankListModal';
import { STORE_PLAID_CREDS } from 'apps/seller/graphql/mutation/plaid';
import {
  FETCH_PLAID_DETAILS,
  GET_LINK_TOKEN,
} from 'apps/seller/graphql/queries/plaid';
import { SWITCH_TO_PPD_ACTION } from 'apps/seller/graphql/mutation';
import { LOGOUTFCMTOEKN } from 'apps/seller/graphql/queries';
import { PPD_URL } from 'apps/seller/constants/env';
import { REQUEST_KYC } from 'apps/seller/graphql/mutation/shufti-pro';
import { ButtonSpinner, PayXLoginModal } from 'apps/seller/components';
import BankDetailsModal from 'apps/seller/components/modal/BankDetailModal';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import PersonalDetails from './PersonalDetails';
import BusinessDetails from './BusinessDetails';
import OnboardingWarning from './OnboardingWarning';
import BusinessDocuments from './BusinessDocuments';
import AdditionalInfo from './AdditionalInfo';
import FarmDetails from './FarmDetails';
import RevokeConsentModal from 'apps/seller/components/integrityTracker/revokeModal';
import DeleteAccountModal from 'apps/seller/components/modal/gdpr/DeleteAccountModal';
import ManageAccountModal from 'apps/seller/components/modal/gdpr/ManageAccountModal';
import { GDPR_DELETE_USER } from 'apps/seller/graphql/queries/gdpr';
import { MixpanelUserReset } from 'apps/seller/utils';

const UserProfile = () => {
  const router = useRouter();
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [openChangePassword, setOpenChangePassword] = useState<boolean>(false);
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
  const [addbankModal, setAddBankModal] = useState(false);
  const [deleteAccount, setdeleteAccount] = useState(false);
  const [canEditBankDetails, setCanEditBankDetails] = useState<boolean>(false);
  const [bankDetailsData, setBankDetailsData] = useState<any>({
    accountHolderName: '',
    accountNumber: '',
    bankName: '',
  });
  const [showKybPopup, setShowKybPopup] = useState(false);
  const [payxAccountId, setPayxAccountId] = useState<any>(null);
  const [openPayXLoginModal, setOpenPayXLoginModal] = useState<boolean>(false);
  const [openPayXBankList, setOpenPayXBankList] = useState<boolean>(false);
  const [onboardingPending, setOnboardingPending] = useState<boolean>(false);
  const [openConsentModal, setOpenConsenrModal] = useState<boolean>(false);

  // api
  const [deleteFCMToken] = useMutation(LOGOUTFCMTOEKN);
   const [CreateGDPRDeleteRequest] = useMutation(GDPR_DELETE_USER, {
    context: { clientName: 'gdpr' },
  });
  const [switchToPPDAction, { loading: switchToPpdLoading }] =
    useMutation(SWITCH_TO_PPD_ACTION);
  const [RequestKYC] = useMutation(REQUEST_KYC);
  const {
    data: onboardingProgressData,
    loading: onboardingProgressDataLoading,
  } = useQuery(GET_ONBOARDING_PROGRESS, {
    fetchPolicy: 'network-only',
  });

  // store plaid creds
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  useEffect(() => {
    if (
      onboardingProgressData &&
      onboardingProgressData?.getOnboardingProgress?.completedSteps !==
      onboardingProgressData?.getOnboardingProgress?.totalSteps
    ) {
      setOnboardingPending(true);
    }
  }, [onboardingProgressData]);

  // fetch plaid details
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });

  // get link token
  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // plaid states
  const [openBankListModal, setOpenBankListModal] = useState<boolean>(false);
  const [bankList, setBankList] = useState([]);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [manageAccount, setManageAccount] = useState(false);

  const [show, setShow] = useState(false);
  const [reviewImage, setReviewImage] = useState('');
  const [countriesList, setCountrieesList] = useState<any>([]);

  const handleClose = () => setShow(false);

  const handleShow = (image: string) => {
    setShow(true);
    setReviewImage(image);
  };

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);
  const [deleteFarmDetails] = useMutation(DELETE_SELLER_FARM);

  const {
    loading,
    data,
    refetch: refetchSellerDetails,
  } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
    fetchPolicy: 'network-only',
  });
  const { loading: farmLoading, data: sellerFarmDetail } = useQuery(
    GET_SELLER_FARM_DETAIL,
    {
      variables: {
        sellerId: currentSeller,
      },
      skip: !currentSeller,
    }
  );

  // api - update bank details
  const [updateBankDetails] = useMutation(UPDATE_BANK_DETAILS);
  const handledeleteAction = async () => {
    setIsLoading(true)
    try {
      const { data } = await CreateGDPRDeleteRequest({
        variables: {
          input: {
            userId: currentSeller,
            userType: 'Seller',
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
  // api call - update bank details
  const handleUpdateBankDetails = async () => {
    try {
      const response = await updateBankDetails({
        variables: {
          input: {
            accountHolderName: bankDetailsData.accountHolderName,
            accountNumber: bankDetailsData.accountNumber,
            bankName: bankDetailsData.bankName,
            routingNumber: bankDetailsData.routingNumber,
          },
        },
      });

      if (response?.data?.updateBankDetails?.success) {
        setCanEditBankDetails(!canEditBankDetails);
        toast.success('Bank details updated successfully!');
        refetchSellerDetails();
      } else {
        toast.error('Failed to update bank details.');
      }
    } catch (error) {
      toast.error('An error occurred while updating bank details.');
    }
  };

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
        setCountriesAndStates(result?.data);
        const mappedCountries = result?.data?.map((country: any) => ({
          name: country.name,
          label: country.name,
        }));
        setCountrieesList(mappedCountries);
      })
      .catch((error) => console.log('error', error));
    // Get list of countries and states logic end here
  }, []);
  const SellerDetail = data?.getSellerDetailsById?.data;
  const FarmDetail = sellerFarmDetail?.getFarmDetails?.data;
  const CompanyLogo = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'company_logo'
  );
  const RegCertificate = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'reg_certificate'
  );
  const AwardRecognisation = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'awards_recognition'
  );
  const CompanyImageVideo = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'company_images_videos'
  );
  const IdDocument = data?.getSellerDetailsById?.data?.images?.filter(
    (item: any) => item?.desc === 'applicant_id_document'
  ).length
    ? data?.getSellerDetailsById?.data?.images?.filter(
      (item: any) => item?.desc === 'applicant_id_document'
    )
    : data?.getSellerDetailsById?.data?.images?.filter(
      (item: any) => item?.desc === 'id_document'
    );

  // set bank details on get seller details api
  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts?.length > 0) {
      const bankDetail = bankListData.fetchPlaidDetail.accounts[0];
      setBankDetailsData({
        accountHolderName: bankDetail?.owners[0]?.names[0] || '',
        accountNumber: bankDetail?.mask || '',
        bankName: bankDetail?.name || '',
      });
    } else {
      setBankDetailsData({
        accountHolderName: '',
        accountNumber: '',
        bankName: '',
      });
    }
  }, [bankListData]);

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
  // To empty the value in dropdown of farm
  const resetDropdownValue = () => {
    const dropdown = document.getElementById('farmName') as HTMLSelectElement;
    if (dropdown !== null) {
      dropdown.selectedIndex = 0;
    }
  };

  const handleCloseModal = async () => {
    setShowFarmModal(false);
    resetDropdownValue();
  };
  // Plaid logic starts here
  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      refetch();
      try {
        const { data } = await storePlaidCreds({
          variables: {
            publicToken: metadata?.public_token,
            userType: 'SELLER',
          },
        });
        if (data?.storePlaidCredentials?.success) {
          toast.success('Bank account added successfully!');
          refetchBankList();
        } else {
          toast.error(data?.storePlaidCredentials?.message);
        }
      } catch (err: any) {
        console.log(err.message);
      }
    },
    onExit: (error: any, metadata: any) => {
      existingModal && setOpenBankListModal(true);
    },
  };

  const { open: openPlaid, ready } = usePlaidLink(config);

  // function to handle switch seller to PPD profile
  const handleSwitchToPPD = async () => {
    const switchToSellerToast = toast.loading('switching to PPD profile...');

    // api call - switch to PPD
    const { data: response } = await switchToPPDAction();

    // handle response
    if (response?.switchToPPDProfile?.success === true) {
      // if generateAuthToken available
      if (response?.switchToPPDProfile?.generateAuthToken) {
        const generateAuthToken =
          response?.switchToPPDProfile?.generateAuthToken;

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
        Cookies.remove('payxRefreshToken');
        Cookies.remove('iv');
        Cookies.remove('payxAccountId');

        toast.success('Redirecting to PPD', {
          id: switchToSellerToast,
        });

        // redirect to seller panel
        setTimeout(() => {
          window.location.href = `${PPD_URL}/switch-to-ppd/${generateAuthToken}`;
        }, 2000);
      } else {
        toast.error('authtoken not available');
      }
    } else {
      toast.error(response?.switchToPPDProfile?.message, {
        id: switchToSellerToast,
      });
    }
  };

  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // function to handle which payX modal to open
  const handlePayXModal = () => {
    // if payxAccountId null - login to payX
    if (payxAccountId) setOpenPayXBankList(true);
    else setOpenPayXLoginModal(true);
  };

  // function to handle PayX Login success & open acc list
  const handleSuccessPayXLogin = () => {
    setOpenPayXLoginModal(false);
  };

  // function to handle success link payx account
  const handleSuccessLinkPayx = () => {
    refetchSellerDetails();
    setOpenPayXBankList(true);
  };

  // function to handle success link bank account
  const handleLinkAccount = () => {
    toast.success('Bank account linked successfully');
    setOpenPayXBankList(false);
  };

  // function to handle add/edit bank details
  const handleAddBankClick = () => {
    if (getKycStatus(SellerDetail?.kyc)) {
      setShowKybPopup(true);
      return;
    }
    setAddBankModal(true); // Open the modal
  };

  useEffect(() => {
    const sellerData = data?.getSellerDetailsById?.data;
    if (sellerData?.payxAccountId) {
      setPayxAccountId(sellerData?.payxAccountId);
    }
    if (sellerData?.refreshAccessToken) {
      Cookies.set('payxRefreshToken', sellerData?.refreshAccessToken);
      Cookies.set('payxAccountId', sellerData?.payxAccountId);
    }
  }, [data?.getSellerDetailsById?.data]);

  return (
    <Spinner show={loading || farmLoading || onboardingProgressDataLoading}>
      <section className="">
        <div className="container">
          <div className="row">
            <div className="col-12 col-md-12 col-lg-12">
              <div className="card mt-3">
                <div className="card-body ">
                  <div className="container my-5">
                    <div className="d-flex justify-content-between align-items-center align-items-baseline mb-4">
                      <h3 className="fw-bold">Seller Profile</h3>
                      {/* profile buttons */}
                      <div className="btn-group gap-2">
                        {/* Verify Profile */}
                         {getKycStatus(SellerDetail?.kyc) === false && (
                    <button
                      type="submit"
                      onClick={() => {
                        setManageAccount(true);
                      }}
                      className="btn_dark_blue"
                    >
                      Manage Account
                    </button>)}
                        {
                          getKycStatus(SellerDetail?.kyc) === false && SellerDetail?.onboardedStatus && (
                          <button
                            className="btn_dark_blue"
                            onClick={() => {
                              setOpenConsenrModal(true);
                            }}
                          >
                            {SellerDetail?.ssoConsent === true ? 'Revoke Consent' : SellerDetail?.ssoConsent === false ? 'Re-Grant Consent' : SellerDetail?.ssoConsent === null ? 'Grant Consent' : ''}
                          </button>
                        )}
                        {getKycStatus(SellerDetail?.kyc) &&
                          SellerDetail?.onboardedStatus && (
                            <button
                              className="btn_dark_blue"
                              onClick={() => {
                                handleRequestKyc(RequestKYC);
                              }}
                            >
                              Verify Profile
                            </button>
                          )}

                        {getKycStatus(SellerDetail?.kyc) === false &&
                          SellerDetail?.onboardedStatus && (
                            <button
                              className="btn_dark_blue"
                              onClick={() => {
                                window.location.href = `/seller-storefront/${SellerDetail?.step1Data?.registeredBusinessName}`
                              }}
                            >
                              View Storefront
                            </button>
                          )}

                        {/* Switch To PPD */}
                        {SellerDetail?.generatedFromPPD === true && (
                          <button
                            id="profile_btn"
                            className="btn_dark_blue"
                            onClick={handleSwitchToPPD}
                            disabled={switchToPpdLoading}
                          >
                            {switchToPpdLoading ? <ButtonSpinner /> : ''} Switch
                            To PPD
                          </button>
                        )}

                        {/* PayX */}
                        {getKycStatus(SellerDetail?.kyc) === false && SellerDetail?.onboardedStatus && (<button
                          className="btn_dark_blue"
                          onClick={handlePayXModal}
                        >
                          {payxAccountId ? 'Update PayX' : 'Link PayX'}
                        </button>)}

                        {/* Update Password */}
                        <button
                          className="btn_dark_blue"
                          onClick={() => setOpenChangePassword(true)}
                        >
                          Update Password
                        </button>

                        {/* Edit Bank */}
                        {getKycStatus(SellerDetail?.kyc) === false && (
                          <button
                            type="submit"
                            onClick={handleAddBankClick}
                            className="btn_dark_blue"
                          >
                            {SellerDetail?.isAccountAdded
                              ? 'Edit Bank'
                              : 'Add bank'}
                          </button>
                        )}
                        {/* Edit Profile */}
                        {/* <button
                              className="btn_dark_blue"
                              type="button"
                              onClick={() => {
                                router.push('/app/edit-profile');
                              }}
                            >
                              Edit
                            </button> */}
                      </div>
                    </div>

                    {/* personal details  */}
                    <PersonalDetails
                      onboardStatus={SellerDetail?.onboardedStatus}
                      userImage={SellerDetail?.image}
                      fullName={SellerDetail?.fullName}
                      email={SellerDetail?.email}
                      registeredOn={formatDate(SellerDetail?.createdAt)}
                      kycStatus={KycStatus(SellerDetail?.kyc?.status)}
                      handleEditDetails={() => {
                        window.location.href = `/app/profile/edit?details=personal`;
                      }}
                    />

                    {/* onboarding warning */}
                    {onboardingPending && <OnboardingWarning />}

                    {/* business details */}
                    {/* {!onboardingPending && ( */}
                    <>
                      {SellerDetail?.step1Data && (
                        <BusinessDetails
                          details={SellerDetail?.step1Data}
                          handleEditDetails={() => {
                            window.location.href = `/app/profile/edit?details=business-info`;
                          }}
                        />
                      )}
                      {SellerDetail?.step2Data && (
                        <AdditionalInfo
                          details={SellerDetail?.step2Data}
                          handleEditDetails={() => {
                            window.location.href = `/app/profile/edit?details=business-profile`;
                          }}
                        />
                      )}
                      {SellerDetail?.step3Data && (
                        <BusinessDocuments
                          details={SellerDetail?.step3Data}
                          handleEditDetails={() => {
                            window.location.href = `/app/profile/edit?details=business-documents`;
                          }}
                        />
                      )}
                      {FarmDetail && (
                        <FarmDetails
                          details={FarmDetail}
                          handleAddFarm={() => {
                            if (
                              SellerDetail?.kyc?.status ===
                              'verification.accepted'
                            ) {
                              setShowFarmModal(true);
                            } else {
                              toast.error('Please verify your KYB first');
                            }
                          }}
                        />
                      )}
                    </>
                    {/* )} */}
                  </div>

                  {/* old code - remove once new changes are verified */}
                  {/* <div className="row py-5 px-5">
                    <div className="header-body profile_header">
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="col">
                          <h6 className="header-title mb-0">Seller Details</h6>
                        </div>
                        <div className="mb-2">
                          <div className="d-flex align-items-center gap-3">
                            {getKycStatus(SellerDetail?.kyc) && (
                              <button
                                className="btn-internal-1"
                                onClick={() => {
                                  handleRequestKyc(RequestKYC);
                                }}
                              >
                                Verify Profile
                              </button>
                            )}
                            {SellerDetail?.generatedFromPPD === true && (
                              <button
                                id="profile_btn"
                                className="btn-internal-1 pb-1"
                                onClick={handleSwitchToPPD}
                                disabled={switchToPpdLoading}
                              >
                                {switchToPpdLoading ? (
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
                                Switch To PPD
                              </button>
                            )}
                            <button
                              className="btn-internal-1 pb-1"
                              onClick={handlePayXModal}
                            >
                              {payxAccountId ? 'Update PayX' : 'Link PayX'}
                            </button>
                            <button
                              className="btn-internal-1 pb-1"
                              onClick={() => setOpenChangePassword(true)}
                            >
                              Update Password
                            </button>

                            {getKycStatus(SellerDetail?.kyc) === false && (
                              <button
                                type="submit"
                                onClick={handleAddBankClick}
                                className="btn-add cursor-pointer ms-0"
                              >
                                {SellerDetail?.isAccountAdded
                                  ? 'Edit Bank'
                                  : 'Add bank'}
                              </button>
                            )}
                            <button
                              className="btn-add cursor-pointer ms-0"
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
                        src={
                          SellerDetail?.image
                            ? SellerDetail?.image
                            : 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                        }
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
                            {SellerDetail?.userStatus === 'VERIFIED' && (
                              <img
                                src={verifiedTag.src}
                                className="img-fluid ms-2"
                                alt="..."
                                data-aos="fade-up"
                                data-aos-delay="100"
                              />
                            )}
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
                            {SellerDetail?.aboutYouInformation?.position
                              ? SellerDetail?.aboutYouInformation?.position
                              : SellerDetail?.representativeInformation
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
                            {formatDate(SellerDetail?.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-4">
                          <p className="tit-8">Identity Number</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-6">
                          {SellerDetail?.aboutYouInformation?.identityDocumentNo
                            ? SellerDetail?.aboutYouInformation
                                ?.identityDocumentNo
                            : SellerDetail?.representativeInformation
                                ?.identityDocumentNo || 'N/A'}
                        </div>
                      </div>
                      <div className="row">
                        {IdDocument?.length > 0 && (
                          <>
                            <div className="col-md-6 col-6 col-lg-4 mt-3">
                              <p className="tit-8">Identity Document</p>
                            </div>
                            <div className="col-md-6 col-6 col-lg-6">
                              <div className="d-flex gap-3">
                                {IdDocument?.map((item: any, index: any) => {
                                  return (
                                    <>
                                      {item?.type === 'image' ? (
                                        <div
                                          className="h-100  image-container1 d-flex rfq-details2 cursor-pointer"
                                          key={index}
                                          onClick={() => handleShow(item?.url)}
                                        >
                                          <div className="d-block">
                                            <img
                                              src={item.url}
                                              alt={item?.desc}
                                              style={{
                                                height: '80px',
                                                width: 'auto',
                                              }}
                                            />
                                          </div>
                                        </div>
                                      ) : item?.type === 'application' ? (
                                        <div className="h-100  image-container1 d-flex rfq-details2">
                                          <div className="d-block">
                                            <a href={item?.url} target="_blank">
                                              <img
                                                alt="docx"
                                                src={
                                                  'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                                }
                                                style={{
                                                  height: '80px',
                                                  width: '80px',
                                                }}
                                              />
                                            </a>
                                          </div>
                                        </div>
                                      ) : (
                                        ''
                                      )}
                                    </>
                                  );
                                })}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                      <div className="row mt-3">
                        <div className="col-md-6 col-6 col-lg-4">
                          <p className="tit-8">KYB Status</p>
                        </div>
                        <div className="col-md-6 col-6 col-lg-6">
                          <p className="tit-2-a mt-1">
                            {KycStatus(SellerDetail?.kyc?.status)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-5 ps-2">
                      <h5>Business Details</h5>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">
                            {SellerDetail?.usdaSignUp
                              ? 'Entity Name'
                              : 'Business Name'}
                          </p>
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
                          <p className="tit-2-a">
                            {SellerDetail?.usdaNumber || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-6 col-lg-5">
                          <p className="tit-8">
                            {SellerDetail?.usdaSignUp
                              ? 'Entity Address'
                              : 'Registered Address'}
                          </p>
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
                  
                  {/* farm details */}
                  {/*<div className="row py-5 px-5 mb-7">
                          <div className="col-md-12">
                            <div className="row">
                               <div className="col-lg-6 col-md-8">
                                <div className="d-flex justify-content-between">
                                  <h4>Farms Details</h4>
                                  <button
                                    className="btn-internal-1 btn_internal_1a"
                                    onClick={() => {
                                      if (
                                        SellerDetail?.kyc?.status ===
                                        'verification.accepted'
                                      ) {
                                        setShowFarmModal(true);
                                      } else {
                                        toast.error(
                                          'Please verify your KYB first'
                                        );
                                      }
                                    >
                                      <div className="d-block">
                                        <p className=" tit-1 mb-1">
                                          {item?.farmName}
                                        </p>
                                        <p className="farm_info tit-1 mb-1">
                                          {item?.farmNumber}
                                        </p>
                                        <p className=" tit-1 mb-0">
                                          {formattedAddress(item?.location)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div> */}

                  {/* <div className="col-lg-5 col-md-8 bank_info">
                          <div className="d-flex justify-content-between">
                            <h4>Bank Details</h4>
                            <button
                              className="btn-internal-1"
                              onClick={() => {
                                setOpenBankListModal(true);
                              }}
                            >
                              Update
                            </button>
                          </div>
                          <div>
                            <div className="mt-2">
                              <label className="tit-1">Bank Name</label>
                              <input
                                type="text"
                                className="form-control"
                                value={bankDetailsData?.bankName}
                                disabled
                              />
                            </div>
                            <div className="mt-2">
                              <label className="tit-1">
                                Account Holder Name
                              </label>
                              <input
                                type="text"
                                className="form-control"
                                value={bankDetailsData?.accountHolderName}
                                disabled
                              />
                            </div>
                            <div className="mt-2">
                              <label className="tit-1">Account Number</label>
                              <input
                                type="text"
                                className="form-control"
                                value={
                                  bankDetailsData?.accountNumber
                                    ? `**** **** ${bankDetailsData?.accountNumber}`
                                    : ''
                                }
                                disabled
                              />
                            </div>
                          </div>
                        </div> 
                              <div className="col-md-1"></div>
                            </div>
                          </div>
                        </div>*/}
                </div>
              </div>
            </div>
          </div>
        </div>
        {showFarmModal && (
          <AddSellerFarm
            onClose={handleCloseModal}
            setShowFarmModal={setShowFarmModal}
            cities={cities}
            countriesAndStates={countriesAndStates}
            setCities={setCities}
          />
        )}
        {openChangePassword && (
          <ForgotPassword
            onClose={() => setOpenChangePassword(false)}
            email={SellerDetail?.email}
          />
        )}

        {openBankListModal && (
          <BankListModal
            banks={bankList}
            loading={bankLoader}
            addBank={() => {
              setOpenBankListModal(false);
              setExistingModal(true);
              ready && fetchToken.length && openPlaid();
            }}
            onClose={() => {
              setOpenBankListModal(false);
              setExistingModal(false);
            }}
            successHandler={() => {
              // refetchBankList();
              setOpenBankListModal(false);
            }}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
          />
        )}
      </section>
      {reviewImage !== undefined ||
        (reviewImage !== null && (
          <Modal size="lg" centered show={show} onHide={handleClose}>
            <Modal.Header closeButton></Modal.Header>
            <Modal.Body className="mb-3">
              <div className="text-center">
                <img src={reviewImage} alt="review_img" width={400} />
              </div>
            </Modal.Body>
          </Modal>
        ))}

      {/* payX login */}
      {openPayXLoginModal && (
        <PayXLoginModal
          handleSuccessPayXLogin={handleSuccessPayXLogin}
          handleClose={() => setOpenPayXLoginModal(false)}
          handleSuccessLinkPayx={handleSuccessLinkPayx}
        />
      )}

      <RevokeConsentModal
        show={openConsentModal}
        sellerDetails={SellerDetail}
        onClose={() => {
          setOpenConsenrModal(false);
        }}
      />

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
          isAccountAdded={SellerDetail?.isAccountAdded}
          refetchUserDetails={refetchSellerDetails}
        />
      )}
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
      {showKybPopup && <AddressModal onClose={() => setShowKybPopup(false)} />}
    </Spinner>
  );
};

export default UserProfile;
