'use client'
// third-party imports
import React from 'react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Save, ExternalLink, Grid, Layout, Layers, LayoutGrid, Video, ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import { useRouter } from 'next/navigation';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
// custom imports
import { useTheme } from '../theme-context';
import { SellerHeader } from 'apps/seller/components/seller-storefront/SellerHeader';
import { KYCSection } from 'apps/seller/components/seller-storefront/KYCSection';
import { ProductCarousel } from 'apps/seller/components/seller-storefront/ProductCarousel';
import { Button } from 'apps/seller/components/seller-storefront/ui/button';
import { Switch } from 'apps/seller/components/seller-storefront/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'apps/seller/components/seller-storefront/ui/tabs';
import { Label } from 'apps/seller/components/seller-storefront/ui/label';
import { Checkbox } from 'apps/seller/components/seller-storefront/ui/checkbox';
import { slugify } from 'apps/seller/utils';
// graphql imports
import { GET_PRODUCT_LIST_STOREFRONT, GET_STOREFRONT_THEME_BY_SELLER_ID } from 'apps/seller/graphql/queries';
import { PUBLISH_PRODUCTS, PUBLISH_THEME, TOGGLE_STOREFRONT, UNPUBLISH_PRODUCTS } from 'apps/seller/graphql/mutation';
import { GET_ONBOARDING_PROGRESS, GET_SELLER_FARM_DETAIL } from 'apps/seller/graphql/queries/profile';
import Cookies from 'js-cookie';

// Theme presets matching the UI
// const THEME_PRESETS = [
//   { id: 'classic', name: 'Classic', colors: ['bg-blue-500', 'bg-green-500'] },
//   { id: 'modern', name: 'Modern', colors: ['bg-cyan-500', 'bg-teal-500'] },
//   { id: 'minimal', name: 'Minimal', colors: ['bg-red-400', 'bg-orange-400'] },
//   { id: 'bold', name: 'Bold', colors: ['bg-purple-600', 'bg-orange-400'] },
// ];

// Layout options
const LAYOUT_OPTIONS = [
  {
    id: 'layout-1',
    name: 'Standard Layout',
    icon: Layout
  },
  {
    id: 'layout-2',
    name: 'Certification Focus',
    icon: Layers
  },
  {
    id: 'layout-3',
    name: 'Hero Banner',
    icon: Grid
  },
  {
    id: 'layout-4',
    name: 'Product First',
    icon: LayoutGrid
  },
];
export interface Product {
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

export interface StoreAsset { url: string; type: string; id: string; name: string; desc?: string; }

// Layout Components for preview
const LayoutComponents = {
  'layout-1': ({ sellerData, productsData, certificatesAndAwards, aboutUs, media, businessInfo, farmData, farmLoading, farmError }: any) => (
    <>
      {sellerData && <SellerHeader seller={sellerData} />}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div>
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
        <div className="space-y-8 mt-4">
          <ProductCarousel products={productsData} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <AboutSection aboutUs={aboutUs} media={media} />
            <FarmDetailsSection farmData={farmData} loading={farmLoading} error={farmError} />
          </div>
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
          <AboutSection aboutUs={aboutUs} media={media} />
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
  'layout-3': ({ sellerData, productsData, media, aboutUs, certificatesAndAwards, businessInfo, farmData, farmLoading, farmError }: any) => (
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
        <ProductCarousel products={productsData} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AboutSection aboutUs={aboutUs} media={media} />
          <FarmDetailsSection farmData={farmData} loading={farmLoading} error={farmError} />
        </div>
        <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
      </main>
    </>
  ),
  'layout-4': ({ sellerData, productsData, certificatesData, aboutUs, media, certificatesAndAwards, businessInfo, farmData, farmLoading, farmError }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ProductCarousel products={productsData} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AboutSection aboutUs={aboutUs} media={media} />
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
        <div className="mt-8">
          <FarmDetailsSection farmData={farmData} loading={farmLoading} error={farmError} />
        </div>
      </main>
    </>
  ),
};

const AboutSection = ({ aboutUs, media }: { aboutUs: string; media?: StoreAsset[] }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About</h2>
    <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line" style={{ overflowWrap: 'anywhere' }}>{aboutUs}</p>
    {media && media.length > 0 && (
      <div className="mt-4">
        {media[0].type === 'image' ? (
          <img src={media[0].url} alt="Media" className="rounded shadow border max-h-48 w-full object-contain" />
        ) : (
          <video src={media[0].url} controls className="rounded shadow border max-h-48 w-full" />
        )}
      </div>
    )}
    <div className="mt-4 space-y-2">
      {/* Contact info */}
    </div>
  </div>
);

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



export default function StorefrontCustomizer() {
  const { layout, colorTheme, setLayout, setColorTheme } = useTheme();
  const [storefrontEnabled, setStorefrontEnabled] = useState(true);
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [aboutText, setAboutText] = useState('');
  const [assets, setAssets] = useState<StoreAsset[]>([]);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const LayoutComponent = LayoutComponents[layout as keyof typeof LayoutComponents] || LayoutComponents['layout-1'];
  const [selectedProductObjects, setSelectedProductObjects] = useState<Product[]>([]);
  const [unselectedFeaturedProductIds, setUnselectedFeaturedProductIds] = useState<string[]>([]);
  const [activeMainTab, setActiveMainTab] = useState<'general' | 'branding' | 'products'>('general');
  const [activeProductTab, setActiveProductTab] = useState<'featured' | 'all'>('featured');
  const [publishedFeaturedProducts, setPublishedFeaturedProducts] = useState<Product[]>([]);
  const [aboutError, setAboutError] = useState('');
  const [search, setSearch] = useState<string>('');
  const router = useRouter();
  // Asset upload input refs
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const userId = Cookies.get('userId');
    if (userId) {
      setCurrentSeller(userId);
    } else {
      router.replace('/login');
    }
  }, [])
  const [loadProducts, { data: productsData, loading: productsLoading, error: productsError }] = useLazyQuery(
    GET_PRODUCT_LIST_STOREFRONT,
    { fetchPolicy: 'network-only' }
  );

