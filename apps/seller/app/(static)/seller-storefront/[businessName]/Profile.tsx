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
import { GET_ONBOARDING_PROGRESS, GET_SELLER_FARM_DETAIL } from 'apps/seller/graphql/queries/profile';
import { deslugify } from 'apps/seller/utils';
import Cookies from 'js-cookie';

const LayoutComponents: any = {
  'layout-1': ({ sellerData, productsData, certificatesAndAwards, aboutUs, media, businessInfo, farmData, farmLoading, farmError }: any) => (
    <>
      {sellerData && <SellerHeader seller={sellerData} />}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div>
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
        <div className="space-y-8 mt-4">
          <ProductCarousel products={productsData} />
          <AboutSection aboutUs={aboutUs} media={media} layoutType="layout-1" />
          <FarmDetailsSection farmData={farmData} loading={farmLoading} error={farmError} />
        </div>
      </main>
    </>
  ),
  'layout-2': ({ sellerData, productsData, aboutUs, media, certificatesAndAwards, businessInfo, farmData, farmLoading, farmError }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
          <AboutSection aboutUs={aboutUs} media={media} layoutType="layout-2" />
        </div>
        <div className='mt-4'>
          <ProductCarousel products={productsData} />
        </div>
        <div className="mt-8">
          <FarmDetailsSection farmData={farmData} loading={farmLoading} error={farmError} />
        </div>
      </main>
    </>
  ),
  'layout-3': ({ sellerData, productsData, certificatesData, media, aboutUs, certificatesAndAwards, businessInfo, farmData, farmLoading, farmError }: any) => (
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
        <AboutSection aboutUs={aboutUs} media={media} layoutType="layout-3" />
        <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        <FarmDetailsSection farmData={farmData} loading={farmLoading} error={farmError} />
      </main>
    </>
  ),
  'layout-4': ({ sellerData, productsData, certificatesData, aboutUs, media, certificatesAndAwards, businessInfo, farmData, farmLoading, farmError }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ProductCarousel products={productsData} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AboutSection aboutUs={aboutUs} media={media} layoutType="layout-4" />
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
        <FarmDetailsSection farmData={farmData} loading={farmLoading} error={farmError} />
      </main>
    </>
  ),
};

const AboutSection = ({ aboutUs, media, layoutType }: { aboutUs: string; media?: any; layoutType?: string }) => {

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About</h2>

      {aboutUs && (
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line" style={{ overflowWrap: 'anywhere' }}>
          {aboutUs}
        </p>
      )}

      {media && (
        <div className={`mt-4 ${layoutType === 'layout-3' ? 'w-1/2' : ''}`}>
          {media?.type === 'image' ? (
            <img
              src={media?.url}
              alt="Media"
              className="rounded shadow border max-h-48 w-full object-contain"
            />
          ) : (
            <video
              src={media?.url}
              controls
              className="rounded shadow border max-h-48 w-full"
            />
          )}
        </div>
      )}
    </div>
  );
};

const FarmDetailsSection = ({ farmData, loading, error }: { farmData: any; loading: boolean; error: any }) => {
  const farms = farmData?.getFarmDetails?.data || [];
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
        Farm Details {farms.length > 0 && `(${farms.length})`}
      </h2>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600 dark:text-gray-300">Loading farm details...</span>
        </div>
      ) : error ? (
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">⚠️</div>
          <p className="text-red-600 dark:text-red-400">Failed to load farm details</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {error.message}
          </p>
        </div>
      ) : farms.length > 0 ? (
        <div className="space-y-6">
          {farms.map((farm: any, index: number) => (
            <div key={farm.id || index} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {farm.farmName || `Farm ${index + 1}`}
                </h3>
                {farm.farmNumber && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    #{farm.farmNumber}
                  </span>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Farm Name</label>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {farm.farmName || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Farm Number</label>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {farm.farmNumber || 'N/A'}
                  </p>
                </div>
              </div>
              
              {farm.location && (
                <div className="mt-4">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Location</label>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-3 space-y-1">
                    {farm.location.addressLine1 && (
                      <p className="text-gray-900 dark:text-white">
                        {farm.location.addressLine1}
                      </p>
                    )}
                    {farm.location.addressLine2 && (
                      <p className="text-gray-900 dark:text-white">
                        {farm.location.addressLine2}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2 text-sm text-gray-600 dark:text-gray-300">
                      {farm.location.city && (
                        <span>{farm.location.city}</span>
                      )}
                      {farm.location.state && (
                        <span>{farm.location.state}</span>
                      )}
                      {farm.location.zipCode && (
                        <span>{farm.location.zipCode}</span>
                      )}
                      {farm.location.country && (
                        <span>{farm.location.country}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2">🏡</div>
          <p className="text-gray-600 dark:text-gray-300">No farm details available</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Farm information will appear here once added to your profile
          </p>
        </div>
      )}
    </div>
  );
};


export default function SellerProfile() {
  const params = useParams();
  let rawBusinessName = params.businessName || '';
  const businessName = deslugify(rawBusinessName)
  // Get the query parameter 'userType'
  const searchParams = useSearchParams();
  const userType = searchParams.get('userType') || '';

  const loggedInUserId = typeof window !== 'undefined' ? Cookies.get('userId') : null;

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

  // Farm details query
  const { data: farmData, loading: farmLoading, error: farmError } = useQuery(GET_SELLER_FARM_DETAIL, {
    variables: { sellerId: loggedInUserId },
    skip: !loggedInUserId,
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
    const reg = user.step1Data || {};
    const address =
      [reg.addressLine, reg.city, reg.provinceState, reg.country].filter(Boolean).join(', ') || 'N/A'

    return {
      avatar,
      businessName: user.businessName || user.step1Data?.registeredBusinessName || '',
      address,
    };
  }

  function mapBusinessInfo_visitor(themeData: any) {
    const user = themeData?.user || {};
    const s2 = user.step2Data || {};
    return {
      businessRegistrationNumber: s2.businessRegistrationNumber || '',
      typeOfBusiness: s2.typeOfBusiness || '',
      typeOfIndustry: s2.typeOfIndustry || '',
      businessEmailId: s2.businessEmailId || '',
      businessPhoneNumber: s2.businessPhoneNumber || '',
      companyWebsite: s2.companyWebsite || '',
      aboutCompany: s2.aboutCompany || '',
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
      return mediaEntry ? mediaEntry : {};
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
          <img src="/data/shop (1).png" alt="" width={60} height={60} className='mx-auto' />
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
          <Button size="sm" variant="outline" className="sm:size-lg text-xs sm:text-sm" onClick={() => {
            window.location.href = '/app/profile'
          }}>
            ← Back to Profile
          </Button>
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
        farmData={farmData}
        farmLoading={farmLoading}
        farmError={farmError}
      />
    </div>
  );
}
