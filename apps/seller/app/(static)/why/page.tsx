import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Why from './Why';


export const metadata: Metadata = {
    title: `Why - ${PAGE_TITLE}`,
    description: '',
};

const page  = () => {
    return (
        <>
            <Why />
        </>
    )
}

export default page