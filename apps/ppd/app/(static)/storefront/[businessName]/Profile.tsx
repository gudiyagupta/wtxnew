'use client'

import Link from 'next/link';
import { Settings } from 'lucide-react';
import { SellerHeader } from 'apps/ppd/components/storefront/SellerHeader';
import { KYCSection } from 'apps/ppd/components/storefront/KYCSection';
import { Button } from 'apps/ppd/components/storefront/ui/button';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { GET_ONBOARDING_PROGRESS } from 'apps/ppd/graphql/queries/profile';
import { GET_STORE_FRONT_THEME, GET_THEME_BY_PPDID } from 'apps/ppd/graphql/queries';
import { deslugify } from 'apps/ppd/utils';
import Cookies from 'js-cookie';


const LayoutComponents: any = {
  'layout-1': ({ sellerData, certificatesAndAwards, aboutUs, media, businessInfo }: any) => (
    <>
      {sellerData && <SellerHeader seller={sellerData} />}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div>
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
        <div className="space-y-8 mt-4">
          <AboutSection aboutUs={aboutUs} media={media} layoutType="layout-1" />
        </div>
      </main>
    </>
  ),
  'layout-2': ({ sellerData, aboutUs, media, certificatesAndAwards, businessInfo }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
          <AboutSection aboutUs={aboutUs} media={media} layoutType="layout-2" />
        </div>
      </main>
    </>
  ),
  'layout-3': ({ sellerData, media, aboutUs, certificatesAndAwards, businessInfo }: any) => (
    <>
      <header className="bg-gradient-to-r from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <img
            src={sellerData?.avatar}
            alt={sellerData?.businessName}
            className="w-24 h-24 rounded-full mx-auto mb-6 shadow-lg border-4 border-white dark:border-gray-700"
          />
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {sellerData?.businessName}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-6">
            {sellerData?.address}
          </p>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {sellerData?.description}
          </p>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <AboutSection aboutUs={aboutUs} media={media} layoutType="layout-3" />
        <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
      </main>
    </>
  ),
  'layout-4': ({ sellerData, aboutUs, media, certificatesAndAwards, businessInfo }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AboutSection aboutUs={aboutUs} media={media} layoutType="layout-4" />
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
      </main>
    </>
  ),
};

