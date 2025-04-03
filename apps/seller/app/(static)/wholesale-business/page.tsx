import { CtaSection } from 'apps/seller/components/Page-component/cta-section';
import { HeroSection } from 'apps/seller/components/Page-component/hero-section';
import { TradeSection } from 'apps/seller/components/Page-component/trade-section';

const WholesaleBusiness = () => {
  const sectionsData = [
    {
      title: 'Analytics and harvest forecasting tools',
      description:
        'Making decisions about crop selection and market timing can be challenging. WorldTradeX provides tools that offer market insights and help you optimize production based on seasonal trends and global demand patterns.',
      imageUrl: '/data/w1.png',
    },
    {
      title: 'Request for Quotation (RFQ) marketplace',
      description:
        'WorldTradeX Request for Quotation (RFQ) marketplace allows buyers to post specific requests for agricultural products they need. Producers can browse these requests and connect directly with buyers when they can fulfill these orders.',
        imageUrl: '/data/w2.png',
      },
    {
      title: 'Order and payment protection',
      description:
        'WorldTradeX Trade Assurance provides escrow services ensuring secure payments for both agricultural buyers and sellers, builds buyer confidence by guaranteeing products arrive fresh and as specified, and offers impartial mediation for any disputes.',
      imageUrl: '/data/w3.png',
    },
    {
      title: 'Logistics solutions for perishable goods',
      description:
        'We offer specialized shipping solutions that enable you to use WorldTradeX Freight or your preferred logistics provider for temperature-controlled shipping quotes and fulfillment.',
        imageUrl: '/data/w4.png',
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

      <TradeSection
        sections={sectionsData}
        title="Innovative digital tools that transform the agricultural wholesale experience"
        description="WorldTradeX is equipped with all the digital tools necessary for success as an online agricultural wholesaler."
      />
      <CtaSection
        title="Are You Prepared to Expand Your Farming Enterprise?"
        description=""
      />
    </>
  );
};
export default WholesaleBusiness;
