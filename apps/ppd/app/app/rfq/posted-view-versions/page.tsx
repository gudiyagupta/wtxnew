import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ViewVersionList from './view_version_list';

export const metadata: Metadata = {
  title: `View Version - ${PAGE_TITLE}`,
  description: '',
};

const PostedViewVersion = () => {
  return (
    <>
      <ViewVersionList />
    </>
  );
};

export default PostedViewVersion;
