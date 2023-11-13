'use client'
import React, { useEffect, useState } from 'react';
import { Auth } from 'aws-amplify';
import { Spinner } from '@wtx/shared/ui';
import { useGlobalContext } from '../../context/store';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';

const DashboardPage = () => {
    const { allSellers, presentSeller } = useGlobalContext();

    return (
        <AdminLayout>
            <section>
                <div className='card bg-light border-0 rounded-4' style={{ backgroundImage: 'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg)', backgroundRepeat: 'no-repeat', backgroundSize: 'cover', backgroundPosition: 'right' }}>
                    <div className='card-body p-lg-12'>
                        <h1>Welcome back! FreshCart
                        </h1>
                        <p>FreshCart is simple &amp; clean design for developer and
                            designer.</p>
                    </div>
                </div>
                <h2 className='text-center mt-4'>Coming Soon in 2024</h2>
            </section>
        </AdminLayout>
    );
};

export default DashboardPage;
