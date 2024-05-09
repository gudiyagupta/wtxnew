'use client';
import { API } from 'aws-amplify';
import React, { useEffect, useState } from 'react';
import productListData from '../../../data/product_list.json';
import moment from 'moment';
import { TableHeader } from '@wtx/shared/ui';
import VerifySeller from '../../../components/verify-seller/verify-seller';
import { AdminPageHeader } from '@wtx/shared/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../graphql/queries/product';

const ProductList = () => {
  const router = useRouter();
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });
  const [keyName, setKeyName] = useState('');

  useEffect(() => {
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setcurrentSeller(decoded);
    }
  }, []);

  const [productList, setProductList] = useState([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [limit, setLimit] = useState(5);
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>('');
  const [count, setCount] = useState<number | null>(null);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [statusToggle, setStatusToggle] = useState<boolean>(false);

  console.log(
    currentSeller?.userId,
    'currentSeller?.userIdcurrentSeller?.userId'
  );

  let productInput: any = {
    sellerId: currentSeller?.userId,
    limit: limit,
    page: page,
  };

  console.log(page, 'page number check');

  const sortTable = (keyName: string) => {
    const params = {
      order:
        sortingParam?.field === keyName
          ? sortingParam?.direction === 'asc'
            ? 'desc'
            : 'asc'
          : 'asc',
    };
    setSortingParam(params);
  };

  if (selectFilter !== 'all') {
    productInput = {
      ...productInput,
      filter: {
        status: selectFilter.toUpperCase(),
      },
    };
  }
  if (keyName !== '') {
    productInput = {
      ...productInput,
      filter: {
        ...productInput.filter,
        // order: sortingParam?.field === keyName ? sortingParam?.direction === 'asc' ? 'DESCENDING' : 'ASCENDING' : 'ASCENDING',
        order: statusToggle === true ? 'ASCENDING' : 'DESCENDING',
        field: keyName,
      },
    };
  }

  const { data } = useQuery(GET_PRODUCTS, {
    variables: productInput,
  });

  const currentSellerData = data;

  const fetchListProducts = async (params: any, pageCount: any) => {
    setIsLoading(true);
    try {
      if (data) {
        // console.log(data, 'data in the list');
        // console.log(data, "data in the list");
        setTotalOrders(data.getProductsBySellerId.data.length);
        if (searchParam === '') {
          const updatedProductList = data?.getProductsBySellerId?.data.map(
            (item: any) => {
              if (item?.createdAt) {
                return {
                  ...item,
                  createdAt: moment(item?.createdAt)
                    .local()
                    .format('D-MMM-YY, HH:mm'),
                };
              } else {
                return item;
              }
            }
          );
          setIsLoading(false);
          setProductList(updatedProductList);
        } else {
          const filtered = data?.getProductsBySellerId?.data.filter(
            (product: any) => {
              return product.productName
                .toLowerCase()
                .includes(searchParam.toLowerCase());
            }
          );
          setIsLoading(false);
          setProductList(filtered);
        }
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  const indexOfLastItem = page * limit;
  const indexOfFirstItem = indexOfLastItem - limit;
  const currentItems = productList.slice(indexOfFirstItem, indexOfLastItem);
  const paginate = (pageNumber: any) => setPage(pageNumber);

  const pageNumbers = [];
  const totalPages = Math.ceil(currentItems.length / limit);

  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  // Change page

  console.log(page, 'paginate');
  console.log(currentItems, 'current items present');

  useEffect(() => {
    if (currentSellerData) {
      const timer = setTimeout(() => {
        fetchListProducts(null, null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [from, searchParam, selectFilter, currentSellerData, page]);

  return (
    <>
      <AdminPageHeader
        name="Products"
        buttonName={'Create Product'}
        link="/app/product/create"
      />
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 card-lg">
            <TableHeader
              dropdown={true}
              statusOptions={
                productListData?.data[productListData?.data?.length - 2]
                  .options || []
              }
              searchPlaceholder="Search By Product Name"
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
                  <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="bg-primary-subtle">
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
                              onClick={() => {
                                setKeyName(column?.key);
                                sortTable(column?.key);
                              }}
                            >
                              <i
                                className="fa fa-fw fa-sort"
                                onClick={() => setStatusToggle(!statusToggle)}
                              ></i>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {productList.length !== 0 ? (
                        productList.map((product: any) => {
                          return (
                            <tr
                              key={product?.id}
                              // onClick={() =>
                              //   router.push(`/app/product/${product?.id}`)
                              // }
                              className="cursor-pointer"
                            >
                              <td>
                                <Link href={`/app/product/${product?.id}`}>
                                  <img
                                    src={
                                      product?.coverImage ||
                                      'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                                    }
                                    alt={product?.coverImage}
                                    style={{ width: '50px', height: '50px' }}
                                    className="img-fluid"
                                  />
                                </Link>
                              </td>
                              <td>
                                <Link
                                  href={`/app/product/${product?.id}`}
                                  className="text-reset"
                                >
                                  {product?.productName
                                    ? product?.productName
                                    : 'n/a'}
                                </Link>
                              </td>
                              <td>
                                {product?.farmName ? product?.farmName : 'n/a'}
                              </td>
                              <td>
                                {product?.productCategoryName
                                  ? product?.productCategoryName
                                  : 'n/a'}
                              </td>
                              <td>
                                {product?.unitPrice
                                  ? product?.unitPrice
                                  : 'n/a'}
                              </td>
                              <td>
                                {product?.unitType ? product?.unitType : 'n/a'}
                              </td>
                              <td>{product?.stock ? product?.stock : 'n/a'}</td>
                              <td>
                                {' '}
                                {product?.active ? (
                                  <span className="text-success">Active</span>
                                ) : (
                                  <span className="text-danger">In Active</span>
                                )}
                              </td>
                              <td>
                                {product?.createdAt
                                  ? product?.createdAt
                                  : 'n/a'}
                              </td>
                              <td>
                                <Link
                                  href={`/app/product/edit/${product?.id}`}
                                  // href="/app/product/create"
                                  className="btn bg-light text-dark"
                                >
                                  <i className="bi bi-pencil"></i>
                                </Link>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr className="text-center py-3">
                          <td colSpan={10}>
                            <h3 className="m-0 text-muted py-4">
                              <i className="fa fa-warning me-2" />
                              No Products Available
                            </h3>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {/* <div className="border-top">
              {
                !isLoading && (
                  <>
                    <div className="row">
                      <div className="col-md-12 d-flex justify-content-end my-3">
                        <button
                          className={`btn pagination_btn ${
                            page === 1 ? 'disabled' : ''
                          }`}
                          onClick={() => setPage(page - 1)}
                        >
                          Prev
                        </button>
                        <button
                          className={`btn pagination_btn mx-2 me-4 ${
                            pageNumbers.length === 0 ? 'disabled' : ''
                          }`}
                          onClick={() => setPage(page + 1)}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </>
                )
              }
            </div> */}
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
              {count !== 0 && !isLoading && (
                <>
                  <span>
                    Showing {(page - 1) * limit + 1} to{' '}
                    {page * limit}{' '}
                    of {count} entries
                  </span>

                  <nav aria-label="Page navigation">
                    <ul className="pagination">
                      <li
                        className={`page-item ${page === 1 ? 'disabled' : ''}`}
                      >
                        <button
                          className="page-link pagination_btn"
                          // onClick={() => handlePageChange(page - 1)}
                          onClick={() => setPage(page - 1)}
                        >
                          Previous
                        </button>
                      </li>
                      {[...Array(totalPages).keys()].map((page) => (
                        <li
                          key={page}
                          className={`page-item ${
                            page === page + 1 ? 'active' : ''
                          }`}
                        >
                          <button
                            className="page-link"
                            // onClick={() => handlePageChange(page + 1)}
                          >
                            {page + 1}
                          </button>
                        </li>
                      ))}
                      <li
                        className={`page-item pagination_btn ${
                          pageNumbers.length === 0 ? 'disabled' : ''
                        }`}
                      >
                        <button
                          className="page-link"
                          onClick={() => setPage(page + 1)}
                          // onClick={() => handlePageChange(page + 1)}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductList;
