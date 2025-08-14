import { useState } from 'react';
// import { useTheme } from '@/contexts/theme-context';
// import { sellerData, productsData, certificatesData } from '@/data/seller-data';
// import { SellerHeader } from '@/components/seller/seller-header';
// import { KYCSection } from '@/components/seller/kyc-section';
// import { ProductCarousel } from '@/components/seller/product-carousel';
// import { Button } from '@/components/ui/button';
// import { Switch } from '@/components/ui/switch';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { Label } from '@/components/ui/label';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Checkbox } from '@/components/ui/checkbox';
// import { Link } from 'wouter';
import { Upload, Save, ArrowLeft, ExternalLink, Image, Palette, Type, Download, Grid, Layout, Layers, LayoutGrid, Video } from 'lucide-react';
import { useTheme } from '../theme-context';
import { certificatesData, productsData, sellerData } from 'apps/seller/data/seller-data';
import { SellerHeader } from 'apps/seller/components/seller-storefront/SellerHeader';
import { KYCSection } from 'apps/seller/components/seller-storefront/KYCSection';
import { ProductCarousel } from 'apps/seller/components/seller-storefront/ProductCarousel';
import { Button } from 'apps/seller/components/seller-storefront/ui/button';
import { Switch } from 'apps/seller/components/seller-storefront/ui/switch';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'apps/seller/components/seller-storefront/ui/tabs';
import { Label } from 'apps/seller/components/seller-storefront/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'apps/seller/components/seller-storefront/ui/select';
import { Checkbox } from 'apps/seller/components/seller-storefront/ui/checkbox';

// Theme presets matching the UI
const THEME_PRESETS = [
  { id: 'classic', name: 'Classic', colors: ['bg-blue-500', 'bg-green-500'] },
  { id: 'modern', name: 'Modern', colors: ['bg-cyan-500', 'bg-teal-500'] },
  { id: 'minimal', name: 'Minimal', colors: ['bg-red-400', 'bg-orange-400'] },
  { id: 'bold', name: 'Bold', colors: ['bg-purple-600', 'bg-orange-500'] },
];

// Font options
const FONT_OPTIONS = [
  { value: 'montserrat', label: 'Montserrat' },
  { value: 'inter', label: 'Inter' },
  { value: 'roboto', label: 'Roboto' },
  { value: 'opensans', label: 'Open Sans' },
];

// Layout options
const LAYOUT_OPTIONS = [
  { 
    id: 'header-about-products-certs-contact', 
    name: 'Standard Layout', 
    description: 'Header + About + Products + Certifications + Contact',
    icon: Layout 
  },
  { 
    id: 'header-certs-about-products-contact', 
    name: 'Certification Focus', 
    description: 'Header + Certifications + About + Products + Contact',
    icon: Layers 
  },
  { 
    id: 'hero-products-contact', 
    name: 'Hero Banner', 
    description: 'Hero Banner (Logo + About) + Products Grid + Contact',
    icon: Grid 
  },
  { 
    id: 'products-about-certs-contact', 
    name: 'Product First', 
    description: 'Products first, then About + Certifications + Contact',
    icon: LayoutGrid 
  },
];

// Layout Components for preview
const LayoutComponents = {
  'header-about-products-certs-contact': ({ sellerData, productsData, certificatesData }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <AboutSection seller={sellerData} />
            <KYCSection seller={sellerData} certificates={certificatesData} />
          </div>
          <div className="lg:col-span-2 space-y-6">
            <ProductCarousel products={productsData} />
            <ContactSection />
          </div>
        </div>
      </main>
    </>
  ),
  'header-certs-about-products-contact': ({ sellerData, productsData, certificatesData }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <KYCSection seller={sellerData} certificates={certificatesData} />
            <AboutSection seller={sellerData} />
          </div>
          <div className="lg:col-span-2 space-y-6">
            <ProductCarousel products={productsData} />
            <ContactSection />
          </div>
        </div>
      </main>
    </>
  ),
  'hero-products-contact': ({ sellerData, productsData, certificatesData }: any) => (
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
        <ContactSection />
      </main>
    </>
  ),
  'products-about-certs-contact': ({ sellerData, productsData, certificatesData }: any) => (
    <>
      <SellerHeader seller={sellerData} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ProductCarousel products={productsData} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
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

const AboutSection = ({ seller }: any) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
      About the Company
    </h2>
    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
      {seller.businessName} is a family-run farm producing premium organic nuts and fruits. We follow sustainable farming practices and ship globally.
    </p>
    <div className="mt-4 space-y-2">
      <p className="text-sm text-gray-600 dark:text-gray-300">
        <strong>Email:</strong> contact@example.com
      </p>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        <strong>Phone:</strong> +91 9876543210
      </p>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        <strong>Location:</strong> Jaipur, India
      </p>
    </div>
  </div>
);

const ContactSection = () => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
      Contact
    </h2>
    <div className="space-y-4">
      <p className="text-gray-600 dark:text-gray-300">Email: contact@example.com</p>
      <p className="text-gray-600 dark:text-gray-300">Phone: +91 9876543210</p>
      <p className="text-gray-600 dark:text-gray-300">Location: Jaipur, India</p>
    </div>
  </div>
);

