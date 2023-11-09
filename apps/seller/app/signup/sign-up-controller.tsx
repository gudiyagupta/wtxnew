'use client'
/* eslint-disable */
import { GraphQLQuery } from '@aws-amplify/api';
import { Authenticator } from '@aws-amplify/ui-react';
import { Spinner } from '@wtx/shared/ui';
import { API } from 'aws-amplify';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import AuthLayout from '../../components/admin-layout/admin-layout';

export const createUser = /* GraphQL */ `
  mutation CreateUser(
    $input: CreateUserInput!
    $condition: ModelUserConditionInput
  ) {
    createUser(input: $input, condition: $condition) {
      id
      name
      photo
      phone
      email
      role
      deleted
      createdAt
      updatedAt
      __typename
    }
  }
`;

interface CreateUserProps {
    createUser: {
        id: string
        name: string
        photo: string
        phone: string
        email: string
        role: string
        deleted: boolean
    }
}

export default async function SignUpController() {
    const [spinner, showSpinner] = useState<boolean>(false)
    const router = useRouter()

    const handleSignUp = async (user: any) => {
        showSpinner(true)
        try {
            if (user?.attributes?.sub) {
                const userCreate = await API.graphql<GraphQLQuery<CreateUserProps>>({
                    query: createUser,
                    variables: {
                        input: {
                            id: user?.attributes?.sub,
                            email: user?.attributes?.email,
                            phone: user?.attributes?.phone_number,
                            name: user?.attributes?.name,
                            deleted: false,
                            role: 'OWNER'
                        }
                    }
                })
                if (userCreate?.data?.createUser?.id) {
                    router.push(`/create/seller/${userCreate?.data?.createUser?.id}`)
                }
            }
        } catch (error) {
            console.log(error)
        }
    }

    const formFields = {
        signUp: {
            name: { order: 1, isRequired: true },
            email: { order: 2 },
            phone_number: {
                order: 3,
                dialCodeList: ['+91', '+1']
            },
            password: { order: 4, isRequired: true },
            confirm_password: { order: 5, isRequired: true }
        },
    }

    return (
        <section>
            <Spinner show={spinner}>
                <AuthLayout type='auth'>
                    <div className='col-12 col-md-5 col-xl-4 order-md-1 my-5'>
                        <div className='text-center'>
                            <h1 className='display-4 text-dark'>Sign Up</h1>
                            <img src='https://cdn.worldtradex.com/img/logo.png' width={200} alt='' />
                            <p className='text-muted mb-5'>Free access to our dashboard.</p>
                        </div>
                        <Spinner show={spinner}>
                            <Authenticator formFields={formFields} initialState='signUp'>
                                {({ signOut, user }) => {
                                    if (user) {
                                        handleSignUp(user)
                                    }
                                    return <></>
                                }}
                            </Authenticator>
                            <div className='text-muted text-center fs-6'>
                                already have an account? <span onClick={() => router.push('/login')} className='text-blue cursor-pointer fs-6' >Signin</span>.
                            </div>
                        </Spinner>
                    </div>
                </AuthLayout>
            </Spinner>
        </section>
    );
}