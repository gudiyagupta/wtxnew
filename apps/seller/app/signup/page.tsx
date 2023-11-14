'use client'
import { useEffect } from 'react'
import { Authenticator } from '@aws-amplify/ui-react';
import AuthLayout from '../../components/admin-layout/admin-layout';
import { Auth } from 'aws-amplify';
import { API, GraphQLQuery } from '@aws-amplify/api';

const SignUp = () => {

    useEffect(() => {
        Auth.signOut()
        window.localStorage.clear()
    }, [])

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

    const handleSignUp = async (user: any) => {
        try {
            if (user?.attributes?.sub) {
                const userCreate = await API.graphql<GraphQLQuery<any>>({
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
                    window.location.href = `/create/seller/${userCreate?.data?.createUser?.id}`
                }
            }
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <AuthLayout type='auth'>
            <div className='col-12 col-md-5 col-xl-4 order-md-1 my-5'>
                <div className='text-center'>
                    <h1 className='display-4 text-dark'>Sign Up</h1>
                    <img src='https://cdn.worldtradex.com/img/logo.png' width={200} alt='' />
                    <p className='text-muted mb-5'>Free access to our dashboard.</p>
                </div>
                <Authenticator formFields={formFields} initialState='signUp'>
                    {({ signOut, user }) => {
                        if (user) {
                            handleSignUp(user)
                        }
                        return <></>
                    }}
                </Authenticator>
                <div className='text-muted text-center fs-6'>
                    already have an account? <span onClick={() => window.location.href = '/signin'} className='text-blue cursor-pointer fs-6' >Signin</span>.
                </div>
            </div>
        </AuthLayout>
    )
}

export default SignUp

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