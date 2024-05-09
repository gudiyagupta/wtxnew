'use client';
import { API } from 'aws-amplify';
import React, { useEffect, useState } from 'react';
import productListData from '../../../data/referrals.json';
import moment from 'moment';
import { TableHeader } from '../../../components/table-header/TableHeader';
import VerifySeller from '../../../components/verify-seller/verify-seller';
import { AdminPageHeader } from '@wtx/shared/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ViewOrder from '../../../components/modal/details-modal';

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
        code
        name
        description
        image
        images
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        taxCategoryId
        attributes
        weight
        active
        verified
        taxExempt
        keywords
        leadTime
        rating
        stock
        tierPrice
        sellerId
        productCategoryId
        productSubCategoryId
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

const ProductList = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  // useEffect(() => {
  //     if (typeof window !== 'undefined' && window.localStorage) {
  //         const currentSeller = JSON.parse(window.localStorage.getItem("seller") || '');
  //         setcurrentSeller(currentSeller)
  //     } else {
  //         console.log("not avaialable");
  //     }
  // }, []);

  const orderListData = {
    title: 'Order Number !@#$3333',
    top_title: 'Product Name : Mango',
    top_keys: [
      {
        key: 'Quantity Ordered',
        value: '1000Units',
      },
      {
        key: 'Amount',
        value: '$500',
      },
      {
        key: 'Seller Details',
        value: '1Alex Paine',
      },
    ],
    items: [
      {
        name: 'Payment Details',
        data: [
          'Payment ID : M1243',
          'Payment Date: 5/10/2002',
          'Payment Methord: Credit Card',
          'Card Number: 20XX-XXXX-XX45',
          'Amount: $500',
          'Payer: Seler Name',
          'Batch: S09867DD',
          'Payment Category: Standard',
        ],
      },
      {
        name: 'Disputed Status',
        type: 'status',
        data: [
          'Dear Customer, your transaction disputed with ref number 6565656 on damaged product, is being investigated and under review. You will receive a response on the same day by 07/08/2022',
        ],
      },
    ],
  };

  const [productList, setProductList] = useState([
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      name: 'James Powell',
      status: 'Accepted',
      referralDate: '12/09/2022',
      refId: 1,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      name: 'James Powell',
      status: 'Accepted',
      referralDate: '12/09/2022',
      refId: 1,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      name: 'James Powell',
      status: 'Accepted',
      referralDate: '12/09/2022',
      refId: 1,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      name: 'James Powell',
      status: 'Accepted',
      referralDate: '12/09/2022',
      refId: 1,
    },
    {
      id: 'ff54cb26-79b5-4819-b4ca-92c796f10c01',
      name: 'James Powell',
      status: 'Accepted',
      referralDate: '12/09/2022',
      refId: 1,
    },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>('');
  const [count, setCount] = useState<number | null>(null);
  const [selectFilter, setSelectFilter] = useState<any>('all');

  useEffect(() => {
    if (currentSeller) {
      const timer = setTimeout(() => {
        fetchListProducts(null, null);
      }, 250);

      return () => clearTimeout(timer);
    }
  }, [from, searchParam, currentSeller, selectFilter]);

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
    fetchListProducts(params, null);
  };

  const gotoNextPage = (index: number) => {
    setPage(index);
    fetchListProducts(null, index);
  };

  const fetchListProducts = async (params: any, pageCount: any) => {
    setIsLoading(true);
    let filter: any = { sellerId: { eq: currentSeller?.sellerId } };

    if (searchParam) {
      filter = {
        name: { matchPhrasePrefix: `${searchParam}*` },
        active: {
          eq: productListData?.data[productListData?.data?.length - 2].options,
        },
        sellerId: { eq: currentSeller?.sellerId },
      };
    }
    if (selectFilter) {
      const status: any = productListData?.data.filter((data: any) => {
        const returnData = data?.search_value === selectFilter && data;
        return returnData;
      });
      if (searchParam) {
        filter = {
          name: { matchPhrasePrefix: searchParam },
          sellerId: { eq: currentSeller?.sellerId },
        };
      }
      if (searchParam !== 'all' && searchParam) {
        filter = {
          active: { eq: status[0]?.value },
          name: { matchPhrasePrefix: searchParam },
          sellerId: { eq: currentSeller?.sellerId },
        };
      }
      if (searchParam !== 'all' && !searchParam) {
        filter = {
          active: { eq: status[0]?.value },
          sellerId: { eq: currentSeller?.sellerId },
        };
      }
    }
    try {
      const response = await API.graphql<any>({
        query: searchProducts,
        variables: {
          limit,
          from: (pageCount ? pageCount - 1 : page - 1) * limit,
          filter: filter,
          sort: params ? params : sortingParam,
        },
      });
      response.data?.searchProducts?.items.forEach((item: any) => {
        if (item?.createdAt) {
          item.createdAt = moment(item?.createdAt)
            .local()
            .format('D-MMM-YY, HH:mm')
            .toString();
          item.tierPrice = item?.tierPrice && JSON.parse(item?.tierPrice || '');
        }
      });
      setProductList(response?.data?.searchProducts?.items);
      setTotalOrders(response.data?.searchProducts?.total ?? 0);
      // setPage(Math)
      setIsLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (currentSeller) {
      getData(null);
    }
  }, [currentSeller]);

  const getData = async (nextToken: string | null = null) => {
    let count = 0;
    do {
      const result: any = await numberOfOrders(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setCount(count);
  };

  const numberOfOrders = async (token: string | null) => {
    const res = await API.graphql<any>({
      query: searchProducts,
      variables: {
        limit: 1000,
        nextToken: token,
        filter: { sellerId: { eq: currentSeller?.sellerId } },
      },
    });
    return {
      count: res?.data?.searchProducts?.items?.length,
      nextToken: res?.data?.searchProducts?.nextToken,
    };
  };

  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit);
    } else {
      setFrom(0);
    }
  };

  const nextPage = () => {
    if (from + limit < totalOrders) {
      setFrom(from + limit);
    }
  };
  return (
    <>
      <AdminPageHeader
        name="Manage Referrals"
        buttonName={
          currentSeller?.seller?.verified && currentSeller?.seller?.active
            ? 'Create Product'
            : ''
        }
        link="/app/product/create"
      />
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 card-lg">
            <TableHeader
              isCalendar={true}
              dropdown
              statusOptions={
                productListData?.data[productListData?.data?.length - 2]
                  .options || []
              }
              searchPlaceholder="Search"
              onChange={(e: any) => {
                setSearchParam(e.target.value);
              }}
              handleChange={(e: any) => setSelectFilter(e.target.value)}
            />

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
                  <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="">
                      <tr>
                        {productListData?.data[
                          productListData?.data?.length - 1
                        ].tableColumn?.map((column: any) => (
                          <th key={column?.name}>
                            <span>{column?.name}</span>
                            <span
                              className={`${
                                !column?.status && 'd-none'
                              } cursor-pointer`}
                              style={{ marginLeft: '5px' }}
                              // onClick={() => sortTable(column?.key)}
                            >
                              <i className="fa fa-fw fa-sort"></i>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {!(
                        currentSeller?.seller?.verified &&
                        currentSeller?.seller?.active
                      ) ? (
                        productList.length !== 0 ? (
                          productList.map((product: any) => {
                            return (
                              <tr
                                key={product?.refId}
                                /* onClick={() => router.push(`/app/product/${product?.id}`)} */ className="cursor-pointer"
                              >
                                <td style={{ width: '20%' }}>
                                  {product?.refId}
                                </td>
                                <td style={{ width: '35%' }}>
                                  {product?.name}
                                </td>
                                <td style={{ width: '35%' }}>
                                  {product?.referralDate
                                    ? product?.referralDate
                                    : 'n/a'}
                                </td>
                                <td
                                  className="link_button"
                                  style={{ color: '#00D07F' }}
                                >
                                  {product.status}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr className="text-center py-3">
                            <td colSpan={9}>
                              <h3 className="m-0 text-muted py-4">
                                <i className="fa fa-warning me-2" />
                                No Products Available
                              </h3>
                            </td>
                          </tr>
                        )
                      ) : (
                        <tr>
                          <td colSpan={9}>
                            <VerifySeller />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
              {count !== 0 && !isLoading && (
                <>
                  {/* <span>Showing {((page-1) *limit) + 1} to {(page === (Math.ceil(totalOrders / limit)) ? count : page*limit)} of {count} entries</span> */}
                  {totalOrders > limit && (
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
                        {Array(Math.ceil(totalOrders / limit))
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
                            page !== Math.ceil(totalOrders / limit) &&
                            gotoNextPage(page + 1)
                          }
                          className={`page-item ${
                            page >= Math.ceil(totalOrders / limit) && 'disabled'
                          } cursor-pointer`}
                        >
                          <a className="page-link">Next</a>
                        </li>
                      </ul>
                    </nav>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        {open && (
          <ViewOrder data={orderListData} onClose={() => setOpen(false)} />
        )}
      </div>
    </>
  );
};

export default ProductList;
