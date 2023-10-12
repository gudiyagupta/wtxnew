/* eslint-disable */
import Layout from 'apps/buyer/components/PublicLayout/PublicLayout';
import styles from './page.module.css';


export interface IdProps { }

function Id(props: IdProps) {
  return (
    <div className='container'>
      <div className="card h-100 card-lg mt-10 mb-10">
        <div className="card-body p-6">
          <div className="d-md-flex justify-content-between">
            <div className="d-flex align-items-center mb-2 mb-md-0">
              <h2 className="mb-0">Order ID: #FC001</h2>
              <span className="badge bg-light-warning text-dark-warning ms-2">Pending</span>
            </div>
            <div className="d-md-flex">
              <div>
                {/* Cancel Button modal */}
                <button type="button" className="btn btn-primary" data-bs-toggle="modal" data-bs-target="#exampleModalCenter">
                  Cancel Order
                </button>
                {/* Cancel Modal */}
                <div className="modal fade" id="exampleModalCenter" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                  <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5 className="modal-title" id="exampleModalCenterTitle">Order #FC0001</h5>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                          {/* <span aria-hidden="true">×</span> */}
                        </button>
                      </div>
                      <div className="modal-body">
                        Are you sure you want to cancel this order?
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-primary">Yes, I am sure </button>
                        <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">No, don't cancel</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <div className="row">

              <div className="col-lg-3 col-md-3 col-12">
                <div className="mb-6">
                  <h6>Seller Details</h6>
                  <p className="mb-1 lh-lg">Organic Farms<br />
                    anderalex@example.com<br />
                    +998 99 22123456</p>
                  <a href="#">View Profile</a>
                </div>
              </div>

              <div className="col-lg-3 col-md-3 col-12">
                <div className="mb-6">
                  <h6>Shipping Address</h6>
                  <p className="mb-1 lh-lg">Gerg Harvell<br />
                    568, Suite Ave.<br />
                    Austrlia, 235153 <br />
                    Contact No. +91 99999 12345</p>
                </div>
              </div>
              <div className="col-lg-3 col-md-3 col-12">
                <div className="mb-6">
                  <h6>Billing Address</h6>
                  <p className="mb-1 lh-lg">Gerg Harvell<br />
                    568, Suite Ave.<br />
                    Austrlia, 235153 <br />
                    Contact No. +91 99999 12345</p>
                </div>
              </div>
              {/* address */}
              <div className="col-lg-3 col-md-3 col-12">
                <div className="mb-6">
                  <h6>Order Details</h6>
                  <p className="mb-1 lh-lg">Order ID: <span className="text-dark">FC001</span><br />
                    Order Date: <span className="text-dark">October 22, 2023</span><br />
                    Order Total: <span className="text-dark">$734.28</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-12">
            <div className="table-responsive">
              {/* Table */}
              <table className="table mb-0 text-nowrap table-centered">
                {/* Table Head */}
                <thead className="bg-light">
                  <tr>
                    <th>Products</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Review</th>
                  </tr>
                </thead>
                {/* tbody */}
                <tbody>
                  <tr>
                    <td>
                      <a href="#" className="text-inherit">
                        <div className="d-flex align-items-center">
                          <div>
                            <img src="../assets/images/products/product-img-1.jpg" className="icon-shape icon-lg" />
                          </div>
                          <div className="ms-lg-4 mt-2 mt-lg-0">
                            <h5 className="mb-0 h6">
                              Haldiram's Sev Bhujia
                            </h5>
                          </div>
                        </div>
                      </a>
                    </td>
                    <td><span className="text-body">$18.0</span></td>
                    <td>1</td>
                    <td>$18.00</td>
                    <td>
                      <a href="#" className="btn btn-primary">Review Product</a>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <a href="#" className="text-inherit">
                        <div className="d-flex align-items-center">
                          <div>
                            <img src="../assets/images/products/product-img-2.jpg" className="icon-shape icon-lg" />
                          </div>
                          <div className="ms-lg-4 mt-2 mt-lg-0">
                            <h5 className="mb-0 h6">
                              NutriChoice Digestive
                            </h5>
                          </div>
                        </div>
                      </a>
                    </td>
                    <td><span className="text-body">$24.0</span></td>
                    <td>1</td>
                    <td>$24.00</td>
                    <td>
                      <a href="#" className="btn btn-primary">Review Product</a>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <a href="#" className="text-inherit">
                        <div className="d-flex align-items-center">
                          <div>
                            <img src="../assets/images/products/product-img-3.jpg" className="icon-shape icon-lg" />
                          </div>
                          <div className="ms-lg-4 mt-2 mt-lg-0">
                            <h5 className="mb-0 h6">
                              Cadbury 5 Star Chocolate
                            </h5>
                          </div>
                        </div>
                      </a>
                    </td>
                    <td><span className="text-body">$32.0</span></td>
                    <td>1</td>
                    <td>$32.0</td>
                    <td>
                      <a href="#" className="btn btn-primary">Review Product</a>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <a href="#" className="text-inherit">
                        <div className="d-flex align-items-center">
                          <div>
                            <img src="../assets/images/products/product-img-4.jpg" className="icon-shape icon-lg" />
                          </div>
                          <div className="ms-lg-4 mt-2 mt-lg-0">
                            <h5 className="mb-0 h6">
                              Onion Flavour Potato
                            </h5>
                          </div>
                        </div>
                      </a>
                    </td>
                    <td><span className="text-body">$3.0</span></td>
                    <td>2</td>
                    <td>$6.0</td>
                    <td>
                      <a href="#" className="btn btn-primary">Review Product</a>
                    </td>
                  </tr>
                  <tr>
                    <td className="border-bottom-0 pb-0" />
                    <td className="border-bottom-0 pb-0" />
                    <td colSpan={1} className="fw-medium text-dark ">
                      {/* text */}
                      Sub Total :
                    </td>
                    <td className="fw-medium text-dark ">
                      {/* text */}
                      $80.00
                    </td>
                  </tr>
                  <tr>
                    <td className="border-bottom-0 pb-0" />
                    <td className="border-bottom-0 pb-0" />
                    <td colSpan={1} className="fw-medium text-dark ">
                      {/* text */}
                      Shipping Cost
                    </td>
                    <td className="fw-medium text-dark  ">
                      {/* text */}
                      $10.00
                    </td>
                  </tr>
                  <tr>
                    <td />
                    <td />
                    <td colSpan={1} className="fw-semi-bold text-dark ">
                      {/* text */}
                      Grand Total
                    </td>
                    <td className="fw-semi-bold text-dark ">
                      {/* text */}
                      $90.00
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default Id;
