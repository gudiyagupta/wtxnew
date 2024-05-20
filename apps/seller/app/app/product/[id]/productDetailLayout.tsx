'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { AdminPageHeader, Spinner } from '@wtx/shared/ui';
import Star from '../../../../components/star/star';
import { API } from 'aws-amplify';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useQuery } from '@apollo/client';
import { constants } from 'os';
import {
  GET_PRODUCT_DETAILS,
  GET_PRODUCT_REVIEWS,
  GET_SELLER_DETAIL_FOR_PRODUCT,
} from '../../../../graphql/queries/product';
import moment from 'moment';

interface Product {
  id?: string | null;
  active?: boolean | null;
  name?: string | null;
  attributes?: string | null;
  description?: string | null;
  image?: string | null;
  images?: string | null;
  listPrice?: number | null;
  tierPrice?: string | null;
  unitPrice?: number | null;
  weight?: number | null;
  rating?: number | null;
  stock?: number | null;
  seller?: Seller;
  farmId?: string | null;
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
}
// type Attribute = { name: string | null; value: string };

const ProductDetailLayout = () => {
  const [tab, setTab] = useState('details');
  const [showAll, setShowAll] = useState(false);
  const [product, setProduct] = useState<Product>();
  const [currentSellerId, setCurrentSellerId] = useState<any>(null);
  const [attributes, setAttributes] = useState<Attribute[] | Attribute>();
  // const [attributes, setAttributes] = useState<any>();
  const [seller, setSeller] = useState<Seller>();
  const [sellerAddress, setSellerAddress] = useState<Seller>();
  const [sellerRating, setSellerRating] = useState<Rating[]>();
  // const [sellerAddress, setSellerAddress] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const params = useParams();
  const Id = params.id;

console.log( moment("2024-05-16T11:20:35.721Z")
.local()
.format('HH')
.toString(), "date received")

  useEffect(() => {
    // Decode the JWT token when the component mounts
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setCurrentSellerId(decoded);
    }
  }, []);

  const { data: productDetailData } = useQuery(GET_PRODUCT_DETAILS, {
    variables: {
      sellerId: currentSellerId?.userId,
      productId: Id,
    },
  });

  const { data: productReviewsData } = useQuery(GET_PRODUCT_REVIEWS, {
    variables: {
      productId: Id,
    },
  });

  const { data: getSellerData } = useQuery(GET_SELLER_DETAIL_FOR_PRODUCT, {
    variables: {
      // productId: Id,
      productId: Id,
    },
  });

  useEffect(() => {
    if (productDetailData || productReviewsData || getSellerData) {
      fetchProduct();
    }
  }, [productDetailData, productReviewsData, getSellerData]);

  const fetchProduct = async () => {
    try {
      setIsLoading(true);
      const productDetail = productDetailData;
      const res = productDetail?.getProductDetailsById?.data;
      const review_res = productReviewsData;
      console.log(review_res, 'review resposne received');

      const seller_res = getSellerData;
      setProduct(res);
      setAttributes(res?.attributes || {});

      // // setAttributes(res?.data?.getProduct?.attributes);
      setSeller(seller_res?.getSellerDetailsForProduct?.data);
      // setSellerAddress(res?.data?.getProduct?.seller);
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

  const reviewData = [
    {
      title: 'Best Product in this range!!',
      estdTime: '1 hr',
      reviewerName: 'John Smith',
      rating: 1,
      description:
        'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. incididunt ut labore et dolore magna aliqua. Ut',
    },
    {
      title: 'Best Product in this range!!',
      estdTime: '1 hr',
      reviewerName: 'John Smith',
      rating: 3,
      description:
        'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. incididunt ut labore et dolore magna aliqua. Ut',
    },
    {
      title: 'Best Product in this range!!',
      estdTime: '1 hr',
      reviewerName: 'John Smith',
      rating: 3,
      description:
        'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. incididunt ut labore et dolore magna aliqua. Ut',
    },
    {
      title: 'Best Product in this range!!',
      estdTime: '1 hr',
      reviewerName: 'John Smith',
      rating: 3,
      description:
        'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. incididunt ut labore et dolore magna aliqua. Ut',
    },
    {
      title: 'Best Product in this range!!',
      estdTime: '1 hr',
      reviewerName: 'John Smith',
      rating: 3,
      description:
        'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. incididunt ut labore et dolore magna aliqua. Ut',
    },
  ];

  return (
    <>
      <div className="">
        <AdminPageHeader
          name={'Product Details'}
          buttonName="Back"
          link="/app/product"
          subButton="Publish Product"
        />
      </div>
      <Spinner show={isLoading}>
        <div className="d-lg-flex pb-1">
          <div className="card col">
            <div className="card-body ">
              <div className="row align-items-center">
                <div className="col-md-4 col-12">
                  <div className="text-center position-relative">
                    <span>
                      <img
                        src={product?.image ? product?.image : ''}
                        alt="Grocery Ecommerce Template"
                        className="my-3 img-fluid"
                      />
                    </span>
                  </div>
                </div>
                <div className="col-md-8 col-12 flex-grow-1">
                  <h4>{product?.name}</h4>
                  <p>
                    {showAll
                      ? product?.description
                      : (product?.description || '').substring(0, 200)}{' '}
                    <span
                      className="cursor-pointer"
                      onClick={() => setShowAll(!showAll)}
                    >
                      {showAll ? <b> Show Less</b> : <b>Show More</b>}
                    </span>
                  </p>
                  <h4 className="mt-3">Price:</h4>
                  <p> $ {product?.unitPrice}</p>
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

              <p>{product?.description}</p>
              <>
                <div className="row">
                  <div className="col-5">
                    <h5 className="mt-5">Key Specifications</h5>
                    {Array.isArray(attributes) ? (
                      attributes?.map((data: Attribute, i: number) => (
                        <div className="d-flex w-100" key={i}>
                          <ul className="list-group rounded-0 w-50">
                            {data?.name && (
                              <li className="list-group-item list-group-item-secondary border-right-0">
                                {data.name}
                              </li>
                            )}
                          </ul>
                          <ul className="list-group rounded-0 w-50">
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
                            <ul className="list-group rounded-0 w-50">
                              {Object.keys(attributes || {}).map(
                                (key, index) => (
                                  <li
                                    key={index}
                                    className="list-group-item list-group-item-secondary border-right-0"
                                  >
                                    {key}
                                  </li>
                                )
                              )}
                            </ul>
                            <ul className="list-group rounded-0 w-50">
                              {Object.values(attributes || {}).map(
                                (value, index) => (
                                  <>
                                    {value === '' || value === null ? (
                                      <li
                                        key={index}
                                        className="list-group-item border-left-0"
                                      >
                                        {'N/A'}
                                      </li>
                                    ) : (
                                      <li
                                        key={index}
                                        className="list-group-item border-left-0"
                                      >
                                        {value}
                                      </li>
                                    )}
                                  </>
                                )
                              )}
                            </ul>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="col-1"></div>
                  <div className="col-5">
                    <h5 className="mt-5">Reviews</h5>

                    <div
                      className="review_container"
                      style={{ maxHeight: '592px', overflowY: 'auto' }}
                    >
                      {sellerRating?.map((item, index) => (
                        <div className="row" key={index}>
                          <div className="d-flex justify-content-between mt-3">
                            <h5>Best Product in this range!!</h5>
                            <p>
                              {item?.updatedAt
                                ? moment(item?.updatedAt).format('HH')
                                : moment(item?.createdAt)
                                    .local()
                                    .format('HH')
                                    .toString()} hr
                            </p>
                          </div>
                          <div>
                            <p className="reviewer_name pb-0 mb-0">
                              {item?.buyerName}
                            </p>
                          </div>
                          <div className="d-flex mt-4">
                            <p className="mb-0">Product Rating</p>
                            <div className="mx-5">
                              <Star rating={item?.rating || 3} maxRating={5} />
                            </div>
                          </div>
                          <div className="col-12 mt-2">{item?.comment}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
              <h5 className="mt-5">Product Rating</h5>
              <div className="col-auto mb-3">
                <Star rating={product?.rating || 2} maxRating={5} />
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
                <h5>{seller?.name}</h5>
                <div className="d-flex mt-5">
                  <ul className="list-group rounded-0 w-50">
                    <li className="list-group-item list-group-item-secondary border-right-0">
                      Email:
                    </li>
                    <li className="list-group-item list-group-item-secondary border-right-0">
                      Phone:
                    </li>
                    <li className="list-group-item list-group-item-secondary border-right-0">
                      Website:
                    </li>
                    <li className="list-group-item list-group-item-secondary border-right-0">
                      Address:
                    </li>
                  </ul>
                  <ul className="list-group rounded-0 w-50">
                    <li className="list-group-item border-left-0">
                      {seller?.email ? seller?.email : 'N/A'}
                    </li>
                    <li className="list-group-item border-left-0">
                      {seller?.phone ? seller?.phone : 'N/A'}
                    </li>
                    <li className="list-group-item border-left-0">
                      {seller?.website ? seller?.website : 'N/A'}
                    </li>
                    <li className="list-group-item border-left-0">
                      {sellerAddress?.addressLine1 === '' ||
                      sellerAddress?.addressLine1 === null ? (
                        'N/A'
                      ) : (
                        <>
                          {sellerAddress?.addressLine1 &&
                            `${sellerAddress.addressLine1}, `}
                          {sellerAddress?.addressLine2 &&
                            `${sellerAddress.addressLine2}, `}
                          {sellerAddress?.city && `${sellerAddress.city}, `}
                          {sellerAddress?.state && `${sellerAddress.state}, `}
                          {sellerAddress?.country &&
                            `${sellerAddress.country}, `}
                          {sellerAddress?.postalCode &&
                            `${sellerAddress.postalCode}`}
                        </>
                      )}
                    </li>
                  </ul>
                </div>
                <h5 className="mt-5">Seller Rating</h5>
                <div className="col-auto  pb-3">
                  <div>
                    <Star rating={seller?.rating || 0} maxRating={5} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Spinner>
    </>
  );
};

export default ProductDetailLayout;
