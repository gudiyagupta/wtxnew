import { PAGE_TITLE } from '@wtx/helper';
import { B2B_TOOL_COVER } from 'apps/seller/assets';
import ToolsCard from 'apps/seller/components/b2b-tools-component/ToolsCard';
import { FeatureCard } from 'apps/seller/components/cards/professional-card';
import { HeroSection } from 'apps/seller/components/Page-component/hero-section';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Tools - ${PAGE_TITLE}`,
  description: '',
};

const Tools = () => {
  const storefrontItems = [
    // {
    //   title: 'Storefront',
    //   content: (
    //     <span>
    //       Create a digital identity that helps you brand your business and
    //       showcase your agricultural products with no design or coding required.{' '}
    //       <span className="text-[#011E2B]">Want to set up a storefront?</span>
    //     </span>
    //   ),
    //   isOpen: true,
    // },
    {
      title: 'Product posting',
      content:
        'Communicate with conversations translated into multiple languages, so you can sell to a global buyer base.',
      isOpen: true,
    },
    {
      title: 'Suitable Pricing',
      content:
        'World TradeX pricing is designed to support businesses of all sizes. From emerging farmers to global exporters, we offer value-driven packages tailored for your success.',
      isOpen: false,
    },
    // {
    //   title: 'API integration',
    //   content: null,
    //   isOpen: false,
    // },
  ];

  // Communication section
  const communicationItems = [
    {
      title: 'Translation tools',
      content:
        'Communicate with conversations via rfqs translated into multiple languages, so you can sell to a global buyer base.',
      isOpen: true,
    },
    {
      title: 'Product Inquiries',
      content:
        'Communicate with conversations translated into multiple languages, so you can sell to a global buyer base.',
      isOpen: false,
    },
    // {
    //   title: 'Online trade shows',
    //   content: null,
    //   isOpen: false,
    // },
    // {
    //   title: 'World TradeX Supplier app',
    //   content: null,
    //   isOpen: false,
    // },
  ];

  // Ads and Lead Generation section
  const adsItems = [
    {
      title: 'Product showcases',
      description:
        'Display top products to get up to 43% more exposure, with smart recommendations for the best showcase strategies.',
    },
    {
      title: 'Keyword Advertising',
      description:
        'Target potential buyers based on geography, click history, and more only pay per click.',
    },
    {
      title: 'Request for Quotation (RFQ)',
      description:
        'Actively seek and engage with purchasers inquiring about products akin to yours.',
    },
    {
      title: 'Sitewide promotions',
      description:
        'Participate in World TradeX-sponsored campaigns to enjoy increased traffic and buyer interest.',
    },
  ];

  const analyticsItems = [
    {
      title: 'Dashboards',
      description: 'Visualize your store’s metrics and historical data',
    },
    // {
    //   title: 'Industry analytics',
    //   description:
    //     'Understand the state of your category and which agricultural products perform best through demand analysis, trend analysis, price comparisons, and more.',
    // },
    // {
    //   title: 'One-on-one support',
    //   description:
    //     'Get assistance when you need it through virtual support and account management services.',
    // },
    // {
    //   title: 'Resources',
    //   description:
    //     'Participate in webinars, read expert articles and industry reports, and more from our Learning Centre to stay ahead.',
    // },
  ];

  return (
    <>
      <section>
        <HeroSection
          title1="Maximize Your Profits with Powerful B2B Tools for Agricultural Sales"
          title2="business online"
          imageUrl={B2B_TOOL_COVER.src}
          description="Utilize these tools and services to enhance your online sales, encompassing marketing, prospecting, and delivery."
        />
      </section>
      <section className="container py-14">
        <ToolsCard
          title="Create Products"
          heading="Bring your agricultural catalog online to attract more customers"
          description="A robust online product offering is essential for driving ecommerce sales. Set up a product list within the World TradeX marketplace to reach global buyers and optimize product listings for maximum exposure."
          items={storefrontItems}
          imageSrc="https://cdn.builder.io/api/v1/image/assets/TEMP/94f2588dc7ccbd25c434788690c726a84789f179"
          imageAlt="Laptop"
          imageOnRight={false}
          itemType="accordion"
        />
      </section>
      <section className="py-14" style={{ backgroundColor: '#F2F9FF' }}>
        <ToolsCard
          title="Communication"
          heading="Connect freely to build lasting relationships"
          description="Interact with customers on your terms and own the relationships, customer contact information, and buyers' background details to foster loyalty and repeat sales."
          items={communicationItems}
          imageSrc="https://cdn.builder.io/api/v1/image/assets/TEMP/94f2588dc7ccbd25c434788690c726a84789f179"
          imageAlt="Laptop"
          imageOnRight={true}
          itemType="accordion"
        />
      </section>
      {/* <section className="container py-14">
        <ToolsCard
          title="Ads and Lead Generation"
          heading="Increase awareness and sales with marketing tools"
          description="Find the right buyers for your agricultural products and market directly to them with tools to increase exposure and conversions."
          items={adsItems}
          imageSrc="https://cdn.builder.io/api/v1/image/assets/TEMP/94f2588dc7ccbd25c434788690c726a84789f179"
          imageAlt="Laptop"
          imageOnRight={false}
          itemType="feature"
        />
      </section> */}
      <section className="py-14">
        <ToolsCard
          title="Analytics and Support"
          heading="Continuously improve your store and sales"
          description="Interact with customers on your terms and own the relationships, customer contact information, and buyers' background details to foster loyalty and repeat sales."
          items={analyticsItems}
          imageSrc="https://cdn.builder.io/api/v1/image/assets/TEMP/94f2588dc7ccbd25c434788690c726a84789f179"
          imageAlt="Laptop"
          imageOnRight={false}
          itemType="feature"
        />
      </section>
      <section className="container py-14 ">
        <h5 className="text-center fw-bold">Order Management</h5>
        <h1 className="text-center fw-bold mt-4">
          Manage every step in one place
        </h1>
        <p className="text-center mt-4 px-18">
          Give your customers extra value by giving them what they require in a
          single space. Utilize on-platform tools for a seamless process for you
          and your buyers.
        </p>
        <div className="row g-4 w-100 mt-8 justify-content-center">
          <div className="col-12 col-md-4">
            <FeatureCard
              title="Protection"
              description="Accept customer payments through World TradeX "
            />
          </div>
          <div className="col-12 col-md-4">
            <FeatureCard
              title="Payments"
              description="Facilitate secure transactions through financing services, bank transfer. Transfer funds into your personal account with minimal or no commission fees, depending on your country."
            />
          </div>
          {/* <div className="col-12 col-md-4">
            <FeatureCard
              title="Payments"
              description="Utilize adaptable shipping templates that allow for the usage of World TradeX Shipping or your preferred logistics provider for quotations and fulfillment."
            />
          </div> */}
        </div>
      </section>
    </>
  );
};

export default Tools;
