/* eslint-disable */
"use client"
import Layout from '../../components/layout/layout';
import Header from '../../../../libs/shared/ui/src/components/header/header';
import TableHeader from 'apps/admin/components/table-header/table-header';
import styles from './page.module.css';
import Link from 'next/link';
import { API, Amplify } from 'aws-amplify';
import { useEffect, useState } from 'react'
import awsExports from 'src/aws-exports';
import Image from 'next/image';
import noimage from '../../../../libs/shared/noimage.jpg'
import moment from 'moment';
import { GraphQLQuery } from '@aws-amplify/api';
import React from 'react';
import Star from 'apps/admin/components/star/star';


const searchProductFeedbacks = `
  query SearchProductFeedbacks(
    $limit: Int
    $from: Int
  ) {
    searchProductFeedbacks(
      limit: $limit
      from: $from
    ) {
      items {
        comment
        createdAt
        id
        rating
        product {
          image
          name
          productCategory {
            name
          }
        }
      }
      total
    }
  }
`;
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
        rating
      }
      total
      nextToken
    }
  }
`;

type SearchSellersQuery = {
  searchSellers?: {
    items: Array<Seller>,
    total?: number | null,
    nextToken: string|null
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
  verified?: boolean;
  rating?: number;
}
interface SearchProductFeedbacksQuery {
  searchProductFeedbacks?: {
    items: Array<Review>,
    total?: number | null,
  } | null,
};

interface Review {
  id: string,
  comment: string,
  createdAt: string,
  rating: number
  product: {
    image: string,
    name: string,
    productCategory: {
      name: string
    }
  }
}

/* eslint-disable-next-line */
export interface ReviewsProps { }

function Reviews(props: ReviewsProps) {
  const column = ['Image', 'Seller Name', 'Email', 'Phone', 'Rating', 'Created At', "Action"];
  const options = ["All","Active", "Inactive"]
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [sellers, setSellers] = useState<Seller[]>();
  const [totalSellers, setTotalSellers] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [selectFilter, setSelectFilter] = useState(null);
  const [searchParam, setSearchParam] = useState<string>("");
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchSellers();
  }, [])

  useEffect(() => {
    fetchSellers()
  }, [from,searchParam,selectFilter]);

  useEffect(() => {
    getData(null)
  }, [])
 
  const fetchSellers = async () => {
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
    try {
      const res = await API.graphql<GraphQLQuery<SearchSellersQuery>>({
        query: searchSellersQuery,
        variables: { limit, from, filter: filter }
      })
      res.data?.searchSellers?.items.forEach((item: Seller) => {
        if (item?.createdAt) {
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      setSellers(res?.data?.searchSellers?.items)
      setTotalSellers(res?.data?.searchSellers?.total ?? 0)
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
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Reviews' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search'  onChange={(e) => { setSearchParam(e.target.value) }}  handleChange={(e: any) => setSelectFilter(e.target.value)} />
              {/* card body */}
              {
                isLoading?
                ( <div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
                <div className="spinner-border primary" role="status">
                </div>
              </div>):
             (
              <div className="card-body p-0">
              {/* table */}
              <div className="table-responsive">
                <table className="table table-centered table-hover table-borderless mb-0 table-with-checkbox text-nowrap">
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
                      sellers && sellers?.map((seller: Seller) => (
                        <React.Fragment key={seller.id}>
                          <tr key={seller.id}>
                            <td>
                              {seller?.image ? <Image src={seller?.image} width={40} height={40} alt="Product Image" /> : <Image src={noimage.src} width={40} height={40} alt="Product Image" />}
                            </td>
                            <td><p className="text-reset">{seller?.name ? seller?.name : <>No Name</>}</p></td>
                            <td><p className="text-reset">{seller?.email ? seller?.email : <>No Email</>}</p></td>
                            <td>{seller?.phone ?
                              seller?.phone : <>No Phone Number</>
                            }</td>
                            <td>
                              {
                                seller?.rating ?
                                  <Star rating={seller?.rating} maxRating={5} />
                                  : <>No Ratings Yet</>
                              }
                            </td>
                            <td>{seller?.createdAt}</td>
                            <td>
                              <div className="dropdown">
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5" />
                                </a>
                                <ul className="dropdown-menu">
                                  <Link href={`reviews/${seller?.id}`}>   <li className="dropdown-item"><i className="bi bi-eye me-3" />View</li></Link>
                                </ul>
                              </div>
                            </td>
                          </tr>
                        </React.Fragment>
                      ))
                    }
                  </tbody>
                </table>
              </div>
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
             )
}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Reviews;
