'use client';

import { GraphQLQuery } from '@aws-amplify/api';
import { Spinner } from '@wtx/shared/ui';
import { API, Auth } from 'aws-amplify';
import { useEffect, useState } from 'react';
import { sellerUsersByUserId } from 'src/graphql/queries';

const SsoControl = () => {
    const [spinner, showSpinner] = useState<boolean>(true)

    useEffect(() => {
        Auth.currentAuthenticatedUser().then(async (user: any) => {
            const sellers: any = await API.graphql<GraphQLQuery<any>>({
                query: sellerUsersByUserId,
                variables: {
                    userId: user.attributes.sub
                }
            })
            console.log(sellers)
            if (sellers.data?.sellerUsersByUserId?.items?.length > 0) {
                localStorage.setItem('sellers', JSON.stringify(sellers.data?.sellerUsersByUserId?.items))
                localStorage.setItem('seller', JSON.stringify(sellers?.data?.sellerUsersByUserId?.items[0]))
                window.location.href = '/app/dashboard';
            } else {
                localStorage.setItem('sellers', JSON.stringify([]))
                localStorage.setItem('seller', JSON.stringify({}))
                window.location.href = '/onboarding';
            }

            showSpinner(false)
        }).catch((error: any) => {
            console.error('error', error)
        })
    }, [])

    return (
        <div className='col-12 col-md-6 col-xl-4 my-5 offset-md-3 offset-xl-4'>
            <Spinner show={spinner}>
                <div className='text-center my-5'>
                    Please wait
                </div>
            </Spinner>
        </div>
    )
}

export default SsoControl;