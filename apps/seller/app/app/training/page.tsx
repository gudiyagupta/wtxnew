// third party
import { Metadata } from 'next';
// custom
import Training from './Training';
import { PAGE_TITLE } from '@wtx/helper';

export const metadata: Metadata = {
  title: `Training - ${PAGE_TITLE}`,
  description: '',
};

const page = () => {
  return (
    <>
      <Training />
    </>
  );
};

export default page;
