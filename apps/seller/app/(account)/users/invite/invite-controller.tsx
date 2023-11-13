'use client';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { useEffect, useState } from 'react';
import { API, Auth } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { useGlobalContext } from 'apps/seller/app/context/store';
import { Spinner } from '@wtx/shared/ui';
import toast, { Toaster } from 'react-hot-toast';

interface searchUsersProps {
    searchUsers?: {
        items: any;
        total?: number;
        nextToken: string | null;
    } | null;
}

interface SellerUsersBySellerIdProps {
    sellerUsersBySellerId: {
        items: {
            id: string | null
            sellerId: string | null
            userId: string | null
            role: string | null
            createdAt: string | null
            user: {
                email: string | null
                id: string | null
                name: string | null
                photo: string | null
                role: string | null
                deleted: boolean | null
            }
        }[]
        nextToken: string | null
    }
}


const InviteController = () => {
    const { presentSeller } = useGlobalContext();
    const [spinner, setSpinner] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: '',
    });

    const handleChange = (e: any) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const onSubmit = async (e: any) => {
        setSpinner(true)
        e.preventDefault();
        try {
            const sellerData: any = await API.graphql<GraphQLQuery<SellerUsersBySellerIdProps>>({
                query: customSellerUsersBySellerId,
                variables: {
                    sellerId: presentSeller?.sellerId,
                    sort: { direction: 'desc', field: 'createdAt' },
                }
            })
            const allSellerData = sellerData?.data?.sellerUsersBySellerId?.items
            if (allSellerData?.length > 0) {
                const filter = allSellerData?.filter((item: any) => item?.user?.email === formData?.email);
                if (filter?.length > 0) {
                    toast.error('User already exist');
                    return;
                }
            }

            const res = await API.graphql<GraphQLQuery<searchUsersProps>>({
                query: searchUsers,
                variables: { filter: { email: { eq: formData?.email } } },
            });

            if (res?.data?.searchUsers?.items?.length > 0 && presentSeller?.sellerId) {
                const userId = res?.data?.searchUsers?.items[0]?.id;
                const data = await API.graphql<GraphQLQuery<searchUsersProps>>({
                    query: createSellerUser,
                    variables: {
                        input: {
                            userId: userId,
                            sellerId: presentSeller?.sellerId,
                            role: formData?.role,
                        },
                    },
                });
                if (data) {
                    window.location.href = '/users'
                }
            } else {
                const newUser = await Auth.signUp({
                    username: formData?.email,
                    password: 'Password@123'
                })
                if (newUser?.userSub) {
                    const createUser = await API.graphql<GraphQLQuery<searchUsersProps>>({
                        query: customCreateUser,
                        variables: {
                            input: {
                                id: newUser?.userSub,
                                email: formData?.email,
                                role: formData?.role,
                                deleted: false,
                                name: formData?.name
                            },
                        },
                    });

                    if (createUser) {
                        await API.graphql<GraphQLQuery<searchUsersProps>>({
                            query: createSellerUser,
                            variables: {
                                input: {
                                    userId: newUser?.userSub,
                                    sellerId: presentSeller?.sellerId,
                                    role: formData?.role,
                                },
                            },
                        });
                    }
                    toast.success("User invited successfully")
                    window.location.href = '/users'
                    setSpinner(false)
                }

            }
        } catch (error: any) {
            setSpinner(false)
            toast.error("Something went wrong, please try again later.")
            console.log(error);
        }
    };

    return (
        <AdminLayout>
            <Toaster />
            <div className={'container'}>
                <div className="row mb-8">
                    <div className="col-md-12">
                        <div className="d-md-flex justify-content-between align-items-center">
                            <div>
                                <h2>Invite User</h2>
                            </div>
                        </div>
                    </div>
                </div>
                <Spinner show={spinner}>
                    <form onSubmit={onSubmit}>
                        <div className="form-group pb-3">
                            <label className="form-label">
                                Name<span className="text-danger">*</span>
                            </label>
                            <input
                                className="form-control bg-light"
                                type="text"
                                name="name"
                                onChange={handleChange}
                                value={formData?.name}
                            />
                        </div>
                        <div className="form-group pb-3">
                            <label className="form-label">
                                Email<span className="text-danger">*</span>
                            </label>
                            <input
                                className="form-control bg-light"
                                type="text"
                                name="email"
                                onChange={handleChange}
                                value={formData?.email}
                            />
                        </div>
                        <div className="form-group pb-3">
                            <label className="form-label">
                                Role<span className="text-danger">*</span>
                            </label>
                            <select
                                className="form-control bg-light"
                                name="role"
                                onChange={handleChange}
                                value={formData?.role}
                            >
                                <option value="" selected disabled>
                                    Select Role
                                </option>
                                <option value={'OWNER'}>Owner</option>
                                <option value={'VIEWER'}>Viewer</option>
                                <option value={'EDITOR'}>Editor</option>
                            </select>
                        </div>
                        <button className="btn btn-dark" type="submit">
                            {' '}
                            Invite
                        </button>
                    </form>
                </Spinner>
            </div>
        </AdminLayout>
    );
};

export default InviteController;

const searchUsers = /* GraphQL */ `
  query SearchUsers(
    $filter: SearchableUserFilterInput
    $sort: [SearchableUserSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableUserAggregationInput]
  ) {
    searchUsers(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
        email
      }
    }
  }
`;

const createSellerUser = /* GraphQL */ `
  mutation CreateSellerUser(
    $input: CreateSellerUserInput!
    $condition: ModelSellerUserConditionInput
  ) {
    createSellerUser(input: $input, condition: $condition) {
      id
      sellerId
      userId
      role
    }
  }
`;


const customSellerUsersBySellerId = /* GraphQL */ `
  query SellerUsersBySellerId(
    $sellerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelSellerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    sellerUsersBySellerId(
      sellerId: $sellerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        sellerId
        userId
        role
        createdAt
        updatedAt
         user {
        email
        id
        name
        photo
        role
        deleted
      }
      }
      nextToken
    }
  }
`;

const customCreateUser = /* GraphQL */ `mutation CreateUser(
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
      orders {
        nextToken
        __typename
      }
      payments {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
  `
