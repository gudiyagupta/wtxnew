'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import clsx from 'clsx';
import styles from './rfq-selection.module.css';
import 'apps/buyer/app/(auth)/components/auth-layout.css';
import sellerIcon from '../../../../assets/rfq/seller.png';
import ppdIcon from '../../../../assets/rfq/ppd.png';
import goxIcon from '../../../../assets/rfq/gox.png';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import { useQuery, useMutation } from '@apollo/client';
import Cookies from 'js-cookie';
import WarningModal from 'apps/buyer/components/modal/WarningModal';
import { getKycStatus } from 'apps/buyer/utils/functions';
import KycStartModal from 'apps/buyer/components/modal/kyc/KycStartModal';
import { useRouter } from 'next/navigation';
import { REQUEST_KYC } from 'apps/buyer/graphql/mutation/shufti-pro';
import {
  ShipmentTypeSelectModal,
  type ShipmentTypeOption,
} from 'apps/buyer/components/new-rfq/common/shipment-type-select-modal';

const rfqSections = [
  {
    id: 'ppd-section',
    title: 'Product, Packers, Processors & Distributors',
    options: [
      {
        id: 'seller',
        title: 'Looking for Sellers & Farmers',
        description:
          'Choose this option to connect with verified sellers or farmers who can supply the raw materials or products you need.',
        href: '/app/new-rfq/create-rfq?sourcing=sellers',
        icon: sellerIcon,
        selected: true,
      },
      {
        id: 'ppd',
        title: 'Need Packers, Processors & Distributors',
        description:
          'Choose this option to reach agencies or businesses that handle product packing, processing, or distribution from farm to market.',
        href: '/app/new-rfq/create-rfq?sourcing=ppd',
        icon: ppdIcon,
        selected: false,
      },
    ],
  },
  {
    id: 'logistics-section',
    title: 'Transport & Logistics',
    options: [
      {
        id: 'logistics',
        title: 'GOX Solutions',
        description:
          'Select this option to connect with GoX logistics partners for reliable and timely transportation of your goods.',
        href: '/app/new-rfq/create-gox-rfq',
        icon: goxIcon,
        selected: false,
      },
    ],
  },
];

