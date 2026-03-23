'use client';
// third-party imports
import React from 'react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { StaticImageData } from 'next/image';
import { ArrowLeft, Settings, Share2 } from 'lucide-react';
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
} from 'apps/seller/graphql/queries/profile';
import '../customize/customize.css';
import { MdVerifiedUser } from 'react-icons/md';
import Standard from '../../../../assets/layoutstandard.png';
import CertificationFocus from '../../../../assets/layoutCertificationFocus.png';
import HeroBanner from '../../../../assets/layoutHeroBanner.png';
import ProductFirst from '../../../../assets/layoutProductFirst.png';
import HeroBannerImage from '../../../../assets/HeroBanner.png';
import PdfIcon from '../../../../assets/Frame.png';
import DownloadVector from '../../../../assets/DownloadVector.png';
import { deslugify, slugify } from 'apps/seller/utils';
import Cookies from 'js-cookie';
import { BsArrowBarLeft } from 'react-icons/bs';
import { BUYER_URL } from 'apps/seller/constants/env';
import { NewArrivalsCard } from 'apps/seller/components/cards/NewArrivalsCard';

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
                    <h3>{farmName}</h3>
                  </div>
                  <div className="farm-kv-grid">
                    <div className="farm-key">Farm Name</div>
                    <div className="farm-value">{farmName}</div>

                    <div className="farm-key">Farm Number</div>
                    <div className="farm-value">
                      {farm?.farmNumber || 'N/A'}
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

  if (!isOwner && businessName && (productsLoadingRes || themeLoadingRes)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-900">
        <span className="text-lg font-medium text-gray-600 dark:text-gray-300">
          Loading storefront...
        </span>
      </div>
    );
  }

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
            className={`gridWrap ${displayLayout} ${
              hasDocumentTiles ? '' : 'no-docs'
            }`}
            style={{ paddingTop: '0px' }}
          >
            <>
              {/* {displayLayout === 'layout-3' && (
              <section className="hero-banner">
                <img
                  src={HeroBannerImage.src}
                  alt="Hero banner"
                  className="hero-banner-image"
                />
              </section>
            )} */}
              {showBusinessInfoSection && (
                <section
                  style={{ width: '100%', height: 'auto', overflow: 'hidden' }}
                  className="bInfo business-card mt-2"
                >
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
                      <div className="business-avatar">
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
                      <div>
                        <div className="business-name">
                          {displayKycData?.businessInfo
                            ?.registeredBusinessName ||
                            displaySellerData?.businessName ||
                            'NA'}
                          <span className="business-verified">
                            <MdVerifiedUser />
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
                </section>
              )}

              {displayLayout === 'layout-4' ? (
                <div className="bDocStack">
                  <section className="bDoc storefront-card">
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
                              const label =
                                file?.name || file?.desc || tile.title;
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
                                      href={DownloadVector.src}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="doc-download-icon-only"
                                      download={label}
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
                      <p className="empty-state">
                        No business documents added.
                      </p>
                    )}
                  </section>

                  <section className="aboutUs storefront-card">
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
                      <div className="about-media">
                        {aboutMedia.type === 'video' ? (
                          <video src={aboutMedia.url} controls />
                        ) : (
                          <img
                            src={aboutMedia.url}
                            alt={aboutMedia.name || 'Storefront media'}
                          />
                        )}
                      </div>
                    )}
                  </section>
                </div>
              ) : (
                <section className="bDoc storefront-card">
                  <div className="section-title-row">
                    <div>
                      <h3>Business Documents</h3>
                    </div>
                  </div>
                  {hasDocumentTiles ? (
                    displayLayout === 'layout-2' ? (
                      <div className="doc-preview-grid">
                        {documentTiles.flatMap((tile, idx) =>
                          tile.files
                            .filter((file: any) => Boolean(file?.url))
                            .map((file: any, fileIdx: number) => {
                              const isVideo = (file?.type || '').includes(
                                'video'
                              );
                              const key = `${tile.title}-${idx}-${fileIdx}`;
                              const label =
                                file?.name || file?.desc || tile.title;
                              return (
                                <div
                                  key={key}
                                  className="doc-preview-card doc-preview-card-minimal"
                                >
                                  <a
                                    href={file?.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="doc-preview-thumb"
                                  >
                                    {isVideo ? (
                                      <video src={file?.url} controls />
                                    ) : (
                                      <img src={file?.url} alt={label} />
                                    )}
                                  </a>
                                  <div className="doc-preview-title">
                                    <p>{label}</p>
                                    <a
                                      href={DownloadVector.src}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="doc-download-icon-only"
                                      download={label}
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
                      <div className="doc-list">
                        {documentTiles.map((tile, idx) =>
                          tile.files
                            .filter((file: any) => Boolean(file?.url))
                            .map((file: any, fileIdx: number) => {
                              const key = `${tile.title}-${idx}-${fileIdx}`;
                              const label =
                                file?.name || file?.desc || tile.title;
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
                                      href={DownloadVector.src}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="doc-download-icon-only"
                                      download={label}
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
                    )
                  ) : (
                    <p className="empty-state">No business documents added.</p>
                  )}
                </section>
              )}

              <section className="products storefront-card">
                <div className="section-title-row">
                  <div>
                    <h3>Products</h3>
                  </div>
                </div>
                {productCount > 0 ? (
                  <div
                    className={`product-grid-preview ${
                      displayLayout === 'layout-3' ? 'product-grid-hero' : ''
                    }`}
                  >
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
                            ? `Min. order - ${product.minQuantity}${
                                product.unitType ? ' ' + product.unitType : ''
                              }`
                            : product.stock != null
                            ? `Min. order - ${product.stock}${
                                product.unitType ? ' ' + product.unitType : ''
                              }`
                            : '';
                        const rating =
                          Number(
                            product.rating ?? product.averageRating ?? 0
                          ) || 0;
                        const productUrl = `${BUYER_URL || ''}/product/${
                          product.id
                        }`.replace(/\/+/g, '/');
                        const cardColors = ['#FFFFFF'];
                        return (
                          <div key={product.id} className="">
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
              </section>

              {displayLayout !== 'layout-4' && (
                <section className="aboutUs storefront-card">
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
                    <div className="about-media">
                      {aboutMedia.type === 'video' ? (
                        <video src={aboutMedia.url} controls />
                      ) : (
                        <img
                          src={aboutMedia.url}
                          alt={aboutMedia.name || 'Storefront media'}
                        />
                      )}
                    </div>
                  )}
                </section>
              )}

              <section className="farmDetails">
                <FarmDetailsSection
                  farmData={displayFarmData}
                  loading={displayFarmLoading}
                  error={displayFarmError}
                  twoColumn={displayLayout === 'layout-2'}
                />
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
