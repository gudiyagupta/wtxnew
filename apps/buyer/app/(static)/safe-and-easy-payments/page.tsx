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
      <HelpSection />
    </>
  );
}

export default SafeAndEasyPayments;
