import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Savings Spotlight - ${PAGE_TITLE}`,
  description: '',
};

function SavingsSpotlight() {
  return (
    <h1 className='text-center my-5'>Coming Soon in 2024</h1>
  );
}

export default SavingsSpotlight;