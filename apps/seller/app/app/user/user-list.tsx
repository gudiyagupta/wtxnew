'use client';
import { API } from 'aws-amplify';
import { useEffect, useState } from 'react';
import usersListData from '../../../data/usersList.json';
import moment from 'moment';
import { AdminPageHeader } from '@wtx/shared/ui';
import { GraphQLQuery } from '@aws-amplify/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

const UserList = () => {
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [limit, setLimit] = useState(10);
  const [count, setCount] = useState<number | null>(null);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [usersList, setUsersList] = useState([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const currentSeller = JSON.parse(
        window.localStorage.getItem('seller') || ''
      );
      setcurrentSeller(currentSeller);
    } else {
      console.log('not avaialable');
    }
  }, []);

  useEffect(() => {
    if (currentSeller?.sellerId) {
      fetchListUsers(null, null);
    }
  }, [currentSeller]);

  const sortTable = (keyName: string) => {
    const params = {
      direction:
        sortingParam?.field === keyName
          ? sortingParam?.direction === 'asc'
            ? 'desc'
            : 'asc'
          : 'asc',
      field: keyName,
    };
    setSortingParam(params);
    fetchListUsers(params, null);
  };

  const gotoNextPage = (index: number) => {
    setPage(index);
    fetchListUsers(null, index);
  };

  const fetchListUsers = async (params: any, pageCount: any) => {
    setIsLoading(true);
    try {
      const response = await API.graphql<any>({
        query: searchSellerUsers,
        variables: {
          filter: { sellerId: { eq: currentSeller?.sellerId } },
          sort: params ? params : sortingParam,
          limit,
          from: (pageCount ? pageCount - 1 : page - 1) * limit,
        },
      });
      response.data?.searchSellerUsers?.items.forEach((item: any) => {
        if (item?.createdAt) {
          item.createdAt = moment(item?.createdAt)
            .local()
            .format('D-MMM-YY, HH:mm')
            .toString();
        }
      });
      setUsersList(response?.data?.searchSellerUsers?.items);
      setTotalUsers(response.data?.searchSellerUsers?.total ?? 0);

      setIsLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  const handelRemoveUser = (seller: any, index: any) => {
    setIsLoading(true);
    try {
      if (
        currentSeller?.user?.id === seller?.user?.id ||
        currentSeller?.role !== 'OWNER'
      ) {
        toast.error('User not authorised');
        setIsLoading(false);
        return;
      } else {
        if (seller?.role !== 'OWNER') {
          const deleteUser = API.graphql<GraphQLQuery<any>>({
            query: deleteSellerUser,
            variables: {
              input: {
                id: seller?.id,
              },
            },
          });
          const temp = [...usersList];
          temp.splice(index, 1);
          setUsersList(temp);
          toast.success('User removed successfully');
          setIsLoading(false);
        } else {
          toast.error('');
          setIsLoading(false);
        }
      }
    } catch (err) {
      console.log(err);
      setIsLoading(false);
    }
  };

  return (
    <div className="row ">
      <AdminPageHeader
        name="Users"
        buttonName={'Invite User'}
        link={'/app/user/invite'}
      />

      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          {/* <TableHeader statusOptions={usersListData?.data[usersListData?.data?.length - 2].options || []} searchPlaceholder='Search By Product Name' onChange={(e) => { setSearchParam(e.target.value) }}  /> */}

          {isLoading ? (
            <div
              className="d-flex justify-content-center align-items-lg-center"
              style={{ height: '30rem' }}
            >
              <div className="spinner-border primary" role="status"></div>
            </div>
          ) : (
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="bg-primary-subtle">
                    <tr>
                      {usersListData?.data[
                        usersListData?.data?.length - 1
                      ].tableColumn?.map((column: any) => (
                        <th key={column?.name}>
                          <span>{column?.name}</span>
                          <span
                            className={`${
                              !column?.status && 'd-none'
                            } cursor-pointer`}
                            style={{ marginLeft: '5px' }}
                            onClick={() => sortTable(column?.key)}
                          >
                            <i className="fa fa-fw fa-sort"></i>
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.length !== 0 ? (
                      usersList.map((sellerUser: any, index: number) => {
                        return (
                          <tr key={sellerUser?.id}>
                            <td>
                              {' '}
                              <img
                                src={
                                  sellerUser?.user?.photo ||
                                  'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                                }
                                style={{ width: '50px' }}
                                alt=""
                                className="img-fluid"
                              />{' '}
                            </td>
                            <td>
                              {sellerUser?.user?.name
                                ? sellerUser?.user?.name
                                : 'n/a'}
                            </td>
                            <td>
                              {sellerUser?.user?.email
                                ? sellerUser?.user?.email
                                : 'n/a'}
                            </td>
                            <td>
                              {sellerUser?.user?.phone
                                ? sellerUser?.user?.phone
                                : 'n/a'}
                            </td>
                            <td>
                              {sellerUser?.role ? sellerUser?.role : 'n/a'}
                            </td>
                            <td>
                              {sellerUser?.createdAt
                                ? sellerUser?.createdAt
                                : 'n/a'}
                            </td>
                            <td>
                              <div className="dropdown">
                                <a
                                  className="ps-5 nav-link"
                                  role="button"
                                  data-bs-toggle="dropdown"
                                  aria-haspopup="true"
                                  aria-expanded="true"
                                >
                                  <i className="bi bi-three-dots-vertical"></i>
                                </a>
                                <div className="dropdown-menu">
                                  <Link
                                    className="nav-link"
                                    href={`/app/user/edit/${sellerUser?.id}`}
                                  >
                                    <div className="dropdown-item cursor-pointer">
                                      Edit
                                    </div>
                                  </Link>
                                  <div
                                    className="dropdown-item cursor-pointer"
                                    onClick={() => {
                                      handelRemoveUser(sellerUser, index);
                                    }}
                                  >
                                    Remove User
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr className="text-center py-3">
                        <td colSpan={7}>
                          <h3 className="m-0 text-muted py-4">
                            <i className="fa fa-warning me-2" />
                            No Users Available
                          </h3>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
            {totalUsers > 0 && (
              <span>
                Showing {(page - 1) * limit + 1} to{' '}
                {page === Math.ceil(totalUsers / limit)
                  ? totalUsers
                  : page * limit}{' '}
                of {totalUsers} entries
              </span>
            )}
            {totalUsers > limit && (
              <nav aria-label="Page navigation example">
                <ul className="pagination">
                  <li
                    onClick={() => page !== 1 && gotoNextPage(page - 1)}
                    className={`page-item ${
                      page === 1 && 'disabled'
                    } cursor-pointer`}
                  >
                    <a className="page-link">Prev</a>
                  </li>
                  {Array(Math.ceil(totalUsers / limit))
                    ?.fill(0)
                    .map((item: any, i: number) => {
                      return (
                        <li
                          onClick={() => gotoNextPage(i + 1)}
                          key={i}
                          className={`page-item ${
                            page === i + 1 && 'active'
                          } cursor-pointer`}
                        >
                          <a className="page-link">{i + 1}</a>
                        </li>
                      );
                    })}
                  <li
                    onClick={() =>
                      page !== Math.ceil(totalUsers / limit) &&
                      gotoNextPage(page + 1)
                    }
                    className={`page-item ${
                      page >= Math.ceil(totalUsers / limit) && 'disabled'
                    } cursor-pointer`}
                  >
                    <a className="page-link">Next</a>
                  </li>
                </ul>
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserList;

const deleteSellerUser = /* GraphQL */ `
  mutation DeleteSellerUser(
    $input: DeleteSellerUserInput!
    $condition: ModelSellerUserConditionInput
  ) {
    deleteSellerUser(input: $input, condition: $condition) {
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
        age
        gender
        industryId
        businessId
        createdAt
        updatedAt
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
      }
      role
      createdAt
      updatedAt
    }
  }
`;

const searchSellerUsers = /* GraphQL */ `
  query SearchSellerUsers(
    $filter: SearchableSellerUserFilterInput
    $sort: [SearchableSellerUserSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableSellerUserAggregationInput]
  ) {
    searchSellerUsers(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        sellerId
        userId
        role
        createdAt
        updatedAt
        __typename
        user {
          name
          id
          email
          photo
          role
          phone
          createdAt
        }
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
              __typename
            }
          }
        }
        __typename
      }
      __typename
    }
  }
`;
