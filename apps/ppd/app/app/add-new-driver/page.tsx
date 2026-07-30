import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import { Suspense } from 'react';
import AddNewDriverControl from '.';

export const metadata: Metadata = {
  title: `Add New Driver - ${PAGE_TITLE}`,
  description: '',
};

// Suspense boundary: AddNewDriverControl reads useSearchParams(), which without
// a boundary opts the whole page out of prerendering into client-side rendering.
const AddDriver = () => {
  return (
    <Suspense>
      <AddNewDriverControl />
    </Suspense>
  );
};

export default AddDriver;
