import { FeatureHeader } from 'apps/seller/components/badge/professional-header';
import { FeatureCard } from 'apps/seller/components/cards/professional-card';
import { CtaSection } from 'apps/seller/components/Page-component/cta-section';
import { ExplorerSection } from 'apps/seller/components/Page-component/explorer-section';
import { HeroSection } from 'apps/seller/components/Page-component/hero-section';
import { TradeSection } from 'apps/seller/components/Page-component/trade-section';

const WholesaleBusiness = () => {
  const sectionsData = [
    {
      title: 'International trade is for small businesses too',
      description:
        'At World TradeX, we believe that international trade should be accessible to all businesses, big or small. Whether you’ve made 5 sales, 1,000, or are just starting, we offer the same powerful features and support to help you expand globally. No matter your size, World TradeX is here to make your growth possible.',
      imageUrl: '/data/it-1.png',
    },
    {
      title: 'Examine the market and make strategic developments.',
      description:
        'Do you have a new agricultural product you want to test internationally? World TradeX offers the perfect platform to showcase your products and analyze market responses. Our market analytics tools will guide you in making data-driven, strategic decisions, allowing you to expand your business cost-effectively and with minimal risk.',
      imageUrl: '/data/it-2.png',
    },
    {
      title: 'Get to market faster',
      description:
        'Skip the hassle of building a complex storefront. With World TradeX, launch a digital storefront that automatically handles localization, languages, payments, and currency conversions, helping you go global in no time. Focus on your business, and let us take care of the technicalities.',
      imageUrl: '/data/it-3.png',
    },
    {
      title: 'Enable cross-border communication anytime, anywhere',
      description:
        'Easily communicate with customers around the globe using the World TradeX mobile app. Our built-in messaging system offers real-time translation in 18 languages, ensuring seamless communication, no matter where your customers are located.',
      imageUrl: '/data/it-4.png',
    },
    {
      title: 'Transact and accept payments in a trusted environment',
      description:
        'With World TradeX’s secure payment platform, you can conduct transactions with peace of mind. Our trade assurance program acts as an escrow service to ensure that payments are secure and your products arrive on time and as expected. This builds trust with international buyers and offers protection for both parties.',
      imageUrl: '/data/it-5.png',
    },
  ];

  return (
    <>
      <HeroSection
        title1="Grow your sales to"
        title2="reach global markets"
        imageUrl="/data/it-hero.png"
        description="The global B2B ecommerce market is valued at a staggering US $23.9 trillion, offering immense growth opportunities for agricultural businesses. Whether you're already established locally or just starting, expanding internationally opens up new avenues for growth. World TradeX gives you all the tools you need to tap into global markets and unlock your sales potential."
      />
      <ExplorerSection
        title="Digitize your company and use World TradeX to make B2B sales simple"
        description="Discover how easy it is to generate sales in one of the world's largest business-to-business marketplaces. Tap into a wide network of buyers and start your international sales journey on World TradeX today."
      />
      <section className="bg-white py-5">
        <div className="container py-5">
          <div className="row align-items-center">
            <article className="col-md-6 my-auto">
              <div className="pe-md-4">
                <h1 className="fw-bold text-primary fs-2">
                  Use World TradeX to find buyers worldwide
                </h1>
                <p className="text-secondary fw-semibold mt-3">
                  World TradeX is the marketplace where global trade happens
                  every day. Whether you're a small business or a large
                  corporation, our platform connects you to a massive, active
                  network of buyers worldwide. Join the dynamic marketplace
                  where businesses of all sizes can thrive, thanks to the steady
                  demand from buyers eager to explore your agricultural
                  products.
                </p>
              </div>
            </article>
            <div className="col-md-6">
              <img
                src="/data/it-map.png"
                alt="map"
                className="img-fluid rounded my-auto"
              />
            </div>
          </div>
        </div>
      </section>

      <TradeSection
        sections={sectionsData}
        title="Why World TradeX is suitable for global expansion"
        description="Expanding internationally requires the right tools and resources. World TradeX empowers you with everything you need to transition from a local market to a global one. Reach new buyers worldwide with ease and grow your agricultural business to new heights."
      />
      <section className="container-fluid bg-white py-5 py-md-5">
        <div className="container px-4 px-lg-5">
          <div className="d-flex flex-column align-items-center gap-5 mb-5">
            <FeatureHeader
              title="Global trade expertise and professional services"
              description="World TradeX is more than just a B2B marketplace; it's a comprehensive end-to-end solution for your global sales needs. From logistics to payment protection, we've spent years perfecting the experience to ensure you get the best service."
            />

            <div className="row g-4 w-100">
              <div className="col-12 col-md-4">
                <FeatureCard
                  title="Logistics solutions"
                  description="Leverage our flexible shipping templates to either use World TradeX's shipping services or connect with your own logistics provider for quotes and fulfillment. Streamline your shipping process and expand effortlessly."
                />
              </div>
              <div className="col-12 col-md-4">
                <FeatureCard
                  title="Trade Assurance"
                  description="We understand the concerns of international transactions. Our Trade Assurance service offers protection for both buyers and sellers, ensuring secure payments and reliable deliveries. This program fosters trust and smooths the buying process, encouraging more transactions with your products."
                />
              </div>
              <div className="col-12 col-md-4">
                <FeatureCard
                  title="Seller services and support"
                  description="Expanding globally can feel overwhelming, but World TradeX is here to help. We offer a wide range of seller services including onboarding support, dedicated account management, training, and more to ensure you're well-prepared for international success."
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <CtaSection
        title="Ready to grow your agricultural business?"
        description=""
      />
    </>
  );
};
export default WholesaleBusiness;