  const { data: onboardingData, loading, error } = useQuery(GET_ONBOARDING_PROGRESS)
  const onboarding = onboardingData?.getOnboardingProgress;
  const registeredBusinessName = onboardingData?.getOnboardingProgress?.step1Data?.registeredBusinessName || '';

  const kycData = React.useMemo(() => {
  if (!onboarding?.success) return null;
  return {
    businessInfo: {
      ...onboarding.step2Data,
      usdaNumber: onboarding.step1Data?.usdaNumber || '', // Add usdaNumber from step-1
    },
    certificatesAndAwards: onboarding.step3Data,
  };
}, [onboarding]);

  const sellerInfo = React.useMemo(() => {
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

  const { data: themeData, refetch: refetchTheme } = useQuery(GET_STOREFRONT_THEME_BY_SELLER_ID, {
    variables: { sellerId: currentSeller },
    skip: !currentSeller,
  });

  // Farm details query
  const { data: farmData, loading: farmLoading, error: farmError } = useQuery(GET_SELLER_FARM_DETAIL, {
    variables: { sellerId: currentSeller },
    skip: !currentSeller,
  });

  useEffect(() => {
    if (themeData?.getStoreFrontThemeBySellerId?.success) {
      const savedTheme = themeData.getStoreFrontThemeBySellerId.data;
      setAboutText(savedTheme.aboutUs || '');
      setStorefrontEnabled(savedTheme.isStoreFrontEnabled ?? true)
      setAssets(savedTheme.media ? [savedTheme.media] : []);
      setColorTheme(savedTheme.colorTheme || 'classic');
      setLayout(savedTheme.layout || 'layout-1');
    }
  }, [themeData]);

  // Mutations
  const [toggleStorefront, { loading: toggleLoading }] = useMutation(TOGGLE_STOREFRONT, {
    onCompleted: (data) => {
      if (data?.toggleStoreFront?.success) {
        toast.success(`Storefront ${storefrontEnabled ? 'disabled' : 'enabled'} successfully!`);
        refetchTheme();
      } else {
        toast.error(data?.toggleStoreFront?.message || 'Failed to toggle storefront');
      }
    },
    onError: () => toast.error('Error toggling storefront'),
  });
  const [publishThemeMutation] = useMutation(PUBLISH_THEME);
  const [publishProductsMutation] = useMutation(PUBLISH_PRODUCTS);
  const [unpublishProductsMutation] = useMutation(UNPUBLISH_PRODUCTS);


  const handleToggleStorefront = () => {
    toggleStorefront({ variables: { enabled: !storefrontEnabled } });
  };
  // Toast error handling
  useEffect(() => {
    if (productsError) toast.error('Error loading products');
  }, [productsError]);

  useEffect(() => {
    if (activeMainTab === 'products') {
      // For Featured products
      if (activeProductTab === 'featured') {
        loadProducts({ variables: { input: { isPublished: true, skip: 0, limit: 100, search: search.trim() || null } } });
      }
      // For All products
      else if (activeProductTab === 'all') {
        loadProducts({ variables: { input: { skip: 0, limit: 100, search: search.trim() || null, } } });
      }
    }
  }, [activeMainTab, activeProductTab, loadProducts, search]);

  useEffect(() => {
    if (
      activeMainTab === 'products' &&
      activeProductTab === 'featured' &&
      productsData
    ) {
      const featuredProducts = productsData.getProductListStoreFront.data || [];
      const publishedIds = featuredProducts
        .filter((p: any) => p.isFeatureProductInStoreFront)
        .map((p: any) => p.id);
      setSelectedProducts(publishedIds);
    }
  }, [activeMainTab, activeProductTab, productsData]);


  useEffect(() => {
    if (!productsData) return;
    const allProducts = productsData.getProductListStoreFront.data || [];
    const selectedObjs = allProducts.filter((p: any) => selectedProducts.includes(p.id));
    setSelectedProductObjects(selectedObjs);
  }, [selectedProducts, productsData]);

  const mergedPreviewProducts = React.useMemo(() => {
    // Create a map by ID for quick lookup
    const map = new Map<string, Product>();
    publishedFeaturedProducts.forEach(p => map.set(p.id, p));
    selectedProductObjects.forEach(p => map.set(p.id, p));
    return Array.from(map.values());
  }, [publishedFeaturedProducts, selectedProductObjects]);

  useEffect(() => {
    if (productsData && activeProductTab === 'featured') {
      const featured = productsData.getProductListStoreFront.data.filter((p: any) => p.isFeatureProductInStoreFront);
      setPublishedFeaturedProducts(featured);
    }
  }, [productsData, activeProductTab]);

  const onProductCheckChange = (productId: string, checked: boolean) => {
    if (checked) {
      setSelectedProducts(prev => [...prev, productId]);
      setUnselectedFeaturedProductIds(prev => prev.filter((id: any) => id !== productId)); // remove if reselected
    } else {
      setSelectedProducts(prev => prev.filter((id: any) => id !== productId));
      if (activeProductTab === 'featured') {
        setUnselectedFeaturedProductIds(prev => [...prev, productId]); // track unselected in featured tab
      }
    }
  };

  const handleAboutTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setAboutText(value);
    if (value.length < 800) {
      setAboutError('About Us must be at least 800 characters');
    } else if (value.length > 2000) {
      setAboutError('About Us cannot exceed 2000 characters');
    } else {
      setAboutError('');
    }
  };

  const handleBulkUnpublish = async () => {
    if (unselectedFeaturedProductIds.length === 0) {
      toast('No products to unpublish.');
      return;
    }

    try {
      const { data } = await unpublishProductsMutation({
        variables: { productIds: unselectedFeaturedProductIds }
      });

      if (data?.unpublishProducts?.success) {
        toast.success('Selected products unpublished successfully!');
        // Clear the unselected IDs array
        setUnselectedFeaturedProductIds([]);

        // Reload your featured products list to reflect changes
        loadProducts({ variables: { input: { isPublished: true, skip: 0, limit: 100 } } });

        // Optionally, remove unpublished products from selectedProducts as well
        setSelectedProducts(prev =>
          prev.filter(id => !unselectedFeaturedProductIds.includes(id))
        );
      } else {
        toast.error(data?.unpublishProducts?.message || 'Failed to unpublish products');
      }
    } catch (err) {
      toast.error('Error unpublishing products');
    }
  };

  // Asset upload handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const toastId = toast.loading('Uploading...');
    try {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];

        // Validate file type inside handler
        const isImage = file.type.startsWith('image/');
        const isVideo = ['video/mp4', 'video/quicktime', 'video/avi'].includes(file.type);

        if (!isImage && !isVideo) {
          toast.dismiss(toastId);
          toast.error('Only image or video files are allowed.');
          e.target.value = '';
          return;
        }

        const mediaType = isImage ? 'image' : 'video';

        const ext = file.name.split('.').pop();
        const key = `WTX-${Math.random().toString(36).substring(2, 15)}.${ext}`;
        const stored = await Storage.put(key, file, { contentType: file.type });

        const url = await Storage.get(stored.key, { level: 'public' });
        if (typeof url === 'string') {
          const imageUrl = url.split('?')[0];
          const parts = imageUrl.split('/');
          const filename = parts[parts.length - 1];
          const id = filename.split('.')[0];
          const name = filename;
          setAssets([{ url: imageUrl, type: mediaType, id, name }]);
        }
        toast.success('Asset uploaded!');
      }
    } catch (err) {
      console.error('Upload failed:', err);
      toast.error('Upload failed!');
    } finally {
      toast.dismiss(toastId);
    }
  };

  // Remove uploaded asset
  const handleRemoveAsset = () => {
    setAssets([]);
    setMediaType(null);
  };

  // Prepare payload for publishTheme/publishProducts
  const prepareThemeInput = () => ({
    userId: currentSeller,
    media: assets.length > 0 ? { url: assets[0].url, type: assets[0].type, name: assets[0].name, id: assets[0].id ?? '' } : null,
    layout,
    colorTheme,
    aboutUs: aboutText,
  });

  const prepareProductInput = () => {
    return selectedProductObjects.map(p => p.id).filter((id): id is string => !!id);
  };

  const handleSave = async () => {
    if (!currentSeller) {
      toast.error('Seller not found');
      return;
    }

    if (!aboutText.trim()) {
      toast.error('Please fill About Us section before saving.');
      return;
    }
    const aboutLength = aboutText.trim().length;
    if (aboutLength < 800) {
      toast.error('About Us must be at least 800 characters.');
      return;
    }

    if (aboutLength > 2000) {
      toast.error('About Us cannot exceed 2000 characters.');
      return;
    }

    if (assets.length === 0) {
      toast.error('Please upload an image or video before saving.');
      return;
    }
    // Publish Theme first
    const themeInput = { input: prepareThemeInput() };
    const productIds = prepareProductInput()

    if (productIds.length === 0) {
      toast.error('Please select at least one product to publish.');
      return;
    }

    const toastId = toast.loading('Saving...');
    try {
      const themeRes = await publishThemeMutation({ variables: themeInput });
      if (!themeRes.data?.publishTheme?.success) {
        toast.error(themeRes.data?.publishTheme?.message);
      }
      const prodRes = await publishProductsMutation({ variables: { productIds } });
      if (!prodRes.data?.publishProducts?.success) {
        toast.error(prodRes.data?.publishProducts?.message);
      }
      toast.success('Storefront settings saved');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save!');
    } finally {
      toast.dismiss(toastId);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col lg:flex-row">
        {/* Left Panel - Settings */}
        <div className="w-full lg:w-1/2 bg-white dark:bg-gray-800 p-4 sm:p-6 overflow-y-auto h-screen lg:h-screen">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
              <Button size="sm" variant="outline" className="sm:size-lg text-xs sm:text-sm" onClick={() => {
                window.location.href = '/app/profile'
              }}>
                ← Back
              </Button>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Storefront Settings
            </h1>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {storefrontEnabled ? 'Enabled' : 'Disabled'}
              </span>
              <Switch
                checked={storefrontEnabled}
                onCheckedChange={handleToggleStorefront}
                disabled={toggleLoading}
                className="data-[state=checked]:bg-green-500"
              />
            </div>
          </div>

          <Tabs defaultValue="general" className="space-y-6" onValueChange={(v) => setActiveMainTab(v as any)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="branding">Layouts</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
            </TabsList>

            {/* General Tab */}
            <TabsContent value="general" className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-4 block">About Us</Label>
                <textarea
                  className="w-full h-32 p-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                  placeholder="Tell visitors about your business, mission, and what makes you unique....."
                  value={aboutText}
                  onChange={handleAboutTextChange}
                />
                {aboutError && (
                  <p className="text-sm mt-1" role="alert" style={{ color: 'red' }}>
                    {aboutError}
                  </p>
                )}
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">About Media (Image/Video)</Label>
                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="flex items-center gap-2"
                    onClick={() => {
                      if (fileInputRef.current) fileInputRef.current.click();
                    }}
                    disabled={assets.length > 0} // disable if already uploaded
                  >
                    <ImageIcon className="h-4 w-4" /> Upload Media
                  </Button>

                  <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    accept="image/*,video/mp4,video/mov,video/avi"
                    onChange={e => handleFileChange(e)}
                  />
                  {assets.length > 0 &&
                    <Button variant="ghost" onClick={handleRemoveAsset} className="text-xs">
                      Remove
                    </Button>
                  }
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  You can upload <b>one</b> image or video
                </p>
                {assets.length > 0 && (
                  <div className="mt-4">
                    {assets[0].type === 'image' ? (
                      <img src={assets[0].url} alt="Uploaded Image" className="h-24 rounded shadow border" />
                    ) : (
                      <video src={assets[0].url} controls className="h-24 w-full" />
                    )}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Branding & Theme Tab */}
            <TabsContent value="branding" className="space-y-6">
              {/* Layout Selection */}
              <div>
                <Label className="text-base font-medium mb-4 block">Layout Options</Label>
                <div className="grid grid-cols-2 gap-3">
                  {LAYOUT_OPTIONS.map((layoutOption) => {
                    const IconComponent = layoutOption.icon;
                    return (
                      <button
                        key={layoutOption.id}
                        onClick={() => setLayout(layoutOption.id as any)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${layout === layoutOption.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                          }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <IconComponent className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                          <span className="font-medium text-sm">{layoutOption.name}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* <div>
                <Label className="text-base font-medium mb-4 block">Theme Presets</Label>
                <div className="grid grid-cols-2 gap-3">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setColorTheme(preset.id as any)}
                      className={`p-3 rounded-lg border-2 transition-all ${colorTheme === preset.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                        }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        {preset.colors.map((color, i) => (
                          <div key={i} className={`w-4 h-4 rounded-full ${color}`} />
                        ))}
                        <span className="text-sm font-medium">{preset.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div> */}
            </TabsContent>
            <TabsContent value="products">
              <div className="grid grid-cols-2 gap-2 mb-4">
                <Button
                  className={activeProductTab === 'all' ? 'text-white' : 'bg-transparent text-black'}
                  onClick={() => setActiveProductTab('all')}
                >
                  All Products
                </Button>
                <Button
                  className={activeProductTab === 'featured' ? 'text-white' : 'bg-transparent text-black'}
                  onClick={() => setActiveProductTab('featured')}
                >
                  Featured Products
                </Button>
              </div>
              {activeProductTab === 'all' && (<div className="flex items-center gap-2 mb-2">
                <input
                  type="search"
                  id='product'
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    borderRadius: '8px',
                    border: '1px solid black',
                    padding: '8px',
                    backgroundColor: 'white',
                    color: 'black',
                    outline: 'none',
                  }}
                />
              </div>)}
              {productsLoading && <p className='text-center mt-2'>Loading products...</p>}
              {productsError && <p className='text-center mt-2'>Error loading products</p>}

              {!productsLoading && productsData && (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {(
                    (activeProductTab === 'all'
                      ? productsData.getProductListStoreFront.data.filter((p: any) => !p.isFeatureProductInStoreFront)
                      : productsData.getProductListStoreFront.data)
                  ).length === 0 ? (
                    <p className='text-center mt-2'>No products found.</p>
                  ) : (
                    (activeProductTab === 'all'
                      ? productsData.getProductListStoreFront.data.filter((p: any) => !p.isFeatureProductInStoreFront)
                      : productsData.getProductListStoreFront.data
                    ).map((product: Product) => {
                      return(
                      <div key={product.id} className="flex items-center gap-3 p-3 border rounded-lg">
                        <Checkbox
                          checked={selectedProducts.includes(product.id)}
                          onCheckedChange={checked => onProductCheckChange(product.id, checked === true)}
                        />
                        <img src={product.image} alt={product.name} className="w-12 h-12 rounded object-cover" />
                        <div>
                          <div>{product.name}</div>
                          <div>${product.unitPrice}</div><p>Rating: {product?.averageRating}</p>
                        </div>

                        
                      </div>
                    )})
                  )}
                </div>
              )}
              {activeProductTab === 'featured' && unselectedFeaturedProductIds.length > 0 && (
                <div className="mt-4 flex gap-3 pt-6 border-t border-gray-200">
                  <Button onClick={handleBulkUnpublish} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                  </Button>
                </div>
              )}
              {activeMainTab === 'products' && activeProductTab === 'all' && (
                <div className="flex gap-3 pt-6 border-t border-gray-200">
                  <Button onClick={handleSave} className="flex-1">
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Panel - Live Preview */}
        <div className="w-full lg:w-1/2 bg-gray-100 dark:bg-gray-900 min-h-screen lg:min-h-0">
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Live Preview</h2>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link href={`/seller-storefront/${slugify(registeredBusinessName)}`}>
                <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                  <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Visit storefront</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="h-[calc(100vh-80px)] overflow-y-auto">
            {storefrontEnabled ? (
              <div className="min-h-full bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
                <LayoutComponent
                  sellerData={sellerInfo}
                  businessInfo={kycData?.businessInfo}
                  certificatesAndAwards={kycData?.certificatesAndAwards}
                  aboutUs={aboutText}
                  media={assets}
                  productsData={mergedPreviewProducts}
                  farmData={farmData}
                  farmLoading={farmLoading}
                  farmError={farmError}
                />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-900">
                <div className="text-center p-8">
                  <div className="text-6xl mb-4">🚫</div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Storefront Disabled
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300">
                    This storefront is currently disabled and not accessible to visitors.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}