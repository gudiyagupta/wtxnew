// import Layout from 'apps/buyer/components/layout/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Coming Soon - WorldTradeX',
    description: '',
};

const ComingSoon = () => {
    return (
        <>
            <div className='row text-center align-items-center' style={{ height: '80vh', background: "url('https://cdn.worldtradex.com/img/coming-soon.jpg')", backgroundSize: 'cover', backgroundRepeat: 'no-repeat' }}>
                <h1 className='mb-10 display-3 text-dark'>Coming in 2024</h1>
            </div>
        </>
    )
}

export default ComingSoon