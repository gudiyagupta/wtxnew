"use client"
/* eslint-disable */
import Layout from '../../components/layout/layout';
import Header from '../../../../libs/shared/ui/src/components/header/header';
import TableHeader from 'apps/admin/components/table-header/table-header';
import styles from './page.module.css';
import { useEffect, useState } from 'react';
import { API, Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import { GraphQLQuery } from '@aws-amplify/api';
import { useRouter } from "next/navigation";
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
        verified
        createdAt
        updatedAt
        productCategory {
          name
        }
      }
      total
    }
  }
`;
// QUERIES END

// INTERFACES
interface Product {
  id: string;
  name: string;
  image: string;
  listPrice: number;
  unitPrice: number;
  tierPrice: string | null;
  active: boolean;
  verified:boolean;
  createdAt: string;
  updatedAt: string;
  productCategory: {
    name: string;
  };
}
interface SearchProductsQuery {
  searchProducts?: {
    items: Array<Product>,
    nextToken?: string | null,
    total?: number | null,
    aggregateItems: Array<{
      __typename: "SearchableAggregateResult",
      name: string,
      result: ({
        __typename: "SearchableAggregateScalarResult",
        value: number,
      } | {
        __typename: "SearchableAggregateBucketResult",
        buckets?: Array<{
          __typename: string,
          key: string,
          doc_count: number,
        } | null> | null,
      }
      ) | null,
    } | null>,
  } | null,
};
export interface ProductsProps { }

function Products(props: ProductsProps) {
  const column = ['Image', 'Product Name', 'Category', 'Status', 'Price', 'Created At'];
  const options = ["Active", "Deactive", "On Hold"]
  const [products, setProducts] = useState<Product[]>([])
  const [totalProducts, setTotalProducts] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const router = useRouter();
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchProducts()
  }, [])
  useEffect(() => {
    fetchProducts()
  }, [from])
  const fetchProducts = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<SearchProductsQuery>>({
        query: searchProducts,
        variables: { limit, from }
      })
      console.log(res?.data?.searchProducts?.items);
      
      setProducts(res?.data?.searchProducts?.items ?? []);
      setTotalProducts(res?.data?.searchProducts?.total ?? 0)
    } catch (error) {
      console.log("eror", error)
    }
  }
  const handleRowClick = (productID: string) => {
    router.push(`/products/${productID}`);
  };
  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit)
    } else {
      setFrom(0)
    }
  }

  const nextPage = () => {
    if (from + limit < totalProducts) {
      setFrom(from + limit)
    }
  }
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Products' />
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
                        products?.map((data: Product) => (
                          <tr key={data?.id} className="cursor-pointer" onClick={() => handleRowClick(data?.id)}>
                            <td>
                              <a href="#!"> <img src={data?.image} className="icon-shape icon-md" /></a>
                            </td>
                            <td><a href="#" className="text-reset">{data?.name}</a></td>
                            <td>{data?.productCategory?.name}</td>
                            <td >
                              {data.active ?
                                (<span className="badge bg-light-primary text-dark-primary">Active</span>) :
                                (<span className="badge bg-light-danger text-dark-danger">Inactive</span>)
                              }
                              {
                                data.verified ?
                                (<></>):
                                (<span className="badge bg-light-warning text-dark-warning">Not verified</span>)
                              }
                            </td>
                            <td>$ {data?.listPrice}
                            </td>
                            <td>{data?.createdAt}</td>
                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing {from + 1} to {from + limit} of {totalProducts} entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li onClick={prevPage} className={`page-item primary ${from - limit < 0 ? "disabled" : ""}`}><a className="page-link">Previous</a></li>
                    <li onClick={nextPage} className={`page-item primary ${from + limit > totalProducts ? "disabled" : ""}`}><a className="page-link">Next</a></li>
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