import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: `Schedule Demo - ${PAGE_TITLE}`,
    description: '',
};

const ScheduleDemo = () => {
    return (
        <>
            <h1 className='text-center my-4'>Coming Soon in 2024</h1>
        </>
    )
}

export default ScheduleDemo