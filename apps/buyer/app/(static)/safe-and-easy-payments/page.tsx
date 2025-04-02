import { PAGE_TITLE } from '@wtx/helper';
import { VERIFIED_SUPPLIER_BANNER } from 'apps/buyer/assets';
import Banner from 'apps/buyer/components/banner/Banner';
import { HelpSection } from 'apps/buyer/components/safe-payments/HelpSection';
import { OrderSteps } from 'apps/buyer/components/safe-payments/OrderSteps';
import { PaymentOption } from 'apps/buyer/components/safe-payments/PaymentOption';
import { Transaction } from 'apps/buyer/components/safe-payments/Transaction';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Safe and Easy Payments - ${PAGE_TITLE}`,
  description: '',
};

const helpData = {
  title: 'Need Help?',
  bottomText: 'Your safety is our priority. Shop with confidence and grow your agricultural business effortlessly!',
  helpCards: [
    {
      iconSrc: 'https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/66ba6ae1e30065a1c64f8b12ae5466fdf9dde1ca?placeholderIfAbsent=true',
      title: 'Terms & Conditions',
      linkText: 'Read More',
    },
    {
      iconSrc: 'https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/54a4789e9204e619d6530916d47954bc868fc683?placeholderIfAbsent=true',
      title: 'Customer Service',
      linkText: 'Get Assistance',
    },
    {
      iconSrc: 'https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/a7d8632cb2ad1b57fcd84d0ae338076f38060b50?placeholderIfAbsent=true',
      title: 'Video Tutorials',
      linkText: 'Learn How to Order',
    },
  ],
};

function SafeAndEasyPayments() {
  return (
    <>
      <Banner
        imageUrl={VERIFIED_SUPPLIER_BANNER}
        text="All About Payments"
        description="Secure & Convenient Payments for Your Agricultural Needs"
      />
      <Transaction />
      <PaymentOption />
      <OrderSteps />
      <HelpSection {...helpData}  />
    </>
  );
}

export default SafeAndEasyPayments;
