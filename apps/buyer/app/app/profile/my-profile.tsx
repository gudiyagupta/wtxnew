'use client';
// third party
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { pageEnterVariants, pageChildVariants } from '../../../utils/motionVariants';
import { Storage } from 'aws-amplify';
import { useQuery, useMutation } from '@apollo/client';
import { toast } from 'react-hot-toast';
import ReactCountryFlag from 'react-country-flag';
import { usePlaidLink } from 'react-plaid-link';
import Cookies from 'js-cookie';
import { useSearchParams } from 'next/navigation';
// Static
import {
  profileStyles,
  ProfileCard,
  ProfileInfoGrid,
} from '@wtx/shared/ui';
import OtpPage from '../../../components/modal/otp-modal';
import UpdateEmailModal from '../../../components/modal/update-email-modal';
import BankListModal from '../../../components/modal/bank-list-modal';
import LinkedAccounts from '../../../components/profile/LinkedAccounts';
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
import { LINK_PAYX, REMOVE_PAYX_ACCOUNT_BY_INDEX, UNLINK_PAYX } from '../../../graphql/queries/new-rfq/new-rfq';
// css
import 'react-toastify/dist/ReactToastify.css';
import 'apps/buyer/app/(auth)/components/auth-layout.css';
import ManageAccountModal from 'apps/buyer/components/modal/gdpr/ManageAccountModal';
import DeleteAccountModal from 'apps/buyer/components/modal/gdpr/DeleteAccountModal';
import { GDPR_DELETE_USER } from 'apps/buyer/graphql/queries/gdpr';
import { MixpanelUserReset } from 'apps/buyer/utils/mixPanel';
import BankPayoutModal from 'apps/buyer/components/modal/selectbankmodal';
import clsx from 'clsx';
import KycStartModal from 'apps/buyer/components/modal/kyc/KycStartModal';

const PROFILE_UPLOAD_MAX_SIZE_BYTES = 5 * 1024 * 1024;
const PROFILE_UPLOAD_ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
]);
const PROFILE_UPLOAD_ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg']);

