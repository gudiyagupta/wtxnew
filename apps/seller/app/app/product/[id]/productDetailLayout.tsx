'use client';
import { Spinner } from '@wtx/shared/ui';
import Star from '../../../../components/star/star';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import {
  GET_PRODUCT_DETAILS,
  GET_PRODUCT_REVIEWS,
  GET_SELLER_DETAIL_FOR_PRODUCT,
  GET_STORAGE_DETAILS,
  UPDATE_SELLER_PRODUCT_STATUS,
} from '../../../../graphql/queries/product';
import toast from 'react-hot-toast';
import Link from 'next/link';
import {
  capitalizeString,
  formatDate,
  formattedAddress,
  getProductAttribute,
} from 'apps/seller/utils/functions';
import { NO_IMAGE } from 'apps/seller/assets';
import { useProduct } from '../useProduct';
import { trackMixpanelEvent } from 'apps/seller/utils';
import {
  TRACK_PRODUCT_DETAILS_PRODUCT_DETAILS_TAB_VIEW,
  TRACK_PRODUCT_DETAILS_SELLER_DETAILS_TAB_VIEW,
  TRACK_PRODUCT_DETAILS_UPDATE_STATUS,
} from 'apps/seller/constants';
// css
import '../product.css';
import Cookies from 'js-cookie';
import ConfirmationModal from 'apps/seller/components/modal/confirmation-modal';
import { UPDATE_PRODUCT_HARVEST_STATUS } from 'apps/seller/graphql/queries/order';
import moment from 'moment';
interface Product {
  id?: string | null;
  active?: boolean | null;
  productName?: string | null;
  attributes?: string | null;
  description?: any;
  image?: string | null;
  images?: string | null;
  listPrice?: number | null;
  tierPrice?: string | null;
  discountedPrice?: string | null;
  unitPrice?: number | null;
  weight?: number | null;
  rating?: number | null;
  stock?: number | null;
  seller?: Seller;
  farmId?: string | null;
  status: any;
  farmName?: string | null;
  sampleAvailability: boolean;
  samplePricePerPiece: string | null;
  sampleUnit: string | null;
  sampleQuantityMax: number | null;
  sampleDescription: number | null;
}
interface Attribute {
  name: string;
  id?: string;
  type: string;
  value: string;
}
interface Seller {
  country: string;
  countryCode: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  latitude: number | null;
  state: string | null;
  label: string | null;
  stateCode: string | null;
  postalCode: string | null;
  longitude: number | null;
  image?: string | null;
}
interface Seller {
  id?: string | null;
  name?: string | null;
  email?: string | null;
  address?: string | null;
  profile?: string | null;
  rating?: number | null;
  phone?: string | null;
  website?: string | null;
  image?: string | null;
}

interface Rating {
  buyerName: string | null;
  comment: string | null;
  createdAt: string | null;
  updatedAt: string;
  rating: number;
  media: any;
  orderId: string | null;
  productId: string | null;
}
// type Attribute = { name: string | null; value: string };

