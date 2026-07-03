'use client';
// third party
import moment from 'moment';
import { useEffect, useState } from 'react';
import { AdminPageHeader } from '@wtx/shared/ui';
import { useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';
// custom
import TableHeader from '../../../components/table-header/TableHeader';
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import { capitalizeString, getKycStatus, trackMixpanelEvent } from 'apps/seller/utils';
import { UploadCsvModal } from 'apps/seller/components';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import ConfirmationModal from 'apps/seller/components/modal/confirmation-modal';
import ValidateCsvModal from 'apps/seller/components/modal/ValidateCsvModal';
// queries
import { GET_PRODUCTS } from '../../../graphql/queries/product';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { CLOSE_SESSION, CONFIRM_SESSION } from 'apps/seller/graphql/mutation';
// context
import { useProduct } from './useProduct';
import {
  TRACK_PRODUCT_BULK_UPLOAD_CLICK,
  TRACK_PRODUCT_BULK_UPLOAD_CONFIRM,
  TRACK_PRODUCT_CREATE_CLICK,
  TRACK_PRODUCT_FILTER,
  TRACK_PRODUCT_SEARCH,
} from 'apps/seller/constants';
import Cookies from 'js-cookie';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import ProductChooseModeModal from 'apps/seller/components/ProductModal/productChooseMode';
import ProductAIUploadModal from 'apps/seller/components/ProductModal/productAiUpload';
import './product.css';

const ProductList = () => {
  const PRODUCT_FILTER_OPTIONS = [
    'All',
    'Active',
    'Inactive',
    'Agricultural',
    'Livestock',
  ];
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
  const [showBulkUploadWarningsModal, setShowBulkUploadWarningsModal] =
    useState(false);
  const [bulkUploadWarnings, setBulkUploadWarnings] = useState<string[]>([]);
  const [productList, setProductList] = useState([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchParam, setSearchParam] = useState<string>('');
  const [showCreationModal, setShoeCreationModal] = useState<boolean>(false);
  const [showAiUploadModal, setShowAiUploadModal] = useState<boolean>(false);
  const [aiUploadType, setAiUploadType] = useState<'image' | 'docs' | null>(
    null
  );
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
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('openDrawer') === 'true') {
      setShoeCreationModal(true);
      // Clean up the URL without reloading
      window.history.replaceState({}, '', window.location.pathname);
    } else {
      setShoeCreationModal(false);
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
    if (selectFilter === 'active') {
      filter.status = 'active';
    } else if (selectFilter === 'inactive') {
      filter.status = 'inactive';
    } else if (selectFilter === 'agricultural') {
      filter.productType = 'Agricultural';
    } else if (selectFilter === 'livestock') {
      filter.productType = 'Livestock';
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

  const handleSelectCreationMode = (mode: 'ai' | 'manual') => {
    if (mode === 'ai') {
      // setShoeCreationModal(false);
      // setShowAiUploadModal(true);
      return;
    }
    setShoeCreationModal(false);
    window.location.href = '/app/product/create?mode=manual';
  };

  const handleAiUploadSuccess = (data: any) => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('ai_product_data', JSON.stringify(data));
        if (aiUploadType) {
          localStorage.setItem('ai_product_upload_type', aiUploadType);
        }
      }
    } catch (err) {
      console.error('Failed to persist AI upload data', err);
    } finally {
      setShowAiUploadModal(false);
      setAiUploadType(null);
      window.location.href = '/app/product/create?mode=ai';
    }
  };

  // handle upload bulk product
  const handleUploadBulkProduct = () => {
    const isAllowed: boolean = handleCheckOnboarding();
    if (isAllowed) {
      trackMixpanelEvent(TRACK_PRODUCT_BULK_UPLOAD_CLICK);
      setBulkUploadWarnings([]);
      setShowBulkUploadWarningsModal(false);
      setOpenUploadCSVModal(true);
      setShowValidateModal(false);
      setShowConfirmationModal(false);
    }
  };

  const clearBulkUploadState = (keepUploadModalOpen = false) => {
    setParsedProducts({ valid: [], invalid: [] });
    setSessionId(null);
    setInvalidProductsCSVLink(null);
    setShowValidateModal(false);
    setShowConfirmationModal(false);
    if (!keepUploadModalOpen) {
      setOpenUploadCSVModal(false);
    }
  };

  // handle close session
  const handleCloseSession = async (keepUploadModalOpen = false) => {
    if (!sessionId) {
      clearBulkUploadState(keepUploadModalOpen);
      return;
    }
    try {
      await closeSession({
        variables: { sessionId },
      });
    } catch (error: any) {}
    clearBulkUploadState(keepUploadModalOpen);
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
        const confirmErrors = Array.isArray(data?.confirmSession?.errors)
          ? data.confirmSession.errors.filter(
              (item: any) => typeof item === 'string' && item.trim() !== ''
            )
          : [];

        toast.success(data.confirmSession.message || 'Uploaded successfully!');
        if (confirmErrors.length > 0) {
          setBulkUploadWarnings(confirmErrors);
          setShowBulkUploadWarningsModal(true);
          toast.error(
            `${confirmErrors.length} row(s) were skipped. Review details.`
          );
        } else {
          setBulkUploadWarnings([]);
          setShowBulkUploadWarningsModal(false);
        }

        setShowConfirmationModal(false);
        await handleCloseSession();
        refetchProductList();
      } else {
        toast.error(data?.confirmSession?.message || 'Upload failed.');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Upload failed.');
    }
  };
  const productGridColumns = [
    { key: 'image', label: 'Image', sortable: false, width: '96px' },
    {
      key: 'productName',
      label: 'Name',
      sortable: true,
      sortKey: 'productName',
      width: '220px',
    },
    {
      key: 'productType',
      label: 'Product Type',
      sortable: false,
      width: '150px',
    },
    {
      key: 'farmName',
      label: 'Farm Name',
      sortable: true,
      sortKey: 'farmName',
      width: '150px',
    },
    {
      key: 'productCategoryName',
      label: 'Product Cate.',
      sortable: false,
      width: '160px',
    },
    {
      key: 'approvalStatus',
      label: 'Approval Status',
      sortable: false,
      width: '150px',
    },
    {
      key: 'unitPrice',
      label: 'Unit Price',
      sortable: true,
      sortKey: 'unitPrice',
      width: '150px',
    },
    {
      key: 'stock',
      label: 'Stock',
      sortable: false,
      width: '150px',
    },
    {
      key: 'productStatus',
      label: 'Status',
      sortable: false,
      width: '150px',
    },
    {
      key: 'productCreatedAt',
      label: 'Created At.',
      sortable: false,
      width: '160px',
    },
    {
      key: 'action',
      label: 'Action',
      sortable: false,
      width: '150px',
    }

  ];

  const handleSort = (column: {
    sortable?: boolean;
    sortKey?: string;
  }) => {
    if (!column.sortable || !column.sortKey) return;
    setKeyName(column.sortKey);
    sortTable(column.sortKey);
    setStatusToggle((prev) => !prev);
  };

  const recordsLabel = `${productList?.length ?? 0} Records Found `;


  return (
    <>
      <h2 className="product-page-title">Products</h2>
      <div className="mb-3">
        <TableHeader
          dropdown={true}
          statusOptions={PRODUCT_FILTER_OPTIONS}
          SearchValue={searchParam}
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
      </div>
      <AdminPageHeader
        name="Products"
        showTitle={false}
        buttonName={'Create Product'}
        subButton="Bulk Product Upload"
        handleSubButton={handleUploadBulkProduct}
        handleButton={handleCreateProductClick}
        recordsLabel={recordsLabel}
      />
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 disputes-card card-lg py-3 table-data-card">
              <div className="card-body pt-2 responsive-table">
                <div className="table-responsive">
                  <div className="product-grid-wrapper">
                    <table className="table product-grid-table text-nowrap mb-0">
                      <thead style={{backgroundColor:"white"}}>
                        <tr>
                          {productGridColumns.map((column) => (
                            <th
                              key={column.key}
                              className="align-middle text-nowrap"
                              style={
                                column.width ? { width: column.width } : {}
                              }
                            >
                              <div className="d-flex align-items-center gap-2">
                                <span>{column.label}</span>
                                {column.sortable && (
                                  <button
                                    type="button"
                                    className="btn btn-link p-0 product-grid-sort"
                                    onClick={() => handleSort(column)}
                                  >
                                    <i className="fa fa-fw fa-sort" style={{color:"black"}}></i>
                                  </button>
                                )}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      {(isLoading || productLoading) ? (
                        <tbody>
                          {Array.from({ length: 6 }).map((_, i) => (
                            <tr key={i} className="product-skeleton-row">
                              <td><span className="product-skeleton-cell product-skeleton-img" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-text-lg" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-text-sm" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-badge" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-text-sm" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-text-sm" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-badge" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-text-sm" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-text-sm" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-text-sm" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-badge" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-text-sm" /></td>
                              <td><span className="product-skeleton-cell product-skeleton-badge" /></td>
                            </tr>
                          ))}
                        </tbody>
                      ) : (
                      <tbody className="product-grid-tbody-enter">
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
                                className="product-grid-image-cell"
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
                                  className="product-grid-image"
                                />
                              </td>
                              {/* product name */}
                              <td
                                className="product-grid-name text-reset"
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
                              <td className="product-grid-cell">
                                {product?.productType
                                  ? capitalizeString(product?.productType)
                                  : 'N/A'}
                              </td>
                              {/* farm name */}
                              <td className="product-grid-cell">
                                {product?.farmName ? product?.farmName : 'N/A'}
                              </td>
                              {/* category name */}
                              <td className="product-grid-cell">
                                {product?.productCategoryName
                                  ? product?.productCategoryName
                                  : 'N/A'}
                              </td>
                              {/* Approval Status */}
                              <td className="product-grid-cell">
                                {product?.productStatus
                                  ? capitalizeString(product?.productStatus)
                                  : 'N/A'}
                              </td>
                                {/*Unit price*/}
                              <td className="product-grid-cell">
                                {product?.unitPrice ? product?.unitPrice : 'N/A'}
                              </td>
                              {/* unit type */}
                              <td className="product-grid-cell">
                                {product?.stock
                                  ? product?.stock
                                  : 'N/A'}
                              </td>
                              {/* product Status */}
                              <td className="product-grid-cell">
                                {product?.status
                                  ? (<span style={{color:"green"}}>Active</span>)
                                  : (<span style={{color:"red"}}>Inactive</span>)}
                              </td>
                              {/**Created At */}
                                <td className="product-grid-cell">
                                {product?.createdAt
                                  ? product?.createdAt
                                  : "NA"}
                              </td>
                                {/**Action */}
                                <td className="product-grid-cell">
                                  <button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      window.location.href = `/app/product/edit/${product?.id}`;
                                    }}
                                    style={{border:"none", backgroundColor:"transparent"}}
                                  >
                                    <i className="bi bi-pencil"></i>
                                  </button>
                              </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr className="text-center py-3">
                            <td colSpan={productGridColumns.length}>
                              <h3 className="m-0 text-muted py-4">
                                <i className="fa fa-warning me-2" />
                                No Products Available
                              </h3>
                            </td>
                          </tr>
                        )}
                      </tbody>
                      )}
                    </table>
                  </div>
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
            handleCloseSession(true);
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
      {showBulkUploadWarningsModal && (
        <div
          className="modal show d-block"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-upload-warnings-title"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="bulk-upload-warnings-title">
                  Upload Completed With Skipped Rows
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowBulkUploadWarningsModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p className="mb-2">
                  Some rows were skipped during bulk upload:
                </p>
                <ul className="mb-0 ps-3">
                  {bulkUploadWarnings.map((error, index) => (
                    <li key={`${error}-${index}`}>{error}</li>
                  ))}
                </ul>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-dark"
                  onClick={() => setShowBulkUploadWarningsModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ProductChooseModeModal
        show={showCreationModal}
        onClose={() => {
          setShoeCreationModal(false);
        }}
        // onSelectMode={handleSelectCreationMode}
      />

      {/* onboarding alert modal */}
      <ProductAIUploadModal
        show={showAiUploadModal}
        onHide={() => {
          setShowAiUploadModal(false);
          setAiUploadType(null);
        }}
        onSuccess={handleAiUploadSuccess}
        setaitype={(type) => setAiUploadType(type)}
      />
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
