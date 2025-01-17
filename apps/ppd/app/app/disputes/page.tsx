// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import DisputeList from './dispute-list';

export const metadata: Metadata = {
  title: `Disputes - ${PAGE_TITLE}`,
  description: '',
};
const page = () => {
  return (
    <>
      <DisputeList />
    </>
  );
};

export default page;
