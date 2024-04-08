import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import AddNewDriverControl from '.';

export const metadata: Metadata = {
  title: `Add New Driver - ${PAGE_TITLE}`,
  description: '',
};

const AddDriver = () => {
  return (
    <>
      <AddNewDriverControl />
    </>
  );
};

export default AddDriver;
