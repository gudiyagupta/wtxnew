'use client';
import {
  profileStyles,
  ProfileCard,
  ProfileInfoGrid,
} from '@wtx/shared/ui';
import React, { useEffect, useRef, useState, useMemo } from 'react';
import type { ChangeEvent } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';
import { usePlaidLink } from 'react-plaid-link';
import Cookies from 'js-cookie';
import { Storage } from 'aws-amplify';
import clsx from 'clsx';
import { RenderMedia } from 'apps/seller/components';
// custom
import AddSellerFarm from '../../../components/modal/addProfileLocation';
import ForgotPassword from '../../../components/modal/change-password';
import {
  GET_USER_DETAILS,
  GET_SELLER_FARM_DETAIL,
  DELETE_SELLER_FARM,
  UPDATE_BANK_DETAILS,
  GET_ONBOARDING_PROGRESS,
  APPLY_FOR_SELLER_VERIFICATION,
} from '../../../graphql/queries/profile';
import {
  clearAllCookies,
  formatDate,
  formattedAddress,
  getKycStatus,
  handleRequestKyc,
  KycStatus,
  slugify,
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
import RevokeConsentModal from 'apps/seller/components/integrityTracker/revokeModal';
import DeleteAccountModal from 'apps/seller/components/modal/gdpr/DeleteAccountModal';
import ManageAccountModal from 'apps/seller/components/modal/gdpr/ManageAccountModal';
import { GDPR_DELETE_USER } from 'apps/seller/graphql/queries/gdpr';
import { MixpanelUserReset } from 'apps/seller/utils';
import BankPayoutModal from 'apps/seller/components/modal/BankPayoutModal';
import { STEP_WISE_ONBOARDING_ACTION } from 'apps/seller/graphql/mutation/auth';
import { LINK_PAYX, REMOVE_PAYX_ACCOUNT_BY_INDEX, UNLINK_PAYX } from '../../../graphql/queries/new-rfq';
import LinkedAccounts from '../../../components/profile/LinkedAccounts';
import { VERIFIED_SELLER_BADGE, VERIFIED_FARM_BADGE } from '../../../assets';
import Image from 'next/image';
import './profile-animations.css';

const PROFILE_UPLOAD_MAX_SIZE_BYTES = 5 * 1024 * 1024;
const PROFILE_UPLOAD_ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
]);
const PROFILE_UPLOAD_ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg']);

// Verification Status Types
enum VerificationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REVOKED = 'REVOKED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  NOT_APPLIED = 'NOT_APPLIED',
}

// Utility function to get verification status
const getVerificationStatus = (
  wtxApprovedSellerStatus: string | null | undefined,
  verificationStatus: string | null | undefined
): VerificationStatus => {
  // First check wtxApprovedSellerStatus, then fallback to verificationStatus
  const status = wtxApprovedSellerStatus || verificationStatus;
  
  if (!status) {
    return VerificationStatus.NOT_APPLIED;
  }
  const upperStatus = status.toUpperCase();
  return Object.values(VerificationStatus).includes(upperStatus as VerificationStatus)
    ? (upperStatus as VerificationStatus)
    : VerificationStatus.NOT_APPLIED;
};

// Utility function to calculate days until expiry
const getDaysUntilExpiry = (expiryDate: string | null | undefined): number | null => {
  if (!expiryDate) return null;
  try {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  } catch {
    return null;
  }
};

// Utility function to format date
const formatExpiryDate = (date: string | null | undefined): string => {
  if (!date) return '';
  try {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return date;
  }
};

