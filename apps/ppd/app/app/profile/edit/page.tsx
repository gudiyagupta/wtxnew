import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import EditProfile from './EditProfile';

export const metadata: Metadata = {
  title: `Edit Profile - ${PAGE_TITLE}`,
  description: '',
};

const page = () => {
  return (
    <>
      <EditProfile />
    </>
  );
};

export default page;
