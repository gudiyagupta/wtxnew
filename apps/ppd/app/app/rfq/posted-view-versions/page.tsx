import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ViewVersionControl from '.';

export const metadata: Metadata = {
  title: `View Version - ${PAGE_TITLE}`,
  description: '',
};

const PostedViewVersion = () => {
  return (
    <>
      <ViewVersionControl />
    </>
  );
};

export default PostedViewVersion;
