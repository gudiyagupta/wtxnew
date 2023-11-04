import { GraphQLQuery } from "@aws-amplify/api";
import Layout from "apps/buyer/components/layout/layout";
import { API } from "aws-amplify";
import { Metadata } from "next";
import { getProduct } from "src/graphql/queries";

async function getProductById(id: string) {
  const response: any = await API.graphql<GraphQLQuery<any>>({
    query: getProduct,
    variables: { id: id }
  })

  let product = response.data.getProduct;
  product.tierPrice = JSON.parse(product?.tierPrice)
  product.attributes = JSON.parse(product?.attributes)
  product.documents = JSON.parse(product?.documents)
  product.images = JSON.parse(product?.images)
  if (product.seller?.address) product.seller.address = JSON.parse(product.seller.address)

  return product;
}

type Props = {
  params: { id: string }
  searchParams: { [key: string]: string | string[] | undefined }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = params.id
  const product = await getProductById(id)

  return {
    title: `${product.name} - WorldTradeX`,
  }
}

export default async function Id({ params }: Props) {
  const id = params.id
  const product = await getProductById(id);

  return (
    <Layout>
      <div className="container">
        <div className="row">
          <div className="col-md-6">
            {/* <Swiper modules={[Pagination, Navigation]} className="mySwiper">
              {
                product?.images?.map((data: any, index: any) =>
                (
                  <SwiperSlide key={index}>
                    <img src={data?.url} />
                  </SwiperSlide>
                ))
              }
            </Swiper> */}
          </div>
          <div className="col-md-6">
            <div className="ps-lg-10 mt-6 mt-md-0">
              <h1 className="mb-1">{product?.name}</h1>
              <div className="mb-4">
                {/* {
                  product?.rating && <StarRatings rating={product?.rating} starRatedColor="#FFCD3C" starDimension="16px" starSpacing="2px" />
                } */}
              </div>

              <div className="fs-4 d-flex gap-2">
                {
                  product?.tierPrice == null ? (<b>$ {product?.listPrice}</b>) : (
                    <>
                      {
                        product?.tierPrice.map((data: any, index: any) => (
                          <div className="btn btn-outline-secondary" key={index}>
                            <div className="m0">{`$${data?.discountPrice}`}</div>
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
                <div className="input-group input-spinner">
                  {/* <input className="button-minus btn btn-sm" type="button" value="-" onClick={handleDecrement} />
                  <input className="quantity-field form-control-sm form-input" type="number" value={count} readOnly />
                  <input className="button-plus btn btn-sm" type="button" value="+" onClick={handleIncrement} /> */}
                </div>
              </div>
              <div className="mt-3 row justify-content-start g-2 align-items-center">
                <div className="col-xxl-4 col-lg-4 col-md-5 col-5 d-grid">
                  {/* <button type="button" className="btn btn-dark" onClick={handleAddToCart}><i className="feather-icon icon-shopping-bag me-2" />
                    Add to Cart
                  </button> */}
                </div>
              </div>

              <hr className="my-6" />

              <table className="table table-borderless mb-0">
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
                    <td>{product?.productCategory?.name} / {product?.productSubCategory?.name}</td>
                  </tr>
                  <tr>
                    <td>Shipping:</td>
                    <td><small>{product?.leadTime} day shipping</small></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <ul className="nav nav-pills nav-lb-tab" id="myTab" role="tablist">
          <li className="nav-item" role="presentation">
            <button className="nav-link active" id="product-tab" data-bs-toggle="tab" data-bs-target="#product-tab-pane" type="button" role="tab" aria-controls="product-tab-pane" aria-selected="true">
              Product Description
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button className="nav-link" id="reviews-tab" data-bs-toggle="tab" data-bs-target="#reviews-tab-pane" type="button" role="tab" aria-controls="reviews-tab-pane" aria-selected="false" tabIndex={-1}>
              Reviews
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button className="nav-link" id="seller-tab" data-bs-toggle="tab" data-bs-target="#seller-tab-pane" type="button" role="tab" aria-controls="seller-tab-pane" aria-selected="false" tabIndex={-1}>
              Seller Info
            </button>
          </li>
        </ul>
        <div className="tab-content" id="myTabContent">
          <div className="tab-pane fade active show" id="product-tab-pane" role="tabpanel" aria-labelledby="product-tab" tabIndex={0}>
            <div className="my-4">
              <p className="mb-0">{product?.description} </p>
              <div>
              </div>
            </div>

            <table className="table table-striped">
              <tbody>
                {
                  product?.attributes?.map((data: any, index: any) => (
                    <tr key={index}>
                      <td>{data?.name}</td>
                      <td>{data?.value}</td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>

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
                            <div className="progress-bar bg-warning" role="progressbar" style={{ width: "60%" }} aria-valuenow={60} aria-valuemin={0} aria-valuemax={100} />
                          </div>
                        </div><span className="text-muted ms-3">53%</span>
                      </div>
                      {/* progress */}
                      <div className="d-flex align-items-center mb-2">
                        <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">4</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                        <div className="w-100">
                          <div className="progress" style={{ height: 6 }}>
                            <div className="progress-bar bg-warning" role="progressbar" style={{ width: "50%" }} aria-valuenow={50} aria-valuemin={0} aria-valuemax={50} />
                          </div>
                        </div><span className="text-muted ms-3">22%</span>
                      </div>
                      {/* progress */}
                      <div className="d-flex align-items-center mb-2">
                        <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">3</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                        <div className="w-100">
                          <div className="progress" style={{ height: 6 }}>
                            <div className="progress-bar bg-warning" role="progressbar" style={{ width: "35%" }} aria-valuenow={35} aria-valuemin={0} aria-valuemax={35} />
                          </div>
                        </div><span className="text-muted ms-3">14%</span>
                      </div>
                      {/* progress */}
                      <div className="d-flex align-items-center mb-2">
                        <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">2</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                        <div className="w-100">
                          <div className="progress" style={{ height: 6 }}>
                            <div className="progress-bar bg-warning" role="progressbar" style={{ width: "22%" }} aria-valuenow={22} aria-valuemin={0} aria-valuemax={22} />
                          </div>
                        </div><span className="text-muted ms-3">5%</span>
                      </div>
                      {/* progress */}
                      <div className="d-flex align-items-center mb-2">
                        <div className="text-nowrap me-3 text-muted"><span className="d-inline-block align-middle text-muted">1</span><i className="bi bi-star-fill ms-1 small text-warning" /></div>
                        <div className="w-100">
                          <div className="progress" style={{ height: 6 }}>
                            <div className="progress-bar bg-warning" role="progressbar" style={{ width: "14%" }} aria-valuenow={14} aria-valuemin={0} aria-valuemax={14} />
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
                          <option>Top Review</option>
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

          <div className="tab-pane fade" id="seller-tab-pane" role="tabpanel" aria-labelledby="seller-tab" tabIndex={0}>
            <div className="my-4">
              <p className="mb-0">{product?.seller?.profile} </p>
              <div>
              </div>
            </div>
            <table className="table table-striped">
              <tbody>
                <tr>
                  <td>Name</td>
                  <td>{product?.seller?.name}</td>
                </tr>
                <tr>
                  <td>Address</td>
                  <td>{`${product?.seller?.address?.address_line1}, ${product?.seller?.address?.city}, ${product?.seller?.address?.country}`}</td>
                </tr>
                <tr>
                  <td>Phone</td>
                  <td>{product?.seller?.phone}</td></tr>
                <tr>
                  <td>Email</td>
                  <td>{product?.seller?.email}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}