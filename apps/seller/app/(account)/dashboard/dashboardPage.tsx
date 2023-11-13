'use client'
import React, { useEffect, useState } from 'react';
import { Auth } from 'aws-amplify';
import { Spinner } from '@wtx/shared/ui';
import { useGlobalContext } from '../../context/store';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';

const DashboardPage = () => {
    const { allSellers, presentSeller } = useGlobalContext();

    console.log(allSellers, "allSellers");
    

    return (
        <AdminLayout>
            <>
                {console.log(allSellers, 'hello all sellers')}
            </>
        </AdminLayout>
    );
};

export default DashboardPage;
