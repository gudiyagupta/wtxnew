// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import DetailPage from './detailPage';

export const metadata: Metadata = {
  title: `Detail - ${PAGE_TITLE}`,
  description: '',
};
const page = () => {
  return (
    <>
      <DetailPage />
    </>
  );
};

export default page;
