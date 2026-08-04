'use client';
// third-party imports
import React from 'react';
import { formatUnit } from '@wtx/helper';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { StaticImageData } from 'next/image';
import { ArrowLeft, Check, Clock, Settings, Share2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import { useParams, useRouter } from 'next/navigation';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
// custom imports
import { useTheme } from '../theme-context';
import { Button } from 'apps/seller/components/seller-storefront/ui/button';
import { ShareLinkModal } from '@wtx/shared/ui';
// graphql imports
import {
  GET_PRODUCT_LIST_STOREFRONT,
  GET_SELLER_PRODUCT_OF_STOREFRONT,
  GET_STORE_FRONT_THEME,
  GET_STOREFRONT_THEME_BY_SELLER_ID,
} from 'apps/seller/graphql/queries';
import {
  PUBLISH_PRODUCTS,
  PUBLISH_THEME,
  TOGGLE_STOREFRONT,
  UNPUBLISH_PRODUCTS,
} from 'apps/seller/graphql/mutation';
import {
  GET_ONBOARDING_PROGRESS,
  GET_SELLER_FARM_DETAIL,
  GET_USER_DETAILS,
} from 'apps/seller/graphql/queries/profile';
import '../customize/customize.css';
import '../storefront-animations.css';
import Standard from '../../../../assets/layoutstandard.png';
import CertificationFocus from '../../../../assets/layoutCertificationFocus.png';
import HeroBanner from '../../../../assets/layoutHeroBanner.png';
import ProductFirst from '../../../../assets/layoutProductFirst.png';
import PdfIcon from '../../../../assets/Frame.png';
import DownloadVector from '../../../../assets/DownloadVector.png';
import { deslugify, handleDownload, slugify } from 'apps/seller/utils';
import Cookies from 'js-cookie';
import { BsArrowBarLeft } from 'react-icons/bs';
import { BUYER_URL, SELLER_URL } from 'apps/seller/constants/env';
import { NewArrivalsCard } from 'apps/seller/components/cards/NewArrivalsCard';
import rightVerified from '../../../../assets/rightVerified.png';
import pendingStatusIcon from '../../../../assets/pending-status-icon.png';

// Theme presets matching the UI
// const THEME_PRESETS = [
//   { id: 'classic', name: 'Classic', colors: ['bg-blue-500', 'bg-green-500'] },
//   { id: 'modern', name: 'Modern', colors: ['bg-cyan-500', 'bg-teal-500'] },
//   { id: 'minimal', name: 'Minimal', colors: ['bg-red-400', 'bg-orange-400'] },
//   { id: 'bold', name: 'Bold', colors: ['bg-purple-600', 'bg-orange-400'] },
// ];

// Layout options
const LAYOUT_OPTIONS: {
  id: string;
  name: string;
  image: string | StaticImageData;
}[] = [
    {
      id: 'layout-1',
      name: 'Standard',
      image: Standard,
    },
    {
      id: 'layout-2',
      name: 'Certification Focus',
      image: CertificationFocus,
    },
    {
      id: 'layout-3',
      name: 'Hero Banner',
      image: HeroBanner,
    },
    {
      id: 'layout-4',
      name: 'Product First',
      image: ProductFirst,
    },
  ];
export interface Product {
  [x: string]: unknown;
  id: string;
  image: string;
  productName: string;
  stock: number;
  name: string;
  unitPrice: number;
  averageRating: number;
  unitType: string;
}

export interface FeaturedProduct {
  _id: string;
  productId: string;
  productName: string;
  price: number;
  rating: number;
  isPublished: boolean;
  sellerId: string;
}

export interface StoreAsset {
  url: string;
  type: string;
  id: string;
  name: string;
  desc?: string;
}

type VerificationBadgeProps = {
  isVerified: boolean;
  className: string;
  verifiedAlt: string;
  unverifiedAlt: string;
};

const VerificationBadge = ({
  isVerified,
  className,
  verifiedAlt,
  unverifiedAlt,
}: VerificationBadgeProps) => (
  <span
    className={`${className} ${isVerified ? 'is-verified' : 'is-unverified'}`}
    aria-label={isVerified ? verifiedAlt : unverifiedAlt}
    title={isVerified ? verifiedAlt : unverifiedAlt}
  >
    <img
      src={isVerified ? rightVerified.src : pendingStatusIcon.src}
      alt={isVerified ? verifiedAlt : unverifiedAlt}
    />
  </span>
);

const normalizeExternalBaseUrl = (rawUrl?: string | null) => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/+/, '')}`;
  return withProtocol.replace(/\/+$/, '');
};

const toBuyerOrigin = (rawUrl?: string | null) => {
  const normalized = normalizeExternalBaseUrl(rawUrl);
  if (!normalized) return '';
  try {
    const url = new URL(normalized);
    return url.origin;
  } catch {
    return '';
  }
};

const deriveBuyerBaseUrl = () => {
  const configuredBuyer = toBuyerOrigin(BUYER_URL);
  if (configuredBuyer) return configuredBuyer;

  const configuredSeller = toBuyerOrigin(SELLER_URL);
  if (configuredSeller) {
    try {
      const sellerUrl = new URL(configuredSeller);
      sellerUrl.hostname = sellerUrl.hostname.replace(/seller/gi, 'buyer');
      return sellerUrl.origin;
    } catch {
      // no-op
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const current = new URL(window.location.href);
      current.hostname = current.hostname.replace(/seller/gi, 'buyer');
      return current.origin;
    } catch {
      // no-op
    }
  }

  return '';
};

const getBuyerProductUrl = (productId: string) => {
  const buyerBaseUrl = deriveBuyerBaseUrl();
  if (!buyerBaseUrl) return '#';
  return `${buyerBaseUrl}/product/${productId}`;
};

const FarmDetailsSection = ({
  farmData,
  loading,
  error,
  twoColumn = false,
}: {
  farmData: any;
  loading: boolean;
  error: any;
  twoColumn?: boolean;
}) => {
  const farms = farmData?.getFarmDetails?.data || [];

  const formatLocation = (loc?: any) => {
    if (!loc) return { line1: 'N/A', line2: '' };
    const line1 = [loc.addressLine1, loc.city, loc.state, loc.zipCode]
      .filter(Boolean)
      .join(', ');
    const line2 = loc.country || '';
    return { line1: line1 || 'N/A', line2 };
  };

  return (
    <div className="farm-card">
      <div className="farm-card-header">
        <h2>Farm Details {farms.length > 0 && `(${farms.length})`}</h2>
      </div>
      <hr />
      {loading ? (
        <div className="farm-empty">
          <div className="spinner" />
          <span>Loading farm details...</span>
        </div>
      ) : error ? (
        <div className="farm-empty">
          <div className="farm-error">Error</div>
          <p>Failed to load farm details</p>
          <p className="farm-empty-sub">{error.message}</p>
        </div>
      ) : farms.length > 0 ? (
        <div className="farm-list-scroll">
          <div className={twoColumn ? 'farm-list farm-grid-two' : 'farm-list'}>
            {farms.map((farm: any, index: number) => {
              const { line1, line2 } = formatLocation(farm?.location);
              const farmName = farm?.farmName || `Farm ${index + 1}`;
              return (
                <div
                  key={farm?.id || index}
                  className={twoColumn ? 'farm-row farm-row-two' : 'farm-row'}
                >
                  <div className="farm-row-header">
                    <div className="farm-row-title">
                      <h3>{farmName}</h3>
                      <VerificationBadge
                        isVerified={farm?.wtxFarmStatus === "APPROVED"}
                        className="farm-verification"
                        verifiedAlt="Verified farm"
                        unverifiedAlt="Unverified farm"
                      />
                    </div>
                  </div>
                  <div className="farm-kv-grid">
                    <div className="farm-key">Farm Name</div>
                    <div className="farm-value">{farmName}</div>

                    <div className="farm-key">Farm Number</div>
                    <div className="farm-value">
                      {farm?.farmNumber || '-'}
                    </div>

                    <div className="farm-key">Location</div>
                    <div className="farm-value">
                      <div>{line1}</div>
                      {line2 && <div>{line2}</div>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="farm-empty">
          <div className="farm-muted">No farm details available</div>
          <p className="farm-empty-sub">
            Farm information will appear here once added to your profile.
          </p>
        </div>
      )}
    </div>
  );
};

export default function StorefrontCustomizer() {
  const params = useParams();
  let rawBusinessName = params.businessName || '';
  try {
    rawBusinessName = decodeURIComponent(rawBusinessName);
  } catch {
    // keep as-is if invalid encoding
  }
  const businessName = deslugify(rawBusinessName);
  // Temporarily disable userType from query params
  // const searchParams = useSearchParams();
  // const userType = searchParams.get('userType') || '';

  const loggedInUserId =
    typeof window !== 'undefined' ? Cookies.get('userId') : null;

  const isOwner = !!loggedInUserId;

  const { colorTheme, setColorTheme } = useTheme();
  const aboutUsLimit = 800;
  const [layout, setLayout] = useState<string>('layout-1');

  const [storefrontEnabled, setStorefrontEnabled] = useState(true);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [aboutText, setAboutText] = useState('');
  const [assets, setAssets] = useState<StoreAsset[]>([]);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const [selectedProductObjects, setSelectedProductObjects] = useState<
    Product[]
  >([]);
  const [unselectedFeaturedProductIds, setUnselectedFeaturedProductIds] =
    useState<string[]>([]);
  const [activeProductTab, setActiveProductTab] = useState<'featured' | 'all'>(
    'all'
  );
  const [publishedFeaturedProducts, setPublishedFeaturedProducts] = useState<
    Product[]
  >([]);
  const [aboutError, setAboutError] = useState('');
  const [search, setSearch] = useState<string>('');
  const router = useRouter();
  const [springCardId, setSpringCardId] = useState<string | null>(null);
  const [gridRevealKey, setGridRevealKey] = useState(0);
  const [productSkelPhase, setProductSkelPhase] = useState<'loading' | 'exiting' | 'done'>('loading');
  const prevProductsLoadingRef = useRef(false);
  const scrollObserverRef = useRef<IntersectionObserver | null>(null);
  // Asset upload input refs
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const userId = Cookies.get('userId');
    if (userId) {
      setCurrentSeller(userId);
    }
    // Do not redirect when not logged in: this page is public for visitors viewing a storefront
  }, []);

  // Queries for visitor/common mode (context: sellerStorefront)
  const { data: productsDataRes, loading: productsLoadingRes } = useQuery(
    GET_SELLER_PRODUCT_OF_STOREFRONT,
    {
      variables: { input: { businessName } },
      skip: isOwner || !businessName,
      context: { clientName: 'sellerStorefront' },
      fetchPolicy: 'network-only',
    }
  );

  const { data: themeDataRes, loading: themeLoadingRes } = useQuery(
    GET_STORE_FRONT_THEME,
    {
      variables: { input: { businessName } },
      skip: isOwner || !businessName,
      context: { clientName: 'sellerStorefront' },
      fetchPolicy: 'network-only',
    }
  );

  // Queries for owner mode
  const {
    data: onboardingData,
    loading,
    error,
  } = useQuery(GET_ONBOARDING_PROGRESS, {
    skip: !isOwner,
    fetchPolicy: 'network-only',
  });
  const onboarding = onboardingData?.getOnboardingProgress;
  const registeredBusinessName =
    onboardingData?.getOnboardingProgress?.step1Data?.registeredBusinessName ||
    '';

  const { data: themeOwnerData, refetch: refetchTheme } = useQuery(
    GET_STOREFRONT_THEME_BY_SELLER_ID,
    {
      variables: { sellerId: loggedInUserId },
      skip: !isOwner,
      fetchPolicy: 'network-only',
    }
  );

  // Farm details query
  const {
    data: farmData,
    loading: farmLoading,
    error: farmError,
  } = useQuery(GET_SELLER_FARM_DETAIL, {
    variables: { sellerId: loggedInUserId },
    skip: !loggedInUserId,
    fetchPolicy: 'network-only',
  });

  // Seller details query - used for KYB verification status
  const { data: sellerDetailsData } = useQuery(GET_USER_DETAILS, {
    variables: { sellerId: loggedInUserId },
    skip: !isOwner || !loggedInUserId,
    fetchPolicy: 'network-only',
  });

  const [
    loadProducts,
    { data: productsData, loading: productsLoading, error: productsError },
  ] = useLazyQuery(GET_PRODUCT_LIST_STOREFRONT, {
    fetchPolicy: 'network-only',
  });

  const kycData = React.useMemo(() => {
    if (!onboarding?.success) return null;
    const step1 = onboarding.step1Data;
    const addr = step1?.addresses?.[0];
    const addressParts = addr
      ? [addr.addressLine1, addr.city, addr.provinceState, addr.country].filter(
        Boolean
      )
      : [];
    const businessAddress = addressParts.length ? addressParts.join(', ') : '';
    return {
      businessInfo: {
        ...onboarding.step2Data,
        registeredBusinessName: step1?.registeredBusinessName || '',
        usdaNumber: step1?.usdaNumber || '',
        businessAddress:
          businessAddress ||
          (onboarding.step2Data as any)?.businessAddress ||
          '',
      },
      certificatesAndAwards: onboarding.step3Data,
    };
  }, [onboarding]);

  const sellerData = React.useMemo(() => {
    if (!onboardingData?.getOnboardingProgress?.success) return null;

    const step1 = onboardingData.getOnboardingProgress.step1Data;
    const step3 = onboardingData.getOnboardingProgress.step3Data;

    return {
      avatar: step3?.companyLogo?.url || '', // company logo url
      businessName: step1?.registeredBusinessName || '',
      address: step1?.addressLine
        ? `${step1.addressLine}, ${step1.city}, ${step1.provinceState}, ${step1.country}`
        : '',
    };
  }, [onboardingData]);

  const themeData = themeOwnerData;

  // Map visitor API data (getStoreFrontTheme + getSellerProductOfStoreFront)
  const visitorStorefrontMapped = React.useMemo(() => {
    const themeRes = themeDataRes?.getStoreFrontTheme;
    const productsRes = productsDataRes?.getSellerProductOfStoreFront;
    if (!themeRes?.success || !themeRes?.data) return null;
    const user = themeRes.data.user || {};
    const theme = themeRes.data.theme || {};
    const step1 = user.step1Data || {};
    const step2 = user.step2Data || {};
    const step3 = user.step3Data || {};
    const addr = step1.addresses?.[0] || {};
    const addressParts = [
      addr.addressLine1,
      addr.city,
      addr.provinceState,
      addr.country,
    ].filter(Boolean);
    const addressStr = addressParts.length ? addressParts.join(', ') : 'N/A';

    const sellerData = {
      avatar: step3?.companyLogo?.url || user.image || '',
      businessName: step1.registeredBusinessName || user.fullName || '',
      address: addressStr,
    };

    const businessInfo = {
      registeredBusinessName: step1.registeredBusinessName || '',
      usdaNumber: step1.usdaNumber || '',
      businessEmailId: step2.businessEmailId || '',
      businessPhoneNumber: step2.businessPhoneNumber || '',
      businessRegistrationNumber: step2.businessRegistrationNumber || '',
      companyWebsite: step2.companyWebsite || '',
      typeOfBusiness: step2.typeOfBusiness || '',
      aboutCompany: step2.aboutCompany || '',
      typeOfIndustry: step2.typeOfIndustry || '',
      businessAddress: addressStr,
    };

    const certificatesAndAwards =
      step3 && Object.keys(step3).length ? step3 : {};

    const productsRaw =
      productsRes?.success && Array.isArray(productsRes?.data)
        ? productsRes.data
        : [];
    const products = productsRaw.map((p: any) => ({
      id: p.id,
      name: p.name || '',
      productName: p.name || '',
      image: p.image || '',
      description: p.description,
      unitType: p.unitType || '',
      stock: p.stock ?? 0,
      unitPrice: p.unitPrice ?? 0,
      discountedPrice: p.discountedPrice,
      averageRating: p.averageRating ?? 0,
      rating: p.rating,
      isFeatureProductInStoreFront: p.isFeatureProductInStoreFront,
      productCategoryId: p.productCategoryId,
      productSubCategoryId: p.productSubCategoryId,
      productCategoryName: p.productCategoryName,
      productSubCategoryName: p.productSubCategoryName,
      minQuantity: p.minQuantity,
    }));

    return {
      sellerData,
      kycData: { businessInfo, certificatesAndAwards },
      layout: theme.layout || 'layout-1',
      aboutUs: theme.aboutUs || '',
      media: theme.media || null,
      storefrontEnabled: user.isStoreFrontEnabled ?? true,
      products,
    };
  }, [themeDataRes, productsDataRes]);

  // Display values: owner uses state/owner queries, visitor uses mapped visitor API data
  const displaySellerData = isOwner
    ? sellerData
    : visitorStorefrontMapped?.sellerData ?? null;
  const displayKycData = isOwner
    ? kycData
    : visitorStorefrontMapped?.kycData ?? null;
  const displayLayout = isOwner
    ? layout
    : visitorStorefrontMapped?.layout ?? 'layout-1';
  const displayAboutText = isOwner
    ? aboutText
    : visitorStorefrontMapped?.aboutUs ?? '';
  const displayAssets = isOwner
    ? assets
    : visitorStorefrontMapped?.media
      ? [visitorStorefrontMapped.media]
      : [];
  const displayStorefrontEnabled = isOwner
    ? storefrontEnabled
    : visitorStorefrontMapped?.storefrontEnabled ?? true;
  const storefrontBaseUrl = process.env.NEXT_PUBLIC_BASE_URL_SELLER || '';
  const storefrontShareUrl = React.useMemo(() => {
    const name =
      registeredBusinessName || displaySellerData?.businessName || '';
    return name
      ? `${storefrontBaseUrl}/seller-storefront/${slugify(name)}`
      : '';
  }, [
    registeredBusinessName,
    displaySellerData?.businessName,
    storefrontBaseUrl,
  ]);

  // Visitor: no storefront found for this business name
  const visitorQueriesDone = !productsLoadingRes && !themeLoadingRes;
  const productsNoStorefront =
    productsDataRes?.getSellerProductOfStoreFront?.success === false;
  const themeNoStorefront = themeDataRes?.getStoreFrontTheme?.success === false;
  const noStorefrontMessage =
    productsDataRes?.getSellerProductOfStoreFront?.message ||
    themeDataRes?.getStoreFrontTheme?.message ||
    'No storefront found for this business name';
  const showNoStorefrontForVisitor =
    !isOwner &&
    businessName &&
    visitorQueriesDone &&
    (productsNoStorefront || themeNoStorefront);

  // Business info visibility
  const visitorUser = (themeDataRes?.getStoreFrontTheme?.data as any)?.user as
    | any
    | undefined;
  const visitorOnboardedStatus = visitorUser?.onboardedStatus;

  // For visitors with legacy registration info shape, build an address string from registrationInformation
  const visitorRegistrationInfo = visitorUser?.registrationInformation as
    | any
    | undefined;
  const displaySellerVerified = isOwner
    ? onboarding?.wtxApprovedSeller === true
    : visitorUser?.wtxApprovedSeller === true;

  // KYB verification status (from getSellerDetailsById -> kyc.status for owner,
  // from the storefront theme user payload for visitors)
  const sellerDetails = sellerDetailsData?.getSellerDetailsById?.data;
  const kybStatus = isOwner ? sellerDetails?.kyc?.status : visitorUser?.kyc?.status;
  const isKybVerified = kybStatus === 'verification.accepted';
  const showVerificationStatus = isOwner ? !!sellerDetails : !!visitorUser;
  const visitorRegistrationAddress = visitorRegistrationInfo
    ? [
      visitorRegistrationInfo.addressLine1,
      visitorRegistrationInfo.city,
      visitorRegistrationInfo.state,
      visitorRegistrationInfo.country,
      visitorRegistrationInfo.zipCode || visitorRegistrationInfo.zipcode,
    ]
      .filter(Boolean)
      .join(', ')
    : '';

  // Show the business info card whenever we have basic seller display data
  const showBusinessInfoSection = !!displaySellerData;

  // Show detailed business fields (title + grid) only when onboarding is complete
  const showBusinessDetails = isOwner
    ? !!displayKycData
    : visitorOnboardedStatus !== false;

  // Farm details: owner uses GET_SELLER_FARM_DETAIL; visitor uses farms from getStoreFrontTheme.data
  const visitorFarms = themeDataRes?.getStoreFrontTheme?.data?.farms ?? [];
  const displayFarmData = isOwner
    ? farmData
    : { getFarmDetails: { data: visitorFarms } };
  const displayFarmLoading = isOwner ? farmLoading : themeLoadingRes;
  const displayFarmError = isOwner ? farmError : undefined;

  useEffect(() => {
    if (themeData?.getStoreFrontThemeBySellerId?.success) {
      const savedTheme = themeData.getStoreFrontThemeBySellerId.data;
      setAboutText(savedTheme.aboutUs || '');
      setAboutError(
        savedTheme.aboutUs && savedTheme.aboutUs.length > aboutUsLimit
          ? 'About Us cannot exceed 800 characters.'
          : ''
      );
      setStorefrontEnabled(savedTheme.isStoreFrontEnabled ?? true);
      setAssets(savedTheme.media ? [savedTheme.media] : []);
      setColorTheme(savedTheme.colorTheme || 'classic');
      setLayout(savedTheme.layout || 'layout-1');
    }
  }, [themeData]);

  // Toast error handling
  useEffect(() => {
    if (productsError) toast.error('Error loading products');
  }, [productsError]);

  useEffect(() => {
    if (!loggedInUserId) return;
    loadProducts({
      variables: {
        input: {
          skip: 0,
          limit: 10,
          isPublished: true,
          search: search.trim() || null,
        },
      },
    });
  }, [loadProducts, search, loggedInUserId]);

  useEffect(() => {
    const featuredProducts = productsData?.getProductListStoreFront.data || [];
    const publishedIds = featuredProducts
      .filter((p: any) => p.isFeatureProductInStoreFront)
      .map((p: any) => p.id);
    setSelectedProducts(publishedIds);
  }, [activeProductTab, productsData]);

  useEffect(() => {
    if (!productsData) return;
    const allProducts = productsData?.getProductListStoreFront.data || [];
    const selectedObjs = allProducts.filter((p: any) =>
      selectedProducts.includes(p.id)
    );
    setSelectedProductObjects(selectedObjs);
  }, [selectedProducts, productsData]);

  const mergedPreviewProducts = React.useMemo(() => {
    // Create a map by ID for quick lookup
    const map = new Map<string, Product>();
    publishedFeaturedProducts.forEach((p) => map.set(p.id, p));
    selectedProductObjects.forEach((p) => map.set(p.id, p));
    return Array.from(map.values());
  }, [publishedFeaturedProducts, selectedProductObjects]);

  const displayProducts = isOwner
    ? mergedPreviewProducts
    : visitorStorefrontMapped?.products ?? [];
  const displayProductCount = displayProducts.length;

  type DocumentTile = { title: string; files: any[] };
  const documentTiles: DocumentTile[] = React.useMemo(() => {
    const docs = displayKycData?.certificatesAndAwards;
    const tiles: DocumentTile[] = [];
    const pushTile = (title: string, files: any) => {
      if (!files) return;
      const normalized = (Array.isArray(files) ? files : [files])
        .filter(Boolean)
        .filter((file) => Boolean(file?.url));
      if (!normalized.length) return;
      tiles.push({ title, files: normalized });
    };

    pushTile(
      'Business Registration Certificate',
      docs?.businessRegistrationCertificate
    );

    if (Array.isArray(docs?.additionalCertificates)) {
      docs.additionalCertificates.forEach((certificate: any, idx: number) => {
        pushTile(
          certificate?.additionalCertificateName || `Certificate ${idx + 1}`,
          certificate?.additionalCertifications
        );
      });
    } else if (Array.isArray(docs?.additionalCertifications)) {
      const grouped = new Map<string, any[]>();
      docs.additionalCertifications.forEach((file: any) => {
        const desc =
          typeof file?.desc === 'string' && file.desc.trim()
            ? file.desc.trim()
            : 'Other';
        grouped.set(desc, [...(grouped.get(desc) || []), file]);
      });
      Array.from(grouped.entries()).forEach(([desc, files]) =>
        pushTile(desc, files)
      );
    } else if (
      docs?.additionalCertificateName &&
      docs?.additionalCertifications
    ) {
      pushTile(docs?.additionalCertificateName, docs?.additionalCertifications);
    }

    pushTile('Company Logo', docs?.companyLogo);

    if (
      Array.isArray(docs?.companyImagesVideos) &&
      docs.companyImagesVideos.length
    ) {
      pushTile('Company Images/Videos', docs.companyImagesVideos);
    }

    if (
      Array.isArray(docs?.awardsRecognition) &&
      docs.awardsRecognition.length
    ) {
      pushTile('Awards & Recognition', docs.awardsRecognition);
    }
    return tiles;
  }, [displayKycData?.certificatesAndAwards]);

  const hasDocumentTiles = documentTiles.length > 0;
  const aboutMedia = displayAssets[0];
  const productCount = displayProductCount;
  const formatPrice = (price?: number | null) => {
    if (price === undefined || price === null || Number.isNaN(Number(price)))
      return '—';
    return `$${Number(price).toFixed(2)}`;
  };

  useEffect(() => {
    if (productsData && activeProductTab === 'featured') {
      const featured = productsData.getProductListStoreFront.data.filter(
        (p: any) => p.isFeatureProductInStoreFront
      );
      setPublishedFeaturedProducts(featured);
    }
  }, [productsData, activeProductTab]);

  if (showNoStorefrontForVisitor) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 text-center bg-gray-50 dark:bg-gray-900">
        <div>
          {/* <div className="text-6xl mb-4 text-gray-400">🏪</div> */}
          <img
            src="/data/shop (1).png"
            alt=""
            width={60}
            height={60}
            className="mx-auto"
          />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Storefront Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
            {noStorefrontMessage}
          </p>
          {/* <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">There is no storefront for this business yet.</p> */}
        </div>
      </div>
    );
  }

  // Derived loading flags used for inline per-section skeletons
  const isInfoLoading = isOwner ? loading : themeLoadingRes;
  const isProductsLoading = isOwner ? productsLoading : productsLoadingRes;
  const isFarmLoading = displayFarmLoading;
  const isDocsLoading = isOwner ? loading : themeLoadingRes;
  const isAboutLoading = isOwner
    ? !themeOwnerData && !themeData?.getStoreFrontThemeBySellerId
    : themeLoadingRes;

  // Skeleton crossfade: when products finish loading, hold skeleton briefly while
  // content fades in, then remove skeleton entirely.
  useEffect(() => {
    if (prevProductsLoadingRef.current && !isProductsLoading) {
      setProductSkelPhase('exiting');
      const t = setTimeout(() => setProductSkelPhase('done'), 200);
      return () => clearTimeout(t);
    }
    if (isProductsLoading) {
      setProductSkelPhase('loading');
    }
    prevProductsLoadingRef.current = isProductsLoading;
  }, [isProductsLoading]);

  // Increment gridRevealKey each time a fresh product set arrives so the grid
  // re-mounts and re-triggers the wave entrance animations.
  useEffect(() => {
    if (!isProductsLoading) {
      setGridRevealKey(prev => prev + 1);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isProductsLoading]);

  // Scroll-enter IntersectionObserver — placed after all loading flags are declared
  useEffect(() => {
    scrollObserverRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            scrollObserverRef.current?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04 }
    );
    const targets = document.querySelectorAll('.sf-scroll-enter');
    targets.forEach((el) => scrollObserverRef.current?.observe(el));
    return () => scrollObserverRef.current?.disconnect();
  }, [isInfoLoading, isProductsLoading, isFarmLoading]);

  return (
    <>
      {isOwner && (
        <div
          style={{
            display: 'flex',
            padding: '20px',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div className="flex gap-2 items-center">
            <div
              style={{
                border: '5px solid black',
                width: '40px',
                height: '40px',
                backgroundColor: 'lightgray',
                borderRadius: '50%',
                overflow: 'hidden',
              }}
            >
              <img
                src={displaySellerData?.avatar}
                alt={displaySellerData?.businessName}
                style={{ objectFit: 'fill', width: '100%', height: '100%' }}
              />
            </div>
            <h4 style={{ fontWeight: 'bold' }}>
              {displaySellerData?.businessName}
            </h4>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <ArrowLeft size={15} />
              <Link href={'/app/profile'}>Back to Profile.</Link>
            </div>

            <Button
              size="sm"
              className="sm:size-lg shadow-lg text-xs sm:text-sm"
              type="button"
              onClick={() => setIsShareOpen(true)}
              aria-label="Share storefront"
            >
              <Share2 className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
              <span className="hidden sm:inline">Share</span>
            </Button>

            <Link href="/seller-storefront/customize">
              <Button
                size="sm"
                className="sm:size-lg shadow-lg text-xs sm:text-sm"
              >
                <Settings className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
                <span className="hidden sm:inline">Customize Storefront</span>
                {/* <span className="sm:hidden">Customize</span> */}
              </Button>
            </Link>
          </div>
        </div>
      )}
      {displayStorefrontEnabled ? (
        <div className="storefront-page">
          <div
            className={`gridWrap ${displayLayout} ${hasDocumentTiles ? '' : 'no-docs'
              }`}
            style={{ paddingTop: '0px' }}
          >
            <>
              {/* Business Info — always occupies its grid slot */}
              <section
                style={{ width: '100%', height: 'auto', overflow: 'hidden' }}
                className="bInfo sf-cinematic seq-0"
              >
                {isInfoLoading ? (
                  /* Inline skeleton while business/theme data loads */
                  <div className="sf-skel-binfo">
                    <div className="sf-skel-binfo-header">
                      <div className="shimmer-bone sf-skel-hdr" />
                    </div>
                    <div className="sf-skel-binfo-top">
                      <div className="shimmer-bone sf-skel-avatar" />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                        <div className="shimmer-bone sf-skel-name" />
                        <div className="shimmer-bone sf-skel-address" />
                      </div>
                    </div>
                    <div className="sf-skel-binfo-fields">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="sf-skel-field">
                          <div className="shimmer-bone sf-skel-label" />
                          <div className="shimmer-bone sf-skel-value" />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : showBusinessInfoSection ? (
                  <div className="business-card mt-2 sf-content-ready sf-depth-card">
                    {/* Header (only when showing detailed info) */}
                    {showBusinessDetails && (
                      <div className="business-card-header">
                        <h3>Business Information</h3>
                      </div>
                    )}

                    {/* Top section (always visible when card is shown) */}
                    <div className="business-top">
                      <div className="business-top-row">
                        {/* Avatar */}
                        <div className="business-avatar sf-header-el delay-0">
                          {displaySellerData?.avatar ? (
                            <img
                              src={displaySellerData?.avatar}
                              alt={displaySellerData?.businessName?.charAt(0)}
                            />
                          ) : (
                            (
                              displayKycData?.businessInfo
                                ?.registeredBusinessName ||
                              displaySellerData?.businessName ||
                              'NA'
                            ).charAt(0)
                          )}
                        </div>

                        {/* Name + address */}
                        <div className="sf-header-el delay-1">
                          <div className="business-name">
                            {displayKycData?.businessInfo
                              ?.registeredBusinessName ||
                              displaySellerData?.businessName ||
                              'NA'}
                            <span className="sf-badge-draw-wrap">
                              <VerificationBadge
                                isVerified={displaySellerVerified}
                                className="business-verified"
                                verifiedAlt="Verified seller"
                                unverifiedAlt="Unverified seller"
                              />
                            </span>
                          </div>

                          <div className="business-address">
                            {(() => {
                              const a =
                                displayKycData?.businessInfo?.businessAddress;
                              const b = visitorRegistrationAddress;
                              const c = displaySellerData?.address;
                              const valid = (s: string | undefined) =>
                                s && s !== 'N/A';
                              return valid(a)
                                ? a
                                : b
                                  ? b
                                  : valid(c)
                                    ? c
                                    : c || 'NA';
                            })()}
                          </div>
                        </div>
                      </div>

                      {showBusinessDetails && (
                        <div className="business-divider" />
                      )}
                    </div>

                    {/* Details grid - only when onboarding is complete */}
                    {showBusinessDetails && (
                      <div className="business-details">
                        <div className="business-field">
                          <span className="business-label">
                            Registered Business Name
                          </span>
                          <span className="business-value">
                            {displayKycData?.businessInfo
                              ?.registeredBusinessName ||
                              displaySellerData?.businessName ||
                              'NA'}
                          </span>
                        </div>

                        <div className="business-field">
                          <span className="business-label">
                            Business Email ID
                          </span>
                          <span className="business-value">
                            {displayKycData?.businessInfo?.businessEmailId ||
                              'NA'}
                          </span>
                        </div>

                        <div className="business-field">
                          <span className="business-label">
                            USDA (FSA) Farm Number
                          </span>
                          <span className="business-value">
                            {displayKycData?.businessInfo?.usdaNumber || 'NA'}
                          </span>
                        </div>

                        <div className="business-field">
                          <span className="business-label">
                            Business Phone Number
                          </span>
                          <span className="business-value">
                            {displayKycData?.businessInfo?.businessPhoneNumber ||
                              'NA'}
                          </span>
                        </div>

                        <div className="business-field">
                          <span className="business-label">
                            Business Registration Number
                          </span>
                          <span className="business-value">
                            {displayKycData?.businessInfo
                              ?.businessRegistrationNumber || 'NA'}
                          </span>
                        </div>

                        <div className="business-field">
                          <span className="business-label">Company Website</span>
                          <span className="business-value">
                            {displayKycData?.businessInfo?.companyWebsite || 'NA'}
                          </span>
                        </div>

                        <div className="business-field">
                          <span className="business-label">Type of Business</span>
                          <span className="business-value">
                            {displayKycData?.businessInfo?.typeOfBusiness || 'NA'}
                          </span>
                        </div>

                        <div className="business-field">
                          <span className="business-label">About Company</span>
                          <span className="business-value">
                            {displayKycData?.businessInfo?.aboutCompany || 'NA'}
                          </span>
                        </div>

                        <div className="business-field">
                          <span className="business-label">Type of Industry</span>
                          <span className="business-value">
                            {displayKycData?.businessInfo?.typeOfIndustry || 'NA'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </section>

              <section className="bDoc sf-cinematic seq-1 sf-scroll-enter">
                {isDocsLoading ? (
                  <div className="sf-skel-docs">
                    <div className="shimmer-bone sf-skel-hdr" style={{ width: '150px' }} />
                    {[0, 1, 2].map(i => (
                      <div key={i} className="sf-skel-doc-row">
                        <div className="shimmer-bone sf-skel-doc-icon" />
                        <div className="shimmer-bone sf-skel-doc-label" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="storefront-card sf-content-ready sf-depth-card">
                    <div className="section-title-row">
                      <div>
                        <h3>Business Documents</h3>
                      </div>
                    </div>
                    {hasDocumentTiles ? (
                      <div className="doc-list">
                        {documentTiles.map((tile, idx) =>
                          tile.files
                            .filter((file: any) => Boolean(file?.url))
                            .map((file: any, fileIdx: number) => {
                              const key = `${tile.title}-${idx}-${fileIdx}`;
                              const label = file?.name || file?.desc || tile.title;
                              const downloadName =
                                file?.name ||
                                file?.url?.split('?')[0]?.split('/').pop() ||
                                label;
                              return (
                                <div key={key} className="doc-list-row">
                                  <div className="doc-list-icon">
                                    <img
                                      src={PdfIcon.src}
                                      alt="pdf icon"
                                      className="doc-icon-img"
                                    />
                                  </div>
                                  <div className="doc-preview-title">
                                    <p>{label}</p>
                                    <a
                                      href={file?.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="doc-download-icon-only"
                                      download={downloadName}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        handleDownload(file?.url, downloadName);
                                      }}
                                    >
                                      <img
                                        src={DownloadVector.src}
                                        alt="download"
                                        className="doc-download-icon"
                                      />
                                    </a>
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>
                    ) : (
                      <p className="empty-state">No business documents added.</p>
                    )}
                  </div>
                )}

                {showVerificationStatus && (
                  <div className="storefront-card sf-content-ready sf-depth-card kyb-status-card">
                    <div className="section-title-row">
                      <div>
                        <h3>Verification Status</h3>
                      </div>
                    </div>
                    <div
                      className={`kyb-status-row ${isKybVerified ? 'is-verified' : 'is-pending'
                        }`}
                    >
                      <div className="kyb-status-info">
                        <span className="kyb-status-icon">
                          {isKybVerified ? (
                            <Check className="kyb-status-icon-svg" />
                          ) : (
                            <Clock className="kyb-status-icon-svg" />
                          )}
                        </span>
                        <div className="kyb-status-copy">
                          <div className="kyb-status-title">
                            {isKybVerified ? 'KYB Verified' : 'KYB Pending'}
                          </div>
                          <div className="kyb-status-sub">
                            {isKybVerified
                              ? 'Business verification completed'
                              : 'Business verification is pending'}
                          </div>
                        </div>
                      </div>
                      <ShieldCheck className="kyb-status-shield" />
                    </div>
                  </div>
                )}
              </section>

              <section className="products sf-cinematic seq-2 sf-scroll-enter" style={{ position: 'relative' }}>
                {/* Skeleton: visible while loading; absolutely overlays during exit so content can crossfade beneath it */}
                {productSkelPhase !== 'done' && (
                  <div
                    className={`sf-skel-products${productSkelPhase === 'exiting' ? ' sf-skel-exit' : ''}`}
                    style={productSkelPhase === 'exiting' ? { position: 'absolute', inset: 0, zIndex: 1 } : {}}
                  >
                    <div className="shimmer-bone sf-skel-hdr" style={{ width: '80px' }} />
                    <div className="sf-skel-product-grid">
                      {[0, 1, 2, 3].map(i => (
                        <div key={i} className="sf-skel-product-card">
                          <div className="shimmer-bone sf-skel-product-img" />
                          <div className="sf-skel-product-body">
                            <div className="shimmer-bone sf-skel-product-title" />
                            <div className="shimmer-bone sf-skel-product-price" />
                            <div className="shimmer-bone sf-skel-product-meta" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {productSkelPhase !== 'loading' && (
                  <div className="storefront-card sf-content-ready sf-depth-card">
                    <div className="section-title-row">
                      <div>
                        <h3>Products</h3>
                      </div>
                    </div>
                    {productCount > 0 ? (
                      <div key={gridRevealKey} className="product-grid-preview">
                        {displayProducts
                          .slice(0, 10)
                          .map((product: any, index: number) => {
                            const name =
                              product.name || product.productName || 'Product';
                            const categoryDisplay =
                              [
                                product.productCategoryName,
                                product.productSubCategoryName,
                              ]
                                .filter(Boolean)
                                .join(', ') || undefined;
                            const currentPrice =
                              product.discountedPrice != null
                                ? product.discountedPrice
                                : product.unitPrice;
                            const originalPrice =
                              product.discountedPrice != null &&
                                product.discountedPrice !== product.unitPrice
                                ? product.unitPrice
                                : undefined;
                            const minOrder =
                              product.minQuantity != null
                                ? `Min. order - ${product.minQuantity}${product.unitType ? ' ' + formatUnit(product.unitType) : ''}`
                                : product.stock != null
                                  ? `Min. order - ${product.stock}${product.unitType ? ' ' + formatUnit(product.unitType) : ''}`
                                  : '';
                            const rating =
                              Number(
                                product.rating ?? product.averageRating ?? 0
                              ) || 0;
                            const productUrl = getBuyerProductUrl(product.id);
                            const cardColors = ['#FFFFFF'];
                            return (
                              <div
                                key={product.id}
                                className={`sf-product-card sf-product-tap${springCardId === product.id ? ' spring-releasing' : ''}`}
                                onMouseDown={() => setSpringCardId(product.id)}
                                onMouseUp={() => { setTimeout(() => setSpringCardId(null), 500); }}
                                onMouseLeave={() => setSpringCardId(null)}
                              >
                                <NewArrivalsCard
                                  id={product.id}
                                  image={product.image}
                                  title={name}
                                  category={categoryDisplay}
                                  currentPrice={currentPrice ?? 0}
                                  originalPrice={originalPrice}
                                  minOrder={minOrder}
                                  rating={rating}
                                  href={productUrl}
                                  unitType={product.unitType}
                                  cardColor={cardColors[index % cardColors.length]}
                                />
                              </div>
                            );
                          })}
                      </div>
                    ) : (
                      <p className="empty-state">
                        Select products from the left panel to preview them here.
                      </p>
                    )}
                  </div>
                )}
              </section>

              {displaySellerVerified && (
                <section className="storefront-card sf-section-reveal delay-3" style={{ gridColumn: '1 / -1' }}>
                  <div className="section-title-row">
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>Verification</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[
                      { label: 'WTX Approved Seller', desc: 'Verified by WTX platform' },
                      { label: 'Business Registration', desc: 'Verified documentation' },
                      { label: 'Identity Verified', desc: 'KYC complete' },
                    ].map((badge, i) => (
                      <div
                        key={badge.label}
                        className={`sf-badge-row delay-${i}`}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}
                      >
                        <span className="verified-check-pulse" style={{ color: '#16a34a', fontSize: '16px' }}>✓</span>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13px', color: '#15803d' }}>{badge.label}</div>
                          <div style={{ fontSize: '11px', color: '#4ade80' }}>{badge.desc}</div>
                        </div>
                      </div>
                    ))}
                    <div
                      className="sf-trusted-banner"
                      style={{ padding: '12px 16px', background: 'linear-gradient(90deg, #15803d 0%, #166534 100%)', borderRadius: '10px', color: '#fff', fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <span>⭐</span> Trusted Seller — Verified by WTX
                    </div>
                  </div>
                </section>
              )}

              <section className="aboutUs sf-cinematic seq-3 sf-scroll-enter">
                {isAboutLoading ? (
                  <div className="sf-skel-about">
                    <div className="shimmer-bone sf-skel-hdr" style={{ width: '80px' }} />
                    {[100, 90, 95, 75, 85].map((w, i) => (
                      <div key={i} className="shimmer-bone sf-skel-about-line" style={{ width: `${w}%` }} />
                    ))}
                  </div>
                ) : (
                  <div className="storefront-card sf-content-ready sf-depth-card">
                    <div className="section-title-row">
                      <div>
                        <h3>About Us</h3>
                      </div>
                    </div>
                    {displayAboutText ? (
                      <p className="about-copy">{displayAboutText}</p>
                    ) : (
                      <p className="empty-state">
                        Add your About Us content to see it here.
                      </p>
                    )}
                    {aboutMedia && (
                      <div className="about-media sf-gallery-wrap">
                        {aboutMedia.type === 'video' ? (
                          <video src={aboutMedia.url} controls className="sf-gallery-img" />
                        ) : (
                          <img
                            src={aboutMedia.url}
                            alt={aboutMedia.name || 'Storefront media'}
                            className="sf-gallery-img"
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section className="farmDetails sf-cinematic seq-4 sf-scroll-enter">
                {isFarmLoading ? (
                  <div className="sf-skel-farm">
                    <div className="shimmer-bone sf-skel-farm-hdr" />
                    {[0, 1].map(i => (
                      <div key={i} className="sf-skel-farm-row">
                        <div className="shimmer-bone sf-skel-farm-name" />
                        <div className="sf-skel-farm-kv">
                          {[0, 1, 2].map(j => (
                            <React.Fragment key={j}>
                              <div className="shimmer-bone sf-skel-farm-key" />
                              <div className="shimmer-bone sf-skel-farm-val" />
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="sf-content-ready sf-depth-card">
                    <FarmDetailsSection
                      farmData={displayFarmData}
                      loading={false}
                      error={displayFarmError}
                      twoColumn={false}
                    />
                  </div>
                )}
              </section>
            </>
          </div>
        </div>
      ) : (
        <div
          className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-900"
          style={{ width: '100vw', height: '100vh' }}
        >
          <div className="text-center p-8">
            <div className="text-6xl mb-4">🚫</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Storefront Disabled
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              This storefront is currently disabled and not accessible to
              visitors.
            </p>
          </div>
        </div>
      )}
      {isOwner && (
        <ShareLinkModal
          open={isShareOpen}
          setIsOpen={setIsShareOpen}
          title="Share Storefront"
          subtitle="Share your storefront link with customers to start selling."
          shareUrl={storefrontShareUrl}
          downloadFileName={
            storefrontShareUrl
              ? `storefront-qr-${slugify(
                registeredBusinessName ||
                displaySellerData?.businessName ||
                'seller'
              )}.png`
              : 'storefront-qr.png'
          }
          copyToastMessage="Storefront link copied. You can share this with buyers."
        />
      )}
    </>
  );
}
