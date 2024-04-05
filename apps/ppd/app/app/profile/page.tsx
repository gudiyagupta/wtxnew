import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
// import DashboardControl from './index';
import ProfileControl from './index';

export const metadata: Metadata = {
    title: `Profile - ${PAGE_TITLE}`,
    description: '',
};

const Profile = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <ProfileControl />
        </>
    )
}

export default Profile