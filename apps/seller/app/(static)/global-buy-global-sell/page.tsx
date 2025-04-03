import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import { CtaSection } from 'apps/seller/components/Page-component/cta-section';
import { HeroSection } from 'apps/seller/components/Page-component/hero-section';
import { TradeSection } from 'apps/seller/components/Page-component/trade-section';
import { GET_TO_KNOW_US } from 'apps/seller/assets';
import { FeatureCard } from 'apps/seller/components/cards/feature-card';
import { StepsGuide } from 'apps/seller/components/stepsGuide/StepsGuide';
import { TestimonialSection } from 'apps/seller/components/testimonial/TestimonialSection';

export const metadata: Metadata = {
  title: `Global Buy Sell - ${PAGE_TITLE}`,
  description: '',
};

const GlobalBuyGlobalSell = () => {
  const sectionsData = [
    {
      title:
        'Agricultural products from reputable vendors in multiple industries',
      description:
        'WorldTradeX features a diverse range of agricultural products from thousands of verified sellers in over 200 countries. Whether you’re looking for raw materials, machinery, or agricultural tools, you can find exactly what you need, and trust that your orders will be fulfilled on time.',
      imageUrl: '/data/gtk-1.png',
    },
    {
      title: 'Reduce expenses to increase your earnings',
      description:
        'Access to global suppliers means you can source agricultural products at competitive prices, maximizing your profits while maintaining quality.',
      imageUrl: '/data/gtk-2.png',
    },
    {
      title: 'Bring your ideas to life',
      description:
        'With WorldTradeX, collaborate directly with manufacturers to bring your agricultural product ideas to life. Whether you need OEMs or ODMs, our platform connects you to the right partners to create exactly what you envision.',
      imageUrl: '/data/gtk-3.png',
    },
    {
      title: 'Enable the sellers to visit you',
      description:
        'Describe your product requirements in a Request for Quotation (RFQ) on WorldTradeX. Receive quotes from multiple suppliers—often within 24 hours—so you can choose the best deal.',
      imageUrl: '/data/gtk-4.png',
    },
    {
      title: 'Buy with confidence',
      description:
        'Purchasing from a new supplier can feel risky, but WorldTradeX uses various tools to ensure that your transaction is safe and seamless:',
      imageUrl: '/data/gtk-5.png',
    },
  ];
  const features = [
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/fd19377228a342939433510ed6be2aed/a711e51287b89f89d60eed264d4da50f88b656ea?placeholderIfAbsent=true',
      title: 'Connect with millions of buyers',
      description:
        'Over 10 million buyers worldwide use WorldTradeX to source agricultural products and materials. Tap into this existing demand by creating a seller account and listing your products on your digital storefront.',
    },
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/fd19377228a342939433510ed6be2aed/d56f951255f482beef82d0d05e2f4b9479502d5c?placeholderIfAbsent=true',
      title: 'Expand in a cost-effective way',
      description:
        'Selling on WorldTradeX allows you to grow your business without leaving your office. With low or even no fees in many regions, WorldTradeX offers a cost-effective solution compared to other B2B platforms that charge high transaction fees.',
    },
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/fd19377228a342939433510ed6be2aed/b9110a1dbaf3ec269299a0606e27fba47abd4472?placeholderIfAbsent=true',
      title: 'Trade without borders',
      description:
        'Communication and payment challenges are often obstacles in international trade. WorldTradeX offers built-in localization features that automatically adjust language and currency to suit the buyer’s preferences, making transactions smoother for everyone.',
    },
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/fd19377228a342939433510ed6be2aed/309954c2d44f55d309de90e5e57aab5274562aae?placeholderIfAbsent=true',
      title: 'Secure your transaction',
      description:
        'WorldTradeX provides a secure payment portal to protect sensitive information during transactions. Disputes are handled through WorldTradeX Trade Assurance, offering protection and conflict resolution for both buyers and sellers.',
    },
  ];
  const steps = [
    {
      title:
        'Create your WorldTradeX account and set your role as buyer, seller, or both.',
    },
    {
      title: 'Manage your buying and selling activities from a single account.',
    },
    {
      title: 'Receive dedicated seller support throughout your journey.',
    },
  ];
  return (
    <>
      <HeroSection
        title1="Worldwide purchase, worldwide sale: A single trade experience"
        title2="business online"
        imageUrl={GET_TO_KNOW_US.src}
        description="International trade provides endless opportunities for both buyers and sellers. As a seller, WorldTradeX empowers you to expand your agricultural brand to global markets. Buyers benefit from access to a wide variety of agricultural products that are both high-quality and cost-effective. WorldTradeX offers one of the largest B2B marketplaces for businesses seeking to source or sell products internationally, making cross-border transactions easier than ever."
      />
      <section style={{ backgroundColor: '#F2F9FF' }}>
        <div className="container py-12 d-flex align-items-center justify-content-between">
          <div style={{ maxWidth: '80%' }}>
            <h1 className="fs-2 fw-bold">
              Digitize your company: WorldTradeX makes it simple to generate B2B
              sales.
            </h1>
            <p className="fs-5">
              Explore the power of digital tools to tap into one of the largest
              bases of business buyers and jumpstart your international
              agricultural sales.
            </p>
          </div>
          <button className="btn btn-light px-5 py-3 text-nowrap border border-secondary fs-5">
            Start Exploring
          </button>
        </div>
      </section>
      <section className="container py-14 d-flex align-items-center justify-content-between">
        <div className="w-50">
          <h1>Global trade goes digital</h1>
          <p>
            The rise of digital commerce, accelerated by the pandemic, has
            transformed global trade. Now, businesses can easily connect with
            buyers and suppliers from all over the world. Here’s how global
            trade in an online marketplace benefits you:
          </p>
          <div className="ps-5">
            <p className="m-0">
              <span className="fw-bold pe-3 fs-2">.</span>Expand your business
              scale and speed
            </p>
            <p className="m-0">
              <span
                className="
                fw-bold
                pe-3 fs-2"
              >
                .
              </span>
              Save time and reduce costs
            </p>
            <p className="m-0">
              <span className="fw-bold pe-3 fs-2">.</span>Unlock more business
              opportunities with digital tools
            </p>
            <p className="m-0">
              <span className="fw-bold pe-3 fs-2">.</span>Facilitate secure and
              efficient ordering and fulfillment
            </p>
            <p className="m-0">
              <span className="fw-bold pe-3 fs-2">.</span>Break down
              communication barriers
            </p>
          </div>
        </div>
        <div>
          <img src="./data/world_map.png" alt="" />
        </div>
      </section>
      <TradeSection
        sections={sectionsData}
        title="Why WorldTradeX for global buying"
        description="WorldTradeX equips you with the resources for your global sourcing journey. Our platform is designed to save you time and money as you launch or grow your agricultural business internationally."
      />
      <section className="container py-14">
        <div className="text-center mb-5">
          <h1>Why WorldTradeX for global selling</h1>
          <p>
            Many businesses on WorldTradeX are both buyers and sellers. If
            you’re sourcing products, why not consider selling your agricultural
            goods as well?
          </p>
        </div>
        <div className="row g-5 justify-content-center mt-7">
          {features.slice(0, 4).map((feature, index) => (
            <div className="col-md-5" key={index}>
              <FeatureCard
                imageUrl={feature.imageUrl}
                title={feature.title}
                description={feature.description}
              />
            </div>
          ))}
        </div>
      </section>
      <section className="py-14" style={{ backgroundColor: '#F2F9FF' }}>
        <div className="container text-center">
          <h1>Oversee international purchasing and selling at one location.</h1>
          <p>
            Looking to manage both buying and selling activities on WorldTradeX?
            Here’s how:
          </p>
          <div className="row justify-content-center ">
            <div className="col-md-12">
              <StepsGuide steps={steps} />
            </div>
          </div>
        </div>
      </section>
      <section aria-labelledby="testimonials-heading">
        <TestimonialSection title="Hear from successful worldtradex.com sellers" />
      </section>
      <CtaSection
        title="Are You Prepared to Expand Your Farming Enterprise?"
        description=""
      />
    </>
  );
};

export default GlobalBuyGlobalSell;