const RfqSelectionPage = () => {
    const router = useRouter();
  const [buyerId, setBuyerId] = useState<string>('');
  const [showOnboardingAlert, setShowOnboardingAlert] = useState<boolean>(false);
  const [showKycModal, setShowKycModal] = useState<boolean>(false);
  const [alertText, setAlertText] = useState<{ line1: string; line2: string }>({
    line1: '',
    line2: ''
  });
  const [pendingHref, setPendingHref] = useState<string>('');
  const [kycLoading, setKycLoading] = useState<boolean>(false);
  const [RequestKYC] = useMutation(REQUEST_KYC);

  const { data, loading: profileLoading, refetch } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });

  const buyerData = data?.getBuyer?.data;
  // True until the profile query actually resolves at least once — used to
  // avoid treating "not loaded yet" as "onboarding/KYC incomplete".
  const isProfileReady = !!buyerId && !profileLoading && !!data;

  useEffect(() => {
    const id = Cookies.get('userId') || '';
    setBuyerId(id);
  }, []);

  const handleSelectClick = (optionId: string, href: string) => {
    // Profile query hasn't resolved yet — bail out instead of judging
    // onboarding/KYC off of not-yet-loaded data (would false-positive as incomplete).
    if (!isProfileReady) {
      return;
    }

    // Check onboarding status first
    const isOnboardingComplete = buyerData && buyerData?.onboardedStatus;

    if (!isOnboardingComplete) {
      setPendingHref(href);
      setShowOnboardingAlert(true);
      setAlertText({
        line1: 'Please complete your onboarding before posting an RFQ.',
        line2: 'To complete onboarding, please click Yes.'
      });
      return;
    }

    // Check KYC status
    const rawKycFlag = getKycStatus(buyerData?.kyc ?? null);
    const isKycDone = !rawKycFlag;

    if (!isKycDone) {
      setPendingHref(href);
      setShowKycModal(true);
      return;
    }
  if (optionId === 'logistics') {
      setGoxRedirectBase(href);
      setIsShipmentTypeModalOpen(true);
      return;
    }
    // Both checks passed, navigate to the href
    window.location.href = href;
  };

  const handleOnboardingRedirect = () => {
    setShowOnboardingAlert(false);
    router.push('/onboarding');
  };

  const handleKycStart = async () => {
    setKycLoading(true);
    try {
      const response = await RequestKYC({
        variables: {
          userId: buyerId,
          userType: 'BUYER',
        },
      });

      if (response?.data?.requestKyc?.status === 200) {
        const referenceId = response.data.requestKyc?.data?.reference_id;
        if (referenceId) {
          Cookies.set('kycReferenceId', referenceId, { expires: 1 });
          window.open(
            `https://fc42f69f.resources.shuftipro.com/resources/iframe/?reference_id=${referenceId}`,
            '_blank',
            'width=600,height=700'
          );
        }
        setShowKycModal(false);
        // Refetch buyer data to update KYC status
        refetch();
      }
    } catch (error) {
      console.error('KYC request failed:', error);
    } finally {
      setKycLoading(false);
    }
  };

  const [isShipmentTypeModalOpen, setIsShipmentTypeModalOpen] = useState(false);
  const [goxRedirectBase, setGoxRedirectBase] = useState('/app/new-rfq/create-gox-rfq');

  const buildShipmentTypeRedirectUrl = (baseHref: string, shipmentTypeId: string) => {
    const [pathname, queryString = ''] = baseHref.split('?');
    const searchParams = new URLSearchParams(queryString);
    searchParams.set('shipmentType', shipmentTypeId);
    return `${pathname}?${searchParams.toString()}`;
  };

  // const handleRfqSelect = (optionId: string, href: string) => {
  //   if (optionId === 'logistics') {
  //     setGoxRedirectBase(href);
  //     setIsShipmentTypeModalOpen(true);
  //     return;
  //   }
  //   window.location.href = href;
  // };

  const handleShipmentTypeSelect = (shipmentType: ShipmentTypeOption) => {
    setIsShipmentTypeModalOpen(false);
    window.location.href = buildShipmentTypeRedirectUrl(
      goxRedirectBase,
      shipmentType.id
    );
  };

  return (
    <div className={styles.pageBackground}>
      <div className={styles.pageWrapper}>
        <TopHeader title="Create Request for Quotation"
          backoption={true}
        />

        <div className={clsx('container-xl', styles.sectionsContainer)}>
          {rfqSections.map((section) => (
            <div key={section.id} className={styles.section}>
              <h2 className={styles.sectionHeader}>{section.title}</h2>
              <div className={styles.groupedCardContainer}>
                {section.options.map((option) => (
                  <div key={option.id} className={styles.rfqCard}>
                    <div className={styles.rfqIcon}>
                      <Image
                        src={option.icon}
                        alt={option.title}
                        className={styles.iconImage}
                        width={57}
                        height={57}
                      />
                    </div>
                    <div className={styles.rfqContent}>
                      <h3 className={styles.rfqTitle}>{option.title}</h3>
                      <p className={styles.rfqDescription}>
                        {option.description}
                      </p>
                    </div>
                    <div className={styles.rfqAction}>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleSelectClick (option.id, option.href)}
                        disabled={!isProfileReady}
                      >
                        Select
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <ShipmentTypeSelectModal
          isOpen={isShipmentTypeModalOpen}
          onClose={() => setIsShipmentTypeModalOpen(false)}
          onSelect={handleShipmentTypeSelect}
        />
      </div>
      {showOnboardingAlert && (
        <WarningModal
          handleAlert={handleOnboardingRedirect}
          handleClose={() => setShowOnboardingAlert(false)}
          textLine1={alertText.line1}
          textLine2={alertText.line2}
        />
      )}

      {/* KYC Start Modal */}
      <KycStartModal
        open={showKycModal}
        loading={kycLoading}
        businessType="Individual"
        onClose={() => setShowKycModal(false)}
        onStart={handleKycStart}
      />
    </div>
  );
};

export default RfqSelectionPage;