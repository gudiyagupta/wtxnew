/* eslint-disable */
import Layout from 'apps/buyer/components/layout/layout';
import styles from './page.module.css';


export interface IdProps { }

export function Id(props: IdProps) {
  return (
    <Layout>
      <div className="row">
        <div className="col-md-6">

SLIDER NEEDS TO BE RENDERED
        </div>
        <div className="col-md-6">
          <div className="ps-lg-10 mt-6 mt-md-0">
            <h1 className="mb-1">Apple</h1>
            <div className="mb-4">
              <small className="text-warning"> <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-half" /></small><a href="#" className="ms-2">(30 reviews)</a></div>
            <div className="fs-4  d-flex gap-2">
              {/* RANGE PRICE */}
              <div className="btn btn-outline-secondary"><div className='m0'>$250</div>
                <div>Qty 1 to 50</div>
              </div>
              <div className="btn btn-outline-secondary"><div className='m0'>$200</div>
                <div>Qty 51 to 100</div>
              </div>
              <div className="btn btn-outline-secondary"><div className='m0'>$180</div>
                <div>Qty 101 to 150</div>
              </div>
              <div className="btn btn-outline-secondary"><div className='m0'>$160</div>
                <div>Qty 151 to 200</div>
              </div>
              {/* RANGE PRICE ENDS */}
            </div>
            <hr className="my-6" />
            <div>
              {/* COUNTER */}
              <div className="input-group input-spinner  ">
                <input type="button" defaultValue="-" className="button-minus  btn  btn-sm " data-field="quantity" />
                <input type="number" step={1} max={10} defaultValue={1} name="quantity" className="quantity-field form-control-sm form-input   " />
                <input type="button" defaultValue="+" className="button-plus btn btn-sm " data-field="quantity" />
              </div>
            </div>
            <div className="mt-3 row justify-content-start g-2 align-items-center">
              <div className="col-xxl-4 col-lg-4 col-md-5 col-5 d-grid">
                <button type="button" className="btn btn-primary"><i className="feather-icon icon-shopping-bag me-2" />Add to
                  cart</button>
              </div>
              <div className="col-md-4 col-4">
                <a className="btn btn-light " href="shop-wishlist.html" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist"><i className="feather-icon icon-heart" /></a>
              </div>
            </div>
            <hr className="my-6" />
            <div>
              <table className="table table-borderless mb-0">
                <tbody>
                  <tr>
                    <td className={styles.tableData}>Product Code:</td>
                    <td>FBB00255</td>
                  </tr>
                  <tr>
                    <td className={styles.tableData}>Availability:</td>
                    <td>In Stock</td>
                  </tr>
                  <tr>
                    <td className={styles.tableData}>Type:</td>
                    <td>Fruits</td>
                  </tr>
                  <tr>
                    <td className={styles.tableData}>Shipping:</td>
                    <td><small>01 day shipping.<span className="text-muted">( Free pickup today)</span></small></td>
                  </tr>
                </tbody>
              </table>
            </div>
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
              <button className="nav-link" id="sellerInfo-tab" data-bs-toggle="tab" data-bs-target="#sellerInfo-tab-pane" type="button" role="tab" aria-controls="sellerInfo-tab-pane" aria-selected="false" disabled tabIndex={-1}>Seller
                Info</button>
            </li>
          </ul>
          {/* tab content */}
          <div className="tab-content" id="myTabContent">
            {/* tab pane */}
            <div className="tab-pane fade active show" id="product-tab-pane" role="tabpanel" aria-labelledby="product-tab" tabIndex={0}>
              <div className="my-8">
                <p className='mb-0'>Lorem ipsum dolor sit amet consectetur adipisicing elit. Ducimus unde dolore, debitis voluptates itaque voluptatem corporis quae, sapiente dolorum quam atque saepe in! In numquam fuga molestias minus, natus neque reprehenderit quis suscipit magni vel ipsa, necessitatibus dolores sint ad, voluptate laboriosam quod velit. In provident ipsum adipisci repellendus natus saepe placeat magnam quod laudantium repellat, eius necessitatibus modi numquam rem exercitationem ea, quos minima, odio soluta voluptatum autem? Rem molestias beatae cupiditate quibusdam totam omnis corporis aliquid culpa mollitia minima. Facere dicta nostrum eligendi. Vero veritatis esse repellat possimus, itaque non suscipit, officia inventore distinctio velit optio fuga nostrum. </p>
                <div>
                </div>
              </div>
              <div className="row">
                  <div className="col-12">
                    <h4 className="mb-4">Details</h4>
                  </div>
                  <div className="col-12 col-lg-6">
                    <table className="table table-striped">
                      {/* table */}
                      <tbody>
                        <tr>
                          <th>Weight</th>
                          <td>1000 Grams</td>
                        </tr>
                        <tr>
                          <th>Ingredient Type</th>
                          <td>Vegetarian</td>
                        </tr>
                        <tr>
                          <th>Brand</th>
                          <td>Dmart</td>
                        </tr>
                        <tr>
                          <th>Item Package Quantity</th>
                          <td>1</td>
                        </tr>
                        <tr>
                          <th>Form</th>
                          <td>Larry the Bird</td>
                        </tr>
                        <tr>
                          <th>Manufacturer</th>
                          <td>Dmart</td>
                        </tr>
                        <tr>
                          <th>Net Quantity</th>
                          <td>340.0 Gram</td>
                        </tr>
                        <tr>
                          <th>Product Dimensions</th>
                          <td>9.6 x 7.49 x 18.49 cm</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="col-12 col-lg-6">
                    <table className="table table-striped">
                      {/* table */}
                      <tbody>
                        <tr>
                          <th>ASIN</th>
                          <td>SB0025UJ75W</td>
                        </tr>
                        <tr>
                          <th>Best Sellers Rank</th>
                          <td>#2 in Fruits</td>
                        </tr>
                        <tr>
                          <th>Date First Available</th>
                          <td>30 April 2022</td>
                        </tr>
                        <tr>
                          <th>Item Weight</th>
                          <td>500g</td>
                        </tr>
                        <tr>
                          <th>Generic Name</th>
                          <td>Banana Robusta</td>
                        </tr>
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
                      <div className="d-grid">
                        <h4>Review this product</h4>
                        <p className="mb-0">Share your thoughts with other customers.</p>
                        <a href="#" className="btn btn-outline-gray-400 mt-4 text-muted">Write the Review</a>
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
                          <div>
                            <div className="border icon-shape icon-lg border-2 ">
                              <img src="https://freshcart.codescandy.com/assets/images/products/product-img-1.jpg" className="img-fluid " />
                            </div>
                            <div className="border icon-shape icon-lg border-2 ms-1 ">
                              <img src="https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg" className="img-fluid " />
                            </div>
                            <div className="border icon-shape icon-lg border-2 ms-1 ">
                              <img src="https://freshcart.codescandy.com/assets/images/products/product-img-3.jpg" className="img-fluid " />
                            </div>
                          </div>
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
            <div className="tab-pane fade" id="sellerInfo-tab-pane" role="tabpanel" aria-labelledby="sellerInfo-tab" tabIndex={0}>...</div>
          </div>
        </div>
      </div>
  
  {/* Modal for Chat with us */}
      <div className='mb-5'>
        <button type="button" className="btn btn-primary" data-bs-toggle="modal" data-bs-target="#exampleModalCenter">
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
                <button type="button" className="btn btn-primary">Send Message</button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </Layout>
  );
}

export default Id;
