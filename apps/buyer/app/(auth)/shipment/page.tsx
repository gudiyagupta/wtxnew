import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Shipment from './shipment.-detail';


export const metadata: Metadata = {
  title: `Shipment - ${PAGE_TITLE}`,
  description: '',
};

const LoginPage = () => {
  return <Shipment />;
};

export default LoginPage;
