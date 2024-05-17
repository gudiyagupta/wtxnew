/* eslint-disable no-case-declarations */
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import ReactImageGallery from 'react-image-gallery';
import Modal from 'react-bootstrap/Modal';
import ReactCountryFlag from 'react-country-flag';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';

// Static imports
import MoreProducts from './MoreProducts';
import SellerChat from './[sellerId]/sellerChat';
import Counter from '../../../../components/cartCounter/cartCounter';
import { GET_PRODUCT } from '../../../../graphql/queries';
import Star from '../../../../components/star/star';
import NoDataFound from '../../../../components/no-data-found';
import Loading from '../../category/loading';
// import Loader from '../../../../components/Loader';
import 'react-image-gallery/styles/css/image-gallery.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import 'primereact/resources/primereact.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';

interface Props {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function Id(props: Props) {
  const router = useRouter();
  const id = props?.params?.id;
  const [reviewImage, setReviewImage] = useState('');
  const [reviewType, setReviewType] = useState('all');
  const [activeTab, setActiveTab] = useState('product-tab');
  const [itemTotal, setItemTotal] = useState(0);
  const [subTotal, setSubTotal] = useState(0);
  const [count, setCount] = useState(1);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [isMediumScreen, setIsMediumScreen] = useState<boolean>(false);

  const { data, loading } = useQuery(GET_PRODUCT, {
    variables: { getProductId: id },
  });
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = (image: string) => {
    setShow(true);
    setReviewImage(image);
  };

