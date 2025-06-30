import { Metadata } from 'next';

import { PAGE_TITLE } from '@wtx/helper';
import UserProfile from '.';

export const metadata: Metadata = {
  title: `Profile - ${PAGE_TITLE}`,
  description: '',
};

export default function Page() {
  return (
    <>
      <UserProfile />
    </>
  );
}
