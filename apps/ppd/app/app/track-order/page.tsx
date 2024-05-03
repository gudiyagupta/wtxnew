import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import TrackOrder from '.';

export const metadata: Metadata = {
    title: `Track Order - ${PAGE_TITLE}`,
    description: '',
};

const TrackingOrder = () => {
    return (

           <TrackOrder />
    )
}

export default TrackingOrder