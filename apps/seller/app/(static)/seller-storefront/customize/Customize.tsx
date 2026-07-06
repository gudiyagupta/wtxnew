'use client'
// third-party imports
import React from 'react';
import { formatUnit } from '@wtx/helper';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { StaticImageData } from 'next/image';
import {
  Minus,
  Plus,
  Trash2,
  Search,
  Check,
  ArrowLeft,
  FileText,
  Eye,
  Pencil,
  Menu,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import { useRouter } from 'next/navigation';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
// custom imports
import { useTheme } from '../theme-context';
import { Button } from 'apps/seller/components/seller-storefront/ui/button';
import uploadIcon from '../../../../../../libs/shared/ui/src/assets/upload.png';
// graphql imports
import { GET_PRODUCT_LIST_STOREFRONT, GET_STOREFRONT_THEME_BY_SELLER_ID } from 'apps/seller/graphql/queries';
import { PUBLISH_PRODUCTS, PUBLISH_THEME, TOGGLE_STOREFRONT, UNPUBLISH_PRODUCTS } from 'apps/seller/graphql/mutation';
import { GET_ONBOARDING_PROGRESS, GET_SELLER_FARM_DETAIL } from 'apps/seller/graphql/queries/profile';
import { slugify } from 'apps/seller/utils/functions';
import Cookies from 'js-cookie';
import "./customize.css"
import "../storefront-animations.css"
import Standard from "../../../../assets/layoutstandard.png"
import StandardActive from "../../../../assets/auth/standardActive.png"
import CertificationFocus from "../../../../assets/layoutCertificationFocus.png"
import CertificationFocusNotActive from "../../../../assets/CerificateFocusNotActive.png"
import HeroBanner from "../../../../assets/layoutHeroBanner.png"
import HeroBannerActive from "../../../../assets/heroBannerActive.png"
import ProductFirstActive from "../../../../assets/productFirstActive.png"
import ProductFirstNotActive from "../../../../assets/productFirstNotActive.png"

import PdfIcon from "../../../../assets/Frame.png";
import DownloadVector from "../../../../assets/DownloadVector.png";
import { BiGlobe } from 'react-icons/bi';
import rightVerified from "../../../../assets/rightVerified.png";
import pendingStatusIcon from "../../../../assets/pending-status-icon.png";

// Theme presets matching the UI
// const THEME_PRESETS = [
//   { id: 'classic', name: 'Classic', colors: ['bg-blue-500', 'bg-green-500'] },
//   { id: 'modern', name: 'Modern', colors: ['bg-cyan-500', 'bg-teal-500'] },
//   { id: 'minimal', name: 'Minimal', colors: ['bg-red-400', 'bg-orange-400'] },
//   { id: 'bold', name: 'Bold', colors: ['bg-purple-600', 'bg-orange-400'] },
// ];

// Layout options
const LAYOUT_OPTIONS: { id: string; name: string; image: string | StaticImageData; activeImage?: string | StaticImageData }[] = [
  {
    id: 'layout-1',
    name: 'Standard',
    image: Standard,
    activeImage: StandardActive,
  },
  {
    id: 'layout-2',
    name: 'Certification Focus',
    image: CertificationFocusNotActive,
    activeImage: CertificationFocus,
  },
  {
    id: 'layout-3',
    name: 'Hero Banner',
    image: HeroBanner,
    activeImage: HeroBannerActive,
  },
  {
    id: 'layout-4',
    name: 'Product First',
    image: ProductFirstNotActive,
    activeImage: ProductFirstActive,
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

export interface StoreAsset { url: string; type: string; id: string; name: string; desc?: string; }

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
    const line1 = [loc.addressLine1, loc.city, loc.state, loc.zipCode].filter(Boolean).join(', ');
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
        <div className={twoColumn ? "farm-list farm-grid-two" : "farm-list"}>
          {farms.map((farm: any, index: number) => {
            const { line1, line2 } = formatLocation(farm?.location);
            const farmName = farm?.farmName || `Farm ${index + 1}`;
            return (
              <div key={farm?.id || index} className={twoColumn ? "farm-row farm-row-two" : "farm-row"}>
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
                  <div className="farm-value" >{farmName}</div>

                  <div className="farm-key">Farm Number</div>
                  <div className="farm-value">{farm?.farmNumber || '-'}</div>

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
      ) : (
        <div className="farm-empty">
          <div className="farm-muted">No farm details available</div>
          <p className="farm-empty-sub">Farm information will appear here once added to your profile.</p>
        </div>
      )}
    </div>
  );
};



export default function StorefrontCustomizer() {
  const { colorTheme, setColorTheme } = useTheme();
  const aboutUsLimit = 800;
  const [layout, setLayout] = useState<string | null>("layout-1")
  const [storefrontEnabled, setStorefrontEnabled] = useState(true);
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [aboutText, setAboutText] = useState('');
  const [assets, setAssets] = useState<StoreAsset[]>([]);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const [selectedProductObjects, setSelectedProductObjects] = useState<Product[]>([]);
  const [unselectedFeaturedProductIds, setUnselectedFeaturedProductIds] = useState<string[]>([]);
  const [activeProductTab, setActiveProductTab] = useState<'featured' | 'all'>('all');
  const [publishedFeaturedProducts, setPublishedFeaturedProducts] = useState<Product[]>([]);
  const [aboutError, setAboutError] = useState('');
  const [search, setSearch] = useState<string>('');
  const [openSections, setOpenSections] = useState({
    general: true,
    layouts: true,
    products: true,
  });
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [isEditorPanelOpen, setIsEditorPanelOpen] = useState(true);
  const router = useRouter();
  const [springCardId, setSpringCardId] = useState<string | null>(null);
  const scrollObserverRef = useRef<IntersectionObserver | null>(null);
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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(max-width: 1024px)');
    const syncViewport = () => {
      const compact = mediaQuery.matches;
      setIsCompactViewport(compact);
      setIsEditorPanelOpen(!compact);
    };

    syncViewport();
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', syncViewport);
      return () => mediaQuery.removeEventListener('change', syncViewport);
    }

    mediaQuery.addListener(syncViewport);
    return () => mediaQuery.removeListener(syncViewport);
  }, []);
  const [loadProducts, { data: productsData, loading: productsLoading, error: productsError }] = useLazyQuery(
    GET_PRODUCT_LIST_STOREFRONT,
    { fetchPolicy: 'network-only' }
  );


  const { data: onboardingData, loading, error } = useQuery(GET_ONBOARDING_PROGRESS)
  const onboarding = onboardingData?.getOnboardingProgress;
  const isSellerVerified = onboarding?.wtxApprovedSeller === true;
  const registeredBusinessName = onboardingData?.getOnboardingProgress?.step1Data?.registeredBusinessName || '';
  const storefrontPath = registeredBusinessName
    ? `/seller-storefront/${slugify(registeredBusinessName)}`
    : null;

  const kycData = React.useMemo(() => {
    if (!onboarding?.success) return null;

    // Format address from step1Data.addresses array
    const formatAddress = (addresses: any[]) => {
      if (!addresses || addresses.length === 0) return '';
      const addr = addresses[0];
      const parts = [
        addr.addressLine1,
        addr.addressLine2,
        addr.city,
        addr.provinceState,
        addr.zipPostalCode,
        addr.country
      ].filter(Boolean);
      return parts.join(', ');
    };

    return {
      businessInfo: {
        ...onboarding.step2Data,
        registeredBusinessName: onboarding.step1Data?.registeredBusinessName || '',
        usdaNumber: onboarding.step1Data?.usdaNumber || '',
        businessAddress: formatAddress(onboarding.step1Data?.addresses || []),
      },
      certificatesAndAwards: onboarding.step3Data,
    };
  }, [onboarding]);

  const sellerData = React.useMemo(() => {
    if (!onboardingData?.getOnboardingProgress?.success) return null;

    const step1 = onboardingData.getOnboardingProgress.step1Data;
    const step3 = onboardingData.getOnboardingProgress.step3Data;

    // Format address from addresses array
    const formatAddress = (addresses: any[]) => {
      if (!addresses || addresses.length === 0) return '';
      const addr = addresses[0];
      const parts = [
        addr.addressLine1,
        addr.addressLine2,
        addr.city,
        addr.provinceState,
        addr.zipPostalCode,
        addr.country
      ].filter(Boolean);
      return parts.join(', ');
    };

    return {
      avatar: step3?.companyLogo?.url || '', // company logo url
      businessName: step1?.registeredBusinessName || '',
      address: formatAddress(step1?.addresses || []),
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

  // Scroll-enter IntersectionObserver — must be after all query declarations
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
      { threshold: 0.08 }
    );
    const targets = document.querySelectorAll('.sf-scroll-enter');
    targets.forEach((el) => scrollObserverRef.current?.observe(el));
    return () => scrollObserverRef.current?.disconnect();
  }, [loading, productsLoading, farmLoading]);

  useEffect(() => {
    if (themeData?.getStoreFrontThemeBySellerId?.success) {
      const savedTheme = themeData.getStoreFrontThemeBySellerId.data;
      setAboutText(savedTheme.aboutUs || '');
      setAboutError(
        savedTheme.aboutUs && savedTheme.aboutUs.length > aboutUsLimit
          ? 'About Us cannot exceed 800 characters.'
          : ''
      );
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
    // For Featured products
    loadProducts({ variables: { input: { isPublished: true, skip: 0, limit: 100, search: search.trim() || null } } });
    // For All products
    loadProducts({ variables: { input: { skip: 0, limit: 100, search: search.trim() || null, } } });


  }, [loadProducts, search]);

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

  type DocumentTile = { title: string; files: any[] };
  const documentTiles: DocumentTile[] = React.useMemo(() => {
    const docs = kycData?.certificatesAndAwards;
    const tiles: DocumentTile[] = [];
    const pushTile = (title: string, files: any) => {
      if (!files) return;
      const normalized = (Array.isArray(files) ? files : [files])
        .filter(Boolean)
        .filter((file) => Boolean(file?.url));
      if (!normalized.length) return;
      tiles.push({ title, files: normalized });
    };

    pushTile('Business Registration Certificate', docs?.businessRegistrationCertificate);

    if (Array.isArray(docs?.additionalCertificates)) {
      docs.additionalCertificates.forEach((certificate: any, idx: number) => {
        pushTile(certificate?.additionalCertificateName || `Certificate ${idx + 1}`, certificate?.additionalCertifications);
      });
    } else if (Array.isArray(docs?.additionalCertifications)) {
      const grouped = new Map<string, any[]>();
      docs.additionalCertifications.forEach((file: any) => {
        const desc = typeof file?.desc === 'string' && file.desc.trim() ? file.desc.trim() : 'Other';
        grouped.set(desc, [...(grouped.get(desc) || []), file]);
      });
      Array.from(grouped.entries()).forEach(([desc, files]) => pushTile(desc, files));
    } else if (docs?.additionalCertificateName && docs?.additionalCertifications) {
      pushTile(docs?.additionalCertificateName, docs?.additionalCertifications);
    }

    pushTile('Company Logo', docs?.companyLogo);

    if (Array.isArray(docs?.companyImagesVideos) && docs.companyImagesVideos.length) {
      pushTile('Company Images/Videos', docs.companyImagesVideos);
    }

    if (Array.isArray(docs?.awardsRecognition) && docs.awardsRecognition.length) {
      pushTile('Awards & Recognition', docs.awardsRecognition);
    }
    return tiles;
  }, [kycData?.certificatesAndAwards]);

  const hasDocumentTiles = documentTiles.length > 0;
  const aboutMedia = assets[0];
  const productCount = mergedPreviewProducts.length;
  const formatPrice = (price?: number | null) => {
    if (price === undefined || price === null || Number.isNaN(Number(price))) return '—';
    return `$${Number(price).toFixed(2)}`;
  };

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
    if (value.length > aboutUsLimit) {
      setAboutError('About Us cannot exceed 800 characters.');
    } else {
      setAboutError('');
    }
  };

  // const handleBulkUnpublish = async () => {
  //   if (unselectedFeaturedProductIds.length === 0) {
  //     toast('No products to unpublish.');
  //     return;
  //   }

  //   try {
  //     const { data } = await unpublishProductsMutation({
  //       variables: { productIds: unselectedFeaturedProductIds }
  //     });

  //     if (data?.unpublishProducts?.success) {
  //       toast.success('Selected products unpublished successfully!');
  //       // Clear the unselected IDs array
  //       setUnselectedFeaturedProductIds([]);

  //       // Reload your featured products list to reflect changes
  //       loadProducts({ variables: { input: { isPublished: true, skip: 0, limit: 100 } } });

  //       // Optionally, remove unpublished products from selectedProducts as well
  //       setSelectedProducts(prev =>
  //         prev.filter(id => !unselectedFeaturedProductIds.includes(id))
  //       );
  //     } else {
  //       toast.error(data?.unpublishProducts?.message || 'Failed to unpublish products');
  //     }
  //   } catch (err) {
  //     toast.error('Error unpublishing products');
  //   }
  // };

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
    if (aboutLength > aboutUsLimit) {
      toast.error('About Us cannot exceed 800 characters.');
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
      localStorage.setItem("storeFrontSavedLayout", JSON.stringify(layout))
      toast.success('Storefront settings saved');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save!');
    } finally {
      toast.dismiss(toastId);
    }
  };

  return (
    <div className={`customize-page h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 flex gap-[25px]${isCompactViewport && isEditorPanelOpen ? ' compact-open' : ''}`}>

      {storefrontEnabled ? (
        <>
          {/* Left Panel - Settings */}
          <div
            className={`left-section-wrapper ${isCompactViewport ? 'is-compact' : ''
              } ${isEditorPanelOpen ? 'open' : 'closed'}`}
          >
            <div className="customize-topbar">
              <button
                type="button"
                className="icon-circle"
                onClick={() => {
                  if (storefrontPath) {
                    router.push(storefrontPath);
                  }
                }}
                aria-label="Back"
              >
                <ArrowLeft size={18} />
              </button>
              <p className="customize-title">Storefront</p>
              <div className="customize-topbar-actions">
                <BiGlobe size={18} />
                {isCompactViewport && (
                  <button
                    type="button"
                    className="icon-circle muted"
                    onClick={() => setIsEditorPanelOpen(false)}
                    aria-label="Close editor settings"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>
            <div className="left-panel-content" >
              <section className="section-block sf-section-card delay-0">
                <div className="section-header-row">
                  <span>About Us</span>
                  <button
                    type="button"
                    className="icon-circle muted"
                    onClick={() =>
                      setOpenSections((prev) => ({ ...prev, general: !prev.general }))
                    }
                    aria-expanded={openSections.general}
                    aria-controls="section-general"
                  >
                    {openSections.general ? (
                      <Minus size={10} className="muted-icon" />
                    ) : (
                      <Plus size={10} className="muted-icon" />
                    )}
                  </button>
                </div>
                {openSections.general && (
                  <div className="general-stack" id="section-general">
                    <textarea
                      className="about-textarea general-card"
                      placeholder="Describe your company, products, and what makes you a reliable supplier. Include your experience, certifications, export markets, and key strengths."
                      value={aboutText}
                      onChange={handleAboutTextChange}
                      maxLength={aboutUsLimit}
                    />
                    <div className="character-count">
                      {aboutText.length}/{aboutUsLimit}
                    </div>
                    {aboutError && (
                      <p className="error-text" role="alert">
                        {aboutError}
                      </p>
                    )}
                    <button
                      type="button"
                      className="pill-button general-card"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={assets.length > 0}
                    >
                      <img src={uploadIcon.src} alt="Add media" className="upload-icon" />
                      Add Media
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      style={{ display: 'none' }}
                      accept="image/*,video/mp4,video/mov,video/avi"
                      onChange={e => handleFileChange(e)}
                    />
                    {assets.length > 0 && (
                      <div className="file-pill general-card">
                        <div className="file-label">
                          <FileText size={18} />
                          <div className="file-details">
                            <p className="file-name">{assets[0].name || 'Uploaded media'}</p>
                            <span className="file-subtext">{assets[0].type === 'video' ? 'Video file' : 'Image file'}</span>
                          </div>
                        </div>
                        <button type="button" className="icon-circle muted" onClick={handleRemoveAsset} aria-label="Remove media">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                    {assets.length > 0 && (
                      <div className="media-preview general-card">
                        {assets[0].type === 'image' ? (
                          <img src={assets[0].url} alt="Uploaded media" className="media-thumb" />
                        ) : (
                          <video src={assets[0].url} controls className="media-thumb" />
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section className="section-block sf-section-card delay-1">
                <div className="section-header-row">
                  <span>Layouts</span>
                  <button
                    type="button"
                    className="icon-circle muted"
                    onClick={() =>
                      setOpenSections((prev) => ({ ...prev, layouts: !prev.layouts }))
                    }
                    aria-expanded={openSections.layouts}
                    aria-controls="section-layouts"
                  >
                    {openSections.layouts ? (
                      <Minus size={10} className="muted-icon" />
                    ) : (
                      <Plus size={10} className="muted-icon" />
                    )}
                  </button>
                </div>
                {openSections.layouts && (
                  <div className="layout-grid" id="section-layouts">
                    {LAYOUT_OPTIONS.map((layoutOption) => {
                      const isActive = layout === layoutOption.id;
                      const imageToUse = isActive && layoutOption.activeImage ? layoutOption.activeImage : layoutOption.image;
                      const previewSrc = typeof imageToUse === 'string' ? imageToUse : imageToUse.src;

                      return (
                        <button
                          key={layoutOption.id}
                          onClick={() => {
                            setLayout(layoutOption.id as any)
                          }}
                          onMouseDown={() => setSpringCardId(layoutOption.id)}
                          onMouseUp={() => {
                            setTimeout(() => setSpringCardId(null), 500);
                          }}
                          onMouseLeave={() => setSpringCardId(null)}
                          className={`layout-card sf-product-tap${springCardId === layoutOption.id ? ' spring-releasing' : ''}`}
                          type="button"
                        >
                          <img src={previewSrc} alt={`${layoutOption.name} layout`} />
                          <span className="layout-name">{layoutOption.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="section-block sidebar-products-container sf-section-card delay-2">
                <div className="section-header-row">
                  <span>Products</span>
                  <button
                    type="button"
                    className="icon-circle muted"
                    onClick={() =>
                      setOpenSections((prev) => ({ ...prev, products: !prev.products }))
                    }
                    aria-expanded={openSections.products}
                    aria-controls="section-products"
                  >
                    {openSections.products ? (
                      <Minus size={10} className="muted-icon" />
                    ) : (
                      <Plus size={10} className="muted-icon" />
                    )}
                  </button>
                </div>
                {openSections.products && (
                  <div id="section-products">
                    <div className="product-tabs">
                      <button
                        type="button"
                        className={`tab-chip sf-tab-indicator ${activeProductTab === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveProductTab('all')}
                      >
                        All Products
                      </button>
                      <button
                        type="button"
                        className={`tab-chip sf-tab-indicator ${activeProductTab === 'featured' ? 'active' : ''}`}
                        onClick={() => setActiveProductTab('featured')}
                      >
                        Featured Products
                      </button>
                    </div>
                    <div className="search-row">
                      <Search size={16} className="muted-icon" />
                      <input
                        type="search"
                        id="product"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    {productsLoading && (
                      <div className="shimmer-skeleton" style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                        {[0,1,2,3].map(i => (
                          <div key={i} className="shimmer-bone skel-product-row" />
                        ))}
                      </div>
                    )}
                    {productsError && <p className="muted-label">Error loading products</p>}

                    {!productsLoading && productsData && (
                      <div className="product-list">
                        {(() => {
                          const list: Product[] = (productsData?.getProductListStoreFront?.data ?? []) as Product[];

                          const visibleProducts =
                            activeProductTab === 'all'
                              ? list
                              : list.filter((p) => p.isFeatureProductInStoreFront);

                          if (visibleProducts.length === 0) {
                            return <p className="muted-label">No products found.</p>;
                          }

                          return visibleProducts.map((product) => {
                            const isSelected = selectedProducts.includes(product.id);
                            return (
                              <div
                                key={product.id}
                                className={`product-row ${isSelected ? 'selected' : ''}`}
                              >
                                <img
                                  src={product.image ?? ''}
                                  alt={product.name ?? 'Product'}
                                  className="product-thumb"
                                />

                                <div className="product-copy">
                                  <div className="product-name">{product.name ?? product.productName}</div>
                                  <div className="product-price">${product.unitPrice}</div>
                                </div>
                                <button
                                  type="button"
                                  className={`product-select ${isSelected ? 'active' : ''}`}
                                  onClick={() => onProductCheckChange(product.id, !isSelected)}
                                  aria-pressed={isSelected}
                                  aria-label={isSelected ? 'Remove from selection' : 'Select product'}
                                >
                                  {isSelected ? <Check size={16} strokeWidth={3} /> : null}
                                </button>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    )}
                  </div>
                )}
                {/* {activeProductTab === 'featured' && unselectedFeaturedProductIds.length > 0 && (
                  <div className="action-row compact">
                    <Button onClick={handleBulkUnpublish} className="primary-button w-full">
                      <Save className="h-4 w-4 mr-2" />
                      Publish
                    </Button>
                  </div>
                )} */}
              </section>
            </div>

            <div className="action-row general-actions" >
              <button type="button" className="ghost-button" onClick={() => router.push('/app/profile')}>
                Cancel
              </button>
              <Button onClick={handleSave} className="primary-button">
                Save
              </Button>
            </div>
          </div>
          {isCompactViewport && isEditorPanelOpen && (
            <button
              type="button"
              className="left-panel-backdrop"
              onClick={() => setIsEditorPanelOpen(false)}
              aria-label="Close editor settings panel"
            />
          )}

          {/* Right Panel - Live Preview */}
          <div className="w-full preview-panel" style={{ overflowY: "auto", height: "100vh", overflowX: "hidden" }}>
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-3 sm:p-4 flex items-center justify-between gap-2"
              style={{ position: "sticky", top: "0", zIndex: "99" }}
            >
              <div className="preview-header-main text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                <Pencil size={16} />
                {loading ? (
                  <div className="shimmer-bone sf-topbar-name-skel" />
                ) : (
                  <h2 className="sf-value-ready">{sellerData?.businessName}</h2>
                )}
              </div>

              <div className="preview-top-actions">
                <Eye size={20} className="preview-eye-icon" onClick={() => {
                  window.location.href = `/seller-storefront/${sellerData?.businessName}`
                }} />

                <button
                  className="preview-publish-btn"
                  onClick={handleToggleStorefront}
                >{storefrontEnabled ? "Unpublish" : "Publish"}</button>
              </div>
            </div>
            <div className="compact-editor-row">
              <button
                type="button"
                className="editor-toggle-button"
                onClick={() => setIsEditorPanelOpen((prev) => !prev)}
                aria-expanded={isEditorPanelOpen}
              >
                <Menu size={14} />
                Editor Settings
              </button>
            </div>

            <div className={`gridWrap ${layout}`}>

              <>
                {/* Business Information — skeleton while onboarding loads */}
                <section
                  style={{ width: "100%", height: "auto", overflow: "hidden" }}
                  className="bInfo sf-cinematic seq-0"
                >
                  {loading ? (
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
                  ) : (
                    <div className="business-card sf-content-ready sf-depth-card">
                      {/* Header */}
                      <div className="business-card-header">
                        <h3>Business Information</h3>
                      </div>

                      {/* Top section */}
                      <div className="business-top">
                        <div className="business-top-row">
                          {/* Avatar */}
                          <div className="business-avatar sf-header-el delay-0">
                            {sellerData?.avatar ? (
                              <img src={sellerData?.avatar} alt={sellerData?.businessName?.charAt(0)} />
                            ) : (kycData?.businessInfo?.registeredBusinessName || sellerData?.businessName || '').charAt(0) || '·'}
                          </div>

                          {/* Name + address */}
                          <div className="sf-header-el delay-1">
                            <div className="business-name">
                              {kycData?.businessInfo?.registeredBusinessName || sellerData?.businessName || ''}
                              <span className="sf-badge-draw-wrap">
                                <VerificationBadge
                                  isVerified={isSellerVerified}
                                  className="business-verified"
                                  verifiedAlt="Verified seller"
                                  unverifiedAlt="Unverified seller"
                                />
                              </span>
                            </div>
                            <div className="business-address">
                              {kycData?.businessInfo?.businessAddress || sellerData?.address || ''}
                            </div>
                          </div>
                        </div>
                        <div className="business-divider" />
                      </div>

                      {/* Details grid */}
                      <div className="business-details">
                        <div className="business-field">
                          <span className="business-label">Registered Business Name</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.registeredBusinessName || '—'}
                          </span>
                        </div>
                        <div className="business-field">
                          <span className="business-label">Business Email ID</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.businessEmailId || '—'}
                          </span>
                        </div>
                        <div className="business-field">
                          <span className="business-label">USDA (FSA) Farm Number</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.usdaNumber || '—'}
                          </span>
                        </div>
                        <div className="business-field">
                          <span className="business-label">Business Phone Number</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.businessPhoneNumber || '—'}
                          </span>
                        </div>
                        <div className="business-field">
                          <span className="business-label">Business Registration Number</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.businessRegistrationNumber || '—'}
                          </span>
                        </div>
                        <div className="business-field">
                          <span className="business-label">Company Website</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.companyWebsite || '—'}
                          </span>
                        </div>
                        <div className="business-field">
                          <span className="business-label">Type of Business</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.typeOfBusiness || '—'}
                          </span>
                        </div>
                        <div className="business-field">
                          <span className="business-label">About Company</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.aboutCompany || '—'}
                          </span>
                        </div>
                        <div className="business-field">
                          <span className="business-label">Type of Industry</span>
                          <span className="business-value sf-value-ready">
                            {kycData?.businessInfo?.typeOfIndustry || '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                <section className="bDoc sf-cinematic seq-1 sf-scroll-enter">
                  {loading ? (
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
                        <div><h3>Business Documents</h3></div>
                      </div>
                      {hasDocumentTiles ? (
                        <div className="doc-list">
                          {documentTiles.map((tile, idx) =>
                            tile.files
                              .filter((file: any) => Boolean(file?.url))
                              .map((file: any, fileIdx: number) => {
                                const key = `${tile.title}-${idx}-${fileIdx}`;
                                const label = file?.name || file?.desc || tile.title;
                                return (
                                  <div key={key} className="doc-list-row">
                                    <div className="doc-list-icon">
                                      <img src={PdfIcon.src} alt="pdf icon" className="doc-icon-img" />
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
                                        <img src={DownloadVector.src} alt="download" className="doc-download-icon" />
                                      </a>
                                    </div>
                                  </div>
                                );
                              })
                          )}
                        </div>
                      ) : (
                        <p className="empty-state">Upload certificates and awards to preview them here.</p>
                      )}
                    </div>
                  )}
                </section>

                <section className="products sf-cinematic seq-2 sf-scroll-enter">
                  {productsLoading ? (
                    <div className="sf-skel-products">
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
                  ) : (
                    <div className="storefront-card sf-content-ready sf-depth-card">
                      <div className="section-title-row">
                        <div><h3>Products</h3></div>
                      </div>
                      {productCount > 0 ? (
                        <div className="product-grid-preview">
                          {mergedPreviewProducts.map((product) => {
                            const name = product.name || product.productName || 'Product';
                            const image = product.image;
                            const ratingValue =
                              product.averageRating === 0 || product.averageRating
                                ? Number(product.averageRating).toFixed(1)
                                : null;
                            const priceUnitLabel = product.unitType ? `Per ${formatUnit(product.unitType)}` : null;
                            const minOrder =
                              product.stock !== undefined && product.stock !== null
                                ? `Min order - ${product.stock}${product.unitType ? ' ' + formatUnit(product.unitType) : ''}`
                                : null;
                            return (
                              <div key={product.id} className="product-card-preview sf-product-card sf-product-tap sf-depth-card">
                                <div className="product-image-wrap sf-product-img-wrap sf-gallery-wrap">
                                  {image ? (
                                    <img src={image} alt={name} className="product-image sf-product-img-fade sf-gallery-img" />
                                  ) : (
                                    <div className="product-placeholder">{name.charAt(0)}</div>
                                  )}
                                  {ratingValue && (
                                    <span className="product-rating-pill">
                                      <i className="fa fa-star" aria-hidden="true" /> {ratingValue}
                                    </span>
                                  )}
                                </div>
                                <div className="product-body">
                                  <p className="product-title">{name}</p>
                                  {product.unitType && (
                                    <p className="product-subtitle">{formatUnit(product.unitType)}</p>
                                  )}
                                  <div className="product-price-row">
                                    {formatPrice(product.unitPrice) && (
                                      <span className="product-price-main">{formatPrice(product.unitPrice)}</span>
                                    )}
                                    {priceUnitLabel && (
                                      <span className="product-price-unit">{priceUnitLabel}</span>
                                    )}
                                  </div>
                                  {minOrder && <p className="product-meta">{minOrder}</p>}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="empty-state">Select products from the left panel to preview them here.</p>
                      )}
                    </div>
                  )}
                </section>

                <section className="aboutUs sf-cinematic seq-3 sf-scroll-enter">
                  {loading ? (
                    <div className="sf-skel-about">
                      <div className="shimmer-bone sf-skel-hdr" style={{ width: '80px' }} />
                      {[100, 90, 95, 75, 85].map((w, i) => (
                        <div key={i} className="shimmer-bone sf-skel-about-line" style={{ width: `${w}%` }} />
                      ))}
                    </div>
                  ) : (
                    <div className="storefront-card sf-content-ready sf-depth-card">
                      <div className="section-title-row">
                        <div><h3>About Us</h3></div>
                      </div>
                      {aboutText ? (
                        <p className="about-copy">{aboutText}</p>
                      ) : (
                        <p className="empty-state">Add your About Us content to see it here.</p>
                      )}
                      {aboutMedia && (
                        <div className="about-media sf-gallery-wrap">
                          {aboutMedia.type === 'video' ? (
                            <video src={aboutMedia.url} controls className="sf-gallery-img" />
                          ) : (
                            <img src={aboutMedia.url} alt={aboutMedia.name || 'Storefront media'} className="sf-gallery-img" />
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </section>

                <section className="farmDetails sf-cinematic seq-4 sf-scroll-enter">
                  {farmLoading ? (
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
                    <div className="sf-content-ready">
                      <FarmDetailsSection farmData={farmData} loading={false} error={farmError} twoColumn={false} />
                    </div>
                  )}
                </section>

              </>
            </div>
          </div>
        </>
      ) : (
        <div className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-900" style={{ width: "100vw", height: "100vh" }}>
          <div className="text-center p-8">
            <div className="text-6xl mb-4">🚫</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Storefront Disabled
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              This storefront is currently Unpublished and not accessible to visitors.
            </p>
            <button
              style={{ backgroundColor: "white", padding: "10px 20px", borderRadius: "5px", color: "black", border: "1px solid lightgray", marginRight: "12px", marginTop: "5px" }}
              onClick={() => {
                window.location.href = "/app/profile"
              }}
            >Back to Profile
            </button>
            <button
              style={{ backgroundColor: "#183B59", padding: "10px 20px", borderRadius: "5px", color: "white" }}
              onClick={handleToggleStorefront}
            >{storefrontEnabled ? "Unpublish" : "Publish"}
            </button>

          </div>
        </div>
      )}
    </div>
  );
}



