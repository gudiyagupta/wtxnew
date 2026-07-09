/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-case-declarations */
'use client';
// third party
import React from 'react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import { formatUnit } from '@wtx/helper';
import { useQuery } from '@apollo/client';
import Modal from 'react-bootstrap/Modal';
import { v4 as uuidv4 } from 'uuid';
import { PaginatorPageChangeEvent } from 'primereact/paginator';
import toast from 'react-hot-toast';
// Static imports
import MoreProducts from './MoreProducts';
import Counter from '../../../../components/cartCounter/cartCounter';
import Star from '../../../../components/star/star';
import NoDataFound from '../../../../components/no-data-found';
import ProductDetailLoader from 'apps/buyer/components/loader/product-detail-loader';
import AuthModal from 'apps/buyer/components/integrityTracker/authModal';
import useProduct from '../useProduct';
import SampleProduct from './SampleProduct';
import LivestockDetailsCard, {
  isLivestockProductType,
} from './LivestockDetailsCard';
import parse from 'html-react-parser';
// API
import { GET_PRODUCT } from '../../../../graphql/queries';
// css
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import 'primereact/resources/primereact.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_REQUEST_FOR_QUATATION } from 'apps/buyer/constants/mix_panel_constant';
import Cookies from 'js-cookie';
import HarvestTimer from 'apps/buyer/components/timer/harvest-timer';
import { NO_IMAGE_AVAILABLE_ICON } from 'apps/buyer/assets';
import AlbyData from 'apps/buyer/components/alby/alby';
import { formattedAddress, slugify } from 'apps/buyer/utils/functions';
import '../styles.css';
import './product-transition.css';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import verifiedFarmBadge from '../../../../assets/verified_farm_badge.svg';

interface Props {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function Id(props: Props) {
  const router = useRouter();
  const id = props?.params?.id;

  const { attributeArray } = useProduct();
  const [reviewImage, setReviewImage] = useState('');
  const [buyerToken, setBuyerToken] = useState('');
  const [reviewType, setReviewType] = useState('all');
  const [requestType, setRequestType] = useState<'quotation' | 'sample'>(
    'quotation'
  );
  const [itemTotal, setItemTotal] = useState(0);
  const [subTotal, setSubTotal] = useState(0);
  const [openAuthModal, setOpenAuthModal] = useState(false);
  const [buyerId, setBuyerId] = useState('');
  const [count, setCount] = useState(1);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const { convertPrice } = useConvertedPrice();

  // api - get product details
  const { data, loading, error } = useQuery(GET_PRODUCT, {
    variables: { getProductId: id },
    skip: !id,
    errorPolicy: 'all',
  });

  const product = data?.getProduct?.data;
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const getBuyerID = () => {
    const userID = Cookies.get('accessToken') || '';
    const buyerId = Cookies.get('userId') || '';
    setBuyerToken(userID);
    setBuyerId(buyerId);
  };
  const handleShow = (image: string) => {
    setShow(true);
    setReviewImage(image);
  };


  const handleRequest = (mode: 'quotation' | 'sample') => {
    if (!buyerToken) {
      const tempVisitorId = uuidv4();
      sessionStorage.setItem('visitorTempId', tempVisitorId);
      sessionStorage.setItem('redirectPath', window.location.pathname);
      document.cookie = `visitorTempId=${tempVisitorId}; path=/`;
      setOpenAuthModal(true);
      return;
    }

    if (mode === 'sample' && !product?.sampleAvailability) {
      toast.error('Sample not available for this product');
      return;
    }

    if (count < product?.minQuantity) {
      toast.error('Please add quantity greater than minimum order quantity');
      return;
    }

    
    trackMixpanelEvent(BUYER_PRODUCT_REQUEST_FOR_QUATATION, {
      product_id: id,
      request_type: mode,
    });

    localStorage.setItem('itemUnit', String(count));
    router.push(`/product/${id}/request-for-quotation`);
  };

