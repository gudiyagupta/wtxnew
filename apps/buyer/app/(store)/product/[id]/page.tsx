/* eslint-disable no-case-declarations */
'use client';
// third party
import React from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import Modal from 'react-bootstrap/Modal';
import ReactCountryFlag from 'react-country-flag';
import { v4 as uuidv4 } from 'uuid';
import { PaginatorPageChangeEvent } from 'primereact/paginator';
import toast from 'react-hot-toast';
// Static imports
import MoreProducts from './MoreProducts';
import Counter from '../../../../components/cartCounter/cartCounter';
import Star from '../../../../components/star/star';
import NoDataFound from '../../../../components/no-data-found';
import Loading from '../../category/loading';
import AuthModal from 'apps/buyer/components/integrityTracker/authModal';
import useProduct from '../useProduct';
import SampleProduct from './SampleProduct';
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
import CountTimer from 'apps/buyer/components/timer/timer';
import { NO_IMAGE_AVAILABLE_ICON } from 'apps/buyer/assets';
import AlbyData from 'apps/buyer/components/alby/alby';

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

  // api - get product details
  const { data, loading } = useQuery(GET_PRODUCT, {
    variables: { getProductId: id },
    skip: !id,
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

    router.push(`/product//${id}/request-for-quotation`);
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

  const mediaItems =
    product?.images && product?.images.length > 0
      ? product.images
      : product?.image
      ? [{ url: product?.image }]
      : [];

  const getAttributeValue = (data: any) => {
    if (!data) return 'N/A';
    if (data?.custom) {
      return data.name === 'Category'
        ? product?.productCategory?.name
        : product?.productSubCategory?.name;
    }
    return product?.attributes?.[`${data.key}`] || 'N/A';
  };

  const attributeRows =
    attributeArray?.reduce((acc: any[], curr: any, index: number) => {
      if (index % 2 === 0) acc.push([curr]);
      else acc[acc.length - 1].push(curr);
      return acc;
    }, []) || [];

  const onPageChange = (event: PaginatorPageChangeEvent) => {
    setFirst(event.first);
    setRows(event.rows);
  };

  useEffect(() => {
    getBuyerID();
  }, []);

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

  useEffect(() => {
    const price = product?.discountedPrice
      ? product?.discountedPrice
      : product?.unitPrice;
    setItemTotal(count * price);
  }, [count, product]);

  return (
    <>
      {!loading ? (
        <div className="container max-width-none p-sm-10 mt-16 mt-md-15">
          <div className="row g-4">
            <div className="col-lg-8 col-md-7">
              <div className="d-flex flex-wrap align-items-center gap-3 mb-2">
                <h3 className="mb-0">{product?.name || 'N/A'}</h3>
              </div>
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
              <div className="border rounded-3 p-3 mb-4 bg-white position-relative">
                {product?.discountedPrice && (
                  <span
                    className="badge bg-warning text-black position-absolute"
                    style={{ top: '12px', right: '12px' }}
                  >
                    Discounted
                  </span>
                )}
                <div className="d-flex align-items-center text-muted small mb-2">
                  <div className="pe-3 me-3 border-end">
                    <div className="fw-semibold text-dark">Min order</div>
                    <div>
                      {product?.minQuantity || '0'} {product?.unitType}
                    </div>
                  </div>
                  <div className="pe-3 me-3 border-end">
                    <div className="fw-semibold text-dark">Ready to pickups</div>
                    <div>
                      {product?.futureHarvestDateRange?.startDate
                        ? moment(product?.futureHarvestDateRange?.startDate).format('ll')
                        : 'To be confirmed'}
                    </div>
                  </div>
                  {product?.isFutureHarvest && (
                    <div className="text-success fw-semibold">
                      {product?.futureHarvestStatus === 'harvested'
                        ? 'Harvested'
                        : 'Future Listing'}
                    </div>
                  )}
                  <div className="ms-auto d-flex align-items-baseline gap-2">
                    {product?.discountedPrice && (
                      <span className="text-decoration-line-through text-muted">
                        ${product?.unitPrice} Per {product?.unitType}
                      </span>
                    )}
                    <div className="d-flex align-items-baseline gap-1">
                      <h2 className="mb-0">
                        ${product?.discountedPrice || product?.unitPrice}
                      </h2>
                      <small className="text-muted">
                        Per {product?.unitType || 'Unit'}
                      </small>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="p-3 rounded-4 mb-4"
                style={{ backgroundColor: '#f4f6f8', border: '1px solid #e1e3e6' }}
              >
                <div className="d-flex flex-wrap gap-2 mb-3">
                  <button
                    className={`btn ${
                      requestType === 'quotation'
                        ? 'btn-secondary text-white'
                        : 'btn-light'
                    } rounded-top`}
                    style={{
                      borderColor: '#e1e3e6',
                      backgroundColor:
                        requestType === 'quotation' ? '#5c6470' : '#ffffff',
                      color: requestType === 'quotation' ? '#ffffff' : '#6c757d',
                      paddingInline: '18px',
                      borderBottomLeftRadius: 0,
                      borderBottomRightRadius: 0,
                    }}
                    onClick={() => setRequestType('quotation')}
                  >
                    Request a Quotation
                  </button>
                  <button
                    className={`btn ${
                      requestType === 'sample' ? 'btn-secondary text-white' : 'btn-light'
                    } rounded-top`}
                    style={{
                      borderColor: '#e1e3e6',
                      backgroundColor:
                        requestType === 'sample' ? '#5c6470' : '#ffffff',
                      color: requestType === 'sample' ? '#ffffff' : '#6c757d',
                      paddingInline: '18px',
                      borderBottomLeftRadius: 0,
                      borderBottomRightRadius: 0,
                    }}
                    onClick={() => setRequestType('sample')}
                  >
                    Request for Sample
                  </button>
                </div>

                <div
                  className="d-flex flex-wrap align-items-center gap-3 bg-white rounded-3 p-3"
                  style={{ border: '1px solid #e1e3e6' }}
                >
                  <div className="d-flex flex-column">
                    <span className="text-muted small mb-1">Quantity</span>
                    <Counter
                      price={
                        product?.discountedPrice
                          ? product?.discountedPrice
                          : product?.unitPrice
                      }
                      count={count}
                      setCount={setCount}
                      minQuantity={product?.minQuantity}
                    />
                  </div>
                  <div className="d-flex align-items-center gap-4 ms-auto flex-wrap">
                    <div className="text-start text-muted">
                      <div className="small">Item subtotal</div>
                      <div className="fw-semibold text-dark">
                        ${parseFloat(itemTotal?.toString()).toFixed(2)}
                      </div>
                    </div>
                    <div className="text-start text-muted">
                      <div className="small">Subtotal</div>
                      <div className="fw-semibold text-dark">
                        $
                        {parseFloat((itemTotal + subTotal)?.toString()).toFixed(2)}
                      </div>
                      <div className="small">To be negotiated</div>
                    </div>
                    <button
                      className="btn px-4 text-white"
                      style={{ backgroundColor: '#12385b', borderColor: '#12385b' }}
                      onClick={() => handleRequest(requestType)}
                      disabled={
                        requestType === 'sample' && !product?.sampleAvailability
                      }
                    >
                      {requestType === 'sample'
                        ? 'Request Sample'
                        : 'Ask Quotation'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2 mb-4">
                <button className="btn btn-outline-primary" onClick={handleChat}>
                  <i className="bi bi-chat-dots me-2"></i>
                  Chat Now
                </button>
              </div>

              {product?.isFutureHarvest && (
                <CountTimer
                  productype="main"
                  endTime={product?.futureHarvestDateRange?.endDate}
                  startTime={product?.futureHarvestDateRange?.startDate}
                />
              )}
              {/* sample product detail */}
              {product?.sampleAvailability && (
                <SampleProduct productData={product} />
              )}
            </div>
            <div className="col-lg-4 col-md-5">
              <div
                className="d-grid"
                style={{
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '12px',
                }}
              >
                {mediaItems?.slice(0, 5).map((item: any, index: number) => (
                  <div
                    key={item?.url || index}
                    className="position-relative overflow-hidden rounded-3"
                    style={{
                      gridColumn: index === 0 ? 'span 2' : 'auto',
                      gridRow: index === 0 ? 'span 2' : 'auto',
                      minHeight: index === 0 ? '260px' : '130px',
                      backgroundColor: '#f8f9fa',
                    }}
                  >
                    <img
                      src={item?.url || NO_IMAGE_AVAILABLE_ICON}
                      alt="product_media"
                      className="w-100 h-100"
                      style={{ objectFit: 'cover' }}
                      onError={(e: any) => {
                        e.target.src = NO_IMAGE_AVAILABLE_ICON;
                        e.target.onerror = null;
                      }}
                    />
                  </div>
                ))}
                {!mediaItems?.length && (
                  <div
                    className="d-flex align-items-center justify-content-center bg-light rounded-3 border"
                    style={{ gridColumn: 'span 2', minHeight: '260px' }}
                  >
                    <span className="text-muted">No media available</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        
          <section className="mt-4">
            <div className="card border rounded-3 p-3 w-100" style={{ maxWidth: '60%' }}>
              <h4 className="mb-3">Product Details</h4>
              <div className="mb-3">
                {product?.description &&
                <p className="mb-0">{parse(product?.description)} </p>
}
              </div>

              <div className="table-responsive" style={{ minWidth: '100%' }}>
                <table
                  className="table mb-0 w-100"
                  style={{ tableLayout: 'fixed', borderCollapse: 'collapse' }}
                >
                  <tbody>
                    {attributeRows?.map((row: any[], rowIndex: number) => (
                      <tr key={rowIndex}>
                        {row.map((data: any, idx: number) => (
                          <React.Fragment key={idx}>
                            <td className="fw-semibold border-0 p-2">
                              {data?.name}
                            </td>
                            <td
                              className={`border-0 p-2 ${
                                idx === 1 ? 'border-start' : ''
                              }`}
                              style={{ borderColor: '#e1e3e6' }}
                            >
                              {getAttributeValue(data)}
                            </td>
                          </React.Fragment>
                        ))}
                        {row.length === 1 && (
                          <>
                            <td className="border-0 p-2"></td>
                            <td className="border-0 p-2 border-start"></td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>

              <div className="mt-4">
                <div
                  className="card border rounded-3 shadow-sm p-3 w-100"
                style={{ maxWidth: '60%' }}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h3 className="mb-0">Farm & Seller Info</h3>
                  {!buyerToken && (
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => setOpenAuthModal(true)}
                    >
                      Log in to view
                    </button>
                  )}
                </div>
                {buyerToken ? (
                  <>
                    <div className="mb-3">
                      <h6 className="fw-semibold mb-2">Farm Detail</h6>
                      <div className="text-muted">
                        {product?.farm?.farmName || 'N/A'}
                      </div>
                      <div className="text-muted">
                        {`${product?.farm?.location?.addressLine1}, ${product?.farm?.location?.city}, ${product?.farm?.location?.state}, ${product?.farm?.location?.country},  ${product?.farm?.location?.zipCode}` ||
                          'N/A'}
                      </div>
                      <div className="text-muted">
                        {product?.seller?.step2Data?.businessPhoneNumber || 'N/A'}
                        {product?.seller?.step2Data?.businessEmailId
                          ? `, ${product?.seller?.step2Data?.businessEmailId}`
                          : ''}
                      </div>
                    </div>

                    <div className="mb-3 d-flex align-items-start justify-content-between">
                      <div>
                        <h6 className="fw-semibold mb-2">Seller Detail</h6>
                        <div className="text-muted">
                          {product?.seller?.step1Data?.registeredBusinessName ||
                            product?.seller?.fullName ||
                            'N/A'}
                        </div>
                        <div className="text-muted">
                          {product?.seller?.step2Data?.businessPhoneNumber || 'N/A'}
                          {product?.seller?.step2Data?.businessEmailId
                            ? `, ${product?.seller?.step2Data?.businessEmailId}`
                            : ''}
                        </div>
                        {product?.seller?.step2Data?.website && (
                          <div className="text-muted">
                            {product?.seller?.step2Data?.website}
                          </div>
                        )}
                      </div>
                      {product?.farm?.image && (
                        <img
                          src={product?.farm?.image}
                          alt="farm"
                          width={72}
                          height={72}
                          className="rounded-3 object-fit-cover"
                        />
                      )}
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <Link
                        href={`/product/${id}/${product?.farmId}`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        View Seller Profile
                      </Link>
                    </div>
                  </>
                ) : (
                  <p className="text-muted mb-0">
                    Please sign in to view seller details.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <div
                className="card border rounded-3 shadow-sm p-3 w-100"
                style={{ maxWidth: '60%' }}
              >
                <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                  <h4 className="mb-0">
                    Product Rating: {FinalAverage ? FinalAverage : 'Not Rated'}/5
                  </h4>
                  {!buyerToken && (
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => setOpenAuthModal(true)}
                    >
                      Log in to view
                    </button>
                  )}
                </div>
                {buyerToken ? (
                  <div className="mt-2 mb-2">
                    <div className="d-flex flex-start mb-3 mt-2 flex-wrap">
                      <button
                        onClick={() => setReviewType('all')}
                        className={`${
                          reviewType === 'all' ? 'btn-filled' : 'btn-contained'
                        } ms-2 custom-mobile-btn`}
                      >
                        All
                      </button>
                      <button
                        onClick={() => setReviewType('media')}
                        className={`${
                          reviewType === 'media'
                            ? 'btn-filled'
                            : 'btn-contained'
                        } ms-2 custom-mobile-btn`}
                      >
                        With photos/videos ({fetchCount('media', false)})
                      </button>
                      <button
                        onClick={() => setReviewType('5')}
                        className={`${
                          reviewType === '5' ? 'btn-filled' : 'btn-contained'
                        } ms-2 custom-mobile-btn`}
                      >
                        5 stars ({fetchCount('5', false)})
                      </button>
                      <button
                        onClick={() => setReviewType('4')}
                        className={`${
                          reviewType === '4' ? 'btn-filled' : 'btn-contained'
                        } ms-2 custom-mobile-btn`}
                      >
                        4 stars ({fetchCount('4', false)})
                      </button>
                    </div>

                    {fetchCount(reviewType, true)?.length > 0 ? (
                      fetchCount(reviewType, true)?.map((item: any) => (
                        <div className="mb-4" key={item?.buyerId}>
                          <div className="d-flex">
                            <img
                              src={
                                item?.buyer?.image ||
                                'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                              }
                              className="rounded-circle avatar-lg"
                            />
                            <div className="ms-5 mt-2">
                              <div className="d-flex">
                                <h6 className="mb-1">
                                  {item?.buyer?.fullName}
                                </h6>

                                <span className="ms-3">
                                  <ReactCountryFlag
                                    countryCode={item?.buyer?.address?.country}
                                    svg
                                  />
                                </span>
                              </div>

                              <p className="small">
                                {' '}
                                <span className="text-muted">
                                  {moment(item?.createdAt).format('LL')}
                                </span>
                              </p>

                              <div className=" mb-2">
                                <div className="star-rating">
                                  <span className="star">
                                    <Star rating={item?.rating} maxRating={5} />
                                  </span>
                                </div>
                              </div>
                              <p>{item?.comment}</p>
                              <div className="d-flex">
                                {item?.media?.map((item1: any) => (
                                  <div
                                    key={item1?.url}
                                    className="d-flex align-items-center ms-2 cursor-pointer"
                                    onClick={() => handleShow(item1.url)}
                                  >
                                    <img
                                      src={item1?.url}
                                      width={50}
                                      height={50}
                                      alt="test_image"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <NoDataFound type="review" />
                    )}
                  </div>
                ) : (
                  <p className="text-muted mb-0">
                    Please sign in to read product reviews.
                  </p>
                )}
              </div>
            </div>

            <div className="mb-2 mt-2">
              {product?.documents?.length ? <h4>Product Certificate</h4> : ''}
              <div className="d-flex">
                {product?.documents?.map((data: any, index: number) => (
                  <div key={index} className={index === 0 ? '' : 'ps-3'}>
                    {data?.type === 'image' ? (
                      <div className="position-relative ">
                        <a href={data?.url} target="_blank">
                          <img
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
                      <div className="position-relative ">
                        <a href={data?.url} target="_blank">
                          <img
                            alt="docx"
                            src={
                              'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                            }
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
            {
              product?.aiPromptManagement && (
                <div className="w-100" style={{ maxWidth: '60%' }}>
                  <AlbyData productDetail={product} buyerToken={buyerToken}/>
                </div>
              )
            }
          </section>

          <div className="mt-5">
            <MoreProducts
              sellerId={id}
              tab="product-tab"
              ProductDetail={product}
            />
          </div>
          {buyerToken && (
            <div className="mt-5">
              <MoreProducts
                sellerId={id}
                tab="seller-tab"
                ProductDetail={product}
              />
            </div>
          )}
        </div>
      ) : (
        <Loading />
      )}
      {openAuthModal && <AuthModal onClose={() => setOpenAuthModal(false)} />}
      <Modal size="sm" centered show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Review</Modal.Title>
        </Modal.Header>
        <Modal.Body className="mb-3">
          <div className="text-center">
            <img src={reviewImage} alt="review_img" width={300} height={290} />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}
