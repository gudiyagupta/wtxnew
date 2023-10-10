import React, { useEffect, useState } from 'react'
import { Authenticator } from '@aws-amplify/ui-react';
import { ToastContainer, toast } from 'react-toastify';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { API, Auth } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';

const customCreateUser = /* GraphQL */ `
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
      buyers {
        nextToken
        __typename
      }
      sellers {
        nextToken
        __typename
      }
      devices {
        nextToken
        __typename
      }
      notifications {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;

const customCreateSeller = /* GraphQL */ `
  mutation CreateSeller(
    $input: CreateSellerInput!
    $condition: ModelSellerConditionInput
  ) {
    createSeller(input: $input, condition: $condition) {
      id
      name
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      rating
      bank
      products {
        nextToken
        __typename
      }
      orders {
        nextToken
        __typename
      }
      users {
        nextToken
        __typename
      }
      chats {
        nextToken
        __typename
      }
      messages {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;

const customCreateSellerUser = /* GraphQL */ `
  mutation CreateSellerUser(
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
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        rating
        bank
        createdAt
        updatedAt
        __typename
      }
      userId
      user {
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
      role
      createdAt
      updatedAt
      __typename
    }
  }
`;

interface GetUserProps {
    getUser: {
        id: string | null
        name: string | null
        photo: string | null
        phone: string | null
        email: string | null
        role: string | null
        deleted: boolean | null
    }
}

interface CreateUserProps {
    createUser: {
        id: string,
        name: string,
    }
}

interface CreateSellerProps {
    createSeller: {
        id: string | null,
        name: string | null
    }
}

interface CreateSellerUserProps {
    createSellerUser: {
        id: string | null,
        user: {
            name: string | null
        }
    }
}

const Register = () => {
    const router = useRouter()

    // / formFields 
    const formFields = {
        // signUp 
        signUp: {
            name: {
                order: 2
            },
            email: {
                order: 3
            },
            password: {
                order: 4
            },
            confirm_password: {
                order: 5
            },
            phone_number: { order: 6, dialCodeList: ['+1'], require: false },
        },
    }

    const components = {
        SignUp: {
            Header() {
                return (
                    <>
                        <h1 className='display-6 text-center'>Sign up</h1>
                    </>
                );
            },
            FormFields() {
                return (
                    <>
                        <Authenticator.ForceNewPassword.FormFields />
                        <div className='d-flex flex-column gap-2'>
                            <div className='text-black' style={{ fontSize: '15px' }}>Business Name</div>
                            <input
                                id="business_name"
                                placeholder="Business Name"
                                name="zoneinfo"
                                className='signup-input'
                                type="text"
                                required
                            ></input>
                        </div>
                    </>
                );
            },
        },

        Footer() {
            return <p className='text-center'>Already have an account?  <Link href='/'>Sign In</Link></p>
        },

        ConfirmSignUp: {
            Header() {
                return <h1 className='display-4 text-center mt-5 mb-9'>Verify Account</h1>
            }
        },

        ResetPassword: {
            Header() {
                return (
                    <>
                        <h1 className='display-2 text-center mt-5 mb-9'>Reset Password</h1>
                        <p className='text-muted text-center'>
                            Reset Your OTP for free
                        </p>
                    </>
                )
            }
        },
    }

    const handleSignUp = async (user: any) => {
        try {
            if (user) {

                const createUser = await API.graphql<GraphQLQuery<CreateUserProps>>({
                    query: customCreateUser,
                    variables: {
                        input: {
                            id: user?.attributes?.sub,
                            name: user?.attributes?.name,
                            email: user?.attributes?.email,
                            deleted: false
                        }
                    }
                })
                if (createUser?.data?.createUser?.id) {
                    const createSeller = await API.graphql<GraphQLQuery<CreateSellerProps>>({
                        query: customCreateSeller,
                        variables: {
                            input: {
                                name: user?.attributes?.zoneinfo
                            }
                        }
                    })
                    if (createSeller?.data?.createSeller?.id) {
                        const createSellerUser = await API.graphql<GraphQLQuery<CreateSellerUserProps>>({
                            query: customCreateSellerUser,
                            variables: {
                                input: {
                                    sellerId: createSeller?.data?.createSeller?.id,
                                    userId: createUser?.data?.createUser?.id,
                                    role: 'OWNER',
                                }
                            }
                        })
                        if (createSellerUser?.data?.createSellerUser?.id)
                            router.push('/signup/upload-documents')
                    }
                }
            }
        } catch (err) {
            console.log("errrrr",err)
        }
        router.push('/signup/upload-documents')
    }

    useEffect(() => {
        // localStorage.clear()
    }, [])


    return (
        <div className="wrapper">
            <div className="container">
                <div className='authContainer'>
                    <ToastContainer />
                    <Authenticator formFields={formFields} components={components} initialState='signUp'>
                        {({ user }) => {
                            if (user) {
                                handleSignUp(user)
                            };
                            return <></>
                        }}
                    </Authenticator>
                </div>
            </div>
        </div>
    )
}

export default Register