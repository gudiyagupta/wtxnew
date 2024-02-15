'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import { Spinner } from '@wtx/shared/ui';
import { Auth } from 'aws-amplify';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function RegisterControl() {
    const router = useRouter()
    const [spinner, showSpinner] = useState<boolean>(true)

    async function checkAuth() {
        try {
          let res = await Auth.currentAuthenticatedUser()
          showSpinner(false);
        window.location.href = "/"
        } catch (error) {
          console.log(error)
          showSpinner(false);
        }
      }
      
    useEffect(() => {
       checkAuth()
        // checkAuth();
    }, [])


    
    const components: any = {
        Header() {
            return (
                <div className='text-center'>
                    <h1 className='text-dark mb-2'>Start Selling</h1>
                </div>
            )
        },
        Footer() {
            <div className='text-muted text-center fs-6'>
                Already have an account yet? <span onClick={() => router.push('/login')} className='text-blue cursor-pointer fs-6' >Sign In</span>
            </div>
        }
    };

    const formFields = {
        signUp: {
            name: {
                order: 1,
                isRequired: true,
                label: 'Your Name *',
                placeholder: 'Enter your full name',
            },
            email: {
                order: 2,
                isRequired: true,
                label: 'Business Email *',
                placeholder: 'Enter your business email',
            },
            password: {
                order: 4,
                isRequired: true,
                placeholder: 'Enter your password',
            },
            confirm_password: {
                order: 5,
                isRequired: true,
                placeholder: 'Please confirm your password',
            },
        },
    }

    return (
        <div className='col-12 col-md-6 col-xl-4 my-5 offset-md-3 offset-xl-4'>
            <Spinner show={spinner}>
                <Authenticator formFields={formFields} initialState='signUp' components={components}>
                    {
                        ({ user }) => {
                            if (user) window.location.href = '/sso';
                            return <></>
                        }
                    }
                </Authenticator>
            </Spinner>
        </div>
    )
}