"use client"

/* eslint-disable */
import { GraphQLQuery } from '@aws-amplify/api';
import Layout from 'apps/buyer/components/layout/layout';
import { API } from 'aws-amplify';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import StarRatings from 'react-star-ratings';
import 'react-toastify/dist/ReactToastify.css';
import 'swiper/css';
import 'swiper/css/pagination';
import { Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/swiper-bundle.css';

const getProduct = /* GraphQL */ `query GetProduct($id: ID!) {
  getProduct(id: $id) {
    id
    name
    description
    image
    images
    documents
    listPrice
    unitPrice
    tierPrice
    unitType
    taxCategoryId
    attributes
    weight
    active
    verified
    taxExempt
    keywords
    leadTime
    rating
    stock
    sellerId
    seller {
      id
      name
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      rating
      bank
      age
      gender
      createdAt
      updatedAt
      __typename
    }
    productCategoryId
    productCategory {
      id
      productType
      name
      image
      active
      createdAt
      updatedAt
      __typename
    }
    productSubCategoryId
    productSubCategory {
      id
      name
      image
      active
      productCategoryId
      createdAt
      updatedAt
      __typename
    }
    feedbacks {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    __typename
  }
}
`

function Id() {
  const param = useParams();
  const Id = param.id
  const [product, setProduct] = useState<any>()
  const [images, setImages] = useState<any>()
  const [attributes, setAttributes] = useState<any>()
  const [seller, setSeller] = useState<any>()
  const [sellerAddress, setSellerAddress] = useState<any>()
  const router = useRouter();
  const [count, setCount] = useState(1);
  const [error, setError] = useState<string>()

  console.log('hi')
  const handleIncrement = () => {
    setCount(count + 1);
  };
  const handleDecrement = () => {
    if (count > 1) {
      setCount(count - 1);
    }
  };

  useEffect(() => {
    fetchProduct()
  }, [])

  const fetchProduct = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<any>>({
        query: getProduct,
        variables: { id: Id }
      })
      console.log("PROD DETAILS------->>>>>>>>>", res?.data?.getProduct?.stock)
      setProduct(res?.data?.getProduct)
      setImages(JSON.parse(res?.data?.getProduct?.images))
      setAttributes(JSON.parse(res?.data?.getProduct?.attributes))
      setSeller(res?.data?.getProduct?.seller)
      setSellerAddress(JSON.parse(res?.data?.getProduct?.seller?.address))
    } catch (error) {
      console.log("error", error)
    }
  }
  const handleAddToCart = () => {

    if (product?.stock > count) {
      const existingCartItemsString = localStorage.getItem('cartItems');
      const existingCartItems = existingCartItemsString ? JSON.parse(existingCartItemsString) : [];
      const existingCartItem = existingCartItems.find((item: any) => item.id === product?.id);
      if (existingCartItem) {
        existingCartItem.quantity += count;
      } else {
        const cartItem = {
          id: product?.id,
          name: product?.name,
          rating: null,
          review: null,
          quantity: count,
          sellerId: seller?.id,
          price: product?.listPrice,
          weight: product?.weight,
          thumbnail: product?.image,
          tierPrice: product?.tierPrice,
          unit: product?.unitType
        };
        existingCartItems.push(cartItem);
      }
      const updatedCartItemsString = JSON.stringify(existingCartItems);
      localStorage.setItem('cartItems', updatedCartItemsString);
      toast.success("Item Added to cart");
    }

    else {
      setError("Unfortunately we don't have the number of items you are requesting for.");
      toast.error("Out of stock!!")
    }
  };

  return (
    <Layout>
      <div className='container'>
        <div className="row">
          <div className="col-md-6">
            <Swiper
              pagination={{
                clickable: true,
              }}
              autoplay={{
                delay: 2500,
                disableOnInteraction: false,
              }}
              navigation={true}
              modules={[Pagination, Navigation]}
              className="mySwiper"
            >
              {
                images?.map((data: any, index: any) =>
                (
                  <SwiperSlide key={index}><img src={data?.url} /></SwiperSlide>
                ))
              }
            </Swiper>
          </div>
          <div className="col-md-6">
            <div className="ps-lg-10 mt-6 mt-md-0">
              <h1 className="mb-1">{product?.name}</h1>
              <div className="mb-4 mt-4">
                {product?.rating ?
                  (
                    <StarRatings rating={product?.rating} starRatedColor='#FFCD3C' starDimension='14px' starSpacing='1px' />
                  ) :
                  (
                    <b><i>No Ratings Provided</i></b>
                  )
                }
              </div>
              <div className="fs-4  d-flex gap-2">
                {product?.tierPrice == null ? (<b>$ {product?.listPrice}</b>) : (
                  <>
                    {
                      // RANGE PRICE
                      JSON.parse(product?.tierPrice).map((data: any, index: any) => (
                        <div className="btn btn-outline-secondary" key={index}>
                          <div className='m0'>{`$ ${data?.discountPrice}`}</div>
                          <div>Qty {data?.minQty} to {data?.maxQty}</div>
                        </div>
                      ))
                    }
                  </>
                )
                }
              </div>
              <hr className="my-6" />
              <div>
                {/* COUNTER */}
                <div className="input-group input-spinner">
                  <input
                    className="button-minus btn btn-sm"
                    type="button"
                    value="-"
                    onClick={handleDecrement}
                  />
                  <input
                    className="quantity-field form-control-sm form-input"
                    type="number"
                    value={count}
                    readOnly
                  />
                  <input
                    className="button-plus btn btn-sm"
                    type="button"
                    value="+"
                    onClick={handleIncrement}
                  />
                </div>
              </div>
              <div className="mt-3 row justify-content-start g-2 align-items-center">
                <div className="col-xxl-4 col-lg-4 col-md-5 col-5 d-grid">
                  <button type="button" className="btn btn-dark" onClick={handleAddToCart}><i className="feather-icon icon-shopping-bag me-2" />Add to
                    cart</button>
                </div>
                {error &&
                  <p className='text-danger mt-8'>{error}</p>
                }
              </div>
              <hr className="my-6" />

            </div>
          </div>
        </div>
        {/* TABS */}
        <div className="row">
          <div className="col-md-12">
            <ul className="nav nav-pills nav-lb-tab" id="myTab" role="tablist">

              <li className="nav-item" role="presentation">
                <button className="nav-link active" id="product-tab" data-bs-toggle="tab" data-bs-target="#product-tab-pane" type="button" role="tab" aria-controls="product-tab-pane" aria-selected="true">Product Description</button>
              </li>

              <li className="nav-item" role="presentation">
                <button className="nav-link" id="reviews-tab" data-bs-toggle="tab" data-bs-target="#reviews-tab-pane" type="button" role="tab" aria-controls="reviews-tab-pane" aria-selected="false" tabIndex={-1}>Reviews</button>
              </li>

              <li className="nav-item" role="presentation">
                <button className="nav-link" id="sellerInfo-tab" data-bs-toggle="tab" data-bs-target="#sellerInfo-tab-pane" type="button" role="tab" aria-controls="sellerInfo-tab-pane" aria-selected="false" tabIndex={-1}>Seller
                  Info</button>
              </li>
            </ul>
            {/* tab content */}
            <div className="tab-content" id="myTabContent">
              {/* tab pane */}
              <div className="tab-pane fade active show" id="product-tab-pane" role="tabpanel" aria-labelledby="product-tab" tabIndex={0}>
                <div className="my-8">
                  <p className='mb-0'>{product?.description} </p>
                  <div>
                  </div>
                </div>
                <div className="row">
                  <div className="col-12">
                    <h4 className="mb-4">Details</h4>
                  </div>
                  <div className="col-12 col-lg-8">
                    <table className="table table-striped">
                      {/* table */}
                      <tbody>
                        {attributes?.map((data: any, index: any) => (
                          <tr key={index}>
                            <th>{data?.name}</th>
                            <td>{data?.value}</td>
                          </tr>
                        ))
                        }
                      </tbody>
                    </table>
                  </div>

                </div>
              </div>
              {/* tab pane */}
              <div className="tab-pane fade" id="reviews-tab-pane" role="tabpanel" aria-labelledby="reviews-tab" tabIndex={0}>
                <div className="my-8">
                  {/* row */}
                  <div className="row">
                    <div className="col-md-4">
                      <div className="me-lg-12 mb-6 mb-md-0">
                        <div className="mb-5">
                          {/* title */}
                          <h4 className="mb-3">Customer reviews</h4>
                          <span>
                            {/* rating */} <small className="text-warning"> <i className="bi bi-star-fill" />
                              <i className="bi bi-star-fill" />
                              <i className="bi bi-star-fill" />
                              <i className="bi bi-star-fill" />
                              <i className="bi bi-star-half" /></small><span className="ms-3">4.1 out of 5</span><small className="ms-3">11,130 global ratings</small></span>
                        </div>
                        <div className="mb-8">
                          {/* progress */}
                          <div className="d-flex align-items-center mb-2">
                            <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">5</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                            <div className="w-100">
                              <div className="progress" style={{ height: 6 }}>
                                <div className="progress-bar bg-warning" role="progressbar" style={{ width: '60%' }} aria-valuenow={60} aria-valuemin={0} aria-valuemax={100} />
                              </div>
                            </div><span className="text-muted ms-3">53%</span>
                          </div>
                          {/* progress */}
                          <div className="d-flex align-items-center mb-2">
                            <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">4</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                            <div className="w-100">
                              <div className="progress" style={{ height: 6 }}>
                                <div className="progress-bar bg-warning" role="progressbar" style={{ width: '50%' }} aria-valuenow={50} aria-valuemin={0} aria-valuemax={50} />
                              </div>
                            </div><span className="text-muted ms-3">22%</span>
                          </div>
                          {/* progress */}
                          <div className="d-flex align-items-center mb-2">
                            <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">3</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                            <div className="w-100">
                              <div className="progress" style={{ height: 6 }}>
                                <div className="progress-bar bg-warning" role="progressbar" style={{ width: '35%' }} aria-valuenow={35} aria-valuemin={0} aria-valuemax={35} />
                              </div>
                            </div><span className="text-muted ms-3">14%</span>
                          </div>
                          {/* progress */}
                          <div className="d-flex align-items-center mb-2">
                            <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">2</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                            <div className="w-100">
                              <div className="progress" style={{ height: 6 }}>
                                <div className="progress-bar bg-warning" role="progressbar" style={{ width: '22%' }} aria-valuenow={22} aria-valuemin={0} aria-valuemax={22} />
                              </div>
                            </div><span className="text-muted ms-3">5%</span>
                          </div>
                          {/* progress */}
                          <div className="d-flex align-items-center mb-2">
                            <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">1</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                            <div className="w-100">
                              <div className="progress" style={{ height: 6 }}>
                                <div className="progress-bar bg-warning" role="progressbar" style={{ width: '14%' }} aria-valuenow={14} aria-valuemin={0} aria-valuemax={14} />
                              </div>
                            </div><span className="text-muted ms-3">7%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-8">
                      <div className="mb-10">
                        <div className="d-flex justify-content-between align-items-center mb-8">
                          <div>

                            <h4>Reviews</h4>
                          </div>
                          <div>
                            <select className="form-select">
                              <option selected>Top Review</option>
                              <option value={1}>One</option>
                              <option value={2}>Two</option>
                              <option value={3}>Three</option>
                            </select>
                          </div>
                        </div>
                        <div className="d-flex border-bottom pb-6 mb-6">
                          <img src="https://freshcart.codescandy.com/assets/images/avatar/avatar-10.jpg" className="rounded-circle avatar-lg" />
                          <div className="ms-5">
                            <h6 className="mb-1">
                              Shankar Subbaraman
                            </h6>

                            <p className="small"> <span className="text-muted">30 December 2022</span></p>

                            <div className=" mb-2">
                              <i className="bi bi-star-fill text-warning" />
                              <i className="bi bi-star-fill text-warning" />
                              <i className="bi bi-star-fill text-warning" />
                              <i className="bi bi-star-fill text-warning" />
                              <i className="bi bi-star-fill text-warning" />

                            </div>
                            {/* text*/}
                            <p>Product quality is good. But, weight seemed less than 1kg. Since it is being sent in open
                              package, there is a possibility of pilferage in between. FreshCart sends the veggies and
                              fruits through sealed plastic covers and Barcode on the weight etc. .</p>
                          </div>
                        </div>
                        <div>
                          <a href="#" className="btn btn-outline-gray-400 text-muted">Read More Reviews</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* tab pane */}
              <div className="tab-pane fade" id="sellerInfo-tab-pane" role="tabpanel" aria-labelledby="sellerInfo-tab" tabIndex={0}>
                <div className="my-8">
                  <p className='mb-0'>{seller?.profile} </p>
                  <div>
                  </div>
                </div>
                <div className="row">
                  <div className="col-12">
                    <h4 className="mb-4">Details</h4>
                  </div>
                  <div className="col-12 col-lg-8">
                    <table className="table table-striped">
                      {/* table */}
                      <tbody>
                        <tr>
                          <th>Name</th>
                          <td>{seller?.name}</td>
                        </tr>
                        <tr
                        >
                          <th>Address</th>
                          <td>{`${sellerAddress?.address_line1},${sellerAddress?.address_line2},${sellerAddress?.city},${sellerAddress?.country}`}</td>
                        </tr>
                        <tr><th>Phone</th>
                          <td>{seller?.phone}</td></tr>
                        <tr>
                          <th>Email</th>
                          <td>{seller?.email}</td>
                        </tr>

                      </tbody>

                    </table>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal for Chat with us */}
        <div className='mb-5'>
          <button type="button" className="btn btn-dark" data-bs-toggle="modal" data-bs-target="#exampleModalCenter">
            Chat with us
          </button>
          <div className="modal fade" id="exampleModalCenter" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title" id="exampleModalCenterTitle">Chat with us</h5>
                  <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                  </button>
                </div>
                <div className="modal-body">
                  <form>
                    <div className="mb-3">
                      <label htmlFor="quantity" className="col-form-label">Quantity:</label>
                      <input type="number" className="form-control" id="quantity" />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="message-text" className="col-form-label">Message:</label>
                      <textarea className="form-control" id="message-text" defaultValue={""} />
                    </div>
                  </form>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                  <button type="button" className="btn btn-dark">Send Message</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Id;