const ProductDetailLayout = () => {
  const router = useRouter();
  const { productDetailsRow } = useProduct();
  const [tab, setTab] = useState('details');
  const [showAll, setShowAll] = useState(false);
  const [product, setProduct] = useState<Product>();
  const [currentSellerId, setCurrentSellerId] = useState<any>(null);
  const [attributes, setAttributes] = useState<Attribute[] | Attribute>();
  const [seller, setSeller] = useState<Seller>();
  const [updateProductStatus] = useMutation(UPDATE_SELLER_PRODUCT_STATUS);
  const [updateProductHarvestStatus] = useMutation(
    UPDATE_PRODUCT_HARVEST_STATUS
  );
  const [sellerAddress, setSellerAddress] = useState<Seller>();
  const [sellerRating, setSellerRating] = useState<Rating[]>();
  const [avgRatingValue, setAvgRatingValue] = useState<number>();
  const [openharvested, setopenharvested] = useState(false);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingharvest, setIsLoadingharvest] = useState<boolean>(false);
  const params = useParams();
  const Id = params.id;

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setCurrentSellerId(getToken);
    }
  }, []);

  const { data: productDetailData, loading } = useQuery(GET_PRODUCT_DETAILS, {
    variables: {
      sellerId: currentSellerId,
      productId: Id,
    },
    fetchPolicy: 'network-only',
    skip: !Id || !currentSellerId,
  });

  const { data: productReviewsData } = useQuery(GET_PRODUCT_REVIEWS, {
    variables: {
      productId: Id,
    },
    skip: !Id,
  });

  const { data: getSellerData } = useQuery(GET_SELLER_DETAIL_FOR_PRODUCT, {
    variables: {
      // productId: Id,
      productId: Id,
    },
    skip: !Id,
  });

  const { data: StorageData } = useQuery(GET_STORAGE_DETAILS, {
    variables: {},
  });

  useEffect(() => {
    if (productDetailData || productReviewsData || getSellerData) {
      fetchProduct();
    }
  }, [productDetailData, productReviewsData, getSellerData]);
  const fetchProduct = async () => {
    setIsLoading(true);
    try {
      const productDetail = productDetailData;
      const res = productDetail?.getProductDetailsById?.data;
      const review_res = productReviewsData;
      const seller_res = getSellerData;
      setProduct(res);
      setAttributes(res?.attributes || {});
      setSeller(seller_res?.getSellerDetailsForProduct?.data);
      setSellerAddress(
        seller_res?.getSellerDetailsForProduct?.data?.address ?? ''
      );
      setSellerRating(review_res?.getSellerRatingsAndReviewsForProduct?.data);
      setIsLoading(false);
    } catch (error) {
      console.log('error', error);
      setIsLoading(false);
    }
  };
  const updateProductStatusHandler = async (StatusFlag: any) => {
    setIsLoading(true);
    try {
      const { data } = await updateProductStatus({
        variables: {
          productId: Id,
          status: StatusFlag === true ? false : true,
        },
      });
      // track mixpanel event
      trackMixpanelEvent(TRACK_PRODUCT_DETAILS_UPDATE_STATUS, {
        publish: !StatusFlag,
        success: data?.updateProductStatus?.success,
      });
      if (data?.updateProductStatus?.success) {
        toast.success(data?.updateProductStatus?.message);
        setTimeout(() => {
          window.location.reload();
        }, 100);
        router.back();
      } else {
        toast.error(data?.updateProductStatus?.message);
      }
      setIsLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setIsLoading(false);
    }
  };
  const updateHarvestStatusHandler = async () => {
    setIsLoadingharvest(true);
    try {
      const { data } = await updateProductHarvestStatus({
        variables: {
          productId: Id,
          futureHarvestStatus: 'harvested',
        },
      });
      // track mixpanel event

      if (data?.updateProductHarvestStatus?.success) {
        toast.success(data?.updateProductHarvestStatus?.message);
        setTimeout(() => {
          window.location.reload();
        }, 100);
        router.back();
      } else {
        toast.error(data?.updateProductHarvestStatus?.message);
      }
      setIsLoadingharvest(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setIsLoadingharvest(false);
    }
  };

  // count average product rating
  useEffect(() => {
    if (sellerRating) {
      const productRatings = sellerRating.filter((item) => item.rating > 0);
      const averageRating =
        productRatings.reduce((sum: number, item) => sum + item.rating, 0) /
        productRatings.length;
      setAvgRatingValue(averageRating);
    }
  }, [sellerRating]);

  // track mixpanel for tab view
  useEffect(() => {
    if (tab === 'products') {
      // track mixpanel event - products tab view
      trackMixpanelEvent(TRACK_PRODUCT_DETAILS_PRODUCT_DETAILS_TAB_VIEW);
    } else {
      // track mixpanel event - details tab view
      trackMixpanelEvent(TRACK_PRODUCT_DETAILS_SELLER_DETAILS_TAB_VIEW);
    }
  }, [tab]);

  return (
    <>
      <div className="">
        <div className="row mb-3 px-5">
          <div className="col-md-12">
            <div className="d-md-flex justify-content-between align-items-center">
              <div>
                <h2>Product Details</h2>
              </div>
              <div className="d-flex">
                <div>
                  {productDetailData?.getProductDetailsById?.data
                    ?.isFutureHarvest &&
                    productDetailData?.getProductDetailsById?.data
                      ?.futureHarvestStatus !== 'harvested' && (
                      <button
                        className="btn btn-outline-secondary sub_button"
                        onClick={() => {
                          setopenharvested(true);
                        }}
                      >
                        <>Mark As Harvested</>
                      </button>
                    )}
                </div>
                <div className="mx-5">
                  <button
                    className="btn btn-outline-secondary sub_button"
                    disabled={
                      isLoading ||
                      productDetailData?.getProductDetailsById?.data
                        ?.productStatus === 'pending' ||
                      productDetailData?.getProductDetailsById?.data
                        ?.productStatus === 'rejected'
                    }
                    onClick={() => updateProductStatusHandler(product?.status)}
                  >
                    {!isLoading ? (
                      <>
                        {product?.status
                          ? 'Unpublish Product'
                          : 'Publish Product'}
                      </>
                    ) : (
                      <>
                        <span
                          className="spinner-border spinner-border-sm loader-btn"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        <span className="sr-only"> Loading...</span>
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <Link href="/app/product" className="btn btn-dark mb-1">
                    Back
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Spinner show={isLoading || loading}>
        <div className="d-lg-flex pb-1">
          <div className="card col p-5 p-md-0">
            <div className="card-body ">
              <div className="row align-items-center">
                <div className="col-md-4 col-12">
                  <div className="text-center position-relative">
                    <span>
                      <img
                        src={product?.image ? product?.image : NO_IMAGE}
                        alt="product-image"
                        className="my-3 img-fluid mh200px"
                      />
                    </span>
                  </div>
                </div>
                <div className="col-md-8 col-12 flex-grow-1">
                  <h4 className="mt-3">
                    {product?.productName ? product?.productName : ''}
                  </h4>
                  {/* {
                    product?.description  &&
                  
                  <p>
                    {showAll
                      ? parse(product?.description)
                      : parse( product?.description.substring(0, 200))}{' '}
                    <span
                      className="cursor-pointer"
                      onClick={() => setShowAll(!showAll)}
                    >
                      {product?.description &&
                    product?.description?.length > 200 ? (
                        showAll ? (
                          <b> Show Less</b>
                        ) : (
                          <b>Show More</b>
                        )
                      ) : (
                        ''
                      )}
                    </span>
                  </p>
} */}
                  <h4 className="mt-3">
                    Price:{' '}
                    {product?.discountedPrice ? (
                      <del>$ {product?.unitPrice}</del>
                    ) : (
                      `$ ${product?.unitPrice}`
                    )}
                  </h4>

                  {product?.discountedPrice && (
                    <h4 className="mt-3">
                      Discounted Price: $ {product?.discountedPrice}
                    </h4>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* TABS */}
        <div className="card-details product_details">
          <ul className="nav nav-tabs nav-overflow header-tabs mt-1 cursor-pointer">
            <li className="nav-item active">
              <div
                className={`nav-link ${tab === 'details' && 'active'}`}
                aria-current="page"
                onClick={() => {
                  setTab('details');
                }}
              >
                Product Details
              </div>
            </li>
            <li className="nav-item">
              <div
                className={`nav-link ${tab === 'products' && 'active'}`}
                onClick={() => {
                  setTab('products');
                }}
              >
                Seller Details
              </div>
            </li>
          </ul>
          {tab == 'details' ? (
            <div className="ms-1 mt-5 px-4">
              <h5>Product Specification</h5>
               <p>{product?.description && parse(product?.description)||'M/A'}</p>
              <div className=" col-12 flex-grow-1">
                <h6 className="mt-3">
                  Listing Type:{' '}
                  {productDetailData?.getProductDetailsById?.data
                    ?.isFutureHarvest
                    ? 'Future Listing'
                    : 'Current Listing'}
                </h6>
                {productDetailData?.getProductDetailsById?.data
                  ?.isFutureHarvest && (
                  <>
                    <h6 className="mt-3">
                      Status:{' '}
                      {
                        productDetailData?.getProductDetailsById?.data
                          ?.futureHarvestStatus
                      }
                    </h6>

             
                    <h6 className="mt-3">
                      Ready Data Range:{' '}
                      {`${moment(
                        productDetailData?.getProductDetailsById?.data
                          ?.futureHarvestDateRange?.startDate
                      ).format('DD/MM/YYYY')} - ${moment(
                        productDetailData?.getProductDetailsById?.data
                          ?.futureHarvestDateRange?.endDate
                      ).format('DD/MM/YYYY')}` || 'N/A'}
                    </h6>
                  </>
                )}
              </div>
           
              <>
                <div className="row">
                  <div className=" col-md-5">
                    <h5 className="mt-5">Key Specifications</h5>
                    {Array.isArray(attributes) ? (
                      attributes?.map((data: Attribute, i: number) => (
                        <div className="d-flex w-100" key={i}>
                          <ul className="list-group rounded-0 w-100 w-md-50">
                            {data?.name && (
                              <li className="list-group-item list-group-item-secondary border-right-0">
                                {data.name}
                              </li>
                            )}
                          </ul>
                          <ul className="list-group rounded-0 w-100 w-md-50">
                            {data?.value && (
                              <li className="list-group-item border-left-0">
                                {data.value}
                              </li>
                            )}
                          </ul>
                        </div>
                      ))
                    ) : (
                      <>
                        <div>
                          <div className="d-flex w-100">
                            <ul className="list-group rounded-0 w-100 w-md-50">
                              {Object.keys(attributes || {}).map(
                                (key, index) => (
                                  <li
                                    key={index}
                                    className="list-group-item list-group-item-secondary border-right-0"
                                  >
                                    {getProductAttribute(key)}
                                  </li>
                                )
                              )}
                            </ul>
                            <ul className="list-group rounded-0 w-100 w-md-50">
                              {Object.entries(attributes || {}).map(
                                ([key, value], index) => {
                                  let displayValue = value;

                                  // Replace storageTypeId with its readable name
                                  if (
                                    key === 'storageTypeId' &&
                                    StorageData?.getStorageDetails?.data
                                  ) {
                                    const matched =
                                      StorageData.getStorageDetails?.data.find(
                                        (item: any) => item.id === value
                                      );
                                    displayValue = matched?.type || 'N/A';
                                  }

                                  return (
                                    <li
                                      key={index}
                                      className="list-group-item border-left-0"
                                    >
                                      {displayValue === '' ||
                                      displayValue === null
                                        ? 'N/A'
                                        : displayValue}
                                    </li>
                                  );
                                }
                              )}
                            </ul>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="col-1"></div>

                  {/* sample product details */}
                  {product?.sampleAvailability && (
                    <div className="col-5">
                      <h5 className="mt-5">Sample Product Details</h5>
                      <table className="table table-bordered product-details-table border-gray-400">
                        <tbody>
                          {productDetailsRow(
                            'Sample Price (Per Unit)',
                            product?.samplePricePerPiece
                              ? `$${product?.samplePricePerPiece}`
                              : 'N/A'
                          )}
                          {productDetailsRow(
                            'Maximum Order Quantity',
                            product?.sampleQuantityMax
                          )}
                          {productDetailsRow(
                            'Sample Unit',
                            product?.sampleUnit
                              ? capitalizeString(product?.sampleUnit)
                              : 'N/A'
                          )}
                          {productDetailsRow(
                            'Description',
                            product?.sampleDescription
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* reviews */}
                  <div className="col-7 col-md-5">
                    <h5 className="mt-5">Reviews</h5>
                    {sellerRating && sellerRating?.length > 0 ? (
                      <div
                        className="review_container custom_scrollbar"
                        style={{ maxHeight: '592px', overflowY: 'auto' }}
                      >
                        {sellerRating?.map((item, index) => (
                          <div
                            className={`row mb-2 ${
                              sellerRating?.length - 1 === index
                                ? ''
                                : 'review_details'
                            }`}
                            key={index}
                          >
                            {/* comment */}
                            <div className="d-flex justify-content-between mt-3">
                              <p className="overflow-auto overflow_break_word">
                                {item?.comment}
                              </p>
                            </div>

                            {/* details */}
                            <div className="d-flex mt-1">
                              <p>
                                By:
                                <span className="ms-1 review_info">
                                  {item?.buyerName}
                                </span>
                              </p>
                              <p className="mx-3">
                                Order ID:{' '}
                                <span className="ms-1 review_info">
                                  {item?.orderId}
                                </span>
                              </p>
                              <div className="d-flex">
                                <p>Rating </p>{' '}
                                <Star rating={item?.rating} maxRating={5} />
                              </div>
                            </div>

                            {/* image */}
                            <div className="d-flex gap-2 overflow-auto col-12 mt-1">
                              {item?.media &&
                                item?.media?.map(
                                  (item: any) =>
                                    item?.type === 'image' && (
                                      <img
                                        key={item?.id}
                                        src={item?.url}
                                        alt={item?.name || 'review_img'}
                                        height={100}
                                      />
                                    )
                                )}
                            </div>

                            {/* posted on */}
                            <div>
                              <p>
                                Posted On:{' '}
                                {item?.createdAt
                                  ? formatDate(item?.createdAt)
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      'No Reviews Found'
                    )}
                  </div>
                </div>
              </>
              <h5 className="mt-5">Product Rating</h5>
              <div className="col-auto mb-3">
                <Star rating={avgRatingValue || 0} maxRating={5} />
              </div>
            </div>
          ) : (
            <div>
              {/* <div className="row">
                <div className="col-12 ms-6 mt-4">
                  <h5>{product?.farmId}</h5>
                </div>
              </div> */}
              <div className="ms-1 mt-5 px-4">
                <h5>{product?.farmName}</h5>
                <div className="d-flex mt-5">
                  <table className="table table-bordered product-details-table border-gray-400">
                    <tbody>
                      {productDetailsRow(
                        'Email:',
                        seller?.email ? seller?.email : 'N/A'
                      )}
                      {productDetailsRow(
                        'Phone:',
                        seller?.phone ? seller?.phone : 'N/A'
                      )}
                      {productDetailsRow(
                        'Website:',
                        seller?.website ? seller?.website : 'N/A'
                      )}
                      {productDetailsRow(
                        'Address:',
                        sellerAddress ? formattedAddress(sellerAddress) : 'N/A'
                      )}
                    </tbody>
                  </table>
                </div>
                {/* <h5 className="mt-5">Seller Rating</h5>
                <div className="col-auto  pb-3">
                  <div>
                    <Star rating={seller?.rating || 0} maxRating={5} />
                  </div>
                </div> */}
              </div>
            </div>
          )}
          {openharvested && (
            <ConfirmationModal
              title="Update Harvest Status"
              subtitle="Are you sure you want to update the harvest status"
              btnName1="Yes"
              btnName2="No"
              onClose={() => setopenharvested(false)}
              loading={loading}
              successHandler={() => {
                // addBankHandler();
                updateHarvestStatusHandler();
              }}
            />
          )}
        </div>
      </Spinner>
    </>
  );
};

export default ProductDetailLayout;
