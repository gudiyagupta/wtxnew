'use client'

import { GraphQLQuery } from '@aws-amplify/api';
import { Authenticator } from '@aws-amplify/ui-react';
import { useEffect, useState } from 'react';
import awsExports from 'src/aws-exports';
import { API, Amplify, Auth } from 'aws-amplify';

const SignUpControl = () => {
    Amplify.configure(awsExports);
    const [spinner, showSpinner] = useState<boolean>(false)

    useEffect(() => {
        Auth.signOut()
        window.localStorage.clear()
    }, [])

    const formFields = {
        signUp: {
            given_name: {
                order: 1, isRequired: true, label: 'Company Name',
                placeholder: 'Enter your company name',
            },
            name: { order: 2, isRequired: true },
            username: { order: 3, placeholder: 'Enter Your Email', isRequired: true, label: 'Email' },
            phone_number: {
                order: 4,
                dialCodeList: ['+91', '+1']
            },
            password: { order: 5, isRequired: true },
            confirm_password: { order: 6, isRequired: true },
        },
    }

    const handleSignUp = async (user: any) => {
        showSpinner(true)
        let sellerId: any = ''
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
                    const createSellerData = await API.graphql<GraphQLQuery<any>>({
                        query: createSeller,
                        variables: {
                            input: {
                                name: user?.attributes?.given_name
                            }
                        }
                    })
                    if (createSellerData?.data?.createSeller?.id) {
                        sellerId = createSellerData?.data?.createSeller?.id
                        const createSellerUserData = await API.graphql<GraphQLQuery<any>>({
                            query: createSellerUser,
                            variables: {
                                input: {
                                    userId: user?.attributes?.sub,
                                    sellerId: createSellerData?.data?.createSeller?.id
                                }
                            }
                        })
                        if (createSellerUserData?.data?.createSellerUser?.id) {
                            window.location.href = `/onboarding/${sellerId}`
                        }
                    }
                }
            }
            showSpinner(false)
        } catch (error) {
            console.log(error)
            showSpinner(false)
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

const createSeller = /* GraphQL */ `mutation CreateSeller(
  $input: CreateSellerInput!
  $condition: ModelSellerConditionInput
) {
  createSeller(input: $input, condition: $condition) {
    id
    name
    createdAt
    updatedAt
    __typename
  }
}
`

const createSellerUser = /* GraphQL */ `mutation CreateSellerUser(
  $input: CreateSellerUserInput!
  $condition: ModelSellerUserConditionInput
) {
  createSellerUser(input: $input, condition: $condition) {
    id
    sellerId
    seller {
      id
      name
      profile
      image
      taxId
      active
      rating
      bank
      age
      gender
      createdAt
      updatedAt
      __typename
    }
    userId
    role
    createdAt
    updatedAt
    __typename
  }
}
`