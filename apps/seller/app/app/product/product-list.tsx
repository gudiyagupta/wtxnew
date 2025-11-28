'use client';
// third party
import moment from 'moment';
import { useEffect, useState } from 'react';
import { AdminPageHeader, Spinner } from '@wtx/shared/ui';
import { useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';
// custom
import productListData from '../../../data/product_list.json';
import TableHeader from '../../../components/table-header/TableHeader';
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import {
  capitalizeString,
  formatDate,
  getKycStatus,
  trackMixpanelEvent,
} from 'apps/seller/utils';
import { UploadCsvModal } from 'apps/seller/components';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import ConfirmationModal from 'apps/seller/components/modal/confirmation-modal';
import ValidateCsvModal from 'apps/seller/components/modal/ValidateCsvModal';
// queries
import { GET_PRODUCTS } from '../../../graphql/queries/product';
import {
  GET_ONBOARDING_PROGRESS,
  GET_USER_DETAILS,
} from 'apps/seller/graphql/queries/profile';
import { CLOSE_SESSION, CONFIRM_SESSION } from 'apps/seller/graphql/mutation';
// context
import { useProduct } from './useProduct';
import {
  TRACK_PRODUCT_BULK_UPLOAD_CLICK,
  TRACK_PRODUCT_BULK_UPLOAD_CONFIRM,
  TRACK_PRODUCT_CREATE_CLICK,
  TRACK_PRODUCT_EDIT_PRODUCT_CLICK,
  TRACK_PRODUCT_FILTER,
  TRACK_PRODUCT_SEARCH,
} from 'apps/seller/constants';
import Cookies from 'js-cookie';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import ProductChooseModeModal from 'apps/seller/components/ProductModal/productChooseMode';

const ProductList = () => {
  // states
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });
  const [keyName, setKeyName] = useState('');
  const [showKybPopup, setShowKybPopup] = useState(false);
  const [showValidateModal, setShowValidateModal] = useState(false);
  const [openUploadCSVModal, setOpenUploadCSVModal] = useState<boolean>(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [productList, setProductList] = useState([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchParam, setSearchParam] = useState<string>('');
  const [showCreationModal, setShoeCreationModal] = useState<boolean>(false);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [statusToggle, setStatusToggle] = useState<boolean>(false);
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [showOnboardingAlert, SetShowOnboardingAlert] =
    useState<boolean>(false);
  const [alertText, setAlertText] = useState<{
    title: string;
    line1: string;
    line2?: string;
    ctaLabel?: string;
  }>({
    title: 'KYC Verification',
    line1: '',
    line2: '',
    ctaLabel: 'Start',
  });
  const [itemsPerPage] = useState(10); // Set the number of items per page
  let productInput: any = {
    sellerId: currentSeller,
  };

  // context
  const {
    sessionId,
    parsedProducts,
    setParsedProducts,
    setSessionId,
    setInvalidProductsCSVLink,
  } = useProduct();

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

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
    let filter: any = {};

    if (selectFilter === 'not harvested' || selectFilter === 'harvested') {
      filter.futureHarvestStatus =
        selectFilter === 'not harvested' ? 'pending' : 'harvested';
    } else {
      filter.status = selectFilter;
    }

    productInput = {
      ...productInput,
      filter,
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

  // api - confirm Session
  const [confirmSession, { loading: confirmLoading }] =
    useMutation(CONFIRM_SESSION);

  // api - close Session
  const [closeSession] = useMutation(CLOSE_SESSION);

  // api - get products
  const {
    loading: productLoading,
    data,
    refetch: refetchProductList,
  } = useQuery(GET_PRODUCTS, {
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

  const handleCheckOnboarding = () => {
    const isOnboardingComplete = sellerData && sellerData?.onboardedStatus;
    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'Complete Onboarding',
        line1: 'Please complete your onboarding before creating a product.',
        line2: 'Click Start to continue.',
        ctaLabel: 'Start',
      });
      return false;
    }
    const rawKycFlag = getKycStatus(sellerData?.kyc ?? null);
    const isKycDone = !rawKycFlag;

    if (!isKycDone) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'KYC Verification',
        line1: 'Please complete your KYB before creating a product.',
        line2: 'Click Start to continue.',
        ctaLabel: 'Start',
      });
      return false;
    }
    return true;
  };

  // handle create product
  const handleCreateProductClick = () => {
    const isAllowed: boolean = handleCheckOnboarding();
    if (isAllowed) {
      setShoeCreationModal(true);
      trackMixpanelEvent(TRACK_PRODUCT_CREATE_CLICK);
    }
  };

  // handle upload bulk product
  const handleUploadBulkProduct = () => {
    const isAllowed: boolean = handleCheckOnboarding();
    if (isAllowed) {
      trackMixpanelEvent(TRACK_PRODUCT_BULK_UPLOAD_CLICK);
      setOpenUploadCSVModal(true);
      setShowValidateModal(false);
      setShowConfirmationModal(false);
    }
  };

  // handle close session
  const handleCloseSession = async () => {
    if (!sessionId) {
      // clear state if no session
      setParsedProducts({ valid: [], invalid: [] });
      setSessionId(null);
      setInvalidProductsCSVLink(null);
      setShowValidateModal(false);
      setOpenUploadCSVModal(false);
      setShowConfirmationModal(false);
      return;
    }
    try {
      await closeSession({
        variables: { sessionId },
      });
    } catch (error: any) {}
    // clear state and close modals
    setParsedProducts({ valid: [], invalid: [] });
    setSessionId(null);
    setInvalidProductsCSVLink(null);
    setShowValidateModal(false);
    setShowConfirmationModal(false);
  };

  // handle confirm upload
  const handleConfirmUpload = async () => {
    if (!sessionId) {
      toast.error('Session ID not found.');
      return;
    }
    try {
      const { data } = await confirmSession({
        variables: { sessionId },
      });
      // track mixpanel event
      trackMixpanelEvent(TRACK_PRODUCT_BULK_UPLOAD_CONFIRM, {
        success: data?.confirmSession?.success,
      });
      if (data?.confirmSession?.success) {
        toast.success(data.confirmSession.message || 'Uploaded successfully!');
        setShowConfirmationModal(false);
        refetchProductList();
      } else {
        toast.error(data?.confirmSession?.message || 'Upload failed.');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Upload failed.');
    }
  };
  const columns =
    productListData?.data[productListData?.data?.length - 1]?.tableColumn || [];

  return (
    <>
      <AdminPageHeader
        name="Products"
        buttonName={'Create Product'}
        subButton="Bulk Product Upload"
        handleSubButton={handleUploadBulkProduct}
        handleButton={handleCreateProductClick}
      />
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 disputes-card card-lg py-3 table-data-card">
            <TableHeader
              dropdown={true}
              statusOptions={
                productListData?.data[productListData?.data?.length - 2]
                  .options || []
              }
              searchPlaceholder="Search By Product Name"
              onChange={(e: any) => {
                setSearchParam(e.target.value);
                // track mixpanel event
                trackMixpanelEvent(TRACK_PRODUCT_SEARCH);
              }}
              handleChange={(e: any) => {
                setSelectFilter(e.target.value);
                // track mixpanel event
                trackMixpanelEvent(TRACK_PRODUCT_FILTER);
              }}
            />

            <Spinner show={isLoading || productLoading}>
              <div className="card-body pt-2 responsive-table">
                <div className="table-responsive">
                  <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="bg-primary-subtle">
              <tr>
              {columns.map((column) => (
                  <th
                    key={column.key || column.name}
                    className="align-middle text-nowrap"
                    style={{ width: "165px" }}
                  >
                    <span>{column.name}</span>
                    <span
                      className="cursor-pointer ms-2"
                      onClick={() => {
                        setKeyName(column.key);
                        sortTable(column.key);
                        setStatusToggle(!statusToggle);
                      }}
                    >
                      <i className="fa fa-fw fa-sort"></i>
                    </span>
                  </th>
                ))}
            </tr>
          
                      {/* <tr>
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
                      </tr> */}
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
                                  style={{ width: '50px', height: '40px' }}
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
                              <td>
                                {product?.isFutureHarvest
                                  ? 'Future Listing'
                                  : 'Current Listing'}
                              </td>
                              <td>
                                {product?.futureHarvestStatus === 'pending'
                                  ? 'Not Harvested'
                                  : 'Harvested'}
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
                                  // track mixpanel event
                                  trackMixpanelEvent(
                                    TRACK_PRODUCT_EDIT_PRODUCT_CLICK,
                                    {
                                      id: product?.id,
                                    }
                                  );
                                }}
                              >
                                <i className="bi bi-pencil"></i>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr className="text-center py-3">
                          <td colSpan={11}>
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
          handleClose={() => setOpenUploadCSVModal(false)}
          onValidateSuccess={() => {
            setOpenUploadCSVModal(false);
            setShowValidateModal(true);
          }}
        />
      )}
      {showKybPopup && (
        <AddressModal
          text="Please complete your KYB before upload bulk product."
          onClose={() => setShowKybPopup(false)}
        />
      )}
      {showValidateModal && (
        <ValidateCsvModal
          onClose={() => {
            setShowValidateModal(false);
            setOpenUploadCSVModal(true);
            handleCloseSession();
          }}
          onContinue={() => {
            setShowValidateModal(false);
            setShowConfirmationModal(true);
          }}
        />
      )}
      {showConfirmationModal && (
        <ConfirmationModal
          title="Confirmation"
          subtitle={`Are you sure you want to upload ${parsedProducts.valid.length} products?`}
          btnName1="Confirm Upload"
          btnName2="Cancel"
          successHandler={handleConfirmUpload}
          onClose={() => {
            setShowConfirmationModal(false);
            setShowValidateModal(true);
          }}
          loading={confirmLoading}
          loadingtext={'Uploading...'}
        />
      )}

      <ProductChooseModeModal
        show={showCreationModal}
        onClose={() => {
          setShoeCreationModal(false);
        }}
      />

      {/* onboarding alert modal */}
      {showOnboardingAlert && (
        <AlertWarningModal
          variant="kyc"
          title={alertText.title}
          primaryCtaLabel={alertText.ctaLabel || 'Start'}
          handleAlert={() => {
            SetShowOnboardingAlert(false);
            window.location.href = '/app/profile';
          }}
          handleClose={() => {
            SetShowOnboardingAlert(false);
          }}
          textLine1={alertText.line1}
          textLine2={alertText.line2}
        />
      )}
    </>
  );
};

export default ProductList;
