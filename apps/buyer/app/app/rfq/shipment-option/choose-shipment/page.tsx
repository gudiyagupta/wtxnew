import { Metadata } from 'next';

import { PAGE_TITLE } from '@wtx/helper';
import ChooseShipment from './shipment-detail';


export const metadata: Metadata = {
  title: `Shipment - ${PAGE_TITLE}`,
  description: '',
};

const LoginPage = () => {
  return <ChooseShipment />;
};

export default LoginPage;
