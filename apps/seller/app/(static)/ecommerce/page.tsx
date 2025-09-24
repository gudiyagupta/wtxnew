import { BenefitCard } from 'apps/seller/components/cards/benefit-card';
import { FeatureCard } from 'apps/seller/components/cards/feature-card';
import { CtaSection } from 'apps/seller/components/Page-component/cta-section';
import { HeroSection } from 'apps/seller/components/Page-component/hero-section';
import { TradeSection } from 'apps/seller/components/Page-component/trade-section';

const Ecommerce = () => {
  const sectionsData = [
    {
      title: 'Global Agricultural Buyer Network',
      description:
        'Access millions of verified B2B buyers actively sourcing agricultural products and placing wholesale orders.',
      imageUrl: '/data/t1.png',
    },
    {
      title: 'Low Investment, High ROI',
      description:
        'The cost of joining World TradeX is far lower than attending multiple trade shows but with significantly higher reach and return on investment.',
      imageUrl: '/data/t2.png',
    },
    // {
    //   title: 'Comprehensive Tool Suite',
    //   description:
    //     'Use advanced account management, relationship-building tools, and real-time analytics dashboards to monitor and optimize your agricultural sales.',

    //   imageUrl: '/data/t3.png',
    // },
    // {
    //   title: 'Effortless Digital Storefront',
    //   description:
    //     'Create a multilingual, visually appealing storefront to showcase your agricultural products—no coding or design skills required.',
    //   imageUrl: '/data/t4.png',
    // },
  ];
  const benefits = [
    {
      title: 'Expand your reach',
      description: 'Connect with agricultural buyers globally',
    },
    // {
    //   title: 'Boost efficiency',
    //   description: 'Improve sales with digital tools',
    // },
    {
      title: 'Maximize profits',
      description: 'Reduce operational costs and increase ROI',
    },
  ];
  const features = [
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/fd19377228a342939433510ed6be2aed/a711e51287b89f89d60eed264d4da50f88b656ea?placeholderIfAbsent=true',
      title: 'Increase Sales',
      description:
        'Over 50% of B2B transactions are now happening online. Agricultural sellers need to embrace digital platforms to reach more buyers and generate consistent sales.',
    },
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/fd19377228a342939433510ed6be2aed/d56f951255f482beef82d0d05e2f4b9479502d5c?placeholderIfAbsent=true',
      title: 'Save Money',
      description:
        'Cut down on costly trade shows and physical marketing efforts. Instead, invest in an ecommerce marketplace like World TradeX to reach a broader audience at a fraction of the cost.',
    },
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/fd19377228a342939433510ed6be2aed/b9110a1dbaf3ec269299a0606e27fba47abd4472?placeholderIfAbsent=true',
      title: 'Save Time',
      description:
        'No more cold calls, lengthy catalogs, or time-consuming travel. Let buyers discover your agricultural products digitally and place orders instantly.',
    },
    // {
    //   imageUrl:
    //     'https://cdn.builder.io/api/v1/image/assets/fd19377228a342939433510ed6be2aed/309954c2d44f55d309de90e5e57aab5274562aae?placeholderIfAbsent=true',
    //   title: 'Showcase Your Brand and Capabilities',
    //   description:
    //     'Create a dedicated digital storefront to display your products, production capabilities, and brand story to an international audience.',
    // },
  ];
  return (
    <>
      <HeroSection
        title1="Go digital with B2B"
        title2="ecommerce"
        imageUrl="/data/b2b-hero.png"
        description="The agricultural B2B landscape has changed significantly in recent years, especially with the decline of traditional trade shows and in-person events. World TradeX offers wholesale distributors, manufacturers, and traders an easy, cost-effective way to scale their agricultural business online. Sell to a global network of B2B buyers anytime, from anywhere."
      />
      <section className=" py-8" style={{ backgroundColor: '#F2F9FF' }}>
        <div className="container py-4">
          <div className="row justify-content-center">
            <div className="col-12">
              <div className="text-center mb-5">
                <h1 className="fw-bold mb-3">
                  Digitize Your Agricultural Business: Growing B2B Sales on
                  World TradeX is Easy
                </h1>
                <p className="text-secondary fw-semibold">
                  Explore digital solutions to tap into one of the largest bases
                  of business buyers and accelerate your sales on World TradeX.
                </p>
              </div>

              <div className="row g-4 justify-content-center">
                {benefits.map((benefit, index) => (
                  <div className="col-md-4" key={index}>
                    <BenefitCard
                      title={benefit.title}
                      description={benefit.description}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-white py-8">
        <div className="container py-4 dashboard-card">
          <div className="row justify-content-center">
            <div className="col-12">
              <div className="text-center mb-5">
                <h2 className="fw-bold mb-3">
                  Why Should You Take Your Agricultural Business Online with B2B
                  Ecommerce?
                </h2>
                <p
                  className="text-secondary fw-semibold mx-auto"
                  style={{ maxWidth: '800px' }}
                >
                  B2B ecommerce takes traditional agricultural sales to the next
                  level. Distributors, manufacturers, and traders can capitalize
                  on this shift to stay ahead of the competition.
                </p>
              </div>

              <div className="row g-4">
                {features.slice(0, 2).map((feature, index) => (
                  <div className="col-md-6" key={index}>
                    <FeatureCard
                      imageUrl={feature.imageUrl}
                      title={feature.title}
                      description={feature.description}
                    />
                  </div>
                ))}
              </div>
              <div className="row g-4 mt-2 justify-content-center">
                {features.slice(2).map((feature, index) => (
                  <div className="col-md-6" key={index + 2}>
                    <FeatureCard
                      imageUrl={feature.imageUrl}
                      title={feature.title}
                      description={feature.description}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <TradeSection
        sections={sectionsData}
        title="Why Choose World TradeX for B2B Agricultural Ecommerce?"
      />
      <CtaSection
        title="Ready to Grow Your Agricultural Business?"
        description=" Join World TradeX today and expand your reach with powerful B2B
              tools tailored for the agricultural industry."
      />
    </>
  );
};
export default Ecommerce;
