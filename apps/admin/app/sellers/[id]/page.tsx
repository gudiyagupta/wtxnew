"use client"
import Layout from 'apps/admin/components/layout/layout';
import styles from './page.module.css';
import Header from 'apps/admin/components/header/header';
import Link from 'next/link';
import { useState } from 'react';
import TableHeader from 'apps/admin/components/table-header/table-header';
import Table from 'apps/admin/components/table/table';
import rows from "../../../public/data/Table/products.json"

/* eslint-disable-next-line */
export interface IdProps { }

export function Id(props: IdProps) {
  const column = ['Image', 'Product Name', 'Category', 'Status', 'Price', 'Created At', ""];
  const options = ["Active", "Deactive", "On Hold"]
  const [tab, setTab] = useState('details');

  return (
    <Layout>
      <Header heading='Seller Name' activePage='Sellers' btnClass='btn-primary' />
      <div className='container'>
        <ul className="nav nav-tabs nav-overflow header-tabs">
          <li className="nav-item">
            <div className={`nav-link ${tab === 'details' && 'active'}`} aria-current="page" onClick={() => { setTab("details") }}>Details</div>
          </li>
          <li className="nav-item">
            <div className={`nav-link ${tab === 'products' && 'active'}`} onClick={() => { setTab("products") }}>Products</div>
          </li>
        </ul>
        <div className="tab-content" id="myTabContent">
          {tab === "details" ?
            <div className='d-lg-flex p-3 mt-5'>
              <div className="col me-2">
                <div id="carouselExampleIndicators" className="carousel slide" data-ride="carousel">
                  <div className="carousel-inner">
                    <div className="carousel-item active">
                      <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" alt="First slide" />
                    </div>
                    <div className="carousel-item">
                      <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_5EA44279-C466-4B87-8F51-0E181B76043C-72894-00000062430D8DC2.jpg" alt="Second slide" />
                    </div>
                    <div className="carousel-item">
                      <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_5EA44279-C466-4B87-8F51-0E181B76043C-72894-00000062430D8DC2.jpg" alt="Third slide" />
                    </div>
                  </div>
                  <a className="carousel-control-prev" href="#carouselExampleIndicators" role="button" data-slide="prev">
                    <span className="carousel-control-prev-icon" aria-hidden="true" />
                  </a>
                  <a className="carousel-control-next" href="#carouselExampleIndicators" role="button" data-slide="next">
                    <span className="carousel-control-next-icon" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="card col">
                <div className="card-body">
                  <div className="row align-items-center p-2">
                    <div className="col">
                      <h6 className="mb-0">
                        Seller Name
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        Greenwhich Farms
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center p-2">
                    <div className="col">
                      <h6 className="mb-0">
                        Email ID
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        email@email.com
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center p-2">
                    <div className="col">
                      <h6 className="mb-0">
                        Mobile Number
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        +17047249746
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center p-2">
                    <div className="col">
                      <h6 className="mb-0">
                        Registered on
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        2023-07-07
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center p-2">
                    <div className="col">
                      <h6 className="mb-0">
                        Address
                      </h6>
                    </div>
                    <div className="col-auto">
                      <small className="text-muted">
                        Anise, Modern Vietnamese Eatery 865 Lincoln St, Denver, CO 80203, USA
                        Zolo
                        Colardo, United States, 80203
                      </small>
                    </div>
                  </div>
                  <div className="row align-items-center p-2">
                    <div className="col">
                      <h6 className="mb-0">
                        Owner Rating
                      </h6>
                    </div>
                    <div className="col-auto">
                      <div>
                        <span><i className="bi bi-star-fill text-warning m-1" /></span>
                        <span><i className="bi bi-star-fill text-warning m-1" /></span>
                        <span><i className="bi bi-star-fill text-warning m-1" /></span>
                        <span><i className="bi bi-star-fill text-warning m-1" /></span>
                        <span><i className="bi bi-star-fill text-light m-1" /></span>
                      </div>
                    </div>
                  </div>
                  <div className='d-flex mt-6 justify-content-around'>
                    <button className='btn btn-primary'>
                      Approve
                    </button>
                    <button className='btn btn-secondary'>
                      Reject
                    </button>
                  </div>
                </div>
              </div>



            </div> :
            <div>
              <TableHeader statusOptions={options} searchPlaceholder='Search Products' />
              <Table rows={rows} columns={column} />
            </div>
          }

        </div>

      </div>
    </Layout >
  );
}

export default Id;
