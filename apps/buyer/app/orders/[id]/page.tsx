/* eslint-disable */
import Layout from 'apps/buyer/components/layout/layout';
import styles from './page.module.css';

const data = [
  {
    id: '1',
    name: 'Haldiram Bhujia',
    image:
      'https://freshcart.codescandy.com/assets/images/products/product-img-1.jpg',
    price: '$5.99',
    quantity: '1',
  },
  {
    id: '2',
    name: 'Nutri Digestive',
    image:
      'https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg',
    price: '$2.49',
    quantity: '1',
  },
  {
    id: '3',
    name: 'Cadbury 5 Star',
    image:
      'https://freshcart.codescandy.com/assets/images/products/product-img-3.jpg',
    price: '$1.99',
    quantity: '1',
  },
  {
    id: '4',
    name: 'Onion Flavour Lays',
    image:
      'https://freshcart.codescandy.com/assets/images/products/product-img-4.jpg',
    price: '$1.25',
    quantity: '1',
  },
  {
    id: '5',
    name: 'Salted Instant Popcorn',
    image:
      'https://freshcart.codescandy.com/assets/images/products/product-img-5.jpg',
    price: '$3.79',
    quantity: '1',
  },
];

export interface IdProps { }

export function Id(props: IdProps) {
  return (
    <Layout>
      <div className="card h-100 card-lg mt-10 mb-10">
        <div className="card-body p-6">
          <div className="d-md-flex justify-content-between">
            <div className="d-flex align-items-center mb-2 mb-md-0">
              <h2 className="mb-0">Order ID: #FC001</h2>
              <span className="badge bg-light-warning text-dark-warning ms-2">
                Pending
              </span>
            </div>
            <div className="d-md-flex">
              <div>
                {/* Cancel Button modal */}
                <button
                  type="button"
                  className="btn btn-primary"
                  data-bs-toggle="modal"
                  data-bs-target="#exampleModalCenter"
                >
                  Cancel Order
                </button>
                {/* Cancel Modal */}
                <div
                  className="modal fade"
                  id="exampleModalCenter"
                  tabIndex={-1}
                  role="dialog"
                  aria-labelledby="exampleModalCenterTitle"
                  aria-hidden="true"
                >
                  <div
                    className="modal-dialog modal-dialog-centered"
                    role="document"
                  >
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5
                          className="modal-title"
                          id="exampleModalCenterTitle"
                        >
                          Order #FC0001
                        </h5>
                        <button
                          type="button"
                          className="btn-close"
                          data-bs-dismiss="modal"
                          aria-label="Close"
                        >
                          {/* <span aria-hidden="true">×</span> */}
                        </button>
                      </div>
                      <div className="modal-body">
                        Are you sure you want to cancel this order?
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-primary">
                          Yes, I am sure{' '}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          data-bs-dismiss="modal"
                        >
                          No, don't cancel
                        </button>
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
                  <p className="mb-1 lh-lg">
                    Organic Farms
                    <br />
                    anderalex@example.com
                    <br />
                    +998 99 22123456
                  </p>
                  <a href="#">View Profile</a>
                </div>
              </div>

              <div className="col-lg-3 col-md-3 col-12">
                <div className="mb-6">
                  <h6>Shipping Address</h6>
                  <p className="mb-1 lh-lg">
                    Gerg Harvell
                    <br />
                    568, Suite Ave.
                    <br />
                    Austrlia, 235153 <br />
                    Contact No. +91 99999 12345
                  </p>
                </div>
              </div>
              <div className="col-lg-3 col-md-3 col-12">
                <div className="mb-6">
                  <h6>Billing Address</h6>
                  <p className="mb-1 lh-lg">
                    Gerg Harvell
                    <br />
                    568, Suite Ave.
                    <br />
                    Austrlia, 235153 <br />
                    Contact No. +91 99999 12345
                  </p>
                </div>
              </div>
              {/* address */}
              <div className="col-lg-3 col-md-3 col-12">
                <div className="mb-6">
                  <h6>Order Details</h6>
                  <p className="mb-1 lh-lg">
                    Order ID: <span className="text-dark">FC001</span>
                    <br />
                    Order Date:{' '}
                    <span className="text-dark">October 22, 2023</span>
                    <br />
                    Order Total: <span className="text-dark">$734.28</span>
                  </p>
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
                  {data.map((product) => (
                    <tr>
                      <td>
                        <a href="#" className="text-inherit">
                          <div className="d-flex align-items-center">
                            <div>
                              <img
                                src={product.image}
                                className="icon-shape icon-lg"
                              />
                            </div>
                            <div className="ms-lg-4 mt-2 mt-lg-0">
                              <h5 className="mb-0 h6">{product.name}</h5>
                            </div>
                          </div>
                        </a>
                      </td>
                      <td>
                        <span className="text-body">{product.price}</span>
                      </td>
                      <td>{product.quantity}</td>
                      <td>{product.price}</td>
                      <td>
                        <button
                          type="button"
                          data-bs-toggle="modal"
                          data-bs-target={`#${product.id}`}
                          className="btn btn-primary"
                        >
                          Review Product
                        </button>
                      </td>
                      {/* REVIEW MODAL */}
                      <div
                        className="modal fade"
                        id={product.id}
                        tabIndex={-1}
                        role="dialog"
                        aria-labelledby="exampleModalCenterTitle"
                        aria-hidden="true"
                      >
                        <div
                          className="modal-dialog modal-dialog-centered"
                          role="document"
                        >
                          <div className="modal-content">
                            <div className="modal-header">
                              <h5
                                className="modal-title"
                                id="exampleModalCenterTitle"
                              >
                                {product.name}
                              </h5>
                              <button
                                type="button"
                                className="btn-close"
                                data-bs-dismiss="modal"
                                aria-label="Close"
                              >
                                {/* <span aria-hidden="true">×</span> */}
                              </button>
                            </div>
                            <div className="modal-body">
                              Are you sure you want to cancel this order?
                            </div>
                            <div className="modal-footer">
                              <button type="button" className="btn btn-primary">
                                Yes, I am sure{' '}
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                data-bs-dismiss="modal"
                              >
                                No, don't cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Id;
