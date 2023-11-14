'use client'
import { useGlobalContext } from '../../context/store';

const DashboardControl = () => {
    const { allSellers, presentSeller } = useGlobalContext();

    return (
        <section>
            <div className='card bg-light border-0 rounded-4' style={{ backgroundImage: 'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg)', backgroundRepeat: 'no-repeat', backgroundSize: 'cover', backgroundPosition: 'right' }}>
                <div className='card-body p-lg-12'>
                    <h1>Welcome back!
                    </h1>
                </div>
            </div>
            <h2 className='text-center mt-4'>Coming Soon in 2024</h2>
        </section>
    );
};

export default DashboardControl;