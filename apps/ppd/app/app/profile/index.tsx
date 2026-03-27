'use client';
// third party
import { ChangeEvent, useEffect, useRef, useState, useMemo } from 'react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { useQuery, useMutation } from '@apollo/client';
import Cookies from 'js-cookie';
import { Storage } from 'aws-amplify';
// custom
import BankDetails from './bankdetails';
import OnboardingWarning from './OnboardingWarning';
import Reviews from './reviews';
import { SELLER_URL } from 'apps/ppd/constants/env';
import {
  BankListModal,
  ButtonSpinner,
  PayXLoginModal,
  RenderMedia,
} from 'apps/ppd/components';
import BankDetailsModal from 'apps/ppd/components/modal/BankDetailModal';
import RevokeConsentModal from 'apps/ppd/components/IntegrityTracker/revokeModal';
import ForgotPassword from 'apps/ppd/components/modal/forgot-password';
import ManageAccountModal from 'apps/ppd/components/modal/gdpr/ManageAccountModal';
import DeleteAccountModal from 'apps/ppd/components/modal/gdpr/DeleteAccountModal';
import BankPayoutModal from 'apps/ppd/components/modal/selectbankmodal';
import {
  profileStyles,
  ProfileCard,
  ProfileInfoGrid,
  Spinner,
} from '@wtx/shared/ui';
import {
  clearAllCookies,
  formatDate,
  formattedAddress,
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
import {
  LOGOUTFCMTOEKN,
  STEP_WISE_ONBOARDING_ACTION,
} from 'apps/ppd/graphql/mutation/auth';
import { REQUEST_KYC } from 'apps/ppd/graphql/mutation/shufti-pro';
import { GET_ONBOARDING_PROGRESS } from 'apps/ppd/graphql/queries/profile';
import {
  GDPR_DELETE_USER,
  LOGIN_PAYX_USER,
  VERIFY_PAYX_TOKEN,
} from 'apps/ppd/graphql/queries/gdpr';
import { LINK_PAYX, REMOVE_PAYX_ACCOUNT_BY_INDEX, UNLINK_PAYX } from 'apps/ppd/graphql/queries/new-rfq';
import LinkedAccounts from 'apps/ppd/components/profile/LinkedAccounts';

const PROFILE_UPLOAD_MAX_SIZE_BYTES = 5 * 1024 * 1024;
const PROFILE_UPLOAD_ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
]);
const PROFILE_UPLOAD_ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg']);

