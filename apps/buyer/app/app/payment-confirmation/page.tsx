import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import PaymentConfirmation from './';

export const metadata: Metadata = {
  title: `Carrier - ${PAGE_TITLE}`,
  description: '',
};

const PaymentConfirm = () => {
  return (
    <>
      <PaymentConfirmation />
    </>
  );
};

export default PaymentConfirm;
