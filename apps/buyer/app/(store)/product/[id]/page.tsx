'use client';
// import Layout from "apps/buyer/components/layout/layout";
// import SwiperCarousel from 'libs/shared/ui/src/lib/swiperCarousel/swiperCarousel';
import Counter from 'apps/buyer/components/cartCounter/cartCounter';
import MoreProducts from './MoreProducts';
import moment from 'moment';
import SellerChat from './[sellerId]/sellerChat';
import RequestForQuote from 'apps/buyer/components/request-for-quote/request-for-quote';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from 'apps/buyer/graphql/queries';
import 'react-image-gallery/styles/css/image-gallery.css';
import ReactImageGallery from 'react-image-gallery';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Star from '../../../../../buyer/components/star/star';
import YokidImage from '../../../../assets/yokid.png';
import Modal from 'react-bootstrap/Modal';
import ReactCountryFlag from 'react-country-flag';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';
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
  const [activeTab, setActiveTab] = useState('product-tab');
  const [isMediumScreen, setIsMediumScreen] = useState<boolean>(false);
  const { data } = useQuery(GET_PRODUCTS, {
    variables: { getProductId: id },
  });
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);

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
  // if (product?.tierPrice) product.tierPrice = JSON.parse(product.tierPrice);
  // if (product?.images) product.images = JSON.parse(product.images);
  // if (product?.documents) product.documents = JSON.parse(product.documents);
  // if (product?.attributes) product.attributes = JSON.parse(product.attributes);
  if (product?.seller?.address)
    product.seller.address = JSON.parse(product.seller.address);

  const images = product?.images?.map((item: any) => ({
    original: item.url,
    thumbnail: item.url,
  }));

  const staticImages = [
    {
      original:
        'https://hips.hearstapps.com/hmg-prod/images/online-buying-and-delivery-concept-royalty-free-image-1675370119.jpg?crop=0.74996xw:1xh;center,top&resize=1200:*',
      thumbnail:
        'https://hips.hearstapps.com/hmg-prod/images/online-buying-and-delivery-concept-royalty-free-image-1675370119.jpg?crop=0.74996xw:1xh;center,top&resize=1200:*',
    },
    {
      original: 'https://media.timeout.com/images/105041644/image.jpg',
      thumbnail: 'https://media.timeout.com/images/105041644/image.jpg',
    },
    {
      original:
        'https://www.healthyeating.org/images/default-source/home-0.0/nutrition-topics-2.0/general-nutrition-wellness/2-2-2-2foodgroups_vegetables_detailfeature.jpg?sfvrsn=226f1bc7_6',
      thumbnail:
        'https://www.healthyeating.org/images/default-source/home-0.0/nutrition-topics-2.0/general-nutrition-wellness/2-2-2-2foodgroups_vegetables_detailfeature.jpg?sfvrsn=226f1bc7_6',
    },
  ];

  const attributeArray = [
    {
      name: 'HSN Code',
      id: 'rc7wtsk366',
      type: 'text',
      value: '#123456',
    },
    {
      name: 'Category',
      id: 'rc7wtsk363',
      type: 'text',
      value: 'Agriculture',
    },
    {
      name: 'Sub Category',
      id: 'rc7wtsk3683',
      type: 'text',
      value: 'Editable',
    },
    {
      name: 'Manufactured Date',
      id: 'mitLDQPsJGT',
      type: 'date',
      value: '07-05-2023',
    },
    {
      name: 'Expiry Date',
      id: 'mitLDQPsJG',
      type: 'date',
      value: '07-05-2023',
    },
    {
      name: 'SKU',
      id: 'bEKR7zfctR',
      type: 'text',
      value: 'BRAND123-BLK-M',
    },
    {
      name: 'Brand',
      id: 'bEKR7zf245',
      type: 'text',
      value: 'Own Brand',
    },
    {
      name: 'Storage type ',
      id: '8xzVIxxI0M',
      type: 'text',
      value: 'Dry Place',
    },
    {
      name: 'Shelf Life (Days)',
      id: 'sy4Of8d5lG',
      type: 'text',
      value: '20',
    },
    {
      name: 'Place of Origin',
      id: 'nET7uPUxRW',
      type: 'text',
      value: 'Shen CN',
    },
    {
      name: 'Product Type',
      id: 'zyqjbee8SD',
      type: 'text',
      value: 'Agriculture',
    },
    {
      name: 'Cultivation Type',
      id: '2SiG8B16Wg',
      type: 'text',
      value: 'Normal',
    },
    {
      name: 'Variety ',
      id: 'q2JQu39vwh',
      type: 'text',
      value: 'High Quality',
    },
    {
      name: 'Packing ',
      id: 'q2JQu39234hg',
      type: 'custom',
      value: '10 in a pack',
    },
  ];

  const imagesArray = [
    {
      url: 'https://gs1ca.org/gs1ca-components/images/icons/Product-Cert-Icon.png',
    },
    {
      url: 'https://gs1ca.org/gs1ca-components/images/icons/Product-Cert-Icon.png',
    },
    {
      url: 'https://gs1ca.org/gs1ca-components/images/icons/Product-Cert-Icon.png',
    },
  ];

  return (
    <>
      <div className="container max-width-none p-10">
        <div className="row">
          <h5 className="mb-1 mt-3">{product?.name || 'Product Name'} </h5>
          <div className="mb-2">
            <Star rating={3} maxRating={5} />
          </div>

          <div className="col-lg-8 col-md-6 col-sm-12">
            <div className="shadow-sm p-2 mb-5 bg-body-tertiary rounded d-flex align-items-center">
              <img
                src={YokidImage.src}
                alt="yokid_img"
                width={40}
                className="rounded"
              />

              <p className="text-decoration-underline mb-0 ms-2 fs-6">
                Qingdao Yokid Foods Co. Ltd.
              </p>
              <span className="verified-Circle d-inline-block ms-2">
                <p className="mb-0 fw-bold">Verified</p>
              </span>
            </div>

            {/* <ReactImageGallery thumbnailPosition={isMediumScreen ? 'left' : 'bottom'} showFullscreenButton={false} showPlayButton={false} items={images} /> */}
            {/* <SwiperCarousel images={product?.images} /> */}

            <ReactImageGallery
              thumbnailPosition={isMediumScreen ? 'left' : 'bottom'}
              showFullscreenButton={false}
              showPlayButton={false}
              items={images || staticImages}
            />
          </div>
          <div className="col-lg-4 col-md-6 col-sm-12">
            <div className="ps-lg-10 mt-6 mt-md-0">
              {/* <div className="fs-4 d-flex gap-2">
                {product?.tierPrice == null ? (
                  <b>${product?.listPrice}</b>
                ) : (
                  <>
                    {product?.tierPrice.map((data: any, index: any) => (
                      <div className="btn btn-outline-secondary" key={index}>
                        <div className="m0">{`$${data?.discountPrice}`}</div>
                        <div>
                          Qty {data?.minQty} to {data?.maxQty}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
              <hr className="my-6" /> */}
              <div className="card shadow-sm p-4">
                <small>Minimum order quantity: 10 metric tons</small>
                <h3 className='d-flex align-items-center'>
                  <span className="text-strike-through">$350.00</span>{' '}
                  <span className="text-none font-size-16 ms-2">$300.00</span>
                </h3>

                <hr className="my-3" />
                <h6 className="fw-bold">Quantity</h6>
                <Counter ProductID={product?.id} />
                <hr className="table my-3" />
                {/* <div className="ps-lg-10 mt-6 mt-md-0"> */}
                <table className=" mb-0">
                  <tbody>
                    <tr className="d-flex justify-content-between">
                      <td colSpan={4}>Item subtotal</td>
                      <td className="text-right">$0.00</td>
                    </tr>
                    <tr className="d-flex justify-content-between">
                      <td colSpan={4}>Shipping total</td>
                      <td className="text-right">To be negotiated</td>
                    </tr>
                    <tr className="fw-bold d-flex justify-content-between">
                      <td colSpan={4}>Subtotal</td>
                      <td className="text-right">$0.00</td>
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
                  <div className="ms-3">
                    <SellerChat sellerId={product?.sellerId} />
                  </div>
                </div>

                {/* </div> */}
              </div>

              {/* <hr className="my-6" /> */}
              {/* <table className="table table-borderless mb-0">
                <tbody>
                  <tr>
                    <td>Product Code:</td>
                    <td>{product?.code}</td>
                  </tr>
                  <tr>
                    <td>Availability:</td>
                    <td>{product?.stock > 0 ? 'In Stock' : 'Out of Stock'}</td>
                  </tr>
                  <tr>
                    <td>Type:</td>
                    <td>
                      {product?.productCategory?.name} /{' '}
                      {product?.productSubCategory?.name}
                    </td>
                  </tr>
                  <tr>
                    <td>Shipping:</td>
                    <td>
                      <small>{product?.leadTime} day shipping</small>
                    </td>
                  </tr>
                </tbody>
              </table> */}
            </div>
          </div>
        </div>

        <ul className="nav nav-pills nav-lb-tab mt-5" id="myTab" role="tablist">
          <li className="nav-item" role="presentation">
            <button
              // className="nav-link active"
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

          {/* <li className="nav-item mt-2">
            <SellerChat sellerId={product?.sellerId} />
          </li>
          <li className="nav-item mt-2">
            <RequestForQuote product={product} />
          </li> */}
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
                {/* {product?.attributes?.map((data: any, index: any) => (
                  <tr key={index}>
                    <td>{data?.name}</td>
                    <td>{data?.value}</td>
                  </tr>
                ))} */}
                {attributeArray?.map((data: any, index: number) => (
                  <tr key={index}>
                    <td>{data?.name}</td>
                    <td>{data?.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {activeTab == 'product-tab' ? (
            <div className="mb-7 mt-2">
              <h4>Product Certificate</h4>
              <div className="d-flex">
                {imagesArray.map((data: any, index: number) => (
                  <div key={index} className={index === 0 ? '' : 'ps-3'}>
                    <img
                      src={data.url}
                      alt="product_certified"
                      width={100}
                      height={100}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            ''
          )}

          {/* <div
            id="reviews-tab-pane"
            role="tabpanel"
            aria-labelledby="reviews-tab"
            tabIndex={0}
            className={`tab-pane fade ${
              activeTab === 'reviews-tab' ? 'active show' : ''
            }`}
          >
            {product?.feedbacks?.length !== 0 ? (
              <div className="my-8">
                <div className="row">
                  <div className="col-md-12">
                    <div className="d-flex justify-content-between align-items-center mb-8">
                      <div>
                        <h4>Reviews</h4>
                      </div>
                    </div>
                    {product?.feedbacks?.items?.map((item: any) => {
                      const { createdAt, rating } = item;
                      const itemCreatedAt = createdAt;
                      const formattedDate =
                        moment(itemCreatedAt).format('YYYY-MM-DD');
                      const formattedTime =
                        moment(itemCreatedAt).format('hh:mm:ss A');

                      return (
                        <div className="mb-10" key={item?.id}>
                          <div className="d-flex border-bottom pb-6 mb-6">
                            <img
                              src={
                                item?.buyerUser?.user?.photo
                                  ? item?.buyerUser?.user?.photo
                                  : 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                              }
                              className="rounded-circle avatar-lg"
                            />
                            <div className="ms-5">
                              <h6 className="mb-1">
                                {item?.buyerUser?.user?.name}
                              </h6>

                              <p className="small">
                                {' '}
                                <span className="text-muted">
                                  {formattedDate} {formattedTime}
                                </span>
                              </p>

                              <div className=" mb-2">
                                Rating:
                                <div className="star-rating">
                                  {[...Array(rating).slice(0, 5)].map(
                                    (star, index) => {
                                      index += 1;
                                      return (
                                        <span className="star" key={index}>
                                          {' '}
                                          <i className="bi bi-star-fill text-warning" />{' '}
                                        </span>
                                      );
                                    }
                                  )}
                                </div>
                              </div>
                              <p>{item?.comment}</p>
                            </div>
                          </div>
                       
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="my-4">
                <div className="col-md-4">
                  <h2>No Reviews Found</h2>
                </div>
              </div>
            )}
          </div> */}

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
                      <h4>Product Rating: 3/5</h4>
                      <span className="ms-3">
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />
                      </span>
                    </div>
                  </div>

                  <div className="d-flex flex-start mb-7 mt-2">
                    <button className="chip-buttons">All</button>
                    <button className="chip-buttons ms-2">
                      With photos/videos (20)
                    </button>
                    <button className="chip-buttons ms-2">5 stars (87)</button>
                    <button className="chip-buttons ms-2">4 stars (4)</button>
                  </div>

                  <div className="mb-8">
                    <div className="d-flex">
                      <img
                        src="https://wtx-cdn.s3.amazonaws.com/img/profile.png"
                        className="rounded-circle avatar-lg"
                      />
                      <div className="ms-5 mt-2">
                        <div className="d-flex">
                          <h6 className="mb-1">C***n</h6>

                          <span className="ms-3">
                            <ReactCountryFlag countryCode="GB" svg />
                          </span>
                        </div>

                        <p className="small">
                          {' '}
                          <span className="text-muted">{'Dec 05, 2023'}</span>
                        </p>

                        <div className=" mb-2">
                          <div className="star-rating">
                            <span className="star">
                              {' '}
                              <i className="bi bi-star-fill text-warning" />{' '}
                              <i className="bi bi-star-fill text-warning" />{' '}
                              <i className="bi bi-star-fill text-warning" />{' '}
                              <i className="bi bi-star-fill text-warning" />{' '}
                              <i className="bi bi-star-fill text-warning" />
                            </span>
                          </div>
                        </div>
                        <p>
                          Zoe did an amazing job and she made sure everything
                          was perfect, from manufacturing to delivery.
                        </p>
                        <p>Thank you</p>

                        <div
                          className="d-flex align-items-center"
                          onClick={handleShow}
                        >
                          <img
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-sq32sp90gwe.jpg"
                            width={50}
                            height={50}
                            alt="test_image"
                          />
                          <a
                            type="button"
                            href="javascript:void(0)"
                            className="link-btn"
                          >
                            272L_PP_garden_waste_bag
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2nd user */}

            <div className="mb-8">
              <div className="d-flex">
                <img
                  src="https://wtx-cdn.s3.amazonaws.com/img/profile.png"
                  className="rounded-circle avatar-lg"
                />
                <div className="ms-5">
                  <div className="d-flex">
                    <h6 className="mb-1">n***n</h6>
                    <span className="ms-3">
                      <ReactCountryFlag countryCode="MY" svg />
                    </span>
                  </div>
                  <p className="small">
                    {' '}
                    <span className="text-muted">{'Dec 05, 2023'}</span>
                  </p>

                  <div className=" mb-2">
                    <div className="star-rating">
                      <span className="star">
                        {' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />
                      </span>
                    </div>
                  </div>
                  <p>
                    faster delievery to malaysia..3 weeks only.good
                    quality..heavy duty..
                  </p>

                  <div
                    className="d-flex align-items-center"
                    onClick={handleShow}
                  >
                    <img
                      src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-sq32sp90gwe.jpg"
                      width={50}
                      height={50}
                      alt="test_image"
                    />
                    <a
                      type="button"
                      href="javascript:void(0)"
                      className="link-btn"
                    >
                      272L_PP_garden_waste_bag
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* 3rd user */}

            <div className="mb-8">
              <div className="d-flex">
                <img
                  src="https://wtx-cdn.s3.amazonaws.com/img/profile.png"
                  className="rounded-circle avatar-lg"
                />
                <div className="ms-5">
                  <div className="d-flex">
                    <h6 className="mb-1">J***n</h6>
                    <span className="ms-3">
                      <ReactCountryFlag countryCode="US" svg />
                    </span>
                  </div>

                  <p className="small">
                    {' '}
                    <span className="text-muted">{'Dec 05, 2023'}</span>
                  </p>

                  <div className=" mb-2">
                    <div className="star-rating">
                      <span className="star">
                        {' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />{' '}
                        <i className="bi bi-star-fill text-warning" />
                      </span>
                    </div>
                  </div>
                  <p>Mary give me big supporting, we cooperate very well.</p>
                  <p>Thank you</p>

                  <div
                    className="d-flex align-items-center"
                    onClick={handleShow}
                  >
                    <img
                      src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-sq32sp90gwe.jpg"
                      width={50}
                      height={50}
                      alt="test_image"
                    />
                    <a
                      type="button"
                      href="javascript:void(0)"
                      className="link-btn"
                    >
                      272L_PP_garden_waste_bag
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-start">
              <Paginator
                first={first}
                rows={rows}
                totalRecords={180}
                onPageChange={onPageChange}
                prevPageLinkIcon=""
              />
            </div>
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
            {/* <div className="my-4">
              <p className="mb-0">{product?.seller?.profile} </p>
              <div>
                <Link
                  href={`/product/${id}/${product?.sellerId}`}
                  className="btn btn-dark my-4"
                >
                  View Seller Profile
                </Link>
              </div>
            </div> */}
            <table className="table no-border mt-3">
              <tbody>
                <tr className="bg-white">
                  <td colSpan={2}>Farm Name</td>
                  <td>
                    {product?.seller?.name
                      ? product?.seller?.name
                      : 'Amber Farms'}
                    <span className="verified-Circle d-inline-block ms-2">
                      <p className="mb-0 fw-bold">Verified</p>
                    </span>
                  </td>
                  <td>
                    <div>
                      <Link
                        href={`/product/${id}/${product?.sellerId}`}
                        className="btn border"
                      >
                        View Seller Profile
                      </Link>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2}>Address</td>
                  {/* <td>{`${product?.seller?.address?.address_line1}, ${product?.seller?.address?.city}, ${product?.seller?.address?.country}`}</td> */}
                  <td>
                    {product?.seller == null
                      ? 'Amber Farms, Shenzhou, China - 72224'
                      : `${product?.seller?.address?.address_line1}, ${product?.seller?.address?.city}, ${product?.seller?.address?.country}`}
                  </td>
                </tr>
                <tr>
                  <td colSpan={2}>Phone Number</td>
                  <td>
                    {product?.seller?.phone
                      ? product?.seller?.phone
                      : 'XXXXXXXXX'}
                  </td>
                </tr>
                <tr>
                  <td colSpan={2}>Email</td>
                  <td>
                    {product?.seller?.email
                      ? product?.seller?.email
                      : 'amberfarms@hotmail.com'}
                  </td>
                </tr>
              </tbody>
            </table>

            <h4>About Business</h4>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris
              nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in
              reprehenderit in voluptate velit esse cillum dolore eu fugiat
              nulla pariatur. Excepteur sint occaecat cupidatat non proident,
              sunt in culpa qui officia deserunt mollit anim id est laborum.
            </p>
          </div>
        </div>
        {activeTab == 'product-tab' || activeTab == 'seller-tab' ? (
          <MoreProducts sellerId={product?.sellerId} tab={activeTab} />
        ) : (
          ''
        )}
      </div>

      <Modal size="lg" centered show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Review</Modal.Title>
        </Modal.Header>
        <Modal.Body className="mb-3">
          <div className="text-center">
            <img
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-sq32sp90gwe.jpg"
              alt="review_img"
              width={400}
            />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}
