'use client'

import Link from 'next/link';
// import { sellerData, productsData, certificatesData } from '@/data/seller-data';
// import { SellerHeader } from '@/components/seller/seller-header';
// import { KYCSection } from '@/components/seller/kyc-section';
// import { ProductCarousel } from '@/components/seller/product-carousel';
// import { useTheme } from '@/contexts/theme-context';
// import { Button } from '@/components/ui/button';
import { Truck, RotateCcw, Shield, Headphones, Settings } from 'lucide-react';
import '../../../../styles/tailwind.css'
import { SellerHeader } from 'apps/seller/components/seller-storefront/SellerHeader';
import { KYCSection } from 'apps/seller/components/seller-storefront/KYCSection';
import { ProductCarousel } from 'apps/seller/components/seller-storefront/ProductCarousel';
// import { useTheme } from 'apps/seller/utils/theme-context';
import { certificatesData, productsData, sellerData } from 'apps/seller/data/seller-data';
import { Button } from 'apps/seller/components/seller-storefront/ui/button';
import { useTheme } from '../theme-context';





// Layout component factory
const LayoutComponents = {
  // Layout 1: Header + About + Products + Certifications + Contact
  'header-about-products-certs-contact': ({ sellerData, productsData, certificatesData }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          <div className="md:col-span-1 lg:col-span-1 space-y-4 sm:space-y-6">
            <AboutSection seller={sellerData} />
            <KYCSection seller={sellerData} certificates={certificatesData} />
          </div>
          <div className="md:col-span-1 lg:col-span-2 space-y-4 sm:space-y-6">
            <ProductCarousel products={productsData} />
            {/* <ContactSection /> */}
          </div>
        </div>
      </main>
    </>
  ),

  // Layout 2: Header + Certifications + About + Products + Contact
  'header-certs-about-products-contact': ({ sellerData, productsData, certificatesData }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          <div className="md:col-span-1 lg:col-span-1 space-y-4 sm:space-y-6">
            <KYCSection seller={sellerData} certificates={certificatesData} />
            <AboutSection seller={sellerData} />
          </div>
          <div className="md:col-span-1 lg:col-span-2 space-y-4 sm:space-y-6">
            <ProductCarousel products={productsData} />
            <ContactSection />
          </div>
        </div>
      </main>
    </>
  ),

  // Layout 3: Hero Banner (Logo + About) + Products Grid + Contact
  'hero-products-contact': ({ sellerData, productsData, certificatesData }: any) => (
    <>
      <header className="bg-gradient-to-r from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 text-center">
          <img
            src={sellerData.avatar}
            alt={sellerData.businessName}
            className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full mx-auto mb-4 sm:mb-6 shadow-lg border-4 border-white dark:border-gray-700"
            data-testid="img-seller-avatar"
          />
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4" data-testid="text-seller-name">
            {sellerData.businessName}
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-4 sm:mb-6" data-testid="text-seller-category">
            {sellerData.category}
          </p>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-2xl mx-auto px-4" data-testid="text-store-description">
            {sellerData.description}
          </p>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        <ProductCarousel products={productsData} />
        <ContactSection />
      </main>
    </>
  ),

  // Layout 4: Products first, then About + Certifications + Contact
  'products-about-certs-contact': ({ sellerData, productsData, certificatesData }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        <ProductCarousel products={productsData} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          <div className="space-y-4 sm:space-y-6">
            <AboutSection seller={sellerData} />
            <KYCSection seller={sellerData} certificates={certificatesData} />
          </div>
          <div>
            <ContactSection />
          </div>
        </div>
      </main>
    </>
  ),
};

// About section component
const AboutSection = ({ seller }: any) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
    <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4" data-testid="text-about-title">
      About Our Store
    </h2>
    <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed" data-testid="text-store-description-1">
      {seller.description}
    </p>
  </div>
);

// Contact section component
const ContactSection = () => (
  <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
    <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6" data-testid="text-policies-title">
      Contact & Policies
    </h2>
    
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
          <Truck className="h-6 w-6 text-accent" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2" data-testid="text-policy-shipping-title">
            Free Shipping
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300" data-testid="text-policy-shipping-desc">
            Free shipping on all orders over $75. Express delivery available.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
          <RotateCcw className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2" data-testid="text-policy-returns-title">
            30-Day Returns
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300" data-testid="text-policy-returns-desc">
            Easy returns within 30 days. No questions asked policy.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
          <Shield className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2" data-testid="text-policy-quality-title">
            Quality Guarantee
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300" data-testid="text-policy-quality-desc">
            All products backed by our lifetime quality guarantee.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
          <Headphones className="h-6 w-6 text-yellow-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2" data-testid="text-policy-support-title">
            24/7 Support
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300" data-testid="text-policy-support-desc">
            Round-the-clock customer support via chat, email, or phone.
          </p>
        </div>
      </div>
    </div>
  </div>
);



export default function SellerProfile() {
  const { layout } = useTheme();
  
  // Get the layout component based on the current layout
  const LayoutComponent = LayoutComponents[layout as keyof typeof LayoutComponents] || LayoutComponents['header-about-products-certs-contact'];

  // Check if storefront is enabled - this would come from the backend/context in a real app
  const isStorefrontEnabled = sellerData.storefrontSettings?.isEnabled ?? true;

  if (!isStorefrontEnabled) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Storefront Disabled
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            This storefront is currently disabled and not accessible to visitors.
          </p>
          <Link href="/customize">
            <Button>
              <Settings className="h-4 w-4 mr-2" />
              Go to Settings
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Admin/Customize Button - Only visible to admin */}
      <div className="fixed top-3 sm:top-4 right-3 sm:right-4 z-50">
        <Link href="/seller-storefront/customize">
          <Button size="sm" className="sm:size-lg shadow-lg text-xs sm:text-sm">
            <Settings className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
            <span className="hidden sm:inline">Customize Storefront</span>
            <span className="sm:hidden">Customize</span>
          </Button>
        </Link>
      </div>
      
      <LayoutComponent 
        sellerData={sellerData} 
        productsData={productsData} 
        certificatesData={certificatesData} 
      />
    </div>
  );
}