  const onPageChange = (event: PaginatorPageChangeEvent) => {
    setFirst(event.first);
    setRows(event.rows);
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMediumScreen(window.innerWidth >= 768);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const product = data?.getProduct?.data;

  useEffect(() => {
    setItemTotal(
      product?.discountedPrice ? product?.discountedPrice : product?.unitPrice
    );
  }, [product]);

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

  const images = product?.images
    ? product?.images?.map((item: any) => {
        return {
          original: item.url,
          thumbnail: item.url.includes('.mp4')
            ? 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmyQk13cveLpTFeOV_yQ0N0ttKpQgGQtF5jw&usqp=CAU'
            : item.url,
          ...(item.url.includes('.mp4') && {
            renderItem: renderVideo.bind(this),
          }), // Use renderItem only if it's defined
          embedUrl: item.url,
          onError: (e: any) => {
            e.target.src =
              'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'; // URL of your alternate image
            e.target.onerror = null; // Prevent infinite loop if alternate image also fails to load
          },
        };
      })
    : [];

  const attributeArray = [
    {
      name: 'HSN Code',
      key: 'hsnCode',
      id: 'rc7wtsk366',
      type: 'text',
      value: '#123456',
    },
    {
      name: 'Category',
      key: 'hsnCode',
      id: 'rc7wtsk363',
      type: 'text',
      value: 'Agriculture',
      custom: true,
    },
    {
      name: 'Sub Category',
      key: 'hsnCode',
      id: 'rc7wtsk3683',
      type: 'text',
      value: 'Editable',
      custom: true,
    },
    {
      name: 'Manufactured Date',
      key: 'manufacturerDate',
      id: 'mitLDQPsJGT',
      type: 'date',
      value: '07-05-2023',
    },
    {
      name: 'Expiry Date',
      key: 'expiryDate',
      id: 'mitLDQPsJG',
      type: 'date',
      value: '07-05-2023',
    },
    {
      name: 'SKU',
      key: 'sku',
      id: 'bEKR7zfctR',
      type: 'text',
      value: 'BRAND123-BLK-M',
    },
    {
      name: 'Brand',
      key: 'brand',
      id: 'bEKR7zf245',
      type: 'text',
      value: 'Own Brand',
    },
    {
      name: 'Storage type ',
      key: 'storageType',
      id: '8xzVIxxI0M',
      type: 'text',
      value: 'Dry Place',
    },
    {
      name: 'Shelf Life (Days)',
      key: 'shelfLife',
      id: 'sy4Of8d5lG',
      type: 'text',
      value: '20',
    },
    {
      name: 'Place of Origin',
      key: 'placeOfOrigin',
      id: 'nET7uPUxRW',
      type: 'text',
      value: 'Shen CN',
    },
    {
      name: 'Product Type',
      key: 'productType',
      id: 'zyqjbee8SD',
      type: 'text',
      value: 'Agriculture',
    },
    {
      name: 'Cultivation Type',
      key: 'cultivationType',
      id: '2SiG8B16Wg',
      type: 'text',
      value: 'Normal',
    },
    {
      name: 'Variety ',
      key: 'variety',
      id: 'q2JQu39vwh',
      type: 'text',
      value: 'High Quality',
    },
    {
      name: 'Packing ',
      key: 'packing',
      id: 'q2JQu39234hg',
      type: 'custom',
      value: '10 in a pack',
    },
  ];

  const fetchCount = (option: string, rawData: boolean) => {
    switch (option) {
      case 'media':
        const list = product?.feedbacks?.filter((item: any) => item?.media);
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

  return (
    <>
      {!loading ? (
        <div className="container max-width-none p-sm-10">
          <div className="row">
            <h5 className="mb-1 mt-3">{product?.name || 'N/A'} </h5>
            <div className="mb-2">
              <Star rating={product?.rating} maxRating={5} />
            </div>

            <div className="col-lg-8 col-md-6 col-sm-12">
              <div className="shadow-sm p-2 mb-5 bg-body-tertiary rounded d-flex align-items-center">
                <img
                  src={
                    product?.seller?.image ||
                    'data:image/png;base64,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'
                  }
                  alt="yokid_img"
                  width={40}
                  className="rounded"
                />

                <p className="text-decoration-underline mb-0 ms-2 fs-6">
                  {product?.seller?.registrationInformation?.businessName ||
                    'N/A'}
                </p>
                {product?.seller?.verified && (
                  <span className="verified-Circle d-inline-block ms-2">
                    <p className="mb-0 fw-bold">Verified</p>
                  </span>
                )}
              </div>
              <ReactImageGallery
                thumbnailPosition={isMediumScreen ? 'left' : 'bottom'}
                showFullscreenButton={false}
                showPlayButton={false}
                items={images}
              />
            </div>
            <div className="col-lg-4 col-md-6 col-sm-12">
              <div className="ps-lg-10 mt-6 mt-md-0">
                <div className="card shadow-sm p-4">
                  <small>
                    Minimum order quantity: {product?.minQuantity || 'N/A'}{' '}
                    {product?.unitType}
                  </small>
                  {product?.discountedPrice ? (
                    <h3 className="d-flex align-items-center">
                      <span className="text-strike-through">
                        ${product?.unitPrice}
                      </span>{' '}
                      <span className="text-none font-size-16 ms-2">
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
                    setItemTotal={setItemTotal}
                    count={count}
                    setCount={setCount}
                    ProductID={product?.id}
                  />
                  <hr className="table my-3" />
                  <table className=" mb-0">
                    <tbody>
                      <tr className="d-flex justify-content-between">
                        <td colSpan={4}>Item subtotal</td>
                        <td className="text-right">
                          ${parseFloat(itemTotal?.toString()).toFixed(2)}
                        </td>
                      </tr>
                      <tr className="d-flex justify-content-between">
                        <td colSpan={4}>Shipping total</td>
                        <td className="text-right">To be negotiated</td>
                      </tr>
                      <tr className="fw-bold d-flex justify-content-between">
                        <td colSpan={4}>Subtotal</td>
                        <td className="text-right">
                          $
                          {parseFloat(
                            (itemTotal + subTotal)?.toString()
                          ).toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="d-flex mt-3">
                    <button
                      className="btn bg-orange text-black"
                      onClick={() => {
                        router.push(`/product//${id}/request-for-quotation`);
                      }}
                    >
                      Request For Quotation
                    </button>
                    {/* <div className="ms-3">
                      <SellerChat sellerId={product?.sellerId} />
                    </div> */}
                  </div>
                </div>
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
                data-bs-toggle="tab"
                data-bs-target="#seller-tab-pane"
                type="button"
                role="tab"
                aria-controls="seller-tab-pane"
                aria-selected="false"
                tabIndex={-1}
                className={`nav-link ${
                  activeTab === 'seller-tab' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('seller-tab')}
              >
                <h5>Seller Info</h5>
              </button>
            </li>

            <li className="nav-item" role="presentation">
              <button
                // className="nav-link"
                id="reviews-tab"
                data-bs-toggle="tab"
                data-bs-target="#reviews-tab-pane"
                type="button"
                role="tab"
                aria-controls="reviews-tab-pane"
                aria-selected="false"
                tabIndex={-1}
                className={`nav-link ${
                  activeTab === 'reviews-tab' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('reviews-tab')}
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
                <p className="mb-0">{product?.description} </p>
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
              <div className="mb-7 mt-2">
                {product?.documents.length && <h4>Product Certificate</h4>}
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
                        <h4>Product Rating: {product?.rating}/5</h4>
                        <span className="ms-3">
                          <Star rating={product?.rating} maxRating={5} />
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
                                  {item?.buyer?.firstName +
                                    ' ' +
                                    item?.buyer?.lastName}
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
                    <td colSpan={2}>Farm Name</td>
                    <td>
                      {product?.seller?.registrationInformation?.businessName ||
                        'N/A'}
                      {product?.seller?.verified && (
                        <span className="verified-Circle d-inline-block ms-2">
                          <p className="mb-0 fw-bold">Verified</p>
                        </span>
                      )}
                    </td>
                    <td>
                      <div>
                        <Link
                          href={`/product/${id}/${product?.farmId}`}
                          className="btn-contained custom-mobile-btn"
                        >
                          View Seller Profile
                        </Link>
                      </div>
                    </td>
                  </tr>
                  <tr className="w-100">
                    <td colSpan={2}>Address</td>
                    <td colSpan={10}>
                      {`${product?.farm?.location?.addressLine1}, ${product?.farm?.location?.city}, ${product?.farm?.location?.country}` ||
                        'N/A'}
                    </td>
                  </tr>
                  <tr className="w-100">
                    <td colSpan={2}>Phone Number</td>
                    <td colSpan={10}>
                      {product?.farm?.contactInfo?.phone || 'N/A'}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}>Email</td>
                    <td colSpan={10}>
                      {product?.farm?.contactInfo?.email || 'N/A'}
                    </td>
                  </tr>
                </tbody>
              </table>

              <h4>About Business</h4>
              <p>{product?.farm?.description || 'N/A'}</p>
            </div>
          </div>
          {activeTab == 'product-tab' || activeTab == 'seller-tab' ? (
            <MoreProducts sellerId={id} tab={activeTab} />
          ) : (
            ''
          )}
        </div>
      ) : (
        <Loading />
      )}

      <Modal size="lg" centered show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Review</Modal.Title>
        </Modal.Header>
        <Modal.Body className="mb-3">
          <div className="text-center">
            <img src={reviewImage} alt="review_img" width={400} />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}