const ProfileControl = () => {
  // states
  const [onboardingPending, setOnboardingPending] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'reviews'>('profile');

  const [userId, setUserId] = useState<string | null>(null);
  const [addbankModal, setAddBankModal] = useState(false);
   const [openConsentModal, setOpenConsenrModal] = useState<boolean>(false);
  const [buyerToken, setbuyerToken] = useState('');
  const [openPayXLoginModal, setOpenPayXLoginModal] = useState<boolean>(false);
  const [payxLinkPreFillEmail, setPayxLinkPreFillEmail] = useState<string | null>(null);
  const [openPayXBankList, setOpenPayXBankList] = useState<boolean>(false);
  const [payxAccountId, setPayxAccountId] = useState<any>(null);
  const [countriesList, setCountrieesList] = useState<any>([]);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [deleteAccount, setdeleteAccount] = useState(false);
  const [manageAccount, setManageAccount] = useState(false);
    const [payxloading, setpayxLoading] = useState(false);
  const [selectBankOption,setSelectBankOption]=useState(false)
  const [openplaid,setopenplaid]=useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [isAvatarUploading, setIsAvatarUploading] = useState<boolean>(false);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement | null>(null);
  const [SignIn] = useMutation(LOGIN_PAYX_USER, {
    context: { clientName: 'payx' }, // Set the endpoint context
  });
  const [verifyAndLinkPayxAccount] = useMutation(VERIFY_PAYX_TOKEN);
  const [linkPayXAccount] = useMutation(LINK_PAYX);
  const [unlinkPayXAccount] = useMutation(UNLINK_PAYX);
  const [removePayxAccountByIndex] = useMutation(REMOVE_PAYX_ACCOUNT_BY_INDEX);
  // api
  const [deleteFCMToken] = useMutation(LOGOUTFCMTOEKN);
  const [switchToSellerAction, { loading: switchToSellerLoading }] =
    useMutation(SWITCH_TO_SELLER_ACTION);
  const [RequestKYC] = useMutation(REQUEST_KYC);
   const [CreateGDPRDeleteRequest] = useMutation(GDPR_DELETE_USER, {
    context: { clientName: 'gdpr' },
  });
  const [updateCommonDetails] = useMutation(STEP_WISE_ONBOARDING_ACTION);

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
  const handleRemobePayxAccount = async (Index: any) => {
    setIsLoading(true);
    try {
      const response = await removePayxAccountByIndex({
        variables: {
          input: {
            "index": Index
          },
        },
      });

      if (response?.data?.removePayxAccountByIndex?.success) {
        toast.success(response?.data?.removePayxAccountByIndex?.message);
        Cookies.remove('payxRefreshToken');
        Cookies.remove('payxAccountId');
        refetchUserDetails();
      } else {
        toast.error(response?.data?.removePayxAccountByIndex?.message);
      }
    } catch (err: any) {
      console.error('PayX link error:', err);
      toast.error(err?.message || 'Error linking PayX account');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const isAllowedType =
      PROFILE_UPLOAD_ALLOWED_MIME_TYPES.has(file.type) ||
      PROFILE_UPLOAD_ALLOWED_EXTENSIONS.has(extension);
    const isAllowedSize = file.size <= PROFILE_UPLOAD_MAX_SIZE_BYTES;

    if (!isAllowedType || !isAllowedSize) {
      toast.error('Please upload PNG or JPG files smaller than 5MB.');
      if (event.target) {
        event.target.value = '';
      }
      return;
    }

    const toastId = toast.loading('Uploading...');
    try {
      setIsAvatarUploading(true);
      const ext = file.name.split('.').pop() || '';
      const key = `WTX-${Math.random().toString(36).substring(2, 15)}${
        ext ? `.${ext}` : ''
      }`;
      const uploaded = await Storage.put(key, file, {
        contentType: file.type,
      });
      const urlWithParams = await Storage.get(uploaded.key, {
        level: 'public',
      });
      const imageUrl =
        typeof urlWithParams === 'string' ? urlWithParams.split('?')[0] : '';

      const { data: response } = await updateCommonDetails({
        variables: {
          input: {
            image: imageUrl,
            step: 'COMMON_STEP',
          },
        },
      });

      if (response?.stepWiseOnboarding?.success) {
        toast.success('Profile picture updated successfully!', {
          id: toastId,
        });
        setAvatarUrl(imageUrl);
        refetchUserDetails();
      } else {
        toast.error(
          response?.stepWiseOnboarding?.message || 'Failed to update profile',
          { id: toastId }
        );
      }
    } catch (err: any) {
      console.error('upload error', err);
      toast.error(err?.message || 'Something went wrong', {
        id: toastId,
      });
    } finally {
      setIsAvatarUploading(false);
      if (event.target) {
        event.target.value = '';
      }
    }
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

  const handleSwitchToSellerProfile = async () => {
    const switchToSellerToast = toast.loading('switching to seller profile...');

    const { data: response } = await switchToSellerAction();

    if (response?.switchToSellerProfile?.success === true) {
      if (response?.switchToSellerProfile?.generateAuthToken) {
        const generateAuthToken = response?.switchToSellerProfile?.generateAuthToken;
        const id = Cookies.get('FcmTokenId');

        await deleteFCMToken({
          variables: {
            deleteUserDeviceId: id,
          },
        });

        window.localStorage.clear();
        Cookies.remove('accessToken');
        Cookies.remove('googtrans');

        toast.success('Redirecting to Seller', {
          id: switchToSellerToast,
        });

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

  const handledeleteAction = async () => {
    if (!userId) {
      toast.error('Unable to process delete request');
      return;
    }
    setIsLoading(true);
    try {
      const { data: response } = await CreateGDPRDeleteRequest({
        variables: {
          input: {
            userId,
            userType: 'PPD',
          },
        },
      });

      if (response?.createGDPRDeleteRequest?.success) {
        toast.success(response.createGDPRDeleteRequest.message);
        setdeleteAccount(false);
        setManageAccount(false);
        localStorage.clear();
        sessionStorage.clear();
        clearAllCookies();
        MixpanelUserReset();
        window.location.href = '/login';
      } else {
        toast.error(response?.createGDPRDeleteRequest?.message);
        setdeleteAccount(false);
        setManageAccount(false);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessPayXLogin = async (values: any) => {
    if (!userId) {
      toast.error('Unable to link PayX account');
      return;
    }
    setpayxLoading(true);
    try {
      const { data: loginData } = await SignIn({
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

      if (loginData?.signIn?.status === 'success') {
        setOpenPayXLoginModal(false);

        try {
          const response = await verifyAndLinkPayxAccount({
            variables: {
              input: {
                email: values?.email,
                token: loginData?.signIn?.token,
                refreshAccessToken: loginData?.signIn?.refreshToken,
                tokenExpiredIn: loginData?.signIn?.tokenExpiredIn,
                refreshTokenExpiresIn:
                  loginData?.signIn?.refreshTokenExpiresIn,
              },
            },
          });

          if (
            response?.data?.verifyAndLinkPayxAccount?.success
          ) {
            toast.success(
              response?.data?.verifyAndLinkPayxAccount?.message
            );
            refetchUserDetails();
          } else {
            toast.error(
              response?.data?.verifyAndLinkPayxAccount?.message
            );
          }
        } catch (linkError: any) {
          console.error('PayX link error:', linkError);
          toast.error(linkError?.message || 'Error linking PayX account');
        }
      } else {
        toast.error(loginData?.signIn?.message);
        setOpenPayXLoginModal(false);
      }
    } catch (err: any) {
      console.error('PayX login error:', err);
      toast.error(err?.message || 'Error signing in to PayX');
    } finally {
      setpayxLoading(false);
    }
  };

  const handleLinkAccount = () => {
    toast.success('Bank account linked successfully');
    setOpenPayXBankList(false);
  };

  // Open PayX login modal to link an inactive account: sign in with email → verifyAndLink → link
  const handleRequestLinkAccount = (account: any) => {
    setPayxLinkPreFillEmail(account.email);
    setOpenPayXLoginModal(true);
  };

  // function to handle unlink PayX account
  const handleUnlinkPayXAccount = async (email: string) => {
    setIsLoading(true);
    try {
      const response = await unlinkPayXAccount({
        variables: {
          input: {
            email: email,
          },
        },
      });

      if (response?.data?.unlinkPayxAccount?.success) {
        toast.success(response?.data?.unlinkPayxAccount?.message);
        Cookies.remove('payxRefreshToken');
        Cookies.remove('payxAccountId');
        refetchUserDetails();
      } else {
        toast.error(response?.data?.unlinkPayxAccount?.message);
      }
    } catch (err: any) {
      console.error('PayX unlink error:', err);
      toast.error(err?.message || 'Error unlinking PayX account');
    } finally {
      setIsLoading(false);
    }
  };

  // function to handle PayX Login success & open acc list
  const handleSuccessPayXLoginCallback = () => {
    setOpenPayXLoginModal(false);
  };

  // function to handle success link payx account
  const handleSuccessLinkPayx = () => {
    refetchUserDetails();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target as Node)
      ) {
        setIsActionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Set PayX cookies when account is linked; remove when unlinked
  useEffect(() => {
    const userData = data?.getUser?.data;
    if (userData?.payxAccountId) {
      setPayxAccountId(userData?.payxAccountId);
    } else {
      setPayxAccountId(null);
    }
    const refreshToken = userData?.refreshAccessToken;
    if (refreshToken && userData?.payxAccountId) {
      Cookies.set('payxRefreshToken', refreshToken, { expires: 7, secure: true });
      Cookies.set('payxAccountId', userData.payxAccountId, {
        expires: 7,
        secure: true,
      });
    } else {
      Cookies.remove('payxRefreshToken');
      Cookies.remove('payxAccountId');
    }
  }, [data?.getUser?.data]);

  const userDetail = data?.getUser?.data;
  const joinDate = formatDate(userDetail?.createdAt);
  const verificationStatus = KycStatus(userDetail?.kyc?.status || '');
  const statusClass = clsx(
    profileStyles.statusBadge,
    verificationStatus === 'Verified'
      ? profileStyles.badgeVerified
      : verificationStatus.includes('Pending')
      ? profileStyles.badgePending
      : profileStyles.badgeAlert
  );
  const summaryCountry =
    userDetail?.step1Data?.addresses?.[0]?.country ||
    userDetail?.country ||
    '';
  const companyName =
    userDetail?.step1Data?.registeredBusinessName ||
    userDetail?.businessName ||
    'N/A';
  const summaryTags = [
    userDetail?.step2Data?.typeOfIndustry,
    userDetail?.step2Data?.typeOfBusiness,
    ...(Array.isArray(userDetail?.serviceProvidedIn)
      ? userDetail?.serviceProvidedIn
      : []),
  ].filter((item): item is string => Boolean(item && item.trim()));
  const onboardingComplete = Boolean(userDetail?.onboardedStatus);
  const consentLabel =
    userDetail?.ssoConsent === true
      ? 'Revoke Consent'
      : userDetail?.ssoConsent === false
      ? 'Re-Grant Consent'
      : 'Grant Consent';
  const businessAddress = formattedAddress(userDetail?.step1Data);

  const documents = userDetail?.step3Data;
  type DocumentTile = { title: string; files: any[] };
  const documentTiles: DocumentTile[] = [];
  const groupCertificatesByDesc = (files: any[]) => {
    const map = new Map<string, any[]>();
    files.forEach((file) => {
      const desc =
        typeof file?.desc === 'string' && file?.desc.trim()
          ? file.desc.trim()
          : 'Other';
      map.set(desc, [...(map.get(desc) || []), file]);
    });
    return Array.from(map.entries());
  };
  const pushDocumentTile = (title: string, files: any) => {
    if (!files) return;
    const normalized = Array.isArray(files) ? files : [files];
    if (!normalized.length) return;
    documentTiles.push({ title, files: normalized });
  };

  pushDocumentTile(
    'Business Registration Certificate',
    documents?.businessRegistrationCertificate
  );

  if (Array.isArray(documents?.additionalCertificates)) {
    documents.additionalCertificates.forEach((certificate: any, idx: number) => {
      pushDocumentTile(
        certificate?.additionalCertificateName || `Certificate ${idx + 1}`,
        certificate?.additionalCertifications
      );
    });
  } else if (
    Array.isArray(documents?.additionalCertifications) &&
    documents.additionalCertifications.length
  ) {
    groupCertificatesByDesc(documents.additionalCertifications).forEach(
      ([desc, files], idx) => {
        pushDocumentTile(desc || `Certificate ${idx + 1}`, files);
      }
    );
  } else if (
    documents?.additionalCertificateName &&
    documents?.additionalCertifications
  ) {
    pushDocumentTile(
      documents?.additionalCertificateName,
      documents?.additionalCertifications
    );
  }

  pushDocumentTile('Company Logo', documents?.companyLogo);
  if (
    Array.isArray(documents?.companyImagesVideos) &&
    documents.companyImagesVideos.length
  ) {
    pushDocumentTile('Company Images/Videos', documents.companyImagesVideos);
  }
  if (
    Array.isArray(documents?.awardsRecognition) &&
    documents.awardsRecognition.length
  ) {
    pushDocumentTile('Awards & Recognition', documents.awardsRecognition);
  }

  const importantDocTitles = [
    'Business Registration Certificate',
    'Company Logo',
  ];
  const documentTilesMap = documentTiles.reduce<Record<string, DocumentTile>>(
    (acc, tile) => {
      acc[tile.title] = tile;
      return acc;
    },
    {}
  );
  const importantDocuments = importantDocTitles
    .map((title) => documentTilesMap[title])
    .filter(Boolean);
  const remainingDocuments = documentTiles.filter(
    (tile) => !importantDocTitles.includes(tile.title)
  );
  const hasDocumentTiles = documentTiles.length > 0;

  const handleViewStorefront = () => {
    if (!userDetail?.step1Data?.registeredBusinessName) return;
    window.location.href = `/storefront/${slugify(
      userDetail?.step1Data?.registeredBusinessName
    )}`;
  };

  const navigateToCompanyInfo = () => {
    window.location.href = '/app/profile/edit';
  };

  const handleManageAddress = () => {
    window.location.href = '/app/address';
  };

  const handleOpenPayXModal = () => {
    setPayxLinkPreFillEmail(null);
    setOpenPayXLoginModal(true);
  };

  // Map payxAccounts array to LinkedAccount format
  const mappedPayXAccounts = useMemo(() => {
    if (!userDetail?.payxAccounts || !Array.isArray(userDetail.payxAccounts)) {
      return [];
    }
    return userDetail.payxAccounts
      .filter((account: any) => account?.email) // Filter out accounts without email
      .map((account: any, index: number) => ({
        id: account?.payxAccount || `payx-${index}`,
        name: 'PayX Account',
        email: account?.email || '',
        status: account?.isPayxAccountLink ? ('Active' as const) : ('Inactive' as const),
        token: account?.token,
        tokenExpiredIn: account?.tokenExpiredIn,
        refreshAccessToken: account?.refreshAccessToken,
        refreshTokenExpiresIn: account?.refreshTokenExpiresIn,
      }));
  }, [userDetail?.payxAccounts]);
  const personalFields = [
    { label: 'Full Name', value: userDetail?.fullName || 'N/A' },
    { label: 'Email ID', value: userDetail?.email || 'N/A' },
    { label: 'Registered On', value: joinDate },
    {
      label: 'KYB Status',
      value: <span className={statusClass}>{verificationStatus}</span>,
    },
  ];

  const businessInfoFields = [
    {
      label: 'Registered Business Name',
      value: userDetail?.step1Data?.registeredBusinessName || 'N/A',
    },
    {
      label: 'Business Association Number',
      value: userDetail?.step1Data?.businessAssociationNumber || 'N/A',
    },
    {
      label: 'Registered Business Address',
      value: businessAddress,
    },
    {
      label: 'Services Provided In',
      value:
        userDetail?.serviceProvidedIn?.length > 0
          ? userDetail.serviceProvidedIn.join(', ')
          : 'N/A',
    },
  ];

  const businessProfileFields = [
    {
      label: 'Type of Business',
      value: userDetail?.step2Data?.typeOfBusiness || 'N/A',
    },
    {
      label: 'Type of Industry',
      value: userDetail?.step2Data?.typeOfIndustry || 'N/A',
    },
    {
      label: 'Business Registration Number',
      value: userDetail?.step2Data?.businessRegistrationNumber || 'N/A',
    },
    {
      label: 'Business Email ID',
      value:
        userDetail?.step2Data?.businessEmailId ||
        userDetail?.email ||
        'N/A',
    },
    {
      label: 'Business Phone Number',
      value:
        userDetail?.step2Data?.businessPhoneNumber ||
        userDetail?.phone ||
        'N/A',
    },
    {
      label: 'Company Website',
      value: userDetail?.step2Data?.companyWebsite ? (
        <a
          href={userDetail?.step2Data?.companyWebsite}
          target="_blank"
          rel="noreferrer"
        >
          {userDetail?.step2Data?.companyWebsite}
        </a>
      ) : (
        'N/A'
      ),
    },
    {
      label: 'Business Description',
      value: userDetail?.step2Data?.aboutCompany || 'N/A',
    },
  ];

  const actionButtons = [
    {
      label: 'Edit Profile',
      visible: true,
      onClick: navigateToCompanyInfo,
      variant: 'secondary',
    },
    {
      label: 'Switch To Seller Profile',
      visible: true,
      onClick: handleSwitchToSellerProfile,
      loading: switchToSellerLoading,
      variant: 'secondary',
    },
    {
      label: 'Verify Profile',
      visible: getKycStatus(userDetail?.kyc) && userDetail?.onboardedStatus,
      onClick: () => {
        handleRequestKyc(RequestKYC);
      },
      variant: 'primary',
    },
    {
      label: 'Bank Payouts',
      visible: true,
      onClick: handleAddBankClick,
      variant: 'primary',
    },
  ].filter((action) => action.visible);

  const menuItems = [
    {
      label: consentLabel,
      visible: onboardingComplete,
      onClick: () => setOpenConsenrModal(true),
    },
    {
      label: 'Manage Account',
      visible: true,
      onClick: () => setManageAccount(true),
    },
    {
      label: payxAccountId ? 'Update PayX' : 'Link PayX',
      visible:
        onboardingComplete &&
        Boolean(userDetail?.step1Data?.registeredBusinessName),
      onClick: handleOpenPayXModal,
    },
    {
      label: 'Change Password',
      visible: true,
      onClick: () => setForgotPasswordOpen(true),
    },
    {
      label: 'Manage Address',
      visible: true,
      onClick: handleManageAddress,
    },
   
  ].filter((item) => item.visible);

  const handleMenuSelection = (callback: () => void) => {
    callback();
    setIsActionMenuOpen(false);
  };

  return (
    <>
      <Spinner show={loading || onboardingProgressDataLoading}>
        <div className="container my-5">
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
        </div>
        {activeTab === 'profile' ? (
          <div className={clsx('container', profileStyles.page)} style={{paddingTop:"5px"}}>
                          <ProfileCard
                            title="PPD Profile"
                            actions={
                              <div className={profileStyles.cardActions}>
                                {actionButtons.map((action) => (
                                  <button
                                    key={action.label}
                                    type="button"
                                    className={clsx(
                                      profileStyles.button,
                                      action.variant === 'primary' &&
                                        profileStyles.buttonPrimary
                                    )}
                                    disabled={action.loading}
                                    onClick={action.onClick}
                                  >
                                    {action.loading ? <ButtonSpinner /> : action.label}
                                  </button>
                                ))}
                                {menuItems.length > 0 && (
                                  <div
                                    className={profileStyles.actionMenuWrapper}
                                    ref={actionMenuRef}
                                  >
                                    <button
                                      type="button"
                                      aria-label="More actions"
                                      className={profileStyles.menuTrigger}
                                      onClick={() =>
                                        setIsActionMenuOpen((prevState) => !prevState)
                                      }
                                    >
                                      <span />
                                      <span />
                                      <span />
                                    </button>
                                    {isActionMenuOpen && (
                                      <div className={profileStyles.menuDropdown}>
                                        {menuItems.map((item) => (
                                          <button
                                            key={item.label}
                                            type="button"
                                            className={profileStyles.menuItem}
                                            onClick={() =>
                                              handleMenuSelection(item.onClick)
                                            }
                                          >
                                            {item.label}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            }
                          >
                            <div className={profileStyles.summary}>
                              <div className={profileStyles.avatar}>
                                {avatarUrl ? (
                                  <img
                                    src={avatarUrl}
                                    alt={userDetail?.fullName || 'PPD avatar'}
                                  />
                                ) : (
                                  <div className={profileStyles.avatarFallback}>
                                    {userDetail?.fullName?.[0]?.toUpperCase() || 'P'}
                                  </div>
                                )}
                                <label
                                  className={profileStyles.avatarUpload}
                                  htmlFor="ppd-profile-avatar"
                                >
                                  <input
                                    type="file"
                                    id="ppd-profile-avatar"
                                    accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                                    onChange={handleAvatarChange}
                                    disabled={isAvatarUploading}
                                  />
                                  <span className={profileStyles.editBadge}>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width={12}
                                      height={12}
                                      fill="currentColor"
                                      viewBox="0 0 16 16"
                                    >
                                      <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                                    </svg>
                                  </span>
                                </label>
                              </div>
                              <div className={profileStyles.summaryMain}>
                                <h2 className={profileStyles.summaryName}>
                                  {userDetail?.fullName || 'N/A'}
                                </h2>
                                <div className={profileStyles.summaryMeta}>
                                  {summaryCountry && <span>{summaryCountry}</span>}
                                  <span>{joinDate}</span>
                                </div>
                                <p className={profileStyles.summarySub}>{companyName}</p>
                                {summaryTags.length > 0 && (
                                  <div className={profileStyles.tagList}>
                                    {summaryTags.map((tag) => (
                                      <span key={tag} className={profileStyles.tag}>
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </ProfileCard>
                      
                          {onboardingPending && <OnboardingWarning />}
                          <div className={profileStyles.sectionGrid}>
                            <ProfileCard
                              className={profileStyles.pairedCard}
                              bodyClassName={profileStyles.pairedCardBody}
                            >
                              <div
                                className={clsx(
                                  profileStyles.pairedColumn,
                                  profileStyles.withDivider
                                )}
                              >
                                <div className={profileStyles.columnHeader}>
                                  <h4 className={profileStyles.columnTitle}>
                                    Personal Details
                                  </h4>
                                </div>
                                <ProfileInfoGrid
                                  fields={personalFields}
                                  columns={1}
                                  layout="inline"
                                />
                              </div>
                              <div className={profileStyles.pairedColumn}>
                                <div className={profileStyles.columnHeader}>
                                  <h4 className={profileStyles.columnTitle}>
                                    Business Information
                                  </h4>
                                </div>
                                <ProfileInfoGrid
                                  fields={businessInfoFields}
                                  columns={1}
                                  layout="inline"
                                />
                              </div>
                            </ProfileCard>
                            {userDetail?.payxAccounts?.length > 0 && (
                              <LinkedAccounts
                                accounts={mappedPayXAccounts}
                                onAddAccount={handleOpenPayXModal}
                                onLink={handleRequestLinkAccount}
                                onUnlink={handleUnlinkPayXAccount}
                                onRemovePayxAccount={handleRemobePayxAccount}
                              />
                            )}
                            <ProfileCard
                              title="Business Profile"
                              bodyClassName={profileStyles.singleColumnBody}
                            >
                              <ProfileInfoGrid
                                fields={businessProfileFields}
                                columns={1}
                                layout="inline"
                              />
                            </ProfileCard>
                            <ProfileCard title="Business Documents">
                              {hasDocumentTiles ? (
                                <>
                                  {importantDocuments.length > 0 && (
                                    <div
                                      style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: 16,
                                        marginBottom: 16,
                                      }}
                                    >
                                      {importantDocuments.map((tile) => (
                                        <div
                                          key={tile.title}
                                          className={profileStyles.pairedColumn}
                                          style={{
                                            flex: '1 1 48%',
                                            minWidth: 240,
                                          }}
                                        >
                                          <div
                                            className={clsx(
                                              profileStyles.columnHeader,
                                              profileStyles.columnHeaderNoBorder
                                            )}
                                          >
                                            <h4
                                              className={profileStyles.columnTitle}
                                            >
                                              {tile.title}
                                            </h4>
                                          </div>
                                          <div
                                            style={{
                                              display: 'flex',
                                              flexWrap: 'wrap',
                                              gap: 12,
                                              padding: '16px 20px',
                                            }}
                                          >
                                            {tile.files.map((file, fileIdx) => (
                                              <RenderMedia
                                                key={`${tile.title}-${fileIdx}`}
                                                item={file}
                                              />
                                            ))}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  {remainingDocuments.length > 0 &&
                                    remainingDocuments.map((tile, idx) => (
                                      <div
                                        key={`${tile.title}-${idx}`}
                                        className={clsx(
                                          profileStyles.pairedColumn,
                                          profileStyles.withDivider
                                        )}
                                      >
                                        <div
                                          className={clsx(
                                            profileStyles.columnHeader,
                                            profileStyles.columnHeaderNoBorder
                                          )}
                                        >
                                          <h4
                                            className={profileStyles.columnTitle}
                                          >
                                            {tile.title}
                                          </h4>
                                        </div>
                                        <div
                                          style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: 12,
                                            padding: '16px 20px',
                                          }}
                                        >
                                          {tile.files.map((file, fileIdx) => (
                                            <RenderMedia
                                              key={`${tile.title}-${idx}-${fileIdx}`}
                                              item={file}
                                            />
                                          ))}
                                        </div>
                                      </div>
                                    ))}
                                </>
                              ) : (
                                <p className={profileStyles.summarySub}>
                                  No documents uploaded yet.
                                </p>
                              )}
                            </ProfileCard>
                          
                          </div>
                        </div>
                      ) : (
                        <div className="container">
                          <Reviews
                            averageRating={userDetail?.averageRating}
                          />
                        </div>
                      )}
      </Spinner>

      {/* payX login */}
      {openPayXLoginModal && (
        <PayXLoginModal
          handleClose={() => {
            setOpenPayXLoginModal(false);
            setPayxLinkPreFillEmail(null);
          }}
          handleSuccess={handleSuccessPayXLogin}
          payxloading={payxloading}
          initialEmail={payxLinkPreFillEmail ?? ''}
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

      {selectBankOption && (
        <BankPayoutModal
          onClose={() => setSelectBankOption(false)}
          UserData={data?.getUser?.data}
          setAddBankModal={setAddBankModal}
          setopenplaid={setopenplaid}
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

      {openplaid && (
        <BankDetails onClose={() => setopenplaid(false)} />
      )}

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



