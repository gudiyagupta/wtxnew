'use client'
// third-party imports
import { useEffect, useMemo, useState } from 'react';
import { Settings } from 'lucide-react';
import { useQuery } from '@apollo/client';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
// custom imports
import { SellerHeader } from 'apps/seller/components/seller-storefront/SellerHeader';
import { KYCSection } from 'apps/seller/components/seller-storefront/KYCSection';
import { ProductCarousel } from 'apps/seller/components/seller-storefront/ProductCarousel';
import { Button } from 'apps/seller/components/seller-storefront/ui/button';
// graphql imports
import { GET_PRODUCT_LIST_STOREFRONT, GET_SELLER_PRODUCT_OF_STOREFRONT, GET_STORE_FRONT_THEME, GET_STOREFRONT_THEME_BY_SELLER_ID } from 'apps/seller/graphql/queries';
import { GET_ONBOARDING_PROGRESS } from 'apps/seller/graphql/queries/profile';

const LayoutComponents: any = {
  'layout-1': ({ sellerData, productsData, certificatesAndAwards, aboutUs, media, businessInfo }: any) => (
    <>
      {sellerData && <SellerHeader seller={sellerData} />}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div>
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
        <div className="space-y-8 mt-4">
          <ProductCarousel products={productsData} />
          <AboutSection aboutUs={aboutUs} media={media} />
        </div>
      </main>
    </>
  ),
  'layout-2': ({ sellerData, productsData, aboutUs, media, certificatesAndAwards, businessInfo }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
          <AboutSection aboutUs={aboutUs} media={media} />
        </div>
        <div className='mt-4'>
          <ProductCarousel products={productsData} />
        </div>
      </main>
    </>
  ),
  'layout-3': ({ sellerData, productsData, certificatesData, media, aboutUs, certificatesAndAwards, businessInfo }: any) => (
    <>
      <header className="bg-gradient-to-r from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <img
            src={sellerData.avatar}
            alt={sellerData.businessName}
            className="w-24 h-24 rounded-full mx-auto mb-6 shadow-lg border-4 border-white dark:border-gray-700"
          />
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {sellerData.businessName}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-6">
            {sellerData.category}
          </p>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {sellerData.description}
          </p>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ProductCarousel products={productsData} />
        <AboutSection aboutUs={aboutUs} media={media} />
        <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
      </main>
    </>
  ),
  'layout-4': ({ sellerData, productsData, certificatesData, aboutUs, media, certificatesAndAwards, businessInfo }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ProductCarousel products={productsData} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AboutSection aboutUs={aboutUs} media={media} />
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
      </main>
    </>
  ),
};

