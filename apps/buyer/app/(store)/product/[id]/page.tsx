/* eslint-disable no-case-declarations */
'use client';
// third party
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import ReactImageGallery from 'react-image-gallery';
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
import 'react-image-gallery/styles/css/image-gallery.css';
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
  const [activeTab, setActiveTab] = useState('product-tab');
  const [itemTotal, setItemTotal] = useState(0);
  const [subTotal, setSubTotal] = useState(0);
  const [openAuthModal, setOpenAuthModal] = useState(false);
  const [buyerId, setBuyerId] = useState('');
  const [count, setCount] = useState(1);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [isMediumScreen, setIsMediumScreen] = useState<boolean>(false);

  // api - get product details
  const { data, loading } = useQuery(GET_PRODUCT, {
    variables: { getProductId: id },
    skip: !id,
  });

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

  const onPageChange = (event: PaginatorPageChangeEvent) => {
    setFirst(event.first);
    setRows(event.rows);
  };

  useEffect(() => {
    getBuyerID();
    const handleResize = () => {
      setIsMediumScreen(window.innerWidth >= 768);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const product = data?.getProduct?.data;

  const renderVideo = (item: any) => {
    return (
      <div className="video-wrapper">
        <iframe
          width="100%"
          height="480px"
          src={item.embedUrl}
          frameBorder="0"
          allowFullScreen
          title="ex"
        />
      </div>
    );
  };

  const images =
    product?.images && product?.images.length > 0
      ? [
          product.image
            ? {
                name: 'cover',
                url: product?.image,
              }
            : null,
          ...product.images,
        ]
          .filter(Boolean)
          .map((item: any) => ({
            original: item?.url,
            thumbnail: item?.url?.includes('.mp4')
              ? 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmyQk13cveLpTFeOV_yQ0N0ttKpQgGQtF5jw&usqp=CAU'
              : item?.url,
            ...(item?.url?.includes('.mp4') && {
              renderItem: renderVideo.bind(this),
            }),
            embedUrl: item?.url,
            onError: (e: any) => {
              e.target.src =
                NO_IMAGE_AVAILABLE_ICON;
              e.target.onerror = null;
            },
          }))
      : product?.image
      ? [
          {
            original: product?.image,
            thumbnail: product?.image,
            onError: (e: any) => {
              e.target.src =
                NO_IMAGE_AVAILABLE_ICON;
              e.target.onerror = null;
            },
          },
        ]
      : [
          {
            original:
              NO_IMAGE_AVAILABLE_ICON,
            thumbnail:
              NO_IMAGE_AVAILABLE_ICON,
          },
        ];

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
          <div className="row">
            <h5 className="mb-1 mt-3">{product?.name || 'N/A'} </h5>
            <div className="mb-2">
              <Star rating={FinalAverage} maxRating={5} />
            </div>

            <div className="col-lg-8 col-md-6 col-sm-12">
              <div className="shadow-sm p-2 mb-5 bg-body-tertiary rounded d-flex align-items-center">
                <img
                  src={
                    product?.seller?.image ||
                    'https://cdn-icons-png.flaticon.com/512/1144/1144760.png'
                  }
                  alt="yokid_img"
                  width={40}
                  className="rounded"
                />

                <p className="text-decoration-underline mb-0 ms-2 fs-6">
                  {product?.seller?.step1Data?.registeredBusinessName ||
                    'N/A'}
                </p>
                {/* {product?.seller?.kyc?.status === 'verification.accepted' && (
                  <span className="verified-Circle d-inline-block ms-2">
                    <p className="mb-0 fw-bold">Verified</p>
                  </span>
                )} */}
              </div>
              <ReactImageGallery
                thumbnailPosition={isMediumScreen ? 'left' : 'bottom'}
                showFullscreenButton={false}
                showPlayButton={false}
                items={images}
                additionalClass="product_image"
              />
            </div>
            <div className="col-lg-4 col-md-6 col-sm-12">
              <div className="d-flex flex-column gap-5 mt-6 mt-md-0 ps-lg-10">
                 
                <div className="card shadow-sm p-4">

                  <small>
                    Minimum order quantity: {product?.minQuantity || '0'}{' '}
                    {product?.unitType}
                  </small>
                   <small>
                    Product Type: {product?.isFutureHarvest?"Future Listing":"Current Listing" }{' '}
                 
                  </small>
                  {
                    product?.isFutureHarvest &&
                   <small>
                    Product Status: {product?.futureHarvestStatus==="harvested"?"Harvested":"Not Harvested" }{' '}
                 
                  </small>
                  }
                  {product?.discountedPrice ? (
                    <h3 className="d-flex align-items-center">
                      <span className="text-strike-through font-size-16">
                        ${product?.unitPrice}
                      </span>{' '}
                      <span className="text-none  ms-2">
                        ${product?.discountedPrice}
                      </span>
                    </h3>
                  ) : (
                    <h3 className="d-flex align-items-center">
                      <span className="">${product?.unitPrice}</span>{' '}
                    </h3>
                  )}
                  <hr className="my-3" />
                  <h6 className="fw-bold">Quantity</h6>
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
                  <hr className="table my-3" />
                  <table className=" mb-0">
                    <tbody>
                      <tr className="d-flex justify-content-between">
                        <td colSpan={4}>Item subtotal</td>
                        <td className="text-right" key={itemTotal}>
                          ${parseFloat(itemTotal?.toString()).toFixed(2)}
                        </td>
                      </tr>
                      <tr className="d-flex justify-content-between">
                        <td colSpan={4}>Shipping total</td>
                        <td className="text-right">To be negotiated</td>
                      </tr>
                      <tr className="fw-bold d-flex justify-content-between">
                        <td colSpan={4}>Subtotal</td>
                        <td className="text-right" key={itemTotal}>
                          $
                          {parseFloat(
                            (itemTotal + subTotal)?.toString()
                          ).toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="d-flex mt-3 gap-2">
                    <button
                      className="btn bg-orange text-black"
                      onClick={() => {
                        trackMixpanelEvent(
                          BUYER_PRODUCT_REQUEST_FOR_QUATATION,
                          {
                            product_id: id,
                          }
                        );
                        if (!buyerToken) {
                          const tempVisitorId = uuidv4();

                          // 2. Save session ID and intended redirect path
                          sessionStorage.setItem(
                            'visitorTempId',
                            tempVisitorId
                          );
                          sessionStorage.setItem(
                            'redirectPath',
                            window.location.pathname
                          );

                          // 3. Optional: Save temp ID in cookie (to verify after login)
                          document.cookie = `visitorTempId=${tempVisitorId}; path=/`;
                          setOpenAuthModal(true);

                          return;
                        }
                        if (count < product?.minQuantity)
                          toast.error(
                            'Please add quantity greater than minimum order quantity'
                          );
                        else
                          router.push(`/product//${id}/request-for-quotation`);
                      }}
                    >
                      Request For Quotation
                    </button>
                    
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => {
                        if (!buyerToken) {
                          const tempVisitorId = uuidv4();

                          // 2. Save session ID and intended redirect path
                          sessionStorage.setItem(
                            'visitorTempId',
                            tempVisitorId
                          );
                          sessionStorage.setItem(
                            'redirectPath',
                            window.location.pathname
                          );

                          // 3. Optional: Save temp ID in cookie (to verify after login)
                          document.cookie = `visitorTempId=${tempVisitorId}; path=/`;
                          setOpenAuthModal(true);

                          return;
                        }
                        
                        // Store product details in localStorage for product tagging
                        const productDetails = {
                          productId: id,
                          productName: product?.name || '',
                          productPrice: product?.discountedPrice || product?.unitPrice || '',
                          productMinQuantity: product?.minQuantity || 1,
                          productImage: product?.image || product?.images?.[0]?.url || '',
                          sellerId: product?.sellerId || '',
                          sellerName: product?.seller?.step1Data?.registeredBusinessName || product?.seller?.fullName || '',
                          sellerImage: product?.seller?.image || '',
                          timestamp: Date.now()
                        };
                        
                        localStorage.setItem('productDetails', JSON.stringify(productDetails));
                        router.push('/app/message');
                      }}
                    >
                      <i className="bi bi-chat-dots me-2"></i>
                      Chat Now
                    </button>
                  </div>
                </div>
                 {product?.isFutureHarvest && (
                  <CountTimer
                    productype="main"
                    endTime={product?.futureHarvestDateRange?.endDate}
                    startTime={
                     product?.futureHarvestDateRange?.startDate
                    }
                  />)}
                {/* sample product detail */}
                {product?.sampleAvailability && (
                  <SampleProduct productData={product} />
                )}
              </div>
            </div>
          </div>
        
          <ul
            className="nav nav-pills nav-lb-tab mt-5"
            id="myTab"
            role="tablist"
          >
            <li className="nav-item" role="presentation">
              <button
                id="product-tab"
                data-bs-toggle="tab"
                data-bs-target="#product-tab-pane"
                type="button"
                role="tab"
                aria-controls="product-tab-pane"
                aria-selected="true"
                className={`nav-link ${
                  activeTab === 'product-tab' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('product-tab')}
              >
                {/* Product Description */}
                <h5>Product Details</h5>
              </button>
            </li>

            <li className="nav-item" role="presentation">
              <button
                // className="nav-link"
                id="seller-tab"
                data-bs-toggle={buyerToken && 'tab'}
                data-bs-target={buyerToken && '#seller-tab-pane'}
                type="button"
                role="tab"
                aria-controls="seller-tab-pane"
                aria-selected="false"
                tabIndex={-1}
                className={`nav-link ${
                  activeTab === 'seller-tab' ? 'active' : ''
                }`}
                onClick={() => {
                  if (!buyerToken) {
                    setOpenAuthModal(true);
                    return;
                  } else {
                    setActiveTab('seller-tab');
                  }
                }}
              >
                <h5>Seller Info</h5>
              </button>
            </li>

            <li className="nav-item" role="presentation">
              <button
                // className="nav-link"
                id="reviews-tab"
                data-bs-toggle={buyerToken && 'tab'}
                data-bs-target={buyerToken && '#reviews-tab-pane'}
                type="button"
                role="tab"
                aria-controls="reviews-tab-pane"
                aria-selected="false"
                tabIndex={-1}
                className={`nav-link ${
                  activeTab === 'reviews-tab' ? 'active' : ''
                }`}
                onClick={() => {
                  if (!buyerToken) {
                    setOpenAuthModal(true);
                    return;
                  } else {
                    setActiveTab('reviews-tab');
                  }
                }}
              >
                <h5>Reviews</h5>
              </button>
            </li>
          </ul>
          <div className="tab-content" id="myTabContent">
            <div
              // className="tab-pane fade active show"
              id="product-tab-pane"
              role="tabpanel"
              aria-labelledby="product-tab"
              tabIndex={0}
              className={`tab-pane fade ${
                activeTab === 'product-tab' ? 'active show' : ''
              }`}
            >

              <div className="my-4">
                {product?.description &&
                <p className="mb-0">{parse(product?.description)} </p>
}
                <div></div>
              </div>

              <table className="table table-striped">
                <tbody>
                  {attributeArray?.map((data: any, index: number) => (
                    <tr key={index}>
                      <td>{data?.name}</td>
                      <td>
                        {data?.custom
                          ? data.name === 'Category'
                            ? product?.productCategory?.name
                            : product?.productSubCategory?.name
                          : product?.attributes[`${data.key}`] || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {activeTab == 'product-tab' ? ( 
              <>
              <div className="mb-2 mt-2">
                {product?.documents?.length ? <h4>Product Certificate</h4> : ''}
                <div className="d-flex">
                  {product?.documents?.map((data: any, index: number) => (
                    <div key={index} className={index === 0 ? '' : 'ps-3'}>
                      {/* <img
                      src={data.url}
                      alt="product_certified"
                      width={100}
                      height={100}
                    /> */}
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
                product?.aiPromptManagement &&
                <AlbyData productDetail={product} buyerToken={buyerToken}/>
              }
              </>
            ) : (
              ''
            )}
            <div
              id="reviews-tab-pane"
              role="tabpanel"
              aria-labelledby="reviews-tab"
              tabIndex={0}
              className={`tab-pane fade ${
                activeTab === 'reviews-tab' ? 'active show' : ''
              }`}
            >
              <div className="mt-4 mb-4">
                <div className="row">
                  <div className="col-md-12">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="d-flex">
                        <h4>
                          Product Rating:{' '}
                          {FinalAverage ? FinalAverage : 'Not Rated'}/5
                        </h4>

                        <span className="ms-3">
                          <Star rating={FinalAverage} maxRating={5} />
                        </span>
                      </div>
                    </div>

                    <div className="d-flex flex-start mb-7 mt-2 flex-wrap">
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
                        <div className="mb-8" key={item?.buyerId}>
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
                                    {/* <a
                              type="button"
                              href="javascript:void(0)"
                              className="link-btn"
                            >
                              272L_PP_garden_waste_bag
                            </a> */}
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
                </div>
              </div>
              {/* <div className="text-start">
              <Paginator
                first={first}
                rows={rows}
                totalRecords={180}
                onPageChange={onPageChange}
                prevPageLinkIcon=""
              />
            </div> */}
            </div>

            <div
              // className="tab-pane fade"
              id="seller-tab-pane"
              role="tabpanel"
              aria-labelledby="seller-tab"
              tabIndex={0}
              className={`tab-pane fade ${
                activeTab === 'seller-tab' ? 'active show' : ''
              }`}
            >
              <table className="table no-border">
                <tbody>
                  <tr className="bg-white">
                    <td colSpan={3}>Farm Name</td>
                    <td>
                      {product?.farm?.farmName || 'N/A'}
                      {/* {product?.seller.kyc?.status === 'verification.accepted' && (
                        <span className="verified-Circle d-inline-block ms-2">
                          <p className="mb-0 fw-bold">Verified</p>
                        </span>
                      )} */}
                    </td>
                    <td>
                      <div>
                        <Link
                          href={`/product/${id}/${product?.farmId}`}
                          className="btn-contained custom-mobile-btn m-0"
                        >
                          View Seller Profile
                        </Link>
                      </div>
                    </td>
                  </tr>
                  <tr className="w-100">
                    <td colSpan={2}>Address</td>
                    <td colSpan={10}>
                      {`${product?.farm?.location?.addressLine1}, ${product?.farm?.location?.city}, ${product?.farm?.location?.state}, ${product?.farm?.location?.country},  ${product?.farm?.location?.zipCode}` ||
                        'N/A'}
                    </td>
                  </tr>
                  <tr className="w-100">
                    <td colSpan={2}>Phone Number</td>
                    <td colSpan={10}>
                      {product?.seller?.step2Data?.businessPhoneNumber || 'N/A'}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>Email</td>
                    <td colSpan={10}>
                      {product?.seller?.step2Data?.businessEmailId || 'N/A'}
                    </td>
                  </tr>
                </tbody>
              </table>

              <h4>About Business</h4>
              <p>
                {product?.seller?.step2Data?.aboutCompany ||
                  'N/A'}
              </p>
            </div>
          </div>
          {activeTab == 'product-tab' || activeTab == 'seller-tab' ? (
            <MoreProducts
              sellerId={id}
              tab={activeTab}
              ProductDetail={product}
            />
          ) : (
            ''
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
