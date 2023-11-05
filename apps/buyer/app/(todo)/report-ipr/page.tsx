import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Report IPR - ${PAGE_TITLE}`,
  description: '',
};

function ReportIpr() {
  return (
    <h1 className='text-center my-5'>Coming Soon in 2024</h1>
  );
}

export default ReportIpr;