import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Disputes from './index';

export const metadata: Metadata = {
    title: `Disputes - ${PAGE_TITLE}`,
    description: '',
};

const Dispute = () => {
    return (
        <>
            <Disputes />
        </>
    )
}

export default Dispute