const AboutSection = ({ aboutUs, media }: { aboutUs: string; media?: any }) => {
  console.log(media, aboutUs);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About</h2>

      {aboutUs && (
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line" style={{overflowWrap:'anywhere'}}>
          {aboutUs}
        </p>
      )}

      {Array.isArray(media) && media.length > 0 && (
        <div className="mt-4">
          {media[0]?.type === 'image' ? (
            <img
              src={media[0]?.url}
              alt="Media"
              className="rounded shadow border max-h-48 w-full object-contain"
            />
          ) : (
            <video
              src={media[0]?.url}
              controls
              className="rounded shadow border max-h-48 w-full"
            />
          )}
        </div>
      )}
    </div>
  );
};

  
export default function SellerProfile() {
  const params = useParams();
  let rawBusinessName = params.businessName || '';
  const businessName = decodeURIComponent(rawBusinessName)
  // Get the query parameter 'userType'
  const searchParams = useSearchParams();
  const userType = searchParams.get('userType') || '';

  const loggedInUserId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;

  const isOwner = !!loggedInUserId;

  // Queries for visitor/common mode
  const { data: productsDataRes, loading: productsLoading } = useQuery(GET_SELLER_PRODUCT_OF_STOREFRONT, {
    variables: { input: { businessName, userType } },
    skip: isOwner || !businessName,
    context: { clientName: 'sellerStorefront' },
    fetchPolicy: 'network-only',
  });

  const { data: themeDataRes, loading: themeLoading } = useQuery(GET_STORE_FRONT_THEME, {
    variables: { input: { businessName, userType } },
    skip: isOwner || !businessName,
    context: { clientName: 'sellerStorefront' },
    fetchPolicy: 'network-only',
  });

  // Queries for owner mode
  const { data: onboardingRes, loading: onboardingLoading } = useQuery(GET_ONBOARDING_PROGRESS, {
    skip: !isOwner,
    fetchPolicy: 'network-only',
  });

  const { data: themeOwnerData, loading: themeOwnerLoading } = useQuery(GET_STOREFRONT_THEME_BY_SELLER_ID, {
    variables: { sellerId: loggedInUserId },
    skip: !isOwner,
    fetchPolicy: 'network-only',
  });

  const { data: ownerProductsRes, loading: ownerProductsLoading } = useQuery(GET_PRODUCT_LIST_STOREFRONT, {
    variables: { input: { skip: 0, limit: 100, isPublished: true } },
    skip: !isOwner,
    fetchPolicy: 'network-only',
  });

  // Combine loading state
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (isOwner) {
      if (!themeOwnerLoading && !onboardingLoading && !ownerProductsLoading) {
        setLoading(false);
      }
    } else {
      if (!themeLoading && !productsLoading) {
        setLoading(false);
      }
    }
  }, [isOwner, themeLoading, productsLoading, onboardingLoading, themeOwnerLoading, ownerProductsLoading]);

  // ---- PRODUCT & THEME MAPPING HELPERS ----

  function mapSellerData_visitor(themeData: any) {
    const user = themeData?.user || {};
    const theme = themeData?.theme || {};

    let avatar = '';
    if (user?.step3Data?.companyLogo?.url) avatar = user.step3Data.companyLogo.url;
    else if (user.image) avatar = user.image;
    else if (theme.media?.url) avatar = theme.media.url;

    // Combine address using registrationInformation or fallback
    const reg = user.registrationInformation || {};
    const address =
      [reg.street, reg.city, reg.state, reg.country].filter(Boolean).join(', ') ||
      user.country ||
      '';

    return {
      avatar,
      businessName: user.businessName || user.step1Data?.registeredBusinessName || '',
      address,
    };
  }

  function mapBusinessInfo_visitor(themeData: any) {
    const user = themeData?.user || {};
    const reg = user.registrationInformation || {};
    const additional = user.additionalBusinessInformation || {};
    const s2 = user.step2Data || {};
    return {
      businessRegistrationNumber: reg.businessRegistrationNo || s2.businessRegistrationNumber || '',
      typeOfBusiness: additional.typeOfBusiness || s2.typeOfBusiness || '',
      typeOfIndustry: additional.typeOfIndustry || s2.typeOfIndustry || '',
      businessEmailId: additional.businessEmailId || s2.businessEmailId || user.email || user.registeredEmail || '',
      businessPhoneNumber: additional.businessPhone || s2.businessPhoneNumber || user.phoneNo || '',
      companyWebsite: additional.companyWebsite || s2.companyWebsite || '',
      aboutCompany: additional.aboutCompany || s2.aboutCompany || '',
    };
  }

  function mapCertificates_visitor(themeData: any) {
    const user = themeData?.user || {};
    return user.step3Data || {
      businessRegistrationCertificate: [],
      additionalCertificatesName: '',
      additionalCertifications: [],
      companyLogo: {},
      companyImagesVideos: [],
      awardsRecognition: [],
    };
  }

  // ---- OWNER MAPPING ----

  const sellerData = useMemo(() => {
    if (isOwner) {
      const step1 = onboardingRes?.getOnboardingProgress?.step1Data || {};
      const step3 = onboardingRes?.getOnboardingProgress?.step3Data || {};
      const storefront = themeOwnerData?.getStoreFrontThemeBySellerId?.data || {};

      return {
        avatar: step3.companyLogo?.url || storefront.media?.[0]?.url || '',
        businessName: step1.registeredBusinessName || '',
        address: step1?.addressLine
          ? `${step1.addressLine}, ${step1.city}, ${step1.provinceState}, ${step1.country}`
          : '',
      };
    } else {
      const themeData = themeDataRes?.getStoreFrontTheme?.data || {};
      return mapSellerData_visitor(themeData);
    }
  }, [isOwner, onboardingRes, themeOwnerData, themeDataRes]);

  const businessInfo = useMemo(() => {
  if (isOwner) {
    const step2 = onboardingRes?.getOnboardingProgress?.step2Data || {};
    const step1 = onboardingRes?.getOnboardingProgress?.step1Data || {};
    return {
      ...step2,
      usdaNumber: step1.usdaNumber || '',
    };
  } else {
    const themeData = themeDataRes?.getStoreFrontTheme?.data || {};
    return {
      ...mapBusinessInfo_visitor(themeData),
      usdaNumber: themeData?.user?.step1Data?.usdaNumber || '', 
    };
  }
}, [isOwner, onboardingRes, themeDataRes]);

  const certificatesAndAwards = useMemo(() => {
    if (isOwner) {
      return onboardingRes?.getOnboardingProgress?.step3Data || {};
    } else {
      const themeData = themeDataRes?.getStoreFrontTheme?.data || {};
      return mapCertificates_visitor(themeData);
    }
  }, [isOwner, onboardingRes, themeDataRes]);

  const aboutUs = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeBySellerId?.data?.aboutUs || '';
    } else {
      const theme = themeDataRes?.getStoreFrontTheme?.data?.theme;
      return theme?.aboutUs || '';
    }
  }, [isOwner, themeOwnerData, themeDataRes]);

  const media = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeBySellerId?.data?.media || [];
    } else {
      const mediaEntry = themeDataRes?.getStoreFrontTheme?.data?.theme?.media;
      return mediaEntry ? [mediaEntry] : [];
    }
  }, [isOwner, themeOwnerData, themeDataRes]);

  const products = useMemo(() => {
    if (isOwner) {
      return ownerProductsRes?.getProductListStoreFront?.data || [];
    } else {
      return productsDataRes?.getSellerProductOfStoreFront?.data || [];
    }
  }, [isOwner, ownerProductsRes, productsDataRes]);

  const layout = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeBySellerId?.data?.layout || 'layout-1';
    }
    return themeDataRes?.getStoreFrontTheme?.data?.theme?.layout || 'layout-1';
  }, [isOwner, themeOwnerData, themeDataRes]);

  const isStoreFrontEnabled = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeBySellerId?.data?.isStoreFrontEnabled ?? true;
    }
    // For visitors, use isStoreFrontEnabled; if undefined, show "not found"
    return themeDataRes?.getStoreFrontTheme?.data?.user?.isStoreFrontEnabled ?? undefined;
  }, [isOwner, themeOwnerData, themeDataRes]);

  const hasStorefront = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeBySellerId?.data != null;
    } else {
      return themeDataRes?.getStoreFrontTheme?.data?.user != null;
    }
  }, [isOwner, themeOwnerData, themeDataRes]);

  const LayoutComponent = LayoutComponents[layout] || LayoutComponents['layout-1'];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <span className="text-lg font-medium text-gray-600">
          Loading Storefront...
        </span>
      </div>
    );
  }

  // If data is not enabled, show disabled message.
  if (isStoreFrontEnabled === false) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 text-center">
        <div>
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Storefront Disabled</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            This storefront is currently disabled and not accessible to visitors.
          </p>
          {isOwner && (
            <Link href="/seller-storefront/customize">
              <Button>
                <Settings className="h-4 w-4 mr-2" />
                Go to Settings
              </Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (!hasStorefront) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 text-center">
        <div>
          {/* <div className="text-6xl mb-4">❌</div> */}
          <img src="/data/shop (1).png" alt="" width={60} height={60} className='mx-auto'/>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Storefront Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            There is currently no storefront created for this user.
          </p>
          {isOwner && (
            <Link href="/seller-storefront/customize">
              <Button className=''>
                Create
              </Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {isOwner && (
        <div className="fixed top-3 sm:top-4 right-3 sm:right-4 z-50 flex gap-2">
          <Link href="/app/profile">
            <Button size="sm" variant="outline" className="sm:size-lg text-xs sm:text-sm">
              ← Back to Profile
            </Button>
          </Link>
          <Link href="/seller-storefront/customize">
            <Button size="sm" className="sm:size-lg shadow-lg text-xs sm:text-sm">
              <Settings className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
              <span className="hidden sm:inline">Customize Storefront</span>
              {/* <span className="sm:hidden">Customize</span> */}
            </Button>
          </Link>
        </div>
      )}

      <LayoutComponent
        sellerData={sellerData}
        businessInfo={businessInfo}
        certificatesAndAwards={certificatesAndAwards}
        aboutUs={aboutUs}
        media={media}
        productsData={products}
      />
    </div>
  );
}
