import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ConfirmShipment from './ConfirmShipment';

export const metadata: Metadata = {
  title: `Confirm Shipment - ${PAGE_TITLE}`,
  description: '',
};

const LoginPage = () => {
  return <ConfirmShipment />;
};

export default LoginPage;
