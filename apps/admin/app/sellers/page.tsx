/* eslint-disable */
"use client"
import Header from '../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../components/layout/layout';
import TableHeader from 'apps/admin/components/table-header/table-header';
import Link from 'next/link';
import styles from './page.module.css';
import { useEffect, useState } from 'react';
import { API, Auth, graphqlOperation} from 'aws-amplify';
import { Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import Image from 'next/image';
import noimage from '../../../../libs/shared/noimage.jpg'
import moment from 'moment';
import { GraphQLQuery } from '@aws-amplify/api';

// QUERIES START
const searchSellersQuery = `
  query SearchSellers(
    $filter: SearchableSellerFilterInput
    $sort: [SearchableSellerSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
  ) {
    searchSellers(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
    ) {
      items {
        id
        name
        image
        active
        email
        createdAt
        phone
        verified
      }
      total
      nextToken
    }
  }
`;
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
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
        __typename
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
// QUERIES END
// MUTATIONS START
const updateSeller = /* GraphQL */ `
  mutation UpdateSeller(
    $input: UpdateSellerInput!
    $condition: ModelSellerConditionInput
  ) {
    updateSeller(input: $input, condition: $condition) {
      id
      name
      active
      products {
        items {
          name
          id
        }
      }
    }
  }
`;
const updateProduct = /* GraphQL */ `
  mutation UpdateProduct(
    $input: UpdateProductInput!
    $condition: ModelProductConditionInput
  ) {
    updateProduct(input: $input, condition: $condition) {
      id
      name
    }
  }
`;
// MUTATIONS END
export type SearchSellersQuery = {
  searchSellers?: {
    items: Array<Seller>,
    total?: number | null,
    nextToken:string|null
  } | null,
};
interface Seller {
  id: string
  image?: string | null;
  name?: string;
  email?: string;
  phone?: string;
  createdAt: string;
  active?: boolean | undefined;
  verified?: boolean
}


interface SellersProps { }

function Sellers(props: SellersProps) {
  const options = ["All", "Active", "Inactive"]
  const [sellers, setSellers] = useState<Seller[]>()
  const [totalSellers, setTotalSellers] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectFilter, setSelectFilter] = useState(null);
  const [count, setCount] = useState<number | null>(null);
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchSellers();
  }, [])
  useEffect(() => {
    fetchSellers()
  }, [from, searchParam, selectFilter]);

  useEffect(() => {
    getData(null)
  }, [])
  useEffect(() => {
    fetchUser();
  }, [])
  const fetchSellers = async () => {
    try {
      setIsLoading(true)
      let filter = {}
      if (selectFilter) {
        if (selectFilter === "active") filter = { active: { eq: true } }
        if (selectFilter === "inactive") filter = { active: { eq: false } }
        if (selectFilter === "all") filter = { active: { eq: null } }
      }
      if (searchParam.length !== 0) {
        filter = { name: { wildcard: `${searchParam}*` } }
      }
      if (searchParam.length !== 0 && selectFilter) {
        if (selectFilter === "active") filter = { active: { eq: true }, name: { wildcard: `${searchParam}*` } }
        if (selectFilter === "inactive") filter = { active: { eq: false }, name: { wildcard: `${searchParam}*` } }
      }
      const res = await API.graphql<GraphQLQuery<SearchSellersQuery>>({
        query: searchSellersQuery,
        variables: { limit, from, filter: filter }
      })
      res.data?.searchSellers?.items.forEach((item: Seller) => {
        if (item?.createdAt) {
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      setSellers(res?.data?.searchSellers?.items);
      setTotalSellers(res?.data?.searchSellers?.total ?? 0);
      setIsLoading(false);
    } catch (error) {
      console.log("error", error)
    }
  }
  const getData = async (nextToken: string | null = null) => {
    let count = 0;
    do {
      const result: any = await numberOfProducts(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setCount(count);
  }
  const numberOfProducts = async (token: string | null) => {
    const res = await API.graphql<GraphQLQuery<SearchSellersQuery>>({
      query: searchSellersQuery,
      variables: { limit: 1000, nextToken: token,  }
    })
    return { count: res?.data?.searchSellers?.items?.length, nextToken: res?.data?.searchSellers?.nextToken };
  }
  async function fetchUser() {
    try {
      const cognito = await Auth.currentAuthenticatedUser();
      const res = await API.graphql<any>(
        graphqlOperation(searchUsers, {
          filter: { id: { eq: cognito.username } },
        })
      );
      console.log("USER DATA", res?.data?.searchUsers?.items[0].role);
      setRole(res?.data?.searchUsers?.items[0].role)
     
    }
    catch (e) {
      console.log(e)
    }
  }
  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit)
    } else {
      setFrom(0)
    }
  }

  const nextPage = () => {
    if (from + limit < totalSellers) {
      setFrom(from + limit)
    }
  }
  async function handleStatus(SellerId: string, status: boolean | undefined) {
    try {
    const sellerResponse =  await API.graphql<any>({
        query: updateSeller,
        variables: {
          input: {
            id: SellerId,
            active: !status
          },
        },
      });
      const sellerData = sellerResponse.data.updateSeller;
      const sellStatus = sellerData.active;
      const productIds = sellerData.products.items.map(
        (product: any) => product.id
      );
      // Creating an array of promises to update products
      const productPromises = productIds.map((productId: string) =>
        API.graphql({
          query: updateProduct,
          variables: {
            input: {
              id: productId,
              active: sellStatus,
            },
          },
        })
      );
       //Executing  all product updates
      await Promise.all([...productPromises]);
        } catch (error: any) {
      console.log("ERROR", error);
    }
  }
  const sellerStatus: { [key: string]: string } = {
    true: "Active",
    false: "Inactive",
  }
  const column = ['Image', 'Name', 'Email', 'Contact no', 'Registered On', 'Onboarding', "Status", "Action"]

  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Seller Management' activePage='Sellers'  url='/' btnClass='primary' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search Sellers' onChange={(e) => { setSearchParam(e.target.value) }} handleChange={(e: any) => setSelectFilter(e.target.value)} />
              {/* card body */}
              {
                isLoading ?
                  (<div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
                    <div className="spinner-border primary" role="status">
                    </div>
                  </div>) :
                  (<div className="card-body p-0">
                    <div className="table-responsive">
                      <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                        <thead className="bg-light">
                          <tr>
                            {column.map((column) => (
                              <th key={column}>
                                {column}
                              </th>))}
                          </tr>
                        </thead>
                        <tbody>
                          {
                            sellers && sellers.map((seller: Seller) => (
                              <tr key={seller.id}>
                                <td>
                                  {seller.image ? <Image src={seller.image} width={40} height={40} alt="Seller Image" /> : <Image src={noimage.src} width={40} height={40} alt="Seller Image" />}
                                </td>
                                <td>{seller.name}</td>
                                <td>{seller.email}</td>
                                <td>{seller.phone ? seller.phone : <>No Phone Number</>}</td>
                                <td>{seller.createdAt}</td>
                                <td>
                                  {<span className={seller.verified ? "badge bg-light-primary text-dark-primary" : "badge bg-light-danger text-dark-danger"}>
                                    {seller.verified && "Verified"}
                                    {seller.verified === null && "Pending"}
                                    {seller.verified === false && "Rejected"}
                                  </span>}
                                </td>
                                <td> {
                                  seller.verified == true ? (
                                    <div className="form-check form-switch"><input className="form-check-input cursor-pointer" disabled={role==="VIEWER"} type="checkbox" role="switch" id="flexSwitchCheckDefault " defaultChecked={seller?.active == true} onChange={() => handleStatus(seller?.id, seller?.active)} /></div>
                                  ) :
                                    (
                                      <>Pending</>
                                    )

                                }</td>
                                <td>
                                  <div className="dropdown">
                                    <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                      <i className="feather-icon icon-more-vertical fs-5" />
                                    </a>
                                    <ul className="dropdown-menu">
                                      <li><Link className="dropdown-item" href={`/sellers/${seller?.id}`}><i className="bi bi-eye me-3" />View</Link></li>
                                    </ul>
                                  </div>
                                </td>
                              </tr>
                            ))
                          }
                        </tbody>
                      </table>
                    </div>
                  </div>)
              }
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing {from + 1} to {from + limit} of {count} entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                    <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalSellers ? "disabled" : ""}`}><a className="text-light">Next</a></li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Sellers;
