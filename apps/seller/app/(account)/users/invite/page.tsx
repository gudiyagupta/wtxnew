'use client';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { useState } from 'react';
import { API, Auth } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';

interface searchUsersProps {
  searchUsers?: {
    items: any;
    total?: number;
    nextToken: String | null;
  } | null;
}

const page = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
  });

  const handleChange = (e: any) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const user = await Auth.currentUserInfo();
      const myUserId = user?.username;
      const sellerId = await API.graphql<GraphQLQuery<searchUsersProps>>({
        query: sellerUsersByUserId,
        variables: {
          userId: myUserId,
        },
      });

      console.log('sellllers', sellerId);

      //   const res = await API.graphql<GraphQLQuery<searchUsersProps>>({
      //     query: searchUsers,
      //     variables: { filter: { email: { eq: formData?.email } } },
      //   });

      // if(res?.data?.searchUsers?.items?.length > 0){
      //     const userId = res?.data?.searchUsers?.items[0]?.id
      //     const data = await API.graphql<GraphQLQuery<searchUsersProps>>({
      //         query: searchUsers,
      //         variables: {
      //             input: {
      //                 userId:
      //             }
      //         },
      //       });
      // }
      //   console.log('userssssssss', res?.data?.searchUsers?.items[0]);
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
              value={formData?.email}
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

const sellerUsersByUserId = /* GraphQL */ `
  query SellerUsersByUserId(
    $userId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelSellerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    sellerUsersByUserId(
      userId: $userId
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
        seller {
          id
          name
          image
        }
        __typename
      }
      nextToken
    }
  }
`;