const BuyerProfile = () => {
  const searchParams = useSearchParams();
  const [updateBuyer] = useMutation(UPDATE_BUYER);
  const [buyerId, setBuyerId] = useState('');
  const [buyerToken, setbuyerToken] = useState('');
  const [hasFetched, setHasFetched] = useState(false);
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
  const [selectBankOption, setSelectBankOption] = useState(false)
  const [openplaid, setopenplaid] = useState(false)
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement | null>(null);

  const [payXButtonText, setPayXButtonText] = useState<string>('Link PayX');
  const [openPayXLoginModal, setOpenPayXLoginModal] = useState<boolean>(false);
  const [payxLinkPreFillEmail, setPayxLinkPreFillEmail] = useState<string | null>(null);
  const [openPayXBankList, setOpenPayXBankList] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showKycModal, setShowKycModal] = useState<boolean>(false);
  const [kycLoading, setKycLoading] = useState<boolean>(false);
  const [SignIn] = useMutation(LOGIN_PAYX_USER, {
    context: { clientName: 'payx' }, // Set the endpoint context
  });
  const [verifyAndLinkPayxAccount] = useMutation(VERIFY_PAYX_TOKEN);
  const [linkPayXAccount] = useMutation(LINK_PAYX);
  const [unlinkPayXAccount] = useMutation(UNLINK_PAYX);
  const [removePayxAccountByIndex] = useMutation(REMOVE_PAYX_ACCOUNT_BY_INDEX);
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
    onCompleted: () => setHasFetched(true),
    onError: () => setHasFetched(true),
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
    const userID = Cookies.get('userId') || '';
    const token = Cookies.get('accessToken') || '';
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

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  useEffect(() => {
    if (searchParams.get('openBankDetails') === 'true') {
      setAddBankModal(true);
      window.history.replaceState(null, '', '/app/profile');
    }
  }, [searchParams]);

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
        window.location.href = "/login"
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
  // Set PayX cookies when account is linked (payxAccountId + refreshAccessToken at root); remove when unlinked
  useEffect(() => {
    if (buyerData?.payxAccountId && buyerData?.refreshAccessToken) {
      Cookies.set('refreshAccessToken', buyerData.refreshAccessToken, {
        expires: 1,
        secure: true,
      });
      Cookies.set('PayxId', buyerData.payxAccountId, {
        expires: 1,
        secure: true,
      });
    } else {
      Cookies.remove('refreshAccessToken');
      Cookies.remove('PayxId');
    }
  }, [buyerData]);
  const backToSignup = () => {
    setShowVerification(false);
    setOpen(true);
  };

  const handleMenuSelection = (callback: () => void) => {
    callback();
    setIsActionMenuOpen(false);
  };

  const handleAddBankClick = () => {
    setAddBankModal(true);
  };

  const successHandler = (email: any) => {
    setShowVerification(false);
    setOpen(false);
    toast.success('Email Updated successfully!');
    setUpdatedEmail(email);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const isAllowedType =
      PROFILE_UPLOAD_ALLOWED_MIME_TYPES.has(file.type) ||
      PROFILE_UPLOAD_ALLOWED_EXTENSIONS.has(extension);
    const isAllowedSize = file.size <= PROFILE_UPLOAD_MAX_SIZE_BYTES;

    if (!isAllowedType || !isAllowedSize) {
      toast.error('Please upload PNG or JPG files smaller than 5MB.');
      e.target.value = '';
      return;
    }

    const toastId = toast.loading('Uploading...');
    try {
      const stored = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${extension || 'png'}`,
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
    } catch (error: any) {
      toast.error(error?.message || 'Something went wrong during upload');
    } finally {
      toast.dismiss(toastId);
      e.target.value = '';
    }
  };

  // function to handle which payX modal to open
  const handlePayXModal = () => {
    setPayxLinkPreFillEmail(null);
    setOpenPayXLoginModal(true);
    // else setOpenPayXBankList(true);
    // if payxUserId - update payX

    //
  };

  // function to handle PayX Login success & link account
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
            wtxUserId: buyerId,
            wtxJwtToken: buyerToken,
          },
        },
      });

      if (data?.signIn?.status === 'success') {
        setOpenPayXLoginModal(false);

        // Call LINK_PAYX mutation with proper input structure
        try {
          const response = await linkPayXAccount({
            variables: {
              input: {
                email: values?.email,
                refreshAccessToken: data?.signIn?.refreshToken,
                refreshTokenExpiresIn: data?.signIn?.refreshTokenExpiresIn,
                token: data?.signIn?.token,
                tokenExpiredIn: data?.signIn?.tokenExpiredIn,
              },
            },
          });

          if (response?.data?.verifyAndLinkPayxAccount?.success) {
            toast.success(response?.data?.verifyAndLinkPayxAccount?.message);
            setOpenPayXLoginModal(false);
            getprofile();
          } else {
            toast.error(response?.data?.verifyAndLinkPayxAccount?.message);
          }
          setpayxLoading(false);
        } catch (linkError: any) {
          console.error('PayX link error:', linkError);
          toast.error(linkError?.message || 'Error linking PayX account');
          setOpenPayXLoginModal(false);
          setpayxLoading(false);
        }
      } else {
        toast.error(data?.signIn?.message);
        setpayxLoading(false);
        setOpenPayXLoginModal(false);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.message || 'Error signing in to PayX');
      setpayxLoading(false);
    }
  };
  // Open PayX login modal to link an inactive account: sign in with email → verifyAndLink → link
  const handleRequestLinkAccount = (account: any) => {
    setPayxLinkPreFillEmail(account.email);
    setOpenPayXLoginModal(true);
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
        Cookies.remove('refreshAccessToken');
        Cookies.remove('PayxId');
        getprofile();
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
        getprofile();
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

  const countryName = useMemo(() => {
    return (
      countriesList?.find((item: any) => item.code === buyerData?.country)
        ?.name || 'N/A'
    );
  }, [buyerData?.country, countriesList]);

  const joinDate = formatDate(buyerData?.createdAt);
  const verificationLabel = GetVerificationStatus(buyerData?.businessType);
  const verificationStatus = KycStatus(buyerData?.kyc?.status ?? '');
  const isVerificationPending = getKycStatus(buyerData?.kyc);

  const statusClass = clsx(
    profileStyles.statusBadge,
    verificationStatus === 'Verified'
      ? profileStyles.badgeVerified
      : verificationStatus.includes('Pending')
        ? profileStyles.badgePending
        : profileStyles.badgeAlert
  );

  const categories =
    buyerData?.categories?.filter((item: string) => item && item.trim()) ?? [];

  const hasCountryMeta =
    Boolean(buyerData?.country) && Boolean(countryName) && countryName !== 'N/A';
  const hasJoinDateMeta = Boolean(joinDate) && joinDate !== 'N/A';

  // Map payxAccounts array to LinkedAccount format
  const mappedPayXAccounts = useMemo(() => {
    if (!buyerData?.payxAccounts || !Array.isArray(buyerData.payxAccounts)) {
      return [];
    }
    return buyerData.payxAccounts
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
  }, [buyerData?.payxAccounts]);

  const handleEditProfile = () => {
    window.location.href = '/app/profile/edit/company-info';
  };

  const handleManageAddress = () => {
    window.location.href = '/app/address';
  };

  const personalFields = [
    { label: 'Full Name', value: buyerData?.fullName || 'N/A' },
    {
      label: 'Email ID',
      value: updatedEmail.length
        ? updatedEmail
        : buyerData?.email || 'N/A',
    },
    { label: 'Joined World TradeX in', value: joinDate },
    {
      label: `${verificationLabel} Status`,
      value: <span className={statusClass}>{verificationStatus}</span>,
    },
  ];

  const contactFields = [
    { label: 'Email', value: buyerData?.email || 'N/A' },
    { label: 'Phone Number', value: buyerData?.phone || 'N/A' },
  ];

  const companyFields = [
    { label: 'Company Name', value: buyerData?.businessName || 'N/A' },
    {
      label: 'User Type',
      value:
        buyerData?.businessType === 'Other'
          ? buyerData?.otherBusinessType || 'N/A'
          : buyerData?.businessType || 'N/A',
    },
    {
      label: 'Business Description',
      value: buyerData?.businessDescription || 'N/A',
    },
    {
      label: 'Business Address',
      value: formattedAddress(buyerData?.address),
    },
  ];

  const loginFields = [{ label: 'Password', value: '************' }];

  if (!hasFetched) {
    const shimmer: React.CSSProperties = {
      background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)',
      backgroundSize: '1200px 100%',
      animation: 'buyerProfileShimmer 1.4s ease-in-out infinite',
      borderRadius: 8,
      display: 'block',
    };
    const bone = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
      ...shimmer, width: w, height: h, ...extra,
    });

    return (
      <>
        <style>{`@keyframes buyerProfileShimmer{0%{background-position:-1200px 0}100%{background-position:1200px 0}}`}</style>
        <motion.section
          className={clsx('container', profileStyles.page)}
          style={{ paddingTop: '10px' }}
          variants={pageEnterVariants}
          initial="hidden"
          animate="visible"
        >
          {/* ProfileCard skeleton */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '20px 24px', marginBottom: 20 }}>
            {/* Card header row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={bone('100px', '22px', { borderRadius: 6 })} />
              <div style={{ display: 'flex', gap: 10 }}>
                <span style={bone('130px', '36px', { borderRadius: 8 })} />
                <span style={bone('36px', '36px', { borderRadius: 8 })} />
              </div>
            </div>
            {/* Avatar + summary row */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
              <span style={bone('88px', '88px', { borderRadius: '50%', flexShrink: 0 })} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}>
                <span style={bone('200px', '20px', { borderRadius: 6 })} />
                <span style={bone('130px', '14px', { borderRadius: 6 })} />
                <span style={bone('160px', '14px', { borderRadius: 6 })} />
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <span style={bone('70px', '24px', { borderRadius: 20 })} />
                  <span style={bone('90px', '24px', { borderRadius: 20 })} />
                </div>
              </div>
            </div>
          </div>

          {/* Section grid skeleton */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Paired card skeleton: Personal Details + Contact Information */}
            <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '20px 24px', display: 'flex', gap: 0 }}>
              {[0, 1].map((col) => (
                <div key={col} style={{ flex: 1, padding: '0 20px', borderLeft: col === 1 ? '1px solid #e5e7eb' : undefined }}>
                  <span style={bone('120px', '16px', { borderRadius: 6, marginBottom: 20, display: 'block' })} />
                  {[1, 0.9, 0.8, 1, 0.75].map((w, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <span style={bone(`${Math.round(w * 90)}px`, '13px', { borderRadius: 4 })} />
                      <span style={bone('120px', '13px', { borderRadius: 4 })} />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Company + Login card skeleton */}
            <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '20px 24px', display: 'flex', gap: 0 }}>
              {[0, 1].map((col) => (
                <div key={col} style={{ flex: 1, padding: '0 20px', borderLeft: col === 1 ? '1px solid #e5e7eb' : undefined }}>
                  <span style={bone('140px', '16px', { borderRadius: 6, marginBottom: 20, display: 'block' })} />
                  {[1, 0.85, 0.9, 0.7, 0.8, 0.6].map((w, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f3f4f6', opacity: 1 - i * 0.08 }}>
                      <span style={bone(`${Math.round(w * 110)}px`, '13px', { borderRadius: 4 })} />
                      <span style={bone('140px', '13px', { borderRadius: 4 })} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </motion.section>
      </>
    );
  }

  return (
    <>
      <motion.section
        className={clsx('container', profileStyles.page)}
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={pageChildVariants}>
        <ProfileCard
          title="Profile"
          actions={
            <div className={profileStyles.cardActions}>
              <button
                type="button"
                className={clsx(profileStyles.button, profileStyles.buttonPrimary)}
                onClick={() => setManageAccount(true)}
              >
                Manage Account
              </button>
              <div
                className={profileStyles.actionMenuWrapper}
                ref={actionMenuRef}
              >
                <button
                  type="button"
                  aria-label="More actions"
                  className={profileStyles.menuTrigger}
                  onClick={() => setIsActionMenuOpen((prev) => !prev)}
                >
                  <span />
                  <span />
                  <span />
                </button>
                {isActionMenuOpen && (
                  <div className={profileStyles.menuDropdown}>
                    <button
                      type="button"
                      className={profileStyles.menuItem}
                      onClick={() => handleMenuSelection(handleEditProfile)}
                    >
                      Edit Profile
                    </button>
                    {getKycStatus(buyerData?.kyc) === false && (
                      <button
                        type="button"
                        className={profileStyles.menuItem}
                        onClick={() => handleMenuSelection(handleAddBankClick)}
                      >
                        {buyerData?.isAccountAdded ? 'Edit Bank' : 'Add Bank'}
                      </button>
                    )}
                    {getKycStatus(buyerData?.kyc) === false && (
                      <button
                        type="button"
                        className={profileStyles.menuItem}
                        onClick={() => handleMenuSelection(handlePayXModal)}
                      >
                        {buyerData?.payxAccountId ? 'Update PayX' : 'Link PayX'}
                      </button>
                    )}
                    <button
                      type="button"
                      className={profileStyles.menuItem}
                      onClick={() =>
                        handleMenuSelection(() => setOpenChangePassword(true))
                      }
                    >
                      Change Password
                    </button>
                    <button
                      type="button"
                      className={profileStyles.menuItem}
                      onClick={() => handleMenuSelection(handleManageAddress)}
                    >
                      Manage Address
                    </button>
                  </div>
                )}
              </div>
            </div>
          }
        >
          <div className={profileStyles.summary}>
            <div className={profileStyles.avatar}>
              {buyerData?.image || imgUrl.length ? (
                <img
                  onError={({ currentTarget }) => {
                    currentTarget.onerror = null;
                    currentTarget.src =
                      'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png';
                  }}
                  src={imgUrl.length ? imgUrl : buyerData?.image}
                  alt={buyerData?.fullName || 'Profile avatar'}
                />
              ) : (
                <div className={profileStyles.avatarFallback}>
                  {buyerData?.fullName?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <label className={profileStyles.avatarUpload} htmlFor="profile">
                <input
                  type="file"
                  id="profile"
                  accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                  onChange={handleImageChange}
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
                {buyerData?.fullName || 'N/A'}
              </h2>
              {(hasCountryMeta || hasJoinDateMeta) && (
                <div className={profileStyles.summaryMeta}>
                  {hasCountryMeta && (
                    <>
                      <ReactCountryFlag
                        countryCode={buyerData?.country}
                        svg
                        style={{ width: '1.4em', height: '1.4em' }}
                      />
                      <span>{countryName}</span>
                    </>
                  )}
                  {hasJoinDateMeta && <span>{joinDate}</span>}
                </div>
              )}
              {categories.length > 0 && (
                <div className={profileStyles.tagList}>
                  {categories.map((item: string) => (
                    <span key={item} className={profileStyles.tag}>
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ProfileCard>
        </motion.div>
  {!buyerData?.onboardedStatus && (
          <motion.div variants={pageChildVariants} className={profileStyles.onboardingNotice}>
            <div>
              <h5 className={profileStyles.noticeTitle}>Onboarding Incomplete</h5>
              <p className={profileStyles.noticeText}>
                You must complete your buyer Onboarding and KYC/KYB to access RFQ/PO and other WTX platform features.
              </p>
            </div>
            <button
              type="button"
              className={clsx(profileStyles.button, profileStyles.buttonPrimary)}
              onClick={() => {
                window.location.href = '/onboarding';
              }}
            >
              Complete Onboarding
            </button>
          </motion.div>
        )}
        <motion.div variants={pageChildVariants} className={profileStyles.sectionGrid}>
          <ProfileCard
            className={profileStyles.pairedCard}
            bodyClassName={profileStyles.pairedCardBody}
          >
            <div className={clsx(profileStyles.pairedColumn, profileStyles.withDivider)}>
              <div className={profileStyles.columnHeader}>
                <h4 className={profileStyles.columnTitle}>Personal Details</h4>
              </div>
              <ProfileInfoGrid fields={personalFields} columns={1} layout="inline" />
            </div>
            <div className={profileStyles.pairedColumn}>
              <div className={profileStyles.columnHeader}>
                <h4 className={profileStyles.columnTitle}>Contact Information</h4>
              </div>
              <ProfileInfoGrid fields={contactFields} columns={1} layout="inline" />
            </div>
          </ProfileCard>
          {
            buyerData?.payxAccounts?.length > 0 && (
              <LinkedAccounts
                accounts={mappedPayXAccounts}
                onAddAccount={handlePayXModal}
                onLink={handleRequestLinkAccount}
                onUnlink={handleUnlinkPayXAccount}
                onRemovePayxAccount={handleRemobePayxAccount}
              />
            )
          }



          <ProfileCard
            className={profileStyles.pairedCard}
            bodyClassName={profileStyles.pairedCardBody}
          >
            <div className={clsx(profileStyles.pairedColumn, profileStyles.withDivider)}>
              <div className={profileStyles.columnHeader}>
                <h4 className={profileStyles.columnTitle}>Company Information</h4>
                {isVerificationPending && buyerData?.onboardedStatus && (
                  <div className={profileStyles.columnActions}>
                    <button
                      type="button"
                      className={clsx(
                        profileStyles.button,
                        profileStyles.buttonPrimary
                      )}
                      onClick={() => setShowKycModal(true)}
                    >
                      Verify Profile
                    </button>
                  </div>
                )}
              </div>
              <ProfileInfoGrid fields={companyFields} columns={1} layout="inline" />
            </div>
            <div className={profileStyles.pairedColumn}>
              <div className={profileStyles.columnHeader}>
                <h4 className={profileStyles.columnTitle}>Login Details</h4>
              </div>
              <ProfileInfoGrid fields={loginFields} columns={1} layout="inline" />
            </div>
          </ProfileCard>
        </motion.div>
      </motion.section>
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
      {/* {openPayXBankList && (
        <BankListModal
          banks={[]}
          btnText="Link Bank Account"
          handleLinkAccount={handleLinkAccount}
          onClose={() => setOpenPayXBankList(false)}
        />
      )} */}

      {selectBankOption && (
        <BankPayoutModal
          onClose={() => setSelectBankOption(false)}
          UserData={buyerData}
          setAddBankModal={setAddBankModal}
          setopenplaid={setopenplaid}
        />
      )}

      {openplaid && (
        <BankListModal
          banks={bankList}
          loading={bankLoader}
          addBank={() => {
            setopenplaid(false);
            setExistingModal(true);
            ready && fetchToken.length && openPlaid();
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
      <KycStartModal
        open={showKycModal}
        loading={kycLoading}
        businessType={buyerData?.businessType}
        onClose={() => setShowKycModal(false)}
        onStart={async () => {
          try {
            setKycLoading(true);
            await handleRequestKyc(RequestKYC);
            setShowKycModal(false);
          } finally {
            setKycLoading(false);
          }
        }}
      />
    </>
  );
};

export default BuyerProfile;
