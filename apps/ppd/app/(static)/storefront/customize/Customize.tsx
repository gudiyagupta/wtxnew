import { useEffect, useRef, useState } from 'react';
import { Grid, Layout, Layers, LayoutGrid, ImageIcon, ExternalLink, Save } from 'lucide-react';
import Link from 'next/link';
import { useTheme } from '../theme-context';
import { SellerHeader } from 'apps/ppd/components/storefront/SellerHeader';
import { KYCSection } from 'apps/ppd/components/storefront/KYCSection';
import { Button } from 'apps/ppd/components/storefront/ui/button';
import { Switch } from 'apps/ppd/components/storefront/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'apps/ppd/components/storefront/ui/tabs';
import { Label } from 'apps/ppd/components/storefront/ui/label';
import { useMutation, useQuery } from '@apollo/client';
import { GET_THEME_BY_PPDID } from 'apps/ppd/graphql/queries';
import { PUBLISH_THEME, TOGGLE_STOREFRONT } from 'apps/ppd/graphql/mutation/query';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import { GET_ONBOARDING_PROGRESS } from 'apps/ppd/graphql/queries/profile';
import { useRouter } from 'next/navigation';
import { slugify } from 'apps/ppd/utils';
import Cookies from 'js-cookie';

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
  'layout-1': ({ sellerData, certificatesAndAwards, aboutUs, media, businessInfo }: any) => (
    <>
      {sellerData && <SellerHeader seller={sellerData} />}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div>
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
        </div>
        <div className="space-y-8 mt-4">
          <AboutSection aboutUs={aboutUs} media={media} />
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
          <AboutSection aboutUs={aboutUs} media={media} />
        </div>
      </main>
    </>
  ),
  'layout-3': ({ sellerData, media, aboutUs, certificatesAndAwards, businessInfo }: any) => (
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
            {sellerData.address}
          </p>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {sellerData.description}
          </p>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <AboutSection aboutUs={aboutUs} media={media} />
        <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
      </main>
    </>
  ),
  'layout-4': ({ sellerData, aboutUs, media, certificatesAndAwards, businessInfo }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AboutSection aboutUs={aboutUs} media={media} />
          <KYCSection seller={businessInfo} certificatesData={certificatesAndAwards} />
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

export default function StorefrontCustomizer() {
  const router = useRouter();
  const { layout, colorTheme, setTheme, setLayout, setColorTheme } = useTheme();
  const aboutUsLimit = 800;
  const [storefrontEnabled, setStorefrontEnabled] = useState(true);
  const [aboutUs, setAboutUs] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  // const [aboutText, setAboutText] = useState("");
  const [aboutError, setAboutError] = useState("");
  const [assets, setAssets] = useState<
    { url: string; type: "image" | "video"; id: string; name: string }[]
  >([]);
  const [media, setMedia] = useState<any>(assets);
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const LayoutComponent = LayoutComponents[layout as keyof typeof LayoutComponents] || LayoutComponents['layout-1'];

  useEffect(() => {
    const storedUserId = Cookies.get("userId");
    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      router.replace('/login');
    }
  }, []);

  const { data, loading, refetch } = useQuery(GET_THEME_BY_PPDID, {
    variables: { transxId: userId },
    skip: !userId,
    fetchPolicy: "network-only",
  });
  const { data: onboardingData, } = useQuery(GET_ONBOARDING_PROGRESS);
  const [publishTheme] = useMutation(PUBLISH_THEME);
  const [toggleStorefront] = useMutation(TOGGLE_STOREFRONT);
  const onboarding = onboardingData?.getOnboardingProgress;
  // prop for SellerHeader
  const primaryAddress = onboarding?.step1Data?.addresses?.[0];
  const sellerHeaderData = {
    avatar: onboarding?.step3Data?.companyLogo?.url || '', // company logo URL
    businessName: onboarding?.step1Data?.registeredBusinessName || '',
    address: [
      primaryAddress?.addressLine1,
      primaryAddress?.addressLine2,
      primaryAddress?.city,
      primaryAddress?.state,
      primaryAddress?.country,
      primaryAddress?.zipCode,
    ]
      .filter(Boolean)
      .join(', '),
  };

  // props for KYCSection
  const kycSellerInfo = {
    usdaNumber: onboarding?.step1Data?.usdaNumber || '',
    businessRegistrationNumber: onboarding?.step2Data?.businessRegistrationNumber || '',
    typeOfBusiness: onboarding?.step2Data?.typeOfBusiness || '',
    typeOfIndustry: onboarding?.step2Data?.typeOfIndustry || '',
    businessEmailId: onboarding?.step2Data?.businessEmailId || '',
    businessPhoneNumber: onboarding?.step2Data?.businessPhoneNumber || '',
    companyWebsite: onboarding?.step2Data?.companyWebsite || '',
    aboutCompany: onboarding?.step2Data?.aboutCompany || '',
  };

  const certificatesData = onboarding?.step3Data || {};
  // Load saved theme once query resolves
  useEffect(() => {
    if (data?.getStoreFrontThemeByPPDId?.success) {
      const saved = data?.getStoreFrontThemeByPPDId?.data;
      setAboutUs(saved?.aboutUs || "");
      setAboutError(
        saved?.aboutUs && saved.aboutUs.length > aboutUsLimit
          ? 'About Us cannot exceed 800 characters.'
          : ''
      );
      setLayout(saved?.layout || "layout-1");
      setColorTheme("classic");
      setMedia(saved?.media ? [saved.media] : []);
      setAssets(saved?.media ? [saved.media] : []);
      setStorefrontEnabled(saved?.isStoreFrontEnabled ?? true);
    }
  }, [data]);

  useEffect(() => {
    setMedia(assets);
  }, [assets]);

  const handleSave = async () => {
    if (!userId) {
      toast.error("User not found. Please login again.");
      return;
    }

    if (!aboutUs.trim()) {
      toast.error("Please fill the About Us section before saving.");
      return;
    }

    const aboutLength = aboutUs.trim().length;
    if (aboutLength > aboutUsLimit) {
      toast.error("About Us cannot exceed 800 characters.");
      return;
    }

    if (media.length === 0) {
      toast.error("Please upload an image or video before saving.");
      return;
    }

    const toastId = toast.loading("Saving...");
    try {
      const res = await publishTheme({
        variables: {
          input: {
            userId,
            aboutUs,
            media: media[0] || null,
            layout,
            colorTheme,
          },
        },
      });

      if (res?.data?.publishTheme?.success) {
        toast.success(res.data.publishTheme.message);
      } else {
        toast.error(res.data.publishTheme.message || "Failed to save theme.");
      }
    } catch (error: any) {
      console.error("Error saving theme:", error);
      toast.error(error.message || "Error saving theme.");
    } finally {
      toast.dismiss(toastId);
    }
  };

  // Handle Toggle
  const handleToggle = async (enabled: boolean) => {
    setStorefrontEnabled(enabled);
    try {
      const res = await toggleStorefront({ variables: { enabled } });
      if (res.data.toggleStoreFront?.success) {
        toast.success(`Storefront ${enabled ? 'enabled' : 'disabled'} successfully`);
        await refetch();
      } else {
        toast.error(res.data.toggleStoreFront?.message || 'Failed to update storefront status');
        setStorefrontEnabled(!enabled);
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Error updating storefront status');
      setStorefrontEnabled(!enabled);
    }
  }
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


  const handleAboutTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setAboutUs(value);
    if (value.length > aboutUsLimit) {
      setAboutError('About Us cannot exceed 800 characters.');
    } else {
      setAboutError('');
    }
  };
  const handleRemoveAsset = () => {
    setAssets([]);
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
                onCheckedChange={handleToggle}
                className="data-[state=checked]:bg-green-500"
              />
            </div>
          </div>

          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="branding">Layouts</TabsTrigger>
            </TabsList>

            {/* General Tab */}
            <TabsContent value="general" className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-4 block">About Us</Label>
                <textarea
                  className="w-full h-32 p-3 border border-gray-200 rounded-lg bg-white text-gray-900 "
                  placeholder="Tell visitors about your business, mission, and what makes you unique....."
                  value={aboutUs}
                  onChange={handleAboutTextChange}
                  maxLength={aboutUsLimit}
                />
                <div className="text-muted text-end text-sm mt-1">
                  {aboutUs.length}/{aboutUsLimit}
                </div>
                {aboutError && (
                  <p className="text-sm mt-1" role="alert" style={{ color: 'red' }}>
                    {aboutError}
                  </p>
                )}
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">Media (Image/Video)</Label>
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
                  {assets.length > 0 && (
                    <Button variant="ghost" onClick={handleRemoveAsset} className="text-xs">
                      Remove
                    </Button>
                  )}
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
              <div className="flex gap-3 pt-6 border-t border-gray-200">
                  <Button onClick={handleSave} className="flex-1">
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Panel - Live Preview */}
        <div className="w-full lg:w-1/2 bg-gray-100 dark:bg-gray-900 min-h-screen lg:min-h-0">
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Live Preview</h2>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link href={`/storefront/${slugify(onboarding?.step1Data?.registeredBusinessName)}`}>
                <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                  <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Visit Storefront</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="h-[calc(100vh-80px)] overflow-y-auto">
            {storefrontEnabled ? (
              <div className="min-h-full bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
                {!loading && (
                  <LayoutComponent
                    sellerData={sellerHeaderData}
                    aboutUs={aboutUs}
                    media={media}
                    certificatesAndAwards={certificatesData}
                    businessInfo={kycSellerInfo}
                  />
                )}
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
