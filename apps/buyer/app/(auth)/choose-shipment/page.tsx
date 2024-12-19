import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Choose_Shipment from './choose-shipment';

export const metadata: Metadata = {
  title: `Confirm Shipment - ${PAGE_TITLE}`,
  description: '',
};

const LoginPage = () => {
  return <Choose_Shipment />;
};

export default LoginPage;
