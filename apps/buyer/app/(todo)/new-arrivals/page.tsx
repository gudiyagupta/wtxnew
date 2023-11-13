import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import NewArrivalProducts from './NewArrivalProducts';

export const metadata: Metadata = {
  title: `New Arrivals - ${PAGE_TITLE}`,
  description: '',
};

function NewArrivals() {
  return (
   <NewArrivalProducts />
  );
}

export default NewArrivals;