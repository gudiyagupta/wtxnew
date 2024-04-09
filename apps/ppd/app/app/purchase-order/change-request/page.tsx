import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ChangeRequestControl from '.';

export const metadata: Metadata = {
    title: `Purchase Order - ${PAGE_TITLE}`,
    description: '',
};

const ChangeRequest = () => {
    return (
        <>
            <ChangeRequestControl/>
        </>
    )
}

export default ChangeRequest