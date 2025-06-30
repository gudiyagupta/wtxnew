import { Metadata } from 'next';

import { PAGE_TITLE } from '@wtx/helper';
import EditProfile from './EditProfile';

export const metadata: Metadata = {
  title: `Edit Profile - ${PAGE_TITLE}`,
  description: '',
};

export default function Page() {
  return (
    <>
      <EditProfile />
    </>
  );
}
