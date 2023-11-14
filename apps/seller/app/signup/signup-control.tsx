'use client'

import { API, GraphQLQuery } from '@aws-amplify/api';
import { Authenticator } from '@aws-amplify/ui-react';
import { Auth } from 'aws-amplify';
import { useEffect } from 'react';

const SignUpControl = () => {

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
        <div className='col-12 col-md-6 col-xl-4 my-5 offset-md-3 offset-xl-4'>
            <div className='text-center'>
                <h1 className='display-5 text-dark mb-2'>Create Account</h1>
                <p className='text-dark mb-5'>The Future Of Food</p>
            </div>
            <Authenticator formFields={formFields} initialState='signUp'>
                {
                    ({ signOut, user }) => {
                        if (user) handleSignUp(user)
                        return <></>
                    }
                }
            </Authenticator>
            <div className='text-muted text-center fs-6'>
                Already have an account? <span onClick={() => window.location.href = '/signin'} className='text-blue cursor-pointer fs-6' >Sign In</span>
            </div>
        </div>
    )
}

export default SignUpControl

const createUser = /* GraphQL */ `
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