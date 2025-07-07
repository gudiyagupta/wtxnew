
// third party
import { Metadata } from 'next';
// custom
import Detail from './Detail';
import { PAGE_TITLE } from '@wtx/helper';

export const metadata: Metadata = {
  title: `Training Details - ${PAGE_TITLE}`,
  description: '',
};

const page = () => {
  return (
    <>
      <Detail />
    </>
  );
};

export default page;
