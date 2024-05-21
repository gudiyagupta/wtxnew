import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ProfileControl from './index';

export const metadata: Metadata = {
  title: `Profile - ${PAGE_TITLE}`,
  description: '',
};

const Profile = () => {
  return (
    <>
      <ProfileControl />
    </>
  );
};

export default Profile;
