import RequestData from 'apps/seller/components/modal/gdpr/RequestYourData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Request Your Data`,
};

const DataRequest = () => {
  return <RequestData />;
};

export default DataRequest;
