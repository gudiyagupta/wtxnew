/* eslint-disable */
import styles from './page.module.css';
import Layout from 'apps/admin/components/layout/layout';
import Header from 'apps/admin/components/header/header';
import Table from 'apps/admin/components/table/table';
import TableHeader from 'apps/admin/components/table-header/table-header';
import rows from "../../public/data/Table/sellers.json"
import Link from 'next/link';

/* eslint-disable-next-line */
export interface SellersProps { }

export function Sellers(props: SellersProps) {
  const column = ['Image', 'Seller Email', 'Seller Number', 'Status', 'Seller Name', 'Registered On', "Action"];
  const options = ["Active", "Deactive", "On Hold"]
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Sellers' activePage='Sellers' btnName='Add Seller' url='/' btnClass='primary' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search Sellers' />
              {/* card body */}
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="bg-light">
                      <tr>
                        <th>
                          <div className="form-check">
                            <input className="form-check-input" type="checkbox" id="checkAll" />
                            <label className="form-check-label" htmlFor="checkAll">
                            </label>
                          </div>
                        </th>
                        {column.map((column) => (
                          <th key={column}>
                            {column}
                          </th>))}
                      </tr>
                    </thead>
                    <tbody>
                      {
                        rows.map((rows) => (
                          <>
                            <tr>
                              <td>
                                <div className="form-check">
                                  <input className="form-check-input" type="checkbox" id="productOne" />
                                  <label className="form-check-label" htmlFor="productOne">
                                  </label>
                                </div>
                              </td>
                              <td>
                                <a href="#!"> <img src={rows.image} className="icon-shape icon-md" /></a>
                              </td>
                              <td><a href="#" className="text-reset">{rows.productName}</a></td>
                              <td>{rows.category}</td>
                              <td>
                                <span className={rows.statusClass}>{rows.status}</span>
                              </td>
                              <td>{rows.price}</td>
                              <td>{rows.createdAt}</td>
                              <td>
                                <div className="dropdown">
                                  <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                    <i className="feather-icon icon-more-vertical fs-5" />
                                  </a>
                                  <ul className="dropdown-menu">
                                    <li><Link className="dropdown-item" href={`/sellers/${rows?.id}`}><i className="bi bi-eye me-3" />View</Link></li>
                                  </ul>
                                </div>

                              </td>
                            </tr>
                          </>

                        ))

                      }
                    </tbody>
                  </table>
                </div>
              </div>
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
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
        </div>
      </div>
    </Layout>
  );
}

export default Sellers;
