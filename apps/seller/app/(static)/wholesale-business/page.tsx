import { FeatureCard } from 'apps/seller/components/cards/wholesale-feature-card';
import { CtaSection } from 'apps/seller/components/Page-component/cta-section';
import { ExplorerSection } from 'apps/seller/components/Page-component/explorer-section';
import { HeroSection } from 'apps/seller/components/Page-component/hero-section';
import { TradeSection } from 'apps/seller/components/Page-component/trade-section';
import { TestimonialSection } from 'apps/seller/components/testimonial/TestimonialSection';

const WholesaleBusiness = () => {
  const sectionsData = [
    {
      title: 'Request for Quotation (RFQ) marketplace',
      description:
        'World TradeX Request for Quotation (RFQ) marketplace allows buyers to post specific requests for agricultural products they need. Producers can browse these requests and connect directly with buyers when they can fulfill these orders.',
      imageUrl: '/data/w2.png',
    },
    {
      title: 'Order and payment protection',
      description:
        'World TradeX Trade Assurance provides escrow services ensuring secure payments for both agricultural buyers and sellers, builds buyer confidence by guaranteeing products arrive fresh and as specified, and offers impartial mediation for any disputes.',
      imageUrl: '/data/w3.png',
    },
    {
      title: 'Logistics solutions for perishable goods',
      description:
        'We offer specialized shipping solutions that enable you to use World TradeX Freight or your preferred logistics provider for temperature-controlled shipping quotes and fulfillment.',
      imageUrl: '/data/w4.png',
    },
  ];

  const features = [
    {
      title: 'Largest agricultural buyer networks online',
      description:
        'Why spend valuable time and resources searching for clients when they could be discovering you? On World TradeX, your agricultural business operates 24/7, accessible to a global buyer base of millions of retailers, processors, and distributors.',
    },
    {
      title: 'Global agricultural trade',
      description:
        'As an agricultural wholesaler, there are virtually no boundaries between you and buyers across every continent. World TradeX facilitates communication and transactions between agricultural producers and buyers worldwide, making international agricultural trade more accessible at any scale.',
    },
    {
      title: 'Get specialized B2B tools for agricultural operations',
      bulletPoints: [
        'Create a digital storefront for your farm products and gain global visibility - no technical expertise is required.',
        'Set minimum order quantities (MOQs) and seasonal pricing structures for your agricultural products.',
        'Monitor and manage customer inquiries, and track leads and orders all from a single dashboard.',
      ],
    },
    {
      title: 'Own your agricultural sales and relationships',
      bulletPoints: [
        'World TradeX takes as low as 0% commission from most countries. Keep more of your earnings compared to other agricultural marketplaces.',
        "We understand the critical nature of farmer-buyer relationships. That's why you maintain complete ownership. Access detailed data on potential buyers, including contact information to negotiate order specifications and delivery terms.",
      ],
    },
  ];

  return (
    <>
      <HeroSection
        title1="Grow your agricultural wholesale "
        title2="business online"
        imageUrl="/data/w-hero.png"
        description="The agricultural industry is rapidly changing digital transformation. Retailers and food processors have recognized the value of sourcing produce and farm supplies online. These businesses now turn to the internet to find agricultural wholesalers and distributors. Agricultural suppliers face a clear choice: adopt a digital approach to wholesaling or miss significant opportunities to expand their business."
      />
      <section className="py-5 mt-8 bg-white">
        <div className="container">
          {/* Heading */}
          <div className="row justify-content-center text-center mb-5 px-2 px-md-0">
            <div className="col-lg-10">
              <h2 className="fw-bold text-dark mb-3 fs-4 fs-md-2">
                Why choose World TradeX for agricultural wholesale distribution
              </h2>
              <p
                className="text-secondary mx-auto fs-6 fs-md-5"
                style={{ maxWidth: '800px' }}
              >
                Whether you're a farmer looking to distribute your harvest or an
                agricultural wholesaler expanding your market reach, World TradeX
                has the solutions you need.
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="row g-3 g-md-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="col-12 col-md-6 mb-3 mb-md-4 d-flex"
              >
                <FeatureCard {...feature} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <TradeSection
        sections={sectionsData}
        title="Innovative digital tools that transform the agricultural wholesale experience"
        description="World TradeX is equipped with all the digital tools necessary for success as an online agricultural wholesaler."
      />

      <CtaSection
        title="Are You Prepared to Expand Your Farming Enterprise?"
        description=""
      />
    </>
  );
};
export default WholesaleBusiness;