  const handleChat = () => {
    if (!buyerToken) {
      const tempVisitorId = uuidv4();
      sessionStorage.setItem('visitorTempId', tempVisitorId);
      sessionStorage.setItem('redirectPath', window.location.pathname);
      document.cookie = `visitorTempId=${tempVisitorId}; path=/`;
      setOpenAuthModal(true);
      return;
    }

    const productDetails = {
      productId: id,
      productName: product?.name || '',
      productPrice: product?.discountedPrice || product?.unitPrice || '',
      productMinQuantity: product?.minQuantity || 1,
      productImage: product?.image || product?.images?.[0]?.url || '',
      sellerId: product?.sellerId || '',
      sellerName:
        product?.seller?.step1Data?.registeredBusinessName ||
        product?.seller?.fullName ||
        '',
      sellerImage: product?.seller?.image || '',
      timestamp: Date.now(),
    };

    localStorage.setItem('productDetails', JSON.stringify(productDetails));
    router.push('/app/message');
  };

  const mainImage =
    product?.image || product?.images?.[0]?.url || NO_IMAGE_AVAILABLE_ICON;
  const galleryImages = (product?.images || []).filter(
    (item: any) => item?.url && item.url !== mainImage
  );

  const getAttributeValue = (data: any) => {
    if (!data) return 'N/A';
    return product?.attributes?.[`${data.key}`] || 'N/A';
  };

  const attributeRows =
    attributeArray
      ?.filter(
        (item: any) => !['Category', 'Sub Category'].includes(item?.name)
      )
      ?.reduce((acc: any[], curr: any, index: number) => {
        if (index % 2 === 0) acc.push([curr]);
        else acc[acc.length - 1].push(curr);
        return acc;
      }, []) || [];

  const isLivestockProduct = isLivestockProductType(product);

  const onPageChange = (event: PaginatorPageChangeEvent) => {
    setFirst(event.first);
    setRows(event.rows);
  };

  useEffect(() => {
    getBuyerID();
  }, []);

  useEffect(() => {
    if (requestType === 'sample' && !product?.sampleAvailability) {
      setRequestType('quotation');
    }
  }, [product?.sampleAvailability, requestType]);

  const fetchCount = (option: string, rawData: boolean) => {
    switch (option) {
      case 'media':
        const list = product?.feedbacks?.filter(
          (item: any) => item?.media?.length
        );
        return rawData ? list : list?.length;
      case '5':
        const list1 = product?.feedbacks?.filter(
          (item: any) => item?.rating === 5
        );
        return rawData ? list1 : list1?.length;
      case '4':
        const list2 = product?.feedbacks?.filter(
          (item: any) => item?.rating === 4
        );
        return rawData ? list2 : list2?.length;
      default:
        return rawData ? product?.feedbacks : 0;
    }
  };

  const initialValue = 0;
  const ProdcutReviewData = product?.feedbacks?.map(
    (item: any) => item?.rating
  );
  const AverageRating = ProdcutReviewData?.reduce(
    (accumulator: any, currentValue: any) => accumulator + currentValue,
    initialValue
  );
  const FinalAverage = Math.round(AverageRating / product?.feedbacks?.length);

  useEffect(() => {
    if (product?.minQuantity) {
      const price = product?.discountedPrice
        ? product?.discountedPrice
        : product?.unitPrice;
      setCount(product?.minQuantity);
      localStorage.setItem('itemUnit', product?.minQuantity);
      setItemTotal(price * product?.minQuantity);
    }
  }, [product]);

