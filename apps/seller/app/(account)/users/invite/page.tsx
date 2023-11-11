'use client';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { useEffect, useState } from 'react';
import { API, Auth } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

interface searchUsersProps {
    searchUsers?: {
        items: any;
        total?: number;
        nextToken: String | null;
    } | null;
}

const page = () => {
    const reduxState = useSelector((state: any) => state.slice);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: '',
    });

    useEffect(() => {
        if (reduxState) {
            console.log('jred', reduxState);
        }
    }, [reduxState]);

    const handleChange = (e: any) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const onSubmit = async (e: any) => {
        e.preventDefault();
        try {
            if (reduxState?.all_sellers?.length > 0) {
                const filter = reduxState?.all_sellers?.filter(
                    (item: any) => item?.seller?.email === formData?.email
                );
                if (filter?.length > 0) {
                    toast.error('User already exist');
                    return;
                }
            }

            const res = await API.graphql<GraphQLQuery<searchUsersProps>>({
                query: searchUsers,
                variables: { filter: { email: { eq: formData?.email } } },
            });

            if (res?.data?.searchUsers?.items?.length > 0 && reduxState?.present_seller?.sellerId) {
                const userId = res?.data?.searchUsers?.items[0]?.id;
                const data = await API.graphql<GraphQLQuery<searchUsersProps>>({
                    query: createSellerUser,
                    variables: {
                        input: {
                            userId: userId,
                            sellerId: reduxState?.present_seller?.sellerId,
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
                        query: createSellerUser,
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
                                    sellerId: reduxState?.present_seller?.sellerId,
                                    role: formData?.role,
                                },
                            },
                        });
                    }
                    toast.success("User invited successfully")
                    window.location.href = '/users'
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <AdminLayout>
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
                            <option selected disabled>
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
            </div>
        </AdminLayout>
    );
};

export default page;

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

const createUser = /* GraphQL */ `mutation CreateUser(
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
  `
