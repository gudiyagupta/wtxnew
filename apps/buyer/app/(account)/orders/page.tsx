/* eslint-disable*/

import Layout from 'apps/buyer/components/PublicLayout/PublicLayout';
import styles from './page.module.css';

export interface OrdersProps { }

function Orders(props: OrdersProps) {
  return (
    <div className='container'>
      <div className="row mb-8 mt-10">
        <div className="col-md-12">
          <h2>Your Orders</h2>
        </div>
      </div>

      <div className='card h-100 card-lg mb-10'>
        <div className=" p-6 ">
          <div className="row justify-content-between">
            <div className="col-md-4 col-12 mb-2 mb-md-0">
              <form className="d-flex" role="search">
                <input className="form-control" type="search" placeholder="Search" aria-label="Search" />
              </form>
            </div>
            <div className="col-lg-2 col-md-4 col-12">
              <select className="form-select">
                <option selected>Status</option>
                <option value="Success">Success</option>
                <option value="Pending">Pending</option>
                <option value="Cancel">Cancel</option>
              </select>
            </div>
          </div>
        </div>

        <div className="table-responsive-xxl border-0">
          {/* Table */}
          <table className="table mb-0 text-nowrap table-centered ">
            {/* Table Head */}
            <thead className="bg-light">
              <tr>
                <th>Product Info</th>
                <th>Order Id</th>
                <th>Date</th>
                <th>Items</th>
                <th>Status</th>
                <th>Amount</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {/* Table body */}
              <tr>

                <td className="align-middle border-top-0">
                  <a href="#" className="fw-semi-bold text-inherit">
                    <h6 className="mb-0">Haldiram's Nagpur Aloo Bhujia</h6>
                  </a>
                  <span><small className="text-muted">400g</small></span>
                </td>
                <td className="align-middle border-top-0">
                  <a href="#" className="text-inherit">#14899</a>
                </td>
                <td className="align-middle border-top-0">
                  March 5, 2023
                </td>
                <td className="align-middle border-top-0">
                  1
                </td>
                <td className="align-middle border-top-0">
                  <span className="badge bg-warning">Processing</span>
                </td>
                <td className="align-middle border-top-0">
                  $15.00
                </td>
                <td className="text-muted align-middle border-top-0">
                  <a href="#" className="text-inherit" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-title="View"><i className="feather-icon icon-eye" /></a>
                </td>
              </tr>
              <tr>

                <td className="align-middle border-top-0">
                  <a href="#" className="fw-semi-bold text-inherit">
                    <h6 className="mb-0">Nutri Choise Biscuit</h6>
                  </a>
                  <span><small className="text-muted">2 Pkt</small></span>
                </td>
                <td className="align-middle border-top-0">
                  <a href="#" className="text-inherit">#14658
                  </a>
                </td>
                <td className="align-middle border-top-0">
                  July 9, 2023
                </td>
                <td className="align-middle border-top-0">
                  2
                </td>
                <td className="align-middle border-top-0">
                  <span className="badge bg-success">Completed</span>
                </td>
                <td className="align-middle border-top-0">
                  $45.00
                </td>
                <td className="text-muted align-middle border-top-0">
                  <a href="#" className="text-inherit" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-title="View"><i className="feather-icon icon-eye" /></a>
                </td>
              </tr>
              <tr>

                <td className="align-middle border-top-0">
                  <a href="#" className="text-inherit">
                    <h6 className="mb-0">Cadbury Dairy Milk 5 Star Bites </h6>
                    <span><small className="text-muted">202 g</small></span>
                  </a>
                </td>
                <td className="align-middle border-top-0">
                  <a href="#" className="text-inherit">#13778
                  </a>
                </td>
                <td className="align-middle border-top-0">
                  Oct 03, 2023
                </td>
                <td className="align-middle border-top-0">
                  4
                </td>
                <td className="align-middle border-top-0">
                  <span className="badge bg-success">Completed</span>
                </td>
                <td className="align-middle border-top-0">
                  $99.00
                </td>
                <td className="text-muted align-middle border-top-0">
                  <a href="#" className="text-inherit" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-title="View"><i className="feather-icon icon-eye" /></a>
                </td>
              </tr>
              <tr>

                <td className="align-middle border-top-0">
                  <a href="#" className="fw-semi-bold text-inherit">
                    <h6 className="mb-0">Onion Flavour Potato </h6>
                  </a>
                  <span><small className="text-muted">100 g</small></span>
                </td>
                <td className="align-middle border-top-0">
                  <a href="#" className="text-inherit">#13746
                  </a>
                </td>
                <td className="align-middle border-top-0">
                  March 5, 2023
                </td>
                <td className="align-middle border-top-0">
                  1
                </td>
                <td className="align-middle border-top-0">
                  <span className="badge bg-success">Completed</span>
                </td>
                <td className="align-middle border-top-0">
                  $12.00
                </td>
                <td className="text-muted align-middle border-top-0">
                  <a href="#" className="text-inherit" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-title="View"><i className="feather-icon icon-eye" /></a>
                </td>
              </tr>
              <tr>

                <td className="align-middle border-top-0">
                  <a href="#" className="fw-semi-bold text-inherit">
                    <h6 className="mb-0">Salted Instant Popcorn </h6>
                  </a>
                  <span><small className="text-muted">500 g</small></span>
                </td>
                <td className="align-middle border-top-0">
                  <a href="#" className="text-inherit">#13566
                  </a>
                </td>
                <td className="align-middle border-top-0">
                  July 9, 2023
                </td>
                <td className="align-middle border-top-0">
                  2
                </td>
                <td className="align-middle border-top-0">
                  <span className="badge bg-danger">Cancel</span>
                </td>
                <td className="align-middle border-top-0">
                  $6.00
                </td>
                <td className="text-muted align-middle border-top-0">
                  <a href="#" className="text-inherit" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-title="View"><i className="feather-icon icon-eye" /></a>
                </td>
              </tr>
              <tr>

                <td className="align-middle border-top-0">
                  <a href="#" className="fw-semi-bold text-inherit">
                    <h6 className="mb-0">Blueberry Greek Yogurt </h6>
                  </a>
                  <span><small className="text-muted">500 g</small></span>
                </td>
                <td className="align-middle border-top-0">
                  <a href="#" className="text-inherit">#12094
                  </a>
                </td>
                <td className="align-middle border-top-0">
                  Oct 03, 2023
                </td>
                <td className="align-middle border-top-0">
                  4
                </td>
                <td className="align-middle border-top-0">
                  <span className="badge bg-success">Completed</span>
                </td>
                <td className="align-middle border-top-0">
                  $18.00
                </td>
                <td className="text-muted align-middle border-top-0">
                  <a href="#" className="text-inherit" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-title="View"><i className="feather-icon icon-eye" /></a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="border-top d-md-flex justify-content-between align-items-center p-6">
          <span>Showing 1 to 8 of 12 entries</span>
          <nav className="mt-2 mt-md-0">
            <ul className="pagination mb-0 ">
              <li className="page-item disabled"><a className="page-link " href="#!">Previous</a></li>
              <li className="page-item"><a className="page-link active" href="#!">1</a></li>
              <li className="page-item"><a className="page-link" href="#!">2</a></li>
              <li className="page-item"><a className="page-link" href="#!">3</a></li>
              <li className="page-item"><a className="page-link" href="#!">Next</a></li>
            </ul>
          </nav>
        </div>

      </div>
    </div>
  );
}

export default Orders;
