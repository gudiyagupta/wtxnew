"use client"
/* eslint-disable */
import Layout from '../../components/layout/layout';
import Header from '../../../../libs/shared/ui/src/components/header/header';
import TableHeader from 'apps/admin/components/table-header/table-header';
import rows from "../../public/data/Table/products.json"
import styles from './page.module.css';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { API, Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import { GraphQLQuery } from '@aws-amplify/api';
// QUERIES
const searchProducts = /* GraphQL */ `
  query SearchProducts(
    $filter: SearchableProductFilterInput
    $sort: [SearchableProductSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductAggregationInput]
  ) {
    searchProducts(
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
        image
        listPrice
        unitPrice
        tierPrice
        active
        createdAt
        updatedAt
        productCategory {
          name
        }
      }
    }
  }
`;
// QUERIES END
type SearchProductsQuery = {
  searchProducts?:  {
    items:  Array< {
      id: string,
      name?: string | null,
      images?: string | null,
      listPrice?: number | null,
      unitPrice?: number | null,
      tierPrice?: string | null,
      active?: boolean | null,
      createdAt: string,
      productCategory:{
        name:string
      }
    } | null >,
    nextToken?: string | null,
    total?: number | null,
    aggregateItems:  Array< {
      __typename: "SearchableAggregateResult",
      name: string,
      result: ( {
          __typename: "SearchableAggregateScalarResult",
          value: number,
        } | {
          __typename: "SearchableAggregateBucketResult",
          buckets?:  Array< {
            __typename: string,
            key: string,
            doc_count: number,
          } | null > | null,
        }
      ) | null,
    } | null >,
  } | null,
};
export interface ProductsProps { }

export function Products(props: ProductsProps) {
  const column = ['Image', 'Product Name', 'Category', 'Status', 'Price', 'Created At', ""];
  const options = ["Active", "Deactive", "On Hold"]
  const[products, setProducts]=useState<any>()
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchProducts()
  }, [])
  const fetchProducts = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<SearchProductsQuery>>({
        query: searchProducts,
      })
      console.log("Products", res?.data?.searchProducts?.items);
      setProducts(res?.data?.searchProducts?.items)
    } catch (error) {
      console.log("eror", error)
    }
  }
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Products'/>
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search Products' />
              <div className="card-body p-0">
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
                        products?.map((data:any) => (
                          <>
                            <tr>
                              <td>
                                <a href="#!"> <img src={data?.image} className="icon-shape icon-md" /></a>
                              </td>
                              <td><a href="#" className="text-reset">{data?.name}</a></td>
                              <td>{data?.productCategory?.name}</td>
                              <td>
                                { data.active ?
                                (<span className="badge bg-light-primary text-dark-primary">Active</span>):
                                (<span className="badge bg-light-danger text-dark-danger">Inactive</span>)
}
                              </td>
                              <td>{data?.listPrice}
                              </td>
                              <td>{data?.createdAt}</td>
                              <td>
                                <div className="dropdown">
                                  <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                    <i className="feather-icon icon-more-vertical fs-5" />
                                  </a>
                                  <ul className="dropdown-menu">
                                    <li><Link className="dropdown-item" href={`/products/${data?.id}`}><i className="bi bi-eye me-3" />View</Link></li>
                                  </ul>
                                </div>

                              </td>
                            </tr>
                          </>

                        ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing 1 to 8 of 12 entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li className="page-item disabled"><a className="page-link " href="#!">Previous</a></li>
                    <li className="page-item"><a className="page-link active" href="#!">1</a></li>
                    <li className="page-item"><a className="page-link" href="#!">2</a></li>
                    <li className="page-item"><a className="page-link" href="#!">3</a></li>
                    <li className="page-item"><a className="page-link" href="#!">Next</a></li>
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

export default Products;