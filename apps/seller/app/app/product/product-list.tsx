'use client';
// third party
import moment from 'moment';
import { useEffect, useState } from 'react';
import { AdminPageHeader, Spinner } from '@wtx/shared/ui';
import { useQuery } from '@apollo/client';
// custom
import productListData from '../../../data/product_list.json';
import TableHeader from '../../../components/table-header/TableHeader';
import { GET_PRODUCTS } from '../../../graphql/queries/product';
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import { capitalizeString, formatDate, getKycStatus } from 'apps/seller/utils';
import { UploadCsvModal } from 'apps/seller/components';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';

const ProductList = () => {
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });
  const [keyName, setKeyName] = useState('');
  const [showKybPopup, setShowKybPopup] = useState(false);

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  const [productList, setProductList] = useState([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchParam, setSearchParam] = useState<string>('');
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [statusToggle, setStatusToggle] = useState<boolean>(false);
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  let productInput: any = {
    sellerId: currentSeller,
  };

  // csv modal
  const [openUploadCSVModal, setOpenUploadCSVModal] = useState<boolean>(false);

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
        status: selectFilter,
      },
    };
  }

  if (keyName !== '') {
    productInput = {
      ...productInput,
      filter: {
        ...productInput.filter,
        asc: statusToggle === true ? true : false,
        field: keyName,
      },
    };
  }

  const { loading: productLoading, data, refetch: refetchProductList } = useQuery(GET_PRODUCTS, {
    variables: productInput,
    skip: !productInput?.sellerId,
    fetchPolicy: 'network-only',
  });

  const currentSellerData = data;

  const fetchListProducts = async () => {
    setIsLoading(true);
    try {
      if (data) {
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

  useEffect(() => {
    if (currentSellerData) {
      const timer = setTimeout(() => {
        setItemOffset(0);
        fetchListProducts();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [searchParam, selectFilter, currentSellerData]);

  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = productList
    ? productList!.slice(indexOfFirstItem, indexOfLastItem)
    : [];

    const { data: profileData } = useQuery(GET_USER_DETAILS, {
      variables: {
        sellerId: currentSeller,
      },
      skip: !currentSeller,
    });
    const sellerData = profileData?.getSellerDetailsById?.data;
      
  // handle to check whether status of kyc/kyb is verified
  const checkKybStatus =()=> {
    if (sellerData && getKycStatus(sellerData?.kyc)) {
      setShowKybPopup(true);
      return true
    }else {
      return false
    }
  }

  // handle upload bulk product
  const handleUploadBulkProduct = () => {
    const kycStat = checkKybStatus()
    if(kycStat){
      return
    }
    setOpenUploadCSVModal(true);
  };

  return (
    <>
      <AdminPageHeader
        name="Products"
        buttonName={'Create Product'}
        subButton="Upload Bulk Product"
        handleSubButton={handleUploadBulkProduct}
        link="/app/product/create"
      />
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 card-lg py-3">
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

            <Spinner show={isLoading || productLoading}>
              <div className="card-body pt-2">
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
                      {currentItems.length !== 0 ? (
                        currentItems.map((product: any) => {
                          return (
                            <tr
                              key={product?.id}
                              className="cursor-pointer"
                              onClick={
                                () =>
                                  (window.location.href = `/app/product/${product?.id}`)
                                // GTI
                                // routerr.push(`/app/product/edit/${product?.id}`)
                              }
                            >
                              {/* product image */}
                              <td
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  window.location.href = `/app/product/${product?.id}`;
                                  // GTI
                                  // routerr.push(`/app/product/${product?.id}`);
                                }}
                              >
                                <img
                                  onError={({ currentTarget }) => {
                                    currentTarget.onerror = null;
                                    currentTarget.src =
                                      'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                                  }}
                                  src={
                                    product?.image ||
                                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                                  }
                                  alt={product?.image}
                                  style={{ width: '50px', height: 'auto' }}
                                  className="img-fluid"
                                />
                              </td>
                              {/* product name */}
                              <td
                                className="text-reset"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  window.location.href = `/app/product/${product?.id}`;
                                  // GTI
                                  // routerr.push(`/app/product/${product?.id}`);
                                }}
                              >
                                {product?.productName
                                  ? product?.productName.length > 100
                                    ? `${product?.productName.slice(0, 30)}...`
                                    : product?.productName
                                  : 'N/A'}
                              </td>
                              {/* farm name */}
                              <td>
                                {product?.farmName ? product?.farmName : 'N/A'}
                              </td>
                              {/* category name */}
                              <td>
                                {product?.productCategoryName
                                  ? product?.productCategoryName
                                  : 'N/A'}
                              </td>
                              {/* Approval Status */}
                              <td>
                                {product?.productStatus
                                  ? capitalizeString(product?.productStatus)
                                  : 'N/A'}
                              </td>
                              {/* unit price */}
                              <td>
                                {product?.unitPrice
                                  ? product?.unitPrice
                                  : 'N/A'}
                              </td>
                              {/* unit type */}
                              <td>
                                {product?.unitType ? product?.unitType : 'N/A'}
                              </td>
                              {/* stock */}
                              <td>{product?.stock ? product?.stock : 'N/A'}</td>
                              {/* status */}
                              <td>
                                {' '}
                                {product?.status ? (
                                  <span className="text-success">Active</span>
                                ) : (
                                  <span className="text-danger">Inactive</span>
                                )}
                              </td>
                              {/* created at */}
                              <td>
                                {product?.createdAt
                                  ? formatDate(product?.createdAt)
                                  : 'N/A'}
                              </td>
                              {/* action */}
                              <td
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  window.location.href = `/app/product/edit/${product?.id}`;
                                  // GTI
                                  // routerr.push(`/app/product/${product?.id}`);
                                }}
                              >
                                <i className="bi bi-pencil"></i>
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
                {/* pagination */}
                {productList && productList?.length > 0 && (
                  <PaginatedItems
                    itemsPerPage={itemsPerPage}
                    items={productList}
                    setItemOffset={setItemOffset}
                    currentPage={itemOffset}
                  />
                )}
              </div>
            </Spinner>
          </div>
        </div>
      </div>

      {openUploadCSVModal && (
        <UploadCsvModal
          handleSuccess={() => refetchProductList()}
          handleClose={() => setOpenUploadCSVModal(false)}
        />
      )}

      {showKybPopup && (
        <AddressModal
          text="Please complete your KYB before upload bulk product."
          onClose={() => setShowKybPopup(false)}
        />
      )}
    </>
  );
};

export default ProductList;