const AboutSection = ({ aboutUs, media, layoutType }: { aboutUs: string; media?: any; layoutType?: string }) => {
  console.log(media, aboutUs);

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
          {media.type === 'image' ? (
            <img
              src={media.url}
              alt="Media"
              className="rounded shadow border max-h-48 w-full object-contain"
            />
          ) : (
            <video
              src={media.url}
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
  const params = useParams()
  let rawBusinessName = params.businessName || '';
  const businessName = deslugify(rawBusinessName);

  const searchParams = useSearchParams()
  const userType = searchParams.get('userType') || ''

  const loggedInUserId =
    typeof window !== 'undefined' ? Cookies.get('userId') : null
  const isOwner = !!loggedInUserId

  // Visitor queries (only theme)
  const { data: themeDataRes, loading: themeLoading } = useQuery(GET_STORE_FRONT_THEME, {
    variables: { input: { businessName, userType } },
    context: { clientName: 'storefront' },
    skip: isOwner || !businessName,
    fetchPolicy: 'network-only',
  })

  // Owner queries
  const { data: onboardingRes, loading: onboardingLoading } = useQuery(GET_ONBOARDING_PROGRESS, {
    skip: !isOwner,
    fetchPolicy: 'network-only',
  })

  const { data: themeOwnerData, loading: themeOwnerLoading } = useQuery(
    GET_THEME_BY_PPDID,
    {
      variables: { transxId: loggedInUserId },
      skip: !isOwner,
      fetchPolicy: 'network-only',
    }
  )

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isOwner) {
      if (!themeOwnerLoading && !onboardingLoading) {
        setLoading(false)
      }
    } else {
      if (!themeLoading) {
        setLoading(false)
      }
    }
  }, [isOwner, themeLoading, onboardingLoading, themeOwnerLoading])

  // Data mapping helpers

  function mapSellerData_visitor(themeData: any) {
    const user = themeData?.user || {}
    const theme = themeData?.theme || {}

    let avatar = ''
    if (user?.step3Data?.companyLogo?.url) avatar = user.step3Data.companyLogo.url
    else if (user.image) avatar = user.image
    else if (theme.media?.url) avatar = theme.media.url

    const reg = user.registrationInformation || {}
    const address =
      [reg.street, reg.city, reg.state, reg.country].filter(Boolean).join(', ') ||
      user.country ||
      ''

    return {
      avatar,
      businessName: user.businessName || user.step1Data?.registeredBusinessName || '',
      address,
    }
  }

  function mapBusinessInfo_visitor(themeData: any) {
    const user = themeData?.user || {}
    const reg = user?.registrationInformation || {}
    const additional = user?.additionalBusinessInformation || {}
    const s2 = user?.step2Data || {}
    return {
      businessRegistrationNumber:
        reg?.businessRegistrationNo || s2?.businessRegistrationNumber || '',
      typeOfBusiness: additional?.typeOfBusiness || s2?.typeOfBusiness || '',
      typeOfIndustry: additional?.typeOfIndustry || s2?.typeOfIndustry || '',
      businessEmailId:
        additional?.businessEmailId || s2?.businessEmailId || user?.email || user?.registeredEmail || '',
      businessPhoneNumber: additional?.businessPhone || s2?.businessPhoneNumber || user?.phoneNo || '',
      companyWebsite: additional?.companyWebsite || s2?.companyWebsite || '',
      aboutCompany: additional?.aboutCompany || s2?.aboutCompany || '',
    }
  }

  function mapCertificates_visitor(themeData: any) {
    const user = themeData?.user || {}
    return (
      user?.step3Data || {
        businessRegistrationCertificate: [],
        additionalCertificatesName: '',
        additionalCertifications: [],
        companyLogo: {},
        companyImagesVideos: [],
        awardsRecognition: [],
      }
    )
  }

  // Owner mapping

  const sellerData = useMemo(() => {
    if (isOwner) {
      const step1 = onboardingRes?.getOnboardingProgress?.step1Data || {}
      const step3 = onboardingRes?.getOnboardingProgress?.step3Data || {}
      const storefront = themeOwnerData?.getStoreFrontThemeByPPDId?.data || {}

    const primaryAddress = step1?.addresses?.[0];
    return {
      avatar: step3.companyLogo?.url || storefront.media?.[0]?.url || '',
      businessName: step1.registeredBusinessName || '',
      address: primaryAddress
        ? [
            primaryAddress.addressLine1,
            primaryAddress.addressLine2,
            primaryAddress.city,
            primaryAddress.state,
            primaryAddress.country,
          ]
            .filter(Boolean)
            .join(', ')
        : '',
    }
    } else {
      const themeData = themeDataRes?.getStoreFrontTheme?.data || {}
      return mapSellerData_visitor(themeData)
    }
  }, [isOwner, onboardingRes, themeOwnerData, themeDataRes])

  const businessInfo = useMemo(() => {
    if (isOwner) {
      const step2Data = onboardingRes?.getOnboardingProgress?.step2Data || {};
      const usdaNumber = onboardingRes?.getOnboardingProgress?.step1Data?.usdaNumber || '';
      return {
        ...step2Data,
        usdaNumber,
      };
    } else {
      const themeData = themeDataRes?.getStoreFrontTheme?.data || {};
      const usdaNumber = themeData?.user?.step1Data?.usdaNumber || '';
      return {
        ...mapBusinessInfo_visitor(themeData),
        usdaNumber,
      };
    }
  }, [isOwner, onboardingRes, themeDataRes]);

  const certificatesAndAwards = useMemo(() => {
    if (isOwner) {
      return onboardingRes?.getOnboardingProgress?.step3Data || {}
    } else {
      const themeData = themeDataRes?.getStoreFrontTheme?.data || {}
      return mapCertificates_visitor(themeData)
    }
  }, [isOwner, onboardingRes, themeDataRes])

  const aboutUs = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeByPPDId?.data?.aboutUs || ''
    } else {
      const theme = themeDataRes?.getStoreFrontTheme?.data?.theme
      return theme?.aboutUs || ''
    }
  }, [isOwner, themeOwnerData, themeDataRes])

  const media = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeByPPDId?.data?.media || []
    } else {
      const mediaEntry = themeDataRes?.getStoreFrontTheme?.data?.theme?.media
      return mediaEntry ? [mediaEntry] : []
    }
  }, [isOwner, themeOwnerData, themeDataRes])

  const layout = useMemo(() => {
    if (isOwner) {
      if (!themeOwnerData || !themeOwnerData.getStoreFrontThemeByPPDId) return undefined;
      return themeOwnerData.getStoreFrontThemeByPPDId.data?.layout;
    } else {
      if (!themeDataRes || !themeDataRes.getStoreFrontTheme) return undefined;
      return themeDataRes.getStoreFrontTheme.data?.theme?.layout;
    }
  }, [isOwner, themeOwnerData, themeDataRes]);

  const isStoreFrontEnabled = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeByPPDId?.data?.isStoreFrontEnabled ?? true
    }
    return themeDataRes?.getStoreFrontTheme?.data?.user?.isStoreFrontEnabled ?? undefined
  }, [isOwner, themeOwnerData, themeDataRes])

  const hasStorefront = useMemo(() => {
    if (isOwner) {
      return themeOwnerData?.getStoreFrontThemeByPPDId?.data != null;
    } else {
      return themeDataRes?.getStoreFrontTheme?.data?.user != null;
    }
  }, [isOwner, themeOwnerData, themeDataRes]);

  const LayoutComponent = LayoutComponents[layout] || LayoutComponents['layout-1']

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <span className="text-lg font-medium text-gray-600">
          Loading Storefront...
        </span>
      </div>
    );
  }
  if (isStoreFrontEnabled === false)
    return (
      <div className="min-h-screen flex items-center justify-center p-8 text-center">
        <div>
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Storefront Disabled</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            This storefront is currently disabled and not accessible to visitors.
          </p>
          {isOwner && (
            <Link href="/storefront/customize">
              <Button>
                <Settings className="h-4 w-4 mr-2" />
                Go to Settings
              </Button>
            </Link>
          )}
        </div>
      </div>
    )

  if (!hasStorefront)
    return (
      <div className="min-h-screen flex items-center justify-center p-8 text-center">
        <div>
          <img src="/data/shop (1).png" alt="" width={60} height={60} className='mx-auto'/>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Storefront Not Found</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            There is currently no storefront available for this user.
          </p>
          {isOwner && (
            <Link href="/storefront/customize">
              <Button>
                Create
              </Button>
            </Link>
          )}
        </div>
      </div>
    )

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {isOwner && (
        <div className="fixed top-3 sm:top-4 right-3 sm:right-4 z-50 flex gap-2">
            <Button size="sm" variant="outline" className="sm:size-lg text-xs sm:text-sm" onClick={() => {
              window.location.href = '/app/profile'
            }}>
              ← Back to Profile
            </Button>
          <Link href="/storefront/customize">
            <Button size="sm" className="sm:size-lg shadow-lg text-xs sm:text-sm">
              <Settings className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
              <span className="hidden sm:inline">Customize Storefront</span>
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
      />
    </div>
  )
}
