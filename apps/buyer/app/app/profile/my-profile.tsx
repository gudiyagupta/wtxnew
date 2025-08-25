'use client';
// third party
import { useEffect, useState } from 'react';
import { Storage } from 'aws-amplify';
import { useQuery, useMutation } from '@apollo/client';
import { toast } from 'react-hot-toast';
import ReactCountryFlag from 'react-country-flag';
import { usePlaidLink } from 'react-plaid-link';
import Cookies from 'js-cookie';
// Static
import { Spinner } from '@wtx/shared/ui';
import OtpPage from '../../../components/modal/otp-modal';
import UpdateEmailModal from '../../../components/modal/update-email-modal';
import BankListModal from '../../../components/modal/bank-list-modal';
import {
  clearAllCookies,
  formatDate,
  formattedAddress,
  getKycStatus,
  GetVerificationStatus,
  handleRequestKyc,
  KycStatus,
} from 'apps/buyer/utils/functions';
import { PayXLoginModal } from 'apps/buyer/components';
import BankDetailsModal from 'apps/buyer/components/modal/BankDetailModal';
import ForgotPassword from 'apps/buyer/components/modal/change-password';
// api
import { REQUEST_KYC } from 'apps/buyer/graphql/mutation/shufti-pro';
import { UPDATE_BUYER } from '../../../graphql/mutation/index';
import {
  LOGIN_PAYX_USER,
  VERIFY_PAYX_TOKEN,
} from 'apps/buyer/graphql/mutation/payx';
import {
  GET_PROFILE_INFO,
  GET_LINK_TOKEN,
  FETCH_BANK_LIST,
} from '../../../graphql/queries';
import { STORE_PLAID_CREDENTIALS } from '../../../graphql/mutation';
// css
import 'react-toastify/dist/ReactToastify.css';
import ManageAccountModal from 'apps/buyer/components/modal/gdpr/ManageAccountModal';
import DeleteAccountModal from 'apps/buyer/components/modal/gdpr/DeleteAccountModal';
import { GDPR_DELETE_USER } from 'apps/buyer/graphql/queries/gdpr';
import { MixpanelUserReset } from 'apps/buyer/utils/mixPanel';