const UserProfile = () => {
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
  const [payxLinkPreFillEmail, setPayxLinkPreFillEmail] = useState<string | null>(null);
  const [onboardingPending, setOnboardingPending] = useState<boolean>(false);
  const [openConsentModal, setOpenConsenrModal] = useState<boolean>(false);
  const [hasFetched, setHasFetched] = useState<boolean>(false);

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
  const [updateCommonDetails] = useMutation(STEP_WISE_ONBOARDING_ACTION);
  const [linkPayXAccount] = useMutation(LINK_PAYX);
  const [unlinkPayXAccount] = useMutation(UNLINK_PAYX);
  const [applyForSellerVerification, { loading: applyVerificationLoading }] = 
    useMutation(APPLY_FOR_SELLER_VERIFICATION);

  useEffect(() => {
    if (
      onboardingProgressData &&
      onboardingProgressData?.getOnboardingProgress?.completedSteps !==
      onboardingProgressData?.getOnboardingProgress?.totalSteps
    ) {
      setOnboardingPending(true);
    }
  }, [onboardingProgressData]);

  // Check URL for openDrawer param to open bank drawer
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const openDrawer = params.get('openDrawer');
      if (openDrawer === 'bank') {
        setSelectBankOption(true);
        // Clean up the URL without reloading
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, []);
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
  const [selectBankOption,setSelectBankOption]=useState(false)
  const [openplaid,setopenplaid]=useState(false)
  const [countriesList, setCountrieesList] = useState<any>([]);
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [isAvatarUploading, setIsAvatarUploading] = useState<boolean>(false);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement | null>(null);
  const profScrollObserverRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);
  const [deleteFarmDetails] = useMutation(DELETE_SELLER_FARM);
  const [removePayxAccountByIndex] = useMutation(REMOVE_PAYX_ACCOUNT_BY_INDEX);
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

  // treat "query not yet started" (currentSeller not set) as loading to prevent N/A flash
  const profileLoading = !currentSeller || loading;
  const farmProfileLoading = !currentSeller || farmLoading;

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

  const handleAvatarChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const isAllowedType =
      PROFILE_UPLOAD_ALLOWED_MIME_TYPES.has(file.type) ||
      PROFILE_UPLOAD_ALLOWED_EXTENSIONS.has(extension);
    const isAllowedSize = file.size <= PROFILE_UPLOAD_MAX_SIZE_BYTES;

    if (!isAllowedType || !isAllowedSize) {
      toast.error('Please upload PNG or JPG files smaller than 5MB.');
      event.target.value = '';
      return;
    }

    const toastId = toast.loading('Uploading...');
    try {
      setIsAvatarUploading(true);
      const ext = file.name.split('.').pop() || '';
      const key = `WTX-${Math.random()
        .toString(36)
        .substring(2, 15)}${ext ? `.${ext}` : ''}`;
      const uploaded = await Storage.put(key, file, {
        contentType: file.type,
      });
      const urlWithParams = await Storage.get(uploaded.key, {
        level: 'public',
      });
      const imageUrl =
        typeof urlWithParams === 'string'
          ? urlWithParams.split('?')[0]
          : '';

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
        refetchSellerDetails();
      } else {
        toast.error(
          response?.stepWiseOnboarding?.message ||
            'Failed to update profile',
          { id: toastId }
        );
      }
    } catch (err: any) {
      console.error('upload error', err);
      toast.error(err?.message || 'Something went wrong during upload', {
        id: toastId,
      });
    } finally {
      setIsAvatarUploading(false);
      const input = event.target;
      input.value = '';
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

  useEffect(() => {
    setAvatarUrl(SellerDetail?.image || '');
  }, [SellerDetail?.image]);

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
    setPayxLinkPreFillEmail(null);
    setOpenPayXLoginModal(true);
  };

  // function to handle PayX Login success & open acc list
  const handleSuccessPayXLogin = () => {
    setOpenPayXLoginModal(false);
  };

  // function to handle success link payx account
  const handleSuccessLinkPayx = () => {
    refetchSellerDetails();
    // setOpenPayXBankList(true);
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
        refetchSellerDetails();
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

  // function to handle add/edit bank details
  const handleAddBankClick = () => {
    if (getKycStatus(SellerDetail?.kyc)) {
      setShowKybPopup(true);
      return;
    }
    setSelectBankOption(true); // Open the modal
  };

  const handleAddFarm = () => {
    if (SellerDetail?.kyc?.status === 'verification.accepted') {
      setShowFarmModal(true);
    } else {
      toast.error('Please verify your KYB first');
    }
  };

  // Set PayX cookies when account is linked (payxAccountId + refreshAccessToken at root); remove when unlinked
  useEffect(() => {
    const sellerData = data?.getSellerDetailsById?.data;
    if (sellerData?.payxAccountId) {
      setPayxAccountId(sellerData?.payxAccountId);
    } else {
      setPayxAccountId(null);
    }
    if (sellerData?.payxAccountId && sellerData?.refreshAccessToken) {
      Cookies.set('payxRefreshToken', sellerData.refreshAccessToken, {
        expires: 1,
        secure: true,
      });
      Cookies.set('payxAccountId', sellerData.payxAccountId, {
        expires: 1,
        secure: true,
      });
    } else {
      Cookies.remove('payxRefreshToken');
      Cookies.remove('payxAccountId');
    }
  }, [data?.getSellerDetailsById?.data]);

  const hasPlaidAccount = Boolean(
    bankListData?.fetchPlaidDetail?.accounts?.length
  );
  const joinDate = formatDate(SellerDetail?.createdAt);
  const verificationStatus = KycStatus(SellerDetail?.kyc?.status || '');
  const isVerificationPending = getKycStatus(SellerDetail?.kyc);
  const statusClass = clsx(
    profileStyles.statusBadge,
    verificationStatus === 'Verified'
      ? profileStyles.badgeVerified
      : verificationStatus.includes('Pending')
      ? profileStyles.badgePending
      : profileStyles.badgeAlert
  );
  const summaryCountry =
    SellerDetail?.step1Data?.country || SellerDetail?.country || '';
  const companyName =
    SellerDetail?.step1Data?.registeredBusinessName ||
    SellerDetail?.businessName ||
    'N/A';
  const summaryTags = [
    SellerDetail?.step2Data?.typeOfIndustry,
    SellerDetail?.step2Data?.typeOfBusiness,
    ...(Array.isArray(SellerDetail?.step1Data?.serviceProvidedIn)
      ? SellerDetail?.step1Data?.serviceProvidedIn
      : []),
  ].filter((item): item is string => Boolean(item && item.trim()));
  const canManageAccount = getKycStatus(SellerDetail?.kyc) === false;
  const onboardingComplete = Boolean(SellerDetail?.onboardedStatus);
  const consentLabel =
    SellerDetail?.ssoConsent === true
      ? 'Revoke Consent'
      : SellerDetail?.ssoConsent === false
      ? 'Re-Grant Consent'
      : 'Grant Consent';
  // Map address from addresses array structure
  const addressFromStepData = SellerDetail?.step1Data?.addresses?.[0];
  const businessAddress = addressFromStepData 
    ? formattedAddress({
        addressLine1: addressFromStepData?.addressLine1,
        addressLine2: addressFromStepData?.addressLine2,
        city: addressFromStepData?.city,
        provinceState: addressFromStepData?.provinceState,
        country: addressFromStepData?.country,
        zipPostalCode: addressFromStepData?.zipPostalCode,
      })
    : formattedAddress(SellerDetail?.step1Data);

  // Map payxAccounts array to LinkedAccount format
  const mappedPayXAccounts = useMemo(() => {
    if (!SellerDetail?.payxAccounts || !Array.isArray(SellerDetail.payxAccounts)) {
      return [];
    }
    return SellerDetail.payxAccounts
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
  }, [SellerDetail?.payxAccounts]);

  // Account Status & Verification logic
  const verificationStatusValue = getVerificationStatus(
    SellerDetail?.wtxApprovedSellerStatus,
    SellerDetail?.verificationStatus
  );
  const daysUntilExpiry = getDaysUntilExpiry(SellerDetail?.verificationExpiredAt);
  const expiryDate = formatExpiryDate(SellerDetail?.verificationExpiredAt);
  const showExpiryWarning = daysUntilExpiry !== null && daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  const showApplyButton = verificationStatusValue !== VerificationStatus.APPROVED && 
                          verificationStatusValue !== VerificationStatus.PENDING;

  // Get status config
  const getStatusConfig = (status: VerificationStatus) => {
    switch (status) {
      case VerificationStatus.PENDING:
        return { label: 'Pending', badgeClass: profileStyles.badgePending };
      case VerificationStatus.APPROVED:
        return { label: 'Approved', badgeClass: profileStyles.badgeVerified };
      case VerificationStatus.REVOKED:
        return { label: 'Revoked', badgeClass: profileStyles.badgeAlert };
      case VerificationStatus.REJECTED:
        return { label: 'Rejected', badgeClass: profileStyles.badgeAlert };
      case VerificationStatus.EXPIRED:
        return { label: 'Expired', badgeClass: profileStyles.badgeAlert };
      case VerificationStatus.NOT_APPLIED:
        return { label: 'Not Applied', badgeClass: profileStyles.badgeAlert };
      default:
        return { label: 'Not Applied', badgeClass: profileStyles.badgeAlert };
    }
  };

  const statusConfig = getStatusConfig(verificationStatusValue);

  // Render Account Status & Verification component
  const renderAccountStatusVerification = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {verificationStatusValue === VerificationStatus.APPROVED ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', alignSelf:'end' }}>
                <Image
                  src={VERIFIED_SELLER_BADGE}
                  alt="Verified Seller Badge"
                  width={100}
                  height={25}
                  // style={{ objectFit: 'contain' }}
                />
              </div>
              {expiryDate ? (
                <div style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 500 }}>
                  Valid until: {expiryDate}
                </div>
              ) : (
                <div style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 500 }}>
                  Valid until: Not specified
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', alignSelf:'end' }}>
              <span className={clsx(profileStyles.statusBadge, statusConfig.badgeClass)}>
                {statusConfig.label}
              </span>
            </div>
          )}
        </div>
        
        {showExpiryWarning && (
          <div
            style={{
              padding: '12px 16px',
              backgroundColor: '#fef3c7',
              border: '1px solid #fcd34d',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ flexShrink: 0, marginTop: '2px' }}
            >
              <path
                d="M10 2C5.58 2 2 5.58 2 10C2 14.42 5.58 18 10 18C14.42 18 18 14.42 18 10C18 5.58 14.42 2 10 2ZM10 13.5C9.59 13.5 9.25 13.16 9.25 12.75C9.25 12.34 9.59 12 10 12C10.41 12 10.75 12.34 10.75 12.75C10.75 13.16 10.41 13.5 10 13.5ZM10.75 10.5C10.75 10.91 10.41 11.25 10 11.25C9.59 11.25 9.25 10.91 9.25 10.5V6.5C9.25 6.09 9.59 5.75 10 5.75C10.41 5.75 10.75 6.09 10.75 6.5V10.5Z"
                fill="#d97706"
              />
            </svg>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, color: '#92400e', marginBottom: '4px', fontSize: '0.875rem' , textAlign:'left' }}>
                Verification Expiring Soon
              </div>
              <div style={{ fontSize: '0.875rem', color: '#78350f', lineHeight: '1.5', textAlign:'left' }}>
                Your account verification will expire in {daysUntilExpiry} {daysUntilExpiry === 1 ? 'day' : 'days'}.
                <br />
                If not renewed, your verified badge will be automatically suspended.
                {expiryDate && (
                  <>
                    <br />
                    Expires on {expiryDate}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {showApplyButton && (
          <button
            type="button"
            className={clsx(profileStyles.button, profileStyles.buttonPrimary)}
            onClick={async () => {
              try {
                const { data } = await applyForSellerVerification();
                if (data?.applyForSellerVerification?.success) {
                  toast.success(data.applyForSellerVerification.message || 'Verification application submitted successfully!');
                  // Refetch user details to update the status
                  refetchSellerDetails();
                } else {
                  toast.error(data?.applyForSellerVerification?.message || 'Failed to submit verification application.');
                }
              } catch (error: any) {
                console.error('Apply verification error:', error);
                toast.error(error?.message || 'An error occurred while submitting verification application.');
              }
            }}
            disabled={applyVerificationLoading}
            style={{ alignSelf: 'flex-end', marginTop: '4px' }}
          >
            {applyVerificationLoading ? <ButtonSpinner /> : 'Apply for Verification'}
          </button>
        )}
      </div>
    );
  };

  const personalFields = [
    { label: 'Full Name', value: SellerDetail?.fullName || 'N/A' },
    { label: 'Email ID', value: SellerDetail?.email || 'N/A' },
    { label: 'Registered On', value: joinDate },
    {
      label: 'KYB Status',
      value: <span className={statusClass}>{verificationStatus}</span>,
    },
    // Only show Account Status & Verification when KYB is verified
    ...(verificationStatus === 'Verified' ? [{
      label: 'Account Status & Verification',
      value: renderAccountStatusVerification(),
    }] : []),
  ];

  const businessInfoFields = [
    {
      label: 'Registered Business Name',
      value: SellerDetail?.step1Data?.registeredBusinessName || 'N/A',
    },
    {
      label: 'USDA (FSA) Farm Number',
      value: SellerDetail?.step1Data?.usdaNumber || 'N/A',
    },
    {
      label: 'Registered Business Address',
      value: businessAddress,
    },
  ];

  const businessProfileFields = [
    {
      label: 'Type of Business',
      value: SellerDetail?.step2Data?.typeOfBusiness || 'N/A',
    },
    {
      label: 'Type of Industry',
      value: SellerDetail?.step2Data?.typeOfIndustry || 'N/A',
    },
    {
      label: 'Business Registration Number',
      value: SellerDetail?.step2Data?.businessRegistrationNumber || 'N/A',
    },
    {
      label: 'Business Email ID',
      value:
        SellerDetail?.step2Data?.businessEmailId ||
        SellerDetail?.email ||
        'N/A',
    },
    {
      label: 'Business Phone Number',
      value:
        SellerDetail?.step2Data?.businessPhoneNumber ||
        SellerDetail?.phone ||
        'N/A',
    },
    {
      label: 'Company Website',
      value: SellerDetail?.step2Data?.companyWebsite ? (
        <a
          href={SellerDetail?.step2Data?.companyWebsite}
          target="_blank"
          rel="noreferrer"
        >
          {SellerDetail?.step2Data?.companyWebsite}
        </a>
      ) : (
        'N/A'
      ),
    },
    {
      label: 'Business Description',
      value: SellerDetail?.step2Data?.aboutCompany || 'N/A',
    },
  ];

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

  const documents = SellerDetail?.step3Data;
  type DocumentTile = { title: string; files: any[] };
  const documentTiles: DocumentTile[] = [];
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
    documents.additionalCertificates.forEach(
      (certificate: any, idx: number) => {
        pushDocumentTile(
          certificate?.additionalCertificateName || `Certificate ${idx + 1}`,
          certificate?.additionalCertifications
        );
      }
    );
  } else if (Array.isArray(documents?.additionalCertifications)) {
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
    documents?.companyImagesVideos.length
  ) {
    pushDocumentTile(
      'Company Images/Videos',
      documents?.companyImagesVideos
    );
  }

  if (
    Array.isArray(documents?.awardsRecognition) &&
    documents?.awardsRecognition.length
  ) {
    pushDocumentTile('Awards & Recognition', documents?.awardsRecognition);
  }

  const hasDocumentTiles = documentTiles.length > 0;

  const navigateToEdit = (section: string) => {
    window.location.href = `/app/profile/edit?details=${section}`;
  };

  const navigateToCompanyInfo = () => {
    window.location.href = '/app/profile/edit/profile-info';
  };

  const handleManageAddress = () => {
    window.location.href = '/app/address';
  };

  const handleViewStorefront = () => {
    if (!SellerDetail?.step1Data?.registeredBusinessName) return;
    window.location.href = `/seller-storefront/${slugify(
      SellerDetail?.step1Data?.registeredBusinessName
    )}`;
  };

  const menuItems = [
    {
      label: consentLabel,
      visible: onboardingComplete,
      onClick: () => setOpenConsenrModal(true),
    },
    {
      label: 'View Storefront',
      visible:
        onboardingComplete && Boolean(SellerDetail?.step1Data?.registeredBusinessName),
      onClick: () => handleViewStorefront(),
    },
    {
      label: payxAccountId ? 'Update PayX' : 'Link PayX',
      visible: canManageAccount && onboardingComplete,
      onClick: () => handlePayXModal(),
    },
    {
      label: 'Change Password',
      visible: true,
      onClick: () => setOpenChangePassword(true),
    },
    {
      label: 'Manage Address',
      visible: true,
      onClick: handleManageAddress,
    },
  ].filter((item) => item.visible);

  const actionButtons = [
    {
      label: 'Edit Profile',
      visible: true,
      onClick: navigateToCompanyInfo,
      variant: 'secondary',
    },
    {
      label: 'Bank Payouts',
      visible: true,
      onClick: () => handleAddBankClick(),
    },
    {
      label: 'Switch to PPD',
      visible: SellerDetail?.generatedFromPPD === true,
      onClick: handleSwitchToPPD,
      loading: switchToPpdLoading,
      variant: 'secondary',
    },
    {
      label: 'Verify Profile',
      visible: getKycStatus(SellerDetail?.kyc) && SellerDetail?.onboardedStatus,
      onClick: () => {
        handleRequestKyc(RequestKYC);
      },
      variant: 'primary',
    },
    {
      label: 'Manage Account',
      visible: true,
      onClick: () => setManageAccount(true),
      variant: 'primary',
    },
  ].filter((action) => action.visible);

  const handleMenuSelection = (callback: () => void) => {
    callback();
    setIsActionMenuOpen(false);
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
        refetchSellerDetails();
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

  // Scroll-enter observer for below-fold profile sections — must run after loading vars are declared
  useEffect(() => {
    profScrollObserverRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            profScrollObserverRef.current?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04 }
    );
    const targets = document.querySelectorAll('.prof-scroll-enter');
    targets.forEach((el) => profScrollObserverRef.current?.observe(el));
    return () => profScrollObserverRef.current?.disconnect();
  }, [profileLoading, farmProfileLoading]);

  return (
    <div className={clsx('container', profileStyles.page)} style={{paddingTop:"10px"}}>

        {/* ── Hero: Seller Profile Card ── */}
        {profileLoading ? (
          <div className="prof-skel-card prof-section-reveal delay-0">
            <div className="prof-skel-card-header">
              <div className="prof-shimmer prof-skel-card-title" />
              <div className="prof-skel-card-actions">
                {[130, 110, 110, 90].map((w) => (
                  <div key={w} className="prof-shimmer prof-skel-btn" style={{ width: w }} />
                ))}
              </div>
            </div>
            <div className="prof-skel-hero-body">
              <div className="prof-skel-hero-summary">
                <div className="prof-shimmer prof-skel-avatar" />
                <div className="prof-skel-summary-body">
                  <div className="prof-shimmer prof-skel-name" />
                  <div className="prof-shimmer prof-skel-meta" />
                  <div className="prof-shimmer prof-skel-company" />
                  <div className="prof-skel-tags">
                    {[90, 100, 80].map((w) => (
                      <div key={w} className="prof-shimmer prof-skel-tag" style={{ width: w }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="prof-content-reveal delay-0">
        <ProfileCard
          title="Seller Profile"
          actions={
            <div className={profileStyles.cardActions}>
              {actionButtons.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  className={clsx(
                    profileStyles.button,
                    action.variant === 'primary' && profileStyles.buttonPrimary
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
                          onClick={() => handleMenuSelection(item.onClick)}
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
                  alt={SellerDetail?.fullName || 'Seller avatar'}
                />
              ) : (
                <div className={profileStyles.avatarFallback}>
                  {SellerDetail?.fullName?.[0]?.toUpperCase() || 'S'}
                </div>
              )}
              <label
                className={profileStyles.avatarUpload}
                htmlFor="seller-profile-avatar"
              >
                <input
                  type="file"
                  id="seller-profile-avatar"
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
                {SellerDetail?.fullName || 'N/A'}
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
        </div>
        )}

        {!profileLoading && (!onboardingComplete || onboardingPending) && (
          <div className={`${profileStyles.onboardingNotice} prof-content-reveal delay-0`}>
            <div>
              <h5 className={profileStyles.noticeTitle}>Onboarding Incomplete</h5>
              <p className={profileStyles.noticeText}>
                You must complete your Seller Onboarding and KYB to access
                product listing and other WTX platform features.
              </p>
            </div>
            <button
              type="button"
              className={clsx(
                profileStyles.button,
                profileStyles.buttonPrimary
              )}
              onClick={() => {
                window.location.href = '/onboarding';
              }}
            >
              Complete Onboarding
            </button>
          </div>
        )}

        <div className={profileStyles.sectionGrid}>

          {/* ── Personal Details + Business Info ── */}
          {profileLoading ? (
            <div className="prof-skel-card prof-section-reveal delay-1">
              <div className="prof-skel-paired">
                {['Personal Details', 'Business Information'].map((title) => (
                  <div key={title} className="prof-skel-column">
                    <div className="prof-shimmer prof-skel-col-title" />
                    {[75, 60, 80, 55].map((w, i) => (
                      <div key={i} className="prof-skel-field">
                        <div className="prof-shimmer prof-skel-field-label" />
                        <div className="prof-shimmer prof-skel-field-value" style={{ width: `${w}%` }} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="prof-content-reveal delay-1">
          <ProfileCard
            className={profileStyles.pairedCard}
            bodyClassName={profileStyles.pairedCardBody}
          >
            <div
              className={clsx(profileStyles.pairedColumn, profileStyles.withDivider)}
            >
              <div className={profileStyles.columnHeader}>
                <h4 className={profileStyles.columnTitle}>Personal Details</h4>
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
          </div>
          )}

          <LinkedAccounts
            accounts={mappedPayXAccounts}
            onAddAccount={handlePayXModal}
            onLink={handleRequestLinkAccount}
            onUnlink={handleUnlinkPayXAccount}
            onRemovePayxAccount={handleRemobePayxAccount}
          />

          {/* ── Business Profile ── */}
          {profileLoading ? (
            <div className="prof-skel-card prof-section-reveal delay-2">
              <div className="prof-skel-card-header">
                <div className="prof-shimmer prof-skel-card-title" style={{ width: 150 }} />
              </div>
              <div className="prof-skel-biz-body">
                {[70, 55, 80, 60, 65, 75].map((w, i) => (
                  <div key={i} className="prof-skel-field">
                    <div className="prof-shimmer prof-skel-field-label" />
                    <div className="prof-shimmer prof-skel-field-value" style={{ width: `${w}%` }} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="prof-content-reveal delay-2">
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
          </div>
          )}

          {/* ── Business Documents ── */}
          {profileLoading ? (
            <div className="prof-skel-card prof-scroll-enter">
              <div className="prof-skel-card-header">
                <div className="prof-shimmer prof-skel-card-title" style={{ width: 170 }} />
              </div>
              <div className="prof-skel-docs-body">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="prof-skel-doc-tile">
                    <div className="prof-shimmer prof-skel-doc-title" />
                    <div className="prof-skel-doc-files">
                      {[0, 1].map((j) => (
                        <div key={j} className="prof-shimmer prof-skel-doc-file" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="prof-scroll-enter">
          <ProfileCard
            className={profileStyles.pairedCard}
            bodyClassName={profileStyles.pairedCardBody}
            title="Business Documents"
          >
            {hasDocumentTiles ? (
              documentTiles.map((tile, idx) => (
                <div
                  key={`${tile.title}-${idx}`}
                  className={clsx(
                    profileStyles.pairedColumn,
                    idx !== 0 && profileStyles.withDivider
                  )}
                >
                  <div
                    className={clsx(
                      profileStyles.columnHeader,
                      profileStyles.columnHeaderNoBorder
                    )}
                  >
                    <h4 className={profileStyles.columnTitle}>{tile.title}</h4>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 12,
                      padding: '16px 20px',
                    }}
                  >
                    {tile.files.map((file: any, fileIdx: number) => (
                      <RenderMedia
                        key={`${tile.title}-${idx}-${fileIdx}`}
                        item={file}
                      />
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className={clsx(profileStyles.summarySub, profileStyles.emptyState)}>
                No documents uploaded yet.
              </p>
            )}
          </ProfileCard>
          </div>
          )}

          {/* ── Farm Details ── */}
          {farmProfileLoading ? (
            <div className="prof-skel-card prof-scroll-enter">
              <div className="prof-skel-card-header">
                <div className="prof-shimmer prof-skel-card-title" style={{ width: 130 }} />
                <div className="prof-shimmer prof-skel-btn-sm" />
              </div>
              <div className="prof-skel-farm-body">
                {[0, 1].map((i) => (
                  <div key={i} className="prof-skel-farm-item">
                    <div className="prof-skel-farm-row">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="prof-shimmer prof-skel-farm-name" />
                        <div className="prof-shimmer prof-skel-farm-num" />
                      </div>
                      <div className="prof-shimmer prof-skel-farm-badge" />
                    </div>
                    <div className="prof-shimmer prof-skel-field-value" style={{ width: '60%' }} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="prof-scroll-enter">
          <ProfileCard
            title="Farm Details"
            actions={
              <button
                type="button"
                className={clsx(
                  profileStyles.button,
                  profileStyles.buttonPrimary
                )}
                onClick={handleAddFarm}
              >
                Add New Farm
              </button>
            }
          >
          {Array.isArray(FarmDetail) && FarmDetail.length > 0 ? (
            <div className={profileStyles.farmList}>
              {FarmDetail.map((farm: any, index: number) => {
                // Farm verification status logic
                const farmVerificationStatus = getVerificationStatus(
                  farm?.wtxFarmStatus,
                  farm?.verificationStatus
                );
                const farmDaysUntilExpiry = getDaysUntilExpiry(farm?.verificationExpiryDate);
                const farmExpiryDate = formatExpiryDate(farm?.verificationExpiryDate);
                const showFarmExpiryWarning = farmDaysUntilExpiry !== null && farmDaysUntilExpiry <= 30 && farmDaysUntilExpiry > 0;
                const showFarmApplyButton = true; // Always show button, but change text based on status
                const farmButtonText = 
                  farmVerificationStatus === VerificationStatus.PENDING ? 'View Status' :
                  farmVerificationStatus === VerificationStatus.APPROVED ? 'View Detail' :
                  farmVerificationStatus === VerificationStatus.EXPIRED ? 'Renew' :
                  'Apply for Verification';
                const farmStatusConfig = getStatusConfig(farmVerificationStatus);
                const farmCreatedDate = formatDate(farm?.createdAt);

                return (
                  <div
                    key={farm?.id || index}
                    className={profileStyles.farmListItem}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', flexWrap: 'wrap', gap: '12px' }}>
                      <div style={{ flex: 1, minWidth: '200px' }}>
                        <p
                          style={{
                            margin: 0,
                            fontWeight: 600,
                            color: '#0f172a',
                            fontSize: '1rem',
                          }}
                        >
                          {farm?.farmName || `Farm ${index + 1}`}
                        </p>
                        {farm?.farmNumber && (
                          <p style={{ margin: '4px 0', color: '#475569', fontSize: '0.875rem' }}>
                            Farm Number: {farm.farmNumber}
                          </p>
                        )}
                      </div>
                      {farmVerificationStatus === VerificationStatus.APPROVED ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Image
                            src={VERIFIED_FARM_BADGE}
                            alt="Verified Farm Badge"
                            width={100}
                            height={25}
                          />
                        </div>
                      ) : (
                        <span className={clsx(profileStyles.statusBadge, farmStatusConfig.badgeClass)}>
                          {farmStatusConfig.label}
                        </span>
                      )}
                    </div>
                    <p style={{ margin: '4px 0', color: '#475569', fontSize: '0.875rem' }}>
                      {formattedAddress(farm?.location)}
                    </p>
                    {farmCreatedDate && (
                      <p style={{ margin: '4px 0', color: '#64748b', fontSize: '0.875rem' }}>
                        Created: {farmCreatedDate}
                      </p>
                    )}
                    {farmVerificationStatus === VerificationStatus.APPROVED && farmExpiryDate && (
                      <p style={{ margin: '4px 0', color: '#64748b', fontSize: '0.875rem' }}>
                        Verification Expiry: {farmExpiryDate}
                      </p>
                    )}
                    {farmVerificationStatus === VerificationStatus.APPROVED && !farmExpiryDate && (
                      <p style={{ margin: '4px 0', color: '#64748b', fontSize: '0.875rem' }}>
                        Verification Expiry: N/A
                      </p>
                    )}
                    {showFarmExpiryWarning && (
                      <div
                        data-test-expiry-warning
                        style={{
                          padding: '12px 16px',
                          backgroundColor: '#fef3c7',
                          border: '1px solid #fcd34d',
                          borderRadius: '8px',
                          marginTop: '8px',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '12px',
                        }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          style={{ flexShrink: 0, marginTop: '2px' }}
                        >
                          <path
                            d="M10 2C5.58 2 2 5.58 2 10C2 14.42 5.58 18 10 18C14.42 18 18 14.42 18 10C18 5.58 14.42 2 10 2ZM10 13.5C9.59 13.5 9.25 13.16 9.25 12.75C9.25 12.34 9.59 12 10 12C10.41 12 10.75 12.34 10.75 12.75C10.75 13.16 10.41 13.5 10 13.5ZM10.75 10.5C10.75 10.91 10.41 11.25 10 11.25C9.59 11.25 9.25 10.91 9.25 10.5V6.5C9.25 6.09 9.59 5.75 10 5.75C10.41 5.75 10.75 6.09 10.75 6.5V10.5Z"
                            fill="#d97706"
                          />
                        </svg>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: '#92400e', marginBottom: '4px', fontSize: '0.875rem', textAlign: 'left' }}>
                            Verification Expiring Soon
                          </div>
                          <div style={{ fontSize: '0.875rem', color: '#78350f', lineHeight: '1.5', textAlign: 'left' }}>
                            <span data-test-expiry-days>
                              Your farm verification will expire in {farmDaysUntilExpiry} {farmDaysUntilExpiry === 1 ? 'day' : 'days'}.
                            </span>
                            <br />
                            If not renewed, your verified badge will be automatically suspended.
                            {farmExpiryDate && (
                              <>
                                <br />
                                Expires on {farmExpiryDate}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    {showFarmApplyButton && (
                      <button
                        type="button"
                        className={clsx(profileStyles.button, profileStyles.buttonPrimary)}
                        onClick={() => {
                          if (farmVerificationStatus === VerificationStatus.PENDING) {
                            // Navigate to status page when pending
                            window.location.href = `/app/profile/farm-verification/${farm?.id}/status`;
                          } else if (farmVerificationStatus === VerificationStatus.APPROVED) {
                            // Navigate to view detail page
                            window.location.href = `/app/profile/farm-verification/${farm?.id}/details`;
                          } else {
                            // Navigate to apply/renew verification page
                            window.location.href = `/app/profile/farm-verification/${farm?.id}`;
                          }
                        }}
                        style={{ alignSelf: 'flex-end', marginTop: '8px' }}
                        data-test-apply-button
                      >
                        {farmButtonText}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
              <p className={profileStyles.summarySub}>
                No farms to display yet.
              </p>
            )}
          </ProfileCard>
          </div>
          )}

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
            setOpenBankListModal(false);
          }}
          selectedBank={selectedBank}
          setSelectedBank={setSelectedBank}
        />
      )}

      {openPayXLoginModal && (
        <PayXLoginModal
          handleSuccessPayXLogin={handleSuccessPayXLogin}
          handleClose={() => {
            setOpenPayXLoginModal(false);
            setPayxLinkPreFillEmail(null);
          }}
          handleSuccessLinkPayx={handleSuccessLinkPayx}
          isPayxLinked={Boolean(payxAccountId)}
          initialEmail={payxLinkPreFillEmail ?? ''}
        />
      )}

      <RevokeConsentModal
        show={openConsentModal}
        sellerDetails={SellerDetail}
        onClose={() => {
          setOpenConsenrModal(false);
        }}
      />

      {selectBankOption && (
        <BankPayoutModal
          onClose={() => setSelectBankOption(false)}
          UserData={data?.getSellerDetailsById?.data}
          setAddBankModal={setAddBankModal}
          setopenplaid={setopenplaid}
          hasPlaidAccount={hasPlaidAccount}
        />
      )}

      {openplaid && (
        <BankListModal
          banks={bankList}
          loading={bankLoader}
          addBank={() => {
            setExistingModal(true);
            ready && fetchToken.length && openPlaid();
            setopenplaid(false);
          }}
          onClose={() => {
            setopenplaid(false);
            setExistingModal(false);
          }}
          successHandler={() => {
            refetchBankList();
            setopenplaid(false);
          }}
          selectedBank={selectedBank}
          setSelectedBank={setSelectedBank}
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
    </div>
  );
};

export default UserProfile;
