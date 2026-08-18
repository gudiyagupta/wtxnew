'use client';
import Star from '../../../../components/star/star';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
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
import ProductDetailLoader from 'apps/seller/components/loader/product-detail-loader';
import './product-transition.css';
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
  farmName?: string | null;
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

// Long free-text specs (health condition, special handling) are clamped to a short
// preview and expanded on demand so the card does not stretch endlessly.
const ExpandableSpecValue = ({ text }: { text: string }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = textRef.current;
    if (!node) return;

    // Only measure while collapsed - once expanded the text no longer overflows,
    // but the toggle must stay visible so it can be collapsed again.
    if (isExpanded) return;

    const checkClamped = () => {
      setIsClamped(node.scrollHeight - node.clientHeight > 1);
    };

    checkClamped();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(checkClamped);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text, isExpanded]);

  return (
    <span className="spec-value-expandable">
      <span
        ref={textRef}
        className={`spec-value spec-value-text${
          isExpanded ? '' : ' spec-value-clamped'
        }`}
      >
        {text}
      </span>
      {isClamped && (
        <button
          type="button"
          className="spec-value-toggle"
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? 'See Less' : 'See More'}
        </button>
      )}
    </span>
  );
};

const ProductDetailLayout = () => {
  const router = useRouter();
  const { productDetailsRow } = useProduct();
  const [tab, setTab] = useState('details');
  const [product, setProduct] = useState<Product>();
  const [currentSellerId, setCurrentSellerId] = useState<any>(() => Cookies.get('userId') || null);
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

  const [isLoading, setIsLoading] = useState<boolean>(true);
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

  const productMeta = productDetailData?.getProductDetailsById?.data;
  const isFutureListing = productMeta?.isFutureHarvest;
  const futureHarvestStatus = productMeta?.futureHarvestStatus;
  const harvestDateRange = productMeta?.futureHarvestDateRange;
  const productTypeLabel = isFutureListing ? 'Future Listing' : 'Current Listing';

  const formatCurrencyValue = (
    value: string | number | null | undefined
  ): string => {
    if (value === null || value === undefined || value === '') {
      return 'N/A';
    }
    return `$${value}`;
  };

  const formatAttributeValue = (key: string, value: any) => {
    if (
      key === 'storageTypeId' &&
      StorageData?.getStorageDetails?.data
    ) {
      const matched = StorageData.getStorageDetails?.data.find(
        (item: any) => item?.id === value
      );
      if (matched?.type) {
        return matched.type;
      }
    }
    if (value === '' || value === null || value === undefined) {
      return '-';
    }
    if (Array.isArray(value)) {
      return value.length ? value.join(', ') : '-';
    }
    if (typeof value === 'object') {
      return '-';
    }
    return value;
  };

  const shouldHideHsCodeField = (key: string, label: string, value: any) => {
    const normalizedKey = key?.toLowerCase?.();
    const normalizedLabel = label?.toLowerCase?.();
    const isHsCodeField =
      normalizedKey === 'hsncode' ||
      normalizedKey === 'hscode' ||
      normalizedLabel === 'hs code';

    if (!isHsCodeField) {
      return false;
    }

    return value === '' || value === null || value === undefined;
  };

  // These generic key-specification fields aren't used for Livestock listings
  // (they're always empty for that product type) — hide them instead of
  // showing a row of "N/A"s. Non-Livestock products are unaffected.
  const NON_LIVESTOCK_ATTRIBUTE_KEYS = [
    'brand',
    'cultivationType',
    'expiryDate',
    'manufacturerDate',
    'packing',
    'placeOfOrigin',
    'shelfLife',
    'sku',
    'variety',
    'storageTypeId',
    'value',
  ];

  const LIVESTOCK_ATTRIBUTE_LABELS: Record<string, string> = {
    averageWeightKg: 'Average Weight (Kg)',
    age: 'Age',
    ageUnit: 'Age Unit',
    gender: 'Gender',
    intendedUse: 'Intended Use',
    vaccinationStatus: 'Vaccination Status',
    lastVetCheckDate: 'Last Vet Check Date',
    healthConditionDescription: 'Health Condition Description',
    pickupWindow: 'Pickup Window',
    loadingFacilityAvailable: 'Loading Facility Available',
    holdingPenAvailable: 'Holding Pen Available',
    specialHandlingInstructions: 'Special Handling Instructions',
  };

  // Spec rows whose value is a long paragraph rather than a short value.
  const LONG_TEXT_SPEC_LABELS = new Set<string>([
    LIVESTOCK_ATTRIBUTE_LABELS.healthConditionDescription,
    LIVESTOCK_ATTRIBUTE_LABELS.specialHandlingInstructions,
  ]);

  // customAttributes is stored as a JSON string shaped like {"livestock": {...}}
  // for Livestock products — parse it into its own readable rows instead of
  // printing the raw JSON blob.
  const parseLivestockCustomAttributes = (raw: any) => {
    if (typeof raw !== 'string') return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed?.livestock && typeof parsed.livestock === 'object'
        ? parsed.livestock
        : null;
    } catch {
      return null;
    }
  };

  const formatLivestockAttributeValue = (key: string, value: any) => {
    if (
      value === '' ||
      value === null ||
      value === undefined ||
      value === 'null'
    ) {
      return '-';
    }
    if (key === 'loadingFacilityAvailable' || key === 'holdingPenAvailable') {
      return value ? 'Yes' : 'No';
    }
    if (key === 'intendedUse') {
      return Array.isArray(value) && value.length
        ? value.map((item) => capitalizeString(String(item))).join(', ')
        : '-';
    }
    if (key === 'pickupWindow' && value && typeof value === 'object') {
      const { startDate, endDate } = value;
      if (!startDate && !endDate) return '-';
      return `${startDate ? formatDate(startDate, 'MM/DD/YYYY') : '-'} - ${endDate ? formatDate(endDate, 'MM/DD/YYYY') : '-'
        }`;
    }
    if (key === 'lastVetCheckDate') {
      return formatDate(value, 'MM/DD/YYYY');
    }
    if (typeof value === 'string') {
      return capitalizeString(value);
    }
    return value;
  };

  const attributeSpecEntries = (() => {
    if (!attributes) {
      return [];
    }
    if (Array.isArray(attributes)) {
      return attributes
        .map((item) => ({
          key: item?.name || '',
          label: item?.name,
          value: formatAttributeValue(item?.name || '', item?.value),
          rawValue: item?.value,
        }))
        .filter(
          (entry) =>
            entry.label &&
            !shouldHideHsCodeField(entry.key, entry.label, entry.rawValue)
        )
        .map(({ label, value }) => ({
          label,
          value,
        }));
    }
    if (typeof attributes === 'object') {
      const attributeObject = attributes as Record<string, any>;
      const isLivestockProduct =
        String(attributeObject?.productType || '').trim().toLowerCase() ===
        'livestock';

      return Object.entries(attributeObject || {})
        .filter(
          ([key, value]) =>
            !shouldHideHsCodeField(key, getProductAttribute(key) || key, value)
        )
        .filter(
          ([key]) =>
            !(isLivestockProduct && NON_LIVESTOCK_ATTRIBUTE_KEYS.includes(key))
        )
        .flatMap(([key, value]) => {
          if (isLivestockProduct && key === 'customAttributes') {
            // Always show the full set of livestock fields for a Livestock
            // product, even if customAttributes is missing/unparsable —
            // each key just falls back to '-' rather than disappearing.
            const livestock = parseLivestockCustomAttributes(value) || {};
            return Object.keys(LIVESTOCK_ATTRIBUTE_LABELS).map(
              (livestockKey) => ({
                label: LIVESTOCK_ATTRIBUTE_LABELS[livestockKey],
                value: formatLivestockAttributeValue(
                  livestockKey,
                  livestock[livestockKey]
                ),
              })
            );
          }
          const label = getProductAttribute(key) || key;
          return [
            {
              label,
              value: formatAttributeValue(key, value),
            },
          ];
        });
    }
    return [];
  })();

  const basePriceDisplay = formatCurrencyValue(product?.unitPrice);
  const discountedPriceDisplay = formatCurrencyValue(product?.discountedPrice);

  const readyDateRangeLabel =
    isFutureListing &&
      harvestDateRange?.startDate &&
      harvestDateRange?.endDate
      ? `${moment(harvestDateRange.startDate).format('DD/MM/YYYY')} - ${moment(
        harvestDateRange.endDate
      ).format('DD/MM/YYYY')}`
      : null;

  const metaSpecEntries = [
    {
      label: 'Listing Type',
      value: productTypeLabel,
    },
    ...(isFutureListing && futureHarvestStatus
      ? [
        {
          label: 'Status',
          value: futureHarvestStatus,
        },
      ]
      : []),
    ...(readyDateRangeLabel
      ? [
        {
          label: 'Ready Date Range',
          value: readyDateRangeLabel,
        },
      ]
      : []),
  ];

  const combinedSpecEntries = [...attributeSpecEntries, ...metaSpecEntries];

  const reviewsDisplayText =
    sellerRating && sellerRating.length > 0
      ? `${sellerRating.length} review${sellerRating.length > 1 ? 's' : ''}`
      : 'No review found';

  const ratingValue = avgRatingValue || 0;
  const farmName = seller?.farmName || product?.farmName || 'N/A';
  const sellerDisplayName = seller?.name || 'Seller Details';

  useEffect(() => {
    if (productDetailData || productReviewsData || getSellerData) {
      fetchProduct();
    } else if (!loading && currentSellerId && Id) {
      setIsLoading(false);
    }
  }, [productDetailData, productReviewsData, getSellerData, loading, currentSellerId, Id]);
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
        seller_res?.getSellerDetailsForProduct?.data?.farmAddress ?? ''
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

  if (loading) {
    return <ProductDetailLoader />;
  }

  return (
    <div className="pdp-transition-container">
      <div className="product-detail-header-container pt-4 pdp-title-reveal">
        <div className="product-detail-header d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <Link href="/app/product" className="product-back-link">
              <span className="back-arrow">&#8592;</span>
            </Link>
            <h2 className="mb-0">Product Details</h2>
          </div>
        </div>
      </div>
      {(isLoading || loading) ? (
        <div className="product-detail-body px-5 pb-5">
          {/* Summary card skeleton */}
          <div className="product-summary-card mt-4">
            <div className="d-flex flex-column flex-lg-row align-items-center gap-4">
              <span className="pd-skeleton pd-skeleton-img" />
              <div className="flex-grow-1 d-flex flex-column gap-3">
                <span className="pd-skeleton pd-skeleton-title" />
                <span className="pd-skeleton pd-skeleton-price" />
                <span className="pd-skeleton pd-skeleton-meta" />
                <span className="pd-skeleton pd-skeleton-meta" style={{ width: '20%' }} />
              </div>
              <div className="summary-card-actions d-flex flex-column align-items-end gap-2">
                <span className="pd-skeleton pd-skeleton-btn" />
              </div>
            </div>
          </div>
          {/* Tabs skeleton */}
          <div className="card-details product_details mt-4">
            <div className="details-tab-wrapper">
              <div className="d-flex gap-4 pb-2" style={{ borderBottom: '1px solid #dee2e6' }}>
                <span className="pd-skeleton pd-skeleton-tab" style={{ width: '110px' }} />
                <span className="pd-skeleton pd-skeleton-tab" style={{ width: '100px' }} />
              </div>
            </div>
            {/* Details content skeleton */}
            <div className="details-content mt-3">
              <div className="description-block mt-4">
                <span className="pd-skeleton pd-skeleton-section-title" />
                <span className="pd-skeleton" style={{ height: '13px', width: '90%', borderRadius: '4px', marginBottom: '8px' }} />
                <span className="pd-skeleton" style={{ height: '13px', width: '75%', borderRadius: '4px' }} />
              </div>
              <div className="details-table mt-4">
                <span className="pd-skeleton pd-skeleton-section-title" />
                <div className="details-table-columns mt-3">
                  <div className="details-column">
                    <span className="pd-skeleton pd-skeleton-section-title" style={{ width: '50%' }} />
                    <div className="spec-list">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div className="spec-row" key={i}>
                          <span className="pd-skeleton pd-skeleton-spec-label" />
                          <span className="pd-skeleton pd-skeleton-spec-value" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="details-column">
                    <span className="pd-skeleton pd-skeleton-section-title" style={{ width: '55%' }} />
                    <div className="spec-list">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div className="spec-row" key={i}>
                          <span className="pd-skeleton pd-skeleton-spec-label" />
                          <span className="pd-skeleton pd-skeleton-spec-value" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="product-detail-body px-5 pb-5 product-detail-content-enter">
          <div className="product-summary-card mt-4 pdp-info-reveal">
            <div className="d-flex flex-column flex-lg-row align-items-center gap-4">
              <div className="product-summary-image-wrapper">
                <img
                  src={product?.image ? product?.image : NO_IMAGE}
                  alt="product-image"
                  className="img-fluid h-100 w-100"
                />
              </div>
              <div className="flex-grow-1">
                <h3 className="product-summary-title">
                  {product?.productName || ''}
                </h3>
                <div className="product-summary-pricing mt-2">

                  {product?.discountedPrice ? (
                    <div className="d-flex align-items-center gap-2 discounted-price-line">
                      <span className="price-label">Discounted Price:</span>
                      <span className="discounted-price-value">
                        {discountedPriceDisplay}
                      </span>
                      <span className="original-price-value">
                        {basePriceDisplay}
                      </span>
                    </div>
                  ) : (
                    <div className="d-flex align-items-center gap-2">
                      <span className="price-label">Price:</span>
                      <span className="price-value">{basePriceDisplay}</span>
                    </div>
                  )}
                </div>
                <div className="product-summary-meta mt-3">
                  <p className="mb-1">
                    Product Type: <strong>{productTypeLabel}</strong>
                  </p>
                  {isFutureListing && futureHarvestStatus && (
                    <p className="mb-1">
                      Status: <strong>{futureHarvestStatus}</strong>
                    </p>
                  )}
                  {readyDateRangeLabel && (
                    <p className="mb-0">
                      Ready Date Range: <strong>{readyDateRangeLabel}</strong>
                    </p>
                  )}
                </div>
              </div>
              <div className="summary-card-actions d-flex flex-column align-items-end gap-2">
                {isFutureListing &&
                  futureHarvestStatus !== 'harvested' && (
                    <button
                      className="btn btn-outline-secondary sub_button summary-action-button"
                      onClick={() => {
                        setopenharvested(true);
                      }}
                    >
                      Mark As Harvested
                    </button>
                  )}
                <button
                  style={{
                    backgroundColor: "#183B59",
                    color: "white",
                    height: "41px",
                    borderRadius: "10px",
                    padding: "7px 14px",
                    width: "170px"
                  }}
                  disabled={
                    isLoading ||
                    productMeta?.productStatus === 'pending' ||
                    productMeta?.productStatus === 'rejected'
                  }
                  onClick={() => updateProductStatusHandler(product?.status)}
                >
                  {!isLoading ? (
                    product?.status ? (
                      'Unpublish Product'
                    ) : (
                      'Publish Product'
                    )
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
            </div>
          </div>
          <div className="card-details product_details mt-4 pdp-section-reveal">
            <div className="details-tab-wrapper">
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
            </div>
            {tab == 'details' ? (
              <div className="details-content">
                <div className="description-block mt-4">
                  <h5>Product Description</h5>
                  <p className="description-text">
                    {product?.description
                      ? parse(product?.description)
                      : 'No description available'}
                  </p>
                </div>
                <div className="details-table mt-4">
                  <div className="details-table-header">
                    <h5 className="mb-0">Product Details</h5>
                  </div>
                  <div className="details-table-columns mt-3">
                    <div className="details-column">
                      <div className="column-header">Key Specifications</div>
                      <div className="spec-list">
                        {combinedSpecEntries.length ? (
                          combinedSpecEntries.map((attr, index) => {
                            const isLongText =
                              LONG_TEXT_SPEC_LABELS.has(String(attr.label)) &&
                              typeof attr.value === 'string' &&
                              attr.value !== '-';

                            return (
                              <div
                                className={`spec-row${isLongText ? ' spec-row-long-text' : ''}`}
                                key={index}
                              >
                                <span className="spec-label">{attr.label}</span>
                                {isLongText ? (
                                  <ExpandableSpecValue text={attr.value as string} />
                                ) : (
                                  <span className="spec-value">{attr.value}</span>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <p className="no-specs">No specifications available</p>
                        )}
                      </div>
                    </div>
                    <div className="details-column sample-column">
                      <div className="column-header">Sample Product Details</div>
                      {product?.sampleAvailability ? (
                        <table className="table table-borderless product-details-table sample-details-table mb-0">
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
                      ) : (
                        <p className="no-specs">No sample information available</p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="reviews-panel mt-4">
                  <h5>Reviews</h5>
                  <div className="spec-list">
                    <div className="spec-row">
                      <span className="spec-label">Reviews</span>
                      <span className="spec-value">{reviewsDisplayText}</span>
                    </div>
                    <div className="spec-row spec-row-rating">
                      <span className="spec-label">Product Rating</span>
                      <span className="spec-value">
                        <Star rating={ratingValue} maxRating={5} allowHalf />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="seller-details-panel mt-4 px-4 pb-4">
                <h5>{farmName}</h5>
                <div className="d-flex mt-4">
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
                        sellerAddress
                          ? formattedAddress(sellerAddress)
                          : 'N/A'
                      )}
                    </tbody>
                  </table>
                </div>
                <h5 className="mt-4">{sellerDisplayName}</h5>
                <div className="d-flex mt-4">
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
                        sellerAddress
                          ? formattedAddress(seller?.address)
                          : 'N/A'
                      )}
                    </tbody>
                  </table>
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
                  updateHarvestStatusHandler();
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailLayout;