const BuyerProfile = () => {
  const [updateBuyer] = useMutation(UPDATE_BUYER);
  const [buyerId, setBuyerId] = useState('');
  const [buyerToken, setbuyerToken] = useState('');
  const [bankListOpen, setBankListOpen] = useState(false);
  const [addbankModal, setAddBankModal] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);
  const [openChangePassword, setOpenChangePassword] = useState<boolean>(false);
  const [payxloading, setpayxLoading] = useState(false);
  const [manageAccount, setManageAccount] = useState(false);
  const [deleteAccount, setdeleteAccount] = useState(false);

  const [payXButtonText, setPayXButtonText] = useState<string>('Link PayX');
  const [openPayXLoginModal, setOpenPayXLoginModal] = useState<boolean>(false);
  const [openPayXBankList, setOpenPayXBankList] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [SignIn] = useMutation(LOGIN_PAYX_USER, {
    context: { clientName: 'payx' }, // Set the endpoint context
  });
  const [verifyAndLinkPayxAccount] = useMutation(VERIFY_PAYX_TOKEN);
  const [RequestKYC] = useMutation(REQUEST_KYC);

  const {
    data,
    loading,
    refetch: getprofile,
  } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });

  const [imgUrl, setImgUrl] = useState('');
  const [updatedEmail, setUpdatedEmail] = useState('');
  const buyerData = data?.getBuyer?.data;
  const [open, setOpen] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [email, setEmail] = useState('');
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [countriesList, setCountrieesList] = useState<any>([]);

  const getBuyerID = () => {
    const userID = window.localStorage.getItem('userId') || '';
    const token = window.localStorage.getItem('accessToken') || '';
    setBuyerId(userID);
    setbuyerToken(token);
  };
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const [CreateGDPRDeleteRequest] = useMutation(GDPR_DELETE_USER, {
    context: { clientName: 'gdpr' },
  });
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_BANK_LIST, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  const handledeleteAction = async () => {
    setIsLoading(true)
    try {
      const { data } = await CreateGDPRDeleteRequest({
        variables: {
          input: {
            userId: buyerId,
            userType: 'Buyer',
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
            userType: 'BUYER',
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
      existingModal && setBankListOpen(true);
    },
  };

  const { open: openPlaid, ready } = usePlaidLink(config);

  useEffect(() => {
    getBuyerID();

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
          code: country.iso2,
        }));
        setCountrieesList(mappedCountries);
      })
      .catch((error) => console.log('error', error));
    // Get list of countries and states logic end here
  }, []);
  useEffect(() => {
    if (buyerData?.payxAccountId) {
      setPayXButtonText('Update PayX');
    }
  }, [buyerData]);
  useEffect(() => {
    if (buyerData?.refreshAccessToken) {
      Cookies.set('refreshAccessToken', buyerData?.refreshAccessToken, {
        expires: 1,
        secure: true,
      });
      Cookies.set('PayxId', buyerData?.payxAccountId, {
        expires: 1,
        secure: true,
      });
    }
  }, [buyerData]);
  const backToSignup = () => {
    setShowVerification(false);
    setOpen(true);
  };
  const handleAddBankClick = () => {
    setAddBankModal(true); // Open the modal
  };

  const successHandler = (email: any) => {
    setShowVerification(false);
    setOpen(false);
    toast.success('Email Updated successfully!');
    setUpdatedEmail(email);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const toastId = toast.loading('Uploading...');
    if (e.target.files) {
      const file = e.target.files[0];
      const stored = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]
        }`,
        file,
        { contentType: file.type }
      );
      const url = await Storage.get(stored.key, { level: 'public' });
      const ImageUrl = url.split('?')[0];
      const { data } = await updateBuyer({
        variables: {
          input: {
            image: ImageUrl,
            id: buyerId,
          },
        },
      });
      if (!data?.updateBuyer?.success) {
        toast.error(data?.updateBuyer?.message);
      } else {
        toast.success('Profile picture updated successfully!');
        setImgUrl(ImageUrl);
      }
      toast.dismiss(toastId);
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
  const handleSuccessPayXLogin = async (values: any) => {
    setOpenPayXLoginModal(false);
    setpayxLoading(true);

    try {
      const { data } = await SignIn({
        variables: {
          input: {
            email: values?.email,
            password: values?.password,
            grantType: 'PASSWORD',
            platformType: 'wtx',
            wtxUserId: buyerId,
            wtxJwtToken: buyerToken,
          },
        },
      });

      if (data?.signIn?.status === 'success') {
        toast.success(data?.signIn?.message);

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
            toast.success(response?.data?.verifyAndLinkPayxAccount?.message);
            getprofile();
          } else {
            toast.error(response?.data?.verifyAndLinkPayxAccount?.message);
          }
          setpayxLoading(false);
        } catch (linkError: any) {
          console.error('PayX link error:', linkError);
          toast.error(linkError.message || 'Error linking PayX account');
        }

        setpayxLoading(false);
        setTimeout(() => {
          setOpenPayXBankList(true);
        }, 1000);
      } else {
        toast.error(data?.signIn?.message);
        setpayxLoading(false);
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
    toast.success('Bank account linked successfully');
    setOpenPayXBankList(false);
  };

  return (
    <Spinner show={loading}>
      <div className="container mt-5">
        <div className="row">
          <div className="col-lg-12 col-12 p-0">
            {/* card */}

            {/* card body */}
            <div className="">
              {/* <h2>Buyer Profile</h2> */}
              <div className="mb-4 d-flex position-relative profile-card card pb-5">
                <div className="d-flex justify-content-end gap-2 position-absolute m-0 me-4 end-0">
                  {getKycStatus(buyerData?.kyc) === false && (
                    <button
                      type="submit"
                      onClick={() => {
                        setManageAccount(true);
                      }}
                      className="btn-filled"
                    >
                      Manage Profile
                    </button>)}
                  {getKycStatus(buyerData?.kyc) === false && (
                    <button
                      type="submit"
                      onClick={handleAddBankClick}
                      className="btn-filled"
                    >
                      {buyerData?.isAccountAdded ? 'Edit Bank' : 'Add bank'}
                    </button>
                  )}
                  {getKycStatus(buyerData?.kyc) === false && buyerData?.onboardedStatus && (
                    <button
                      type="submit"
                      onClick={handlePayXModal}
                      className="btn-filled"
                    >
                      {payXButtonText}
                    </button>)}

                  {/* buyer can't edit profile till onboarding isn't done */}
                  {buyerData?.onboardedStatus && (
                    <button
                      type="submit"
                      onClick={() => {
                        window.location.href = '/app/profile/edit/company-info';
                      }}
                      className="btn-filled"
                    >
                      Edit Profile
                    </button>
                  )}
                  {/* </button> */}
                  <button
                    className="btn-filled"
                    onClick={() => setOpenChangePassword(true)}
                  >
                    Change Password
                  </button>
                </div>
                <div className="d-flex align-items-start">
                  <div className="position-relative">
                    {buyerData?.image || imgUrl.length ? (
                      <img
                        onError={({ currentTarget }) => {
                          currentTarget.onerror = null; // prevents looping
                          currentTarget.src =
                            'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png';
                        }}
                        className="image icon-shape icon-xxxl bg-light rounded-50"
                        style={{ objectFit: 'cover' }}
                        src={imgUrl?.length ? imgUrl : buyerData?.image}
                        alt="Image"
                      />
                    ) : (
                      <svg
                        width="100"
                        height="100"
                        viewBox="0 0 100 100"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <rect width="100" height="100" rx="50" fill="#E6E6E6" />
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M44.2543 35.3757C45.7782 33.8546 47.845 33 50 33C52.155 33 54.2218 33.8546 55.7457 35.3757C57.2695 36.8968 58.1256 38.9599 58.1256 41.1111C58.1256 43.2623 57.2695 45.3254 55.7457 46.8465C54.2218 48.3677 52.155 49.2222 50 49.2222C47.845 49.2222 45.7782 48.3677 44.2543 46.8465C42.7305 45.3254 41.8744 43.2623 41.8744 41.1111C41.8744 38.9599 42.7305 36.8968 44.2543 35.3757ZM50 35C48.3763 35 46.8192 35.6438 45.6711 36.7899C44.523 37.936 43.878 39.4903 43.878 41.1111C43.878 42.7319 44.523 44.2863 45.6711 45.4323C46.8192 46.5784 48.3763 47.2222 50 47.2222C51.6237 47.2222 53.1808 46.5784 54.3289 45.4323C55.477 44.2863 56.122 42.7319 56.122 41.1111C56.122 39.4903 55.477 37.936 54.3289 36.7899C53.1808 35.6438 51.6237 35 50 35ZM46.4381 56.3333C44.8144 56.3333 43.2573 56.9772 42.1092 58.1232C40.9611 59.2693 40.3161 60.8237 40.3161 62.4444V66C40.3161 66.5523 39.8676 67 39.3143 67C38.761 67 38.3125 66.5523 38.3125 66V62.4444C38.3125 60.2932 39.1686 58.2302 40.6924 56.709C42.2163 55.1879 44.283 54.3333 46.4381 54.3333H53.5619C55.7169 54.3333 57.7837 55.1879 59.3076 56.709C60.8314 58.2302 61.6875 60.2932 61.6875 62.4444V66C61.6875 66.5523 61.239 67 60.6857 67C60.1324 67 59.6839 66.5523 59.6839 66V62.4444C59.6839 60.8237 59.0389 59.2693 57.8908 58.1232C56.7427 56.9772 55.1856 56.3333 53.5619 56.3333H46.4381Z"
                          fill="#CFCFCF"
                        />
                        <path
                          d="M38.3125 64.875H61.6875V66.5C61.6875 66.7761 61.4636 67 61.1875 67H38.8125C38.5364 67 38.3125 66.7761 38.3125 66.5V64.875Z"
                          fill="#CFCFCF"
                        />
                      </svg>
                    )}
                    <div className="file-upload position-absolute end-0 bottom-0 mt-n2 me-n1">
                      <input
                        type="file"
                        id="profile"
                        className="file-input"
                        accept="image/*"
                        onChange={(e) => {
                          handleImageChange(e);
                        }}
                      />
                      <span className="icon-shape icon-sm rounded-circle bg-white">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={12}
                          height={12}
                          fill="currentColor"
                          className="bi bi-pencil-fill text-muted"
                          viewBox="0 0 16 16"
                        >
                          <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                        </svg>
                      </span>
                    </div>
                  </div>
                  <div className="ms-3">
                    <h4
                      className="h5 ms-2 font-size-22 no-t no-translate"
                      style={{ width: '80%' }}
                      translate="no"
                    >
                      {buyerData?.fullName}
                    </h4>
                    <h4 className="h5 ms-2 font-size-16 d-flex align-items-center">
                      <span className="me-2">
                        <ReactCountryFlag
                          countryCode={buyerData?.country}
                          svg
                        />
                      </span>
                      <span className="mt-1">
                        {
                          countriesList?.find(
                            (item: any) => item.code === buyerData?.country
                          )?.name
                        }
                      </span>
                    </h4>
                    <h4 className="h5 ms-2 font-size-12 text-grey mb-1 mt-5">
                      Joined World TradeX in{' '}
                      {formatDate(buyerData?.createdAt, 'YYYY')}
                    </h4>
                    {buyerData?.categories?.length > 0 && (
                      <>
                        <h4 className="h5 ms-2 font-size-12 text-grey mt-0">
                          Main Products
                        </h4>
                        <div>
                          {buyerData?.categories?.map((item: any) => {
                            return (
                              item !== '' && (
                                <button
                                  key={item}
                                  className="basic-button mt-2"
                                  style={{ marginLeft: '10px' }}
                                >
                                  {item}
                                </button>
                              )
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="container max-width-none mt-5">
                  <div className="row">
                    <div className="col-lg-8">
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
                              <p className="tit-7">
                                {updatedEmail.length
                                  ? updatedEmail
                                  : buyerData?.email || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Phone Number</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {buyerData?.phone || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* buyer can't see Kyc Status till onboarding isn't done */}
                {buyerData?.onboardedStatus && (
                  <div className="container max-width-none mt-5">
                    <div className="row">
                      <div className="col-lg-8">
                        <div className="w-100">
                          <h2 className="table-title1 mt-n-15 p-0">
                            {GetVerificationStatus(buyerData?.businessType)}{' '}
                            Status
                          </h2>

                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100">
                              <div className="col-4">
                                <p className="tit-8 mt-2">
                                  {GetVerificationStatus(
                                    buyerData?.businessType
                                  )}{' '}
                                  Status
                                </p>
                              </div>
                              <div className="col-4">
                                <p className="tit-7 mt-2">
                                  {KycStatus(buyerData?.kyc?.status)}
                                </p>
                              </div>
                              {getKycStatus(buyerData?.kyc) && (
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
                )}
                {buyerData?.onboardedStatus && (
                  <>
                    <h2 className="table-title1 mt-n-15 p-0 ms-0 mt-5">
                      Company Information
                    </h2>
                    <div className="container max-width-none">
                      <div className="row">
                        <div className="col-lg-8">
                          <div className="w-100">
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Company Name</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {buyerData?.businessName || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">User Type</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {buyerData?.businessType === 'Other' ? buyerData?.otherBusinessType || 'N/A' : buyerData?.businessType || 'N/A'}{' '}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Business Description</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {buyerData?.businessDescription || 'N/A'}{' '}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Business Address</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {formattedAddress(buyerData?.address)}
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
                {!buyerData?.onboardedStatus && (
                  <div className="align-items-center bg-light-danger border-0 d-flex justify-content-between mt-10 p-4 rounded">
                    <div>
                      <h5 className="fw-bold mb-1">Onboarding Incomplete</h5>
                      <p className="mb-0 small text-muted">
                        You must complete your buyer Onboarding and KYC/KYB to access RFQ/PO and other WTX platform features.
                      </p>
                    </div>
                    <button
                      type="submit"
                      onClick={() => {
                        window.location.href = '/onboarding';
                      }}
                      className="bg-danger border-0 btn-danger p-2 rounded text-light"
                    >
                      Complete Onboarding
                    </button>
                  </div>
                )}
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

        {bankListOpen && (
          <BankListModal
            banks={bankList}
            loading={bankLoader}
            addBank={() => {
              setBankListOpen(false);
              setExistingModal(true);
              ready && fetchToken.length && openPlaid();
            }}
            onClose={() => {
              setBankListOpen(false);
              setExistingModal(false);
            }}
            successHandler={() => {
              refetchBankList();
              setBankListOpen(false);
            }}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
          />
        )}
        {openChangePassword && (
          <ForgotPassword
            onClose={() => setOpenChangePassword(false)}
            email={buyerData?.email}
          />
        )}
        {addbankModal && (
          <BankDetailsModal
            onClose={() => setAddBankModal(false)}
            countriesList={countriesList}
            isAccountAdded={buyerData?.isAccountAdded}
            refetchUserDetails={getprofile}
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
      </div>
    </Spinner>
  );
};

export default BuyerProfile;