export default function StorefrontCustomizer() {
  const { theme, layout, colorTheme, setTheme, setLayout, setColorTheme } = useTheme();
  const [storefrontEnabled, setStorefrontEnabled] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState(['1', '2', '3']);
  const [selectedFont, setSelectedFont] = useState('montserrat');
  const [primaryColor, setPrimaryColor] = useState('#7c3aed');
  const [accentColor, setAccentColor] = useState('#f97316');

  const LayoutComponent = LayoutComponents[layout as keyof typeof LayoutComponents] || LayoutComponents['header-about-products-certs-contact'];

  const handleSave = () => {
    console.log('Saving settings:', { 
      storefrontEnabled, 
      theme, 
      layout, 
      colorTheme,
      selectedProducts, 
      selectedFont,
      primaryColor,
      accentColor
    });
    alert('Settings saved successfully!');
  };

  const clearPreview = () => {
    // Reset to defaults
    setTheme('light');
    setColorTheme('classic');
    setLayout('header-about-products-certs-contact');
    setSelectedProducts(['1', '2', '3']);
    setSelectedFont('montserrat');
    setPrimaryColor('#7c3aed');
    setAccentColor('#f97316');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col lg:flex-row">
        {/* Left Panel - Settings */}
        <div className="w-full lg:w-1/2 bg-white dark:bg-gray-800 p-4 sm:p-6 overflow-y-auto h-screen lg:h-screen">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Storefront Settings
            </h1>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {storefrontEnabled ? 'Enabled' : 'Disabled'}
              </span>
              <Switch
                checked={storefrontEnabled}
                onCheckedChange={setStorefrontEnabled}
                className="data-[state=checked]:bg-green-500"
              />
            </div>
          </div>

          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="branding">Branding & Theme</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
            </TabsList>

            {/* General Tab */}
            <TabsContent value="general" className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-4 block">About Us</Label>
                <textarea
                  className="w-full h-32 p-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                  placeholder="Tell visitors about your business, mission, and what makes you unique..."
                  defaultValue={sellerData.description}
                />
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">About Video</Label>
                <div className="flex items-center gap-4">
                  <Button variant="outline" className="flex items-center gap-2">
                    <Video className="h-4 w-4" />
                    Upload Video
                  </Button>
                  <span className="text-sm text-gray-500">No video uploaded</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Upload a video to introduce your business (MP4, MOV, or AVI format, max 50MB)
                </p>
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
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          layout === layoutOption.id 
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <IconComponent className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                          <span className="font-medium text-sm">{layoutOption.name}</span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {layoutOption.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">Theme Presets</Label>
                <div className="grid grid-cols-2 gap-3">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setColorTheme(preset.id as any)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        colorTheme === preset.id 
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
              </div>

              {/* <div>
                <Label className="text-base font-medium mb-4 block">Primary Color</Label>
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg border border-gray-200"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="sr-only"
                  />
                </div>
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">Accent Color</Label>
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg border border-gray-200"
                    style={{ backgroundColor: accentColor }}
                  />
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="sr-only"
                  />
                </div>
              </div> */}

              <div>
                <Label className="text-base font-medium mb-4 block">Font</Label>
                <Select value={selectedFont} onValueChange={setSelectedFont}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_OPTIONS.map((font) => (
                      <SelectItem key={font.value} value={font.value}>
                        {font.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Dark mode</Label>
                <Switch
                  checked={theme === 'dark'}
                  onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                />
              </div> */}
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products" className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-4 block">Select Products for Storefront</Label>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {productsData.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <Checkbox
                        checked={selectedProducts.includes(product.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedProducts([...selectedProducts, product.id]);
                          } else {
                            setSelectedProducts(selectedProducts.filter(id => id !== product.id));
                          }
                        }}
                      />
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 dark:text-white truncate">
                          {product.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          ${product.price} • ⭐ {product.rating}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Save button in the last tab */}
              <div className="flex gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                <Button onClick={handleSave} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
                <Button onClick={clearPreview} variant="outline">
                  Clear Preview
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
              <Link href="/seller-storefront/anand">
                <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                  <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Back</span>
                </Button>
              </Link>
              <Link href="/seller-storefront/anand">
                <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                  <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Visit Live</span>
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="h-[calc(100vh-80px)] overflow-y-auto">
            {storefrontEnabled ? (
              <div className="min-h-full bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
                <LayoutComponent 
                  sellerData={sellerData} 
                  productsData={productsData.filter(p => selectedProducts.includes(p.id))} 
                  certificatesData={certificatesData} 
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