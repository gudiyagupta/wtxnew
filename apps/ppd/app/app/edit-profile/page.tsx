import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import EditProfileControl from '.';
// import DashboardControl from './index';

export const metadata: Metadata = {
  title: `Edit Profile - ${PAGE_TITLE}`,
  description: '',
};

const EditProfile = () => {
  return (
    <>
      <EditProfileControl />
    </>
  );
};

export default EditProfile;