  // Only re-calculate when the user manually changes count — NOT when product loads.
  // product is intentionally excluded from deps to prevent overwriting the value set above.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!product) return;
    const price = product?.discountedPrice
      ? product?.discountedPrice
      : product?.unitPrice;
    setItemTotal(count * price);
  }, [count]);

  const reviews = fetchCount(reviewType, true) || [];
  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 2);
  const showMoreReviews = reviews.length > 2 && !showAllReviews;
  const showLessReviews = reviews.length > 2 && showAllReviews;

  const rawSellerAddress =
    product?.seller?.address ||
    product?.seller?.step1Data?.addresses ||
    product?.seller?.step1Data?.address;

  const sellerAddressText = (() => {
    if (!rawSellerAddress) return 'N/A';
    if (Array.isArray(rawSellerAddress)) {
      const formatted = rawSellerAddress
        .map((addr: any) => {
          if (typeof addr === 'string') {
            try {
              return formattedAddress(JSON.parse(addr));
            } catch {
              return addr;
            }
          }
          return formattedAddress(addr);
        })
        .filter(Boolean)
        .join(' · ');
      return formatted || 'N/A';
    }
    if (typeof rawSellerAddress === 'string') {
      try {
        return formattedAddress(JSON.parse(rawSellerAddress));
      } catch {
        return rawSellerAddress;
      }
    }
    return formattedAddress(rawSellerAddress);
  })();

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL_SELLER || '';
  const storefrontUrl = product?.seller?.step1Data?.registeredBusinessName
    ? `${baseUrl}/seller-storefront/${slugify(
        product.seller.step1Data.registeredBusinessName
      )}?userType=SELLER`
    : '';

  useEffect(() => {
    const baseTitle = 'World TradeX';
    document.title = product?.name
      ? `${product.name} | ${baseTitle}`
      : `Product | ${baseTitle}`;
  }, [product?.name]);

  if (!loading && (!product || error)) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          padding: '48px 24px',
          textAlign: 'center',
        }}
      >
        <svg
          width="160"
          height="160"
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ marginBottom: '24px', opacity: 0.85 }}
        >
          <circle
            cx="80"
            cy="80"
            r="78"
            fill="#F5F5F5"
            stroke="#E0E0E0"
            strokeWidth="2"
          />
          <rect
            x="42"
            y="50"
            width="76"
            height="68"
            rx="8"
            fill="#E8E8E8"
            stroke="#BDBDBD"
            strokeWidth="2"
          />
          <rect x="55" y="65" width="50" height="6" rx="3" fill="#BDBDBD" />
          <rect x="55" y="78" width="36" height="6" rx="3" fill="#BDBDBD" />
          <rect x="55" y="91" width="44" height="6" rx="3" fill="#BDBDBD" />
          <circle
            cx="118"
            cy="118"
            r="24"
            fill="#fff"
            stroke="#E0E0E0"
            strokeWidth="2"
          />
          <line
            x1="109"
            y1="109"
            x2="127"
            y2="127"
            stroke="#BDBDBD"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="127"
            y1="109"
            x2="109"
            y2="127"
            stroke="#BDBDBD"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <h2
          style={{
            fontSize: '24px',
            fontWeight: 700,
            color: '#1a1a1a',
            marginBottom: '12px',
          }}
        >
          Product Not Found
        </h2>
        <p
          style={{
            fontSize: '15px',
            color: '#6b7280',
            marginBottom: '28px',
            maxWidth: '380px',
          }}
        >
          The product you&apos;re looking for is unavailable or may have been
          removed. Please check the link or browse other products.
        </p>
        <button
          onClick={() => router.back()}
          style={{
            background: '#111827',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 28px',
            fontSize: '15px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Go Back
        </button>
      </div>
    );
  }

  if (loading) {
    return <ProductDetailLoader productId={id} />;
  }

  return (
    <>
      <div className="pdp-transition-container container max-width-none mt-16 mt-md-15 px-10">
        {/* Cinematic backdrop blur that fades out on entry */}
        <div className="pdp-transition-backdrop" />

        <div
          className="d-flex flex-wrap align-items-center gap-3 mb-5 pb-3 pdp-title-reveal"
          style={{ borderBottom: '1px solid #e1e3e6', marginBottom: '10px' }}
        >
          <h3 className="mb-0">{product?.name || 'N/A'}</h3>
        </div>

        <div className="row g-4">
          {/* ── Left column: images ── */}
          <div className="col-lg-5 col-md-6 order-lg-2">
            <div className="product-media">
              <div
                className="product-media-main pdp-image-morph"
                style={{ viewTransitionName: 'product-hero' } as React.CSSProperties}
              >
                {mainImage ? (
                  <Image
                    src={mainImage}
                    alt="product_main"
                    width={600}
                    height={600}
                    priority
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    onError={(e: any) => {
                      e.target.src = NO_IMAGE_AVAILABLE_ICON;
                      e.target.onerror = null;
                    }}
                  />
                ) : (
                  <div className="product-media-empty">No media available</div>
                )}
              </div>

              {product?.isFutureHarvest && (
                <div className="mt-3">
                  <HarvestTimer
                    productype="main"
                    futureHarvestStatus={product?.futureHarvestStatus}
                    endTime={product?.futureHarvestDateRange?.endDate}
                    startTime={product?.futureHarvestDateRange?.startDate}
                  />
                </div>
              )}

              {!!galleryImages?.length && (
                <div className="product-media-grid pdp-gallery-morph">
                  {galleryImages.slice(0, 4).map((item: any, index: number) => (
                    <div
                      className="product-media-thumb"
                      key={item?.url || index}
                    >
                      <Image
                        src={item?.url || NO_IMAGE_AVAILABLE_ICON}
                        alt="product_media"
                        width={300}
                        height={300}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                        onError={(e: any) => {
                          e.target.src = NO_IMAGE_AVAILABLE_ICON;
                          e.target.onerror = null;
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Right column: info + quotation ── */}
          <div className="col-lg-7 col-md-6 order-lg-1 pdp-content-reveal">
            <div className="d-flex flex-wrap gap-2 mb-3">
              {product?.productCategory?.name && (
                <span className="badge bg-light text-dark px-3 py-2">
                  {product?.productCategory?.name}
                </span>
              )}
              {product?.productSubCategory?.name && (
                <span className="badge bg-light text-dark px-3 py-2">
                  {product?.productSubCategory?.name}
                </span>
              )}
            </div>

            {/* Product Info Card */}
            <div className="product-info-card pdp-info-reveal">
              {product?.discountedPrice && (
                <div className="ribbon-wrapper">
                  <div className="ribbon-discount">Discounted</div>
                </div>
              )}

              <div className="info-grid">
                <div className="info-column min-order-col">
                  <span className="info-label" spellCheck={false}>
                    Min. order
                  </span>
                  <span className="info-value">
                    {product?.minQuantity || '5'} {product?.unitType || 'Ton'}
                  </span>
                </div>

                <div className="vertical-line"></div>

                <div className="info-column pickup-col">
                  <span className="info-label">Ready to pickups</span>
                  <span className="info-value">
                    {product?.pickupWindow ? `${product.pickupWindow} Days` : '-'}
                  </span>
                </div>

                <div className="price-container">
                  {product?.discountedPrice && (
                    <span className="old-price-text">
                      <span>
                        <span style={{ textDecoration: 'line-through' }}>
                          {convertPrice(product?.unitPrice || '400')}
                        </span>{' '}
                        {formatUnit(product?.unitType) || 'Ton'}
                      </span>
                    </span>
                  )}
                  <div className="current-price-wrapper">
                    <span className="price-main">
                      {convertPrice(
                        product?.discountedPrice || product?.unitPrice || '300'
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quotation / Sample Card */}
            <div className="quotation-card pdp-quotation-reveal">
              <div className="quotation-tabs-row">
                <div className="quotation-tabs">
                  <button
                    className={`tab-btn ${
                      requestType === 'quotation' ? 'active' : ''
                    }`}
                    onClick={() => setRequestType('quotation')}
                  >
                    Request a Quotation
                  </button>

                  {product?.sampleAvailability && (
                    <button
                      className={`tab-btn ${
                        requestType === 'sample' ? 'active' : ''
                      }`}
                      onClick={() => setRequestType('sample')}
                    >
                      Request for Sample
                    </button>
                  )}
                </div>
              </div>

              {requestType === 'sample' && product?.sampleAvailability ? (
                <SampleProduct productData={product} onChat={handleChat} />
              ) : (
                <div className="quotation-body">
                  <div className="quotation-body-inner">
                    <div className="quantity-block">
                      <span className="label">Quantity</span>
                      <Counter
                        count={count}
                        setCount={(value) => {
                          if (value === '') {
                            setCount(product?.minQuantity ?? 1);
                            return;
                          }
                          setCount(Number(value));
                        }}
                        minQuantity={product?.minQuantity}
                        maxQuantity={9999999}
                        unitType={product?.unitType}
                      />
                    </div>

                    <div className="price-block">
                      <div>
                        <div className="small">Item subtotal</div>
                        <div className="value">{convertPrice(itemTotal)}</div>
                      </div>

                      <div className="divider" />

                      <div>
                        <div className="small">Subtotal</div>
                        <div className="value">
                          {convertPrice(itemTotal + subTotal)}
                        </div>
                      </div>
                    </div>

                    <div className="ask-btn-group">
                      <button
                        className="ask-btn"
                        onClick={() => handleRequest(requestType)}
                      >
                        {requestType === 'sample'
                          ? 'Request Sample'
                          : 'Ask Quotation'}
                      </button>
                      <div className="quotation-chat-slot quotation-chat-parent">
                        <button
                          className="btn btn-outline-primary quotation-chat-btn"
                          onClick={handleChat}
                        >
                          <i className="bi bi-chat-dots me-2"></i>
                          Chat Now
                        </button>
                      </div>
                    </div>
                  </div>

                  <p
                    style={{
                      textAlign: 'right',
                      paddingRight: '15px',
                      paddingTop: '5px',
                    }}
                  >
                    To be negotiated
                  </p>
                </div>
              )}
            </div>

            {/* Product Details */}
            <section className="mt-4 pdp-section-reveal">
              <div
                className="card border rounded-3 p-3 w-100"
                style={{ maxWidth: '100%' }}
              >
                <h4 className="mb-3">Product Details</h4>
                <div className="mb-3">
                  {product?.description && (
                    <p className="mb-0">{parse(product?.description)}</p>
                  )}
                </div>
                {!isLivestockProduct && (
                  <hr
                    style={{ border: '0.5px solid lightgrey', margin: '0px' }}
                  />
                )}
                {isLivestockProduct ? (
                  <LivestockDetailsCard product={product} />
                ) : (
                  <div className="quotation-card">
                    <div className="table-responsive">
                      <table className="quotation-table">
                        <tbody>
                          {attributeRows?.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                              {row.map((data: any, idx: any) => (
                                <React.Fragment key={idx}>
                                  <td
                                    className={`attr-name ${
                                      idx === 1 ? 'divider-left' : ''
                                    }`}
                                  >
                                    {data?.name}
                                  </td>
                                  <td className="attr-value">
                                    {getAttributeValue(data)}
                                  </td>
                                </React.Fragment>
                              ))}
                              {row.length === 1 && (
                                <>
                                  <td className="attr-name divider-left"></td>
                                  <td className="attr-value"></td>
                                </>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Farm & Seller Info */}
            <div className="mt-4">
              <div
                className="card border rounded-3 shadow-sm w-100 farm-seller-info-card"
                style={{ maxWidth: '100%' }}
              >
                <div className="card-header bg-white py-3 border-bottom-0 d-flex justify-content-between align-items-center">
                  <h5 className="mb-0 fw-bold text-dark opacity-75">
                    Farm & Seller Info
                  </h5>
                  {storefrontUrl && (
                    <a
                      href={storefrontUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-dark btn-sm px-3"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      View Storefront
                    </a>
                  )}
                </div>

                <div className="border-top mx-3"></div>

                <div className="card-body px-4 py-3">
                  {buyerToken ? (
                    <>
                      {/* Farm Detail */}
                      <div className="mb-4">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <h6 className="fw-bold mb-0">Farm Detail</h6>
                          {product?.wtxApprovedFarm && (
                            <Image
                              src={verifiedFarmBadge}
                              alt="Verified Farm"
                              width={24}
                              height={24}
                              style={{ height: '24px', width: 'auto' }}
                            />
                          )}
                        </div>
                        <div className="text-dark mb-1">
                          {product?.farm?.farmName || 'N/A'}
                        </div>
                        {(product?.farm?.location?.addressLine1 ||
                          product?.farm?.location?.city ||
                          product?.farm?.location?.state ||
                          product?.farm?.location?.country ||
                          product?.farm?.location?.zipCode) && (
                          <div className="text-secondary small">
                            {[
                              product?.farm?.location?.addressLine1,
                              product?.farm?.location?.city,
                              product?.farm?.location?.state,
                              product?.farm?.location?.country,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                            {product?.farm?.location?.zipCode &&
                              ` — ${product.farm.location.zipCode}`}
                          </div>
                        )}
                        {(product?.seller?.step2Data?.businessPhoneNumber ||
                          product?.seller?.step2Data?.businessEmailId) && (
                          <div className="text-secondary small">
                            {[
                              product?.seller?.step2Data?.businessPhoneNumber,
                              product?.seller?.step2Data?.businessEmailId,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </div>
                        )}
                      </div>

                      <hr className="my-3" />

                      {/* Seller Detail */}
                      <div className="d-flex justify-content-between align-items-start mb-4">
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <h6 className="fw-bold mb-0">Seller Detail</h6>
                            <div className="verified-badge-wrapper">
                              <div className="shield-container">
                                <svg viewBox="0 0 24 24" className="shield-svg">
                                  <path
                                    d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"
                                    fill="black"
                                  />
                                  <path
                                    d="M9 12l2 2 4-4"
                                    fill="none"
                                    stroke="#26c976"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </div>
                              <div className="verified-pill">
                                Verified Profile
                              </div>
                            </div>
                          </div>
                          {(product?.seller?.step1Data
                            ?.registeredBusinessName ||
                            product?.seller?.fullName) && (
                            <div className="text-dark mb-1">
                              {product?.seller?.step1Data
                                ?.registeredBusinessName ||
                                product?.seller?.fullName}
                            </div>
                          )}
                          {sellerAddressText && sellerAddressText !== 'N/A' && (
                            <div className="text-secondary small">
                              {sellerAddressText}
                            </div>
                          )}
                          {(product?.seller?.step2Data?.businessPhoneNumber ||
                            product?.seller?.step2Data?.businessEmailId) && (
                            <div className="text-secondary small">
                              {[
                                product?.seller?.step2Data?.businessPhoneNumber,
                                product?.seller?.step2Data?.businessEmailId,
                              ]
                                .filter(Boolean)
                                .join(', ')}
                            </div>
                          )}
                          {product?.seller?.step2Data?.website && (
                            <div className="text-secondary small">
                              {product?.seller?.step2Data?.website}
                            </div>
                          )}
                        </div>

                        {/* Seller Image */}
                        <div
                          className="seller-initial-box"
                          style={{ overflow: 'hidden', padding: 0 }}
                        >
                          {product?.seller?.image ? (
                            <Image
                              src={product.seller.image}
                              alt="Seller"
                              width={48}
                              height={48}
                              style={{
                                objectFit: 'cover',
                                width: '100%',
                                height: '100%',
                              }}
                            />
                          ) : (
                            (
                              product?.seller?.fullName?.[0] || 'P'
                            ).toUpperCase()
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-muted mb-0">
                      Please sign in to view seller details.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Full-width sections below the two columns ── */}
        <div className="review-section-container">
          <div className="review-card-main">
            {/* Header */}
            <div className="review-header">
              <h4 className="rating-title">
                Product Rating: {FinalAverage ? FinalAverage : 'Not Rated'}/5
              </h4>
            </div>

            {/* Filter Tabs */}
            <div className="review-tabs">
              <button
                className={`tab-item ${reviewType === 'all' ? 'active' : ''}`}
                onClick={() => setReviewType('all')}
              >
                All
              </button>
              <button
                className={`tab-item ${reviewType === 'media' ? 'active' : ''}`}
                onClick={() => setReviewType('media')}
              >
                With photos/videos ({fetchCount('media', false)})
              </button>
              <button
                className={`tab-item ${reviewType === '5' ? 'active' : ''}`}
                onClick={() => setReviewType('5')}
              >
                5 stars ({fetchCount('5', false)})
              </button>
              <button
                className={`tab-item ${reviewType === '4' ? 'active' : ''}`}
                onClick={() => setReviewType('4')}
              >
                4 stars ({fetchCount('4', false)})
              </button>
            </div>

            {/* Review Body */}
            <div className="review-content-body">
              {reviews.length > 0 ? (
                visibleReviews.map((item: any) => (
                  <div className="individual-review" key={item?.buyerId}>
                    <h6 className="reviewer-name">
                      {item?.buyer?.fullName || 'Person name'}
                    </h6>

                    <div className="rating-row">
                      <div className="stars-wrapper">
                        <Star rating={item?.rating} maxRating={5} allowHalf />
                      </div>
                      <span className="rating-number">
                        {item?.rating || '4.7'} Stars
                      </span>
                    </div>

                    <p className="review-text">{item?.comment}</p>

                    <div className="review-media-grid">
                      {item?.media?.map((img: any) => (
                        <Image
                          key={img.url}
                          src={img.url}
                          className="review-img"
                          width={120}
                          height={120}
                          style={{ objectFit: 'cover', cursor: 'pointer' }}
                          onClick={() => handleShow(img.url)}
                          alt="Product"
                        />
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <NoDataFound message="No reviews found." />
              )}

              {showMoreReviews && (
                <div className="text-end">
                  <button
                    type="button"
                    className="btn btn-link p-0"
                    onClick={() => setShowAllReviews(true)}
                  >
                    See more
                  </button>
                </div>
              )}
              {showLessReviews && (
                <div className="text-end">
                  <button
                    type="button"
                    className="btn btn-link p-0"
                    onClick={() => setShowAllReviews(false)}
                  >
                    See less
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Product Certificates */}
        <div className="mb-2 mt-2">
          {product?.documents?.length ? <h4>Product Certificate</h4> : ''}
          <div className="d-flex">
            {product?.documents?.map((data: any, index: number) => (
              <div key={index} className={index === 0 ? '' : 'ps-3'}>
                {data?.type === 'image' ? (
                  <div className="position-relative">
                    <a href={data?.url} target="_blank">
                      <Image
                        alt="docx"
                        src={data?.url}
                        height={100}
                        width={100}
                        style={{
                          cursor: 'pointer',
                          objectFit: 'cover',
                          borderRadius: 7,
                        }}
                      />
                    </a>
                  </div>
                ) : (
                  <div className="position-relative">
                    <a href={data?.url} target="_blank">
                      <Image
                        alt="docx"
                        src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
                        height={100}
                        width={100}
                        style={{
                          cursor: 'pointer',
                          objectFit: 'contain',
                          borderRadius: 7,
                        }}
                      />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Alby AI Section */}
        <div className="row gx-4 gy-0 mt-1">
          <div className="col-12">
            <section className="mt-0">
              {product?.aiPromptManagement && (
                <div className="alby-card-wrap">
                  <AlbyData productDetail={product} buyerToken={buyerToken} />
                </div>
              )}
            </section>
          </div>
        </div>

        {/* More Products — seller tab (requires auth) */}
        {buyerToken && product?.seller?.id && (
          <div className="mt-5">
            <MoreProducts
              sellerId={product.seller.id}
              tab="seller-tab"
              ProductDetail={product}
              sellerName={
                product?.seller?.step1Data?.registeredBusinessName ||
                product?.seller?.fullName ||
                ''
              }
            />
          </div>
        )}

        {/* More Products — product tab (always visible) */}
        <div className="mt-5">
          <MoreProducts
            tab="product-tab"
            moreProducts={product?.moreProducts}
            ProductDetail={product}
          />
        </div>
      </div>

      {openAuthModal && <AuthModal onClose={() => setOpenAuthModal(false)} />}

      <Modal size="sm" centered show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Review</Modal.Title>
        </Modal.Header>
        <Modal.Body className="mb-3">
          <div className="text-center">
            <Image
              src={reviewImage}
              alt="review_img"
              width={300}
              height={290}
            />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}
