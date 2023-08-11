"use client"
/* eslint-disable */
import Layout from 'apps/buyer/components/layout/layout';
import { useState } from 'react';



export interface IdProps { }

export function Id(props: IdProps) {

  const [tab, setTab] = useState('details');

  return (
    <Layout>
      <div className="card bg-light border-0 rounded-4 mt-10" style={{ backgroundImage: 'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg)', backgroundRepeat: 'no-repeat', backgroundSize: 'cover', backgroundPosition: 'right' }}>
        <div className="card-body p-lg-12">
          <h1>Organic Farms
          </h1>
        </div>
      </div>


      <ul className="nav nav-tabs nav-overflow header-tabs mt-5">
        <li className="nav-item">
          <div className={`nav-link ${tab === 'details' && 'active'}`} aria-current="page" onClick={() => { setTab("details") }}>Details</div>
        </li>
        <li className="nav-item">
          <div className={`nav-link ${tab === 'products' && 'active'}`} onClick={() => { setTab("products") }}>Products</div>
        </li>
      </ul>
      <div className="tab-content mb-10" id="myTabContent">
        {tab === "details" ?
          <>
            <div className='d-lg-flex p-3 mt-5'>
              <div className="col">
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
                <div className=" card-body ">
                  <div className="row align-items-center pb-4 ">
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
                  <div className="row align-items-center pb-4 ">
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
                  <div className="row align-items-center pb-4">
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
                  <div className="row align-items-center  pb-4">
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
                  <div className="row align-items-center pb-4">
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
                  <div className="row align-items-center pb-4">
                    <div className="col">
                      <h6 className="mb-0">
                        Seller Rating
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

                </div>
              </div>
            </div>
            <div className='p-3 mt-5'>
              <div className="row">
                <div className="card col ms-3 pt-3">
                  <h4>About the company</h4>
                  <p>
                    Lorem ipsum dolor sit amet, consectetur adipisicing elit. Corrupti modi repellat provident cupiditate fuga explicabo facilis natus, maiores recusandae dolore est ex cumque. Quos expedita reprehenderit nostrum voluptate natus explicabo nihil debitis nemo eum nobis delectus exercitationem fuga, molestiae veniam ex quibusdam magni nam. Sint ad exercitationem accusantium, quidem saepe magni ex quas quae blanditiis illum similique neque totam id excepturi rerum cumque harum laboriosam dolor necessitatibus, aspernatur tempora vero. At natus dolore culpa rem, nam optio facilis! Odit et minus adipisci! Fugiat, maxime tempore! Beatae, dolores officiis porro error provident officia eos ipsum sapiente illo tempore at, earum recusandae? Suscipit dolorem deserunt quia fuga nostrum repellat hic, inventore distinctio modi? Laborum ut, animi quos error et officiis esse earum eligendi! Perferendis officiis enim doloribus, temporibus saepe delectus sed veritatis necessitatibus minus, blanditiis quidem itaque voluptatum voluptas id voluptatem assumenda ab iusto placeat vero! Illum rem consectetur pariatur architecto ipsa alias fugit similique in quod maxime? Eos, eum provident sapiente nisi rerum voluptatem deserunt laborum fugit velit placeat, esse, neque itaque. Non dignissimos aut maiores voluptate! Hic veniam exercitationem deserunt impedit culpa in? Provident laudantium sequi fuga ab, neque accusamus debitis dolores nam tempora molestias deleniti, aspernatur quisquam aliquid porro.                  </p>                </div>
              </div>
            </div>
            <h4 className='p-3'>Company Awards And Achievements</h4>
            <div className='d-lg-flex ps-3 gap-2'>
              <div className="card col p-4">
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>

            </div>
            <h4 className='p-3 mb-3 mt-3'> Registration Certificates</h4>
            <div className='d-lg-flex ps-3 gap-2'>
              <div className="card col p-4">
                <div className="d-lg-flex flex-col align-items-center"><h5>Certificate Name:</h5><p className='mt-3 ms-1'>Trade Ceritficates</p></div>
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <div className="d-lg-flex flex-col align-items-center"><h5>Certificate Name:</h5><p className='mt-3 ms-1'>Trade Ceritficates</p></div>
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <div className="d-lg-flex flex-col align-items-center"><h5>Certificate Name:</h5><p className='mt-3 ms-1'>Trade Ceritficates</p></div>
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
              <div className="card col p-4">
                <div className="d-lg-flex flex-col align-items-center"><h5>Certificate Name:</h5><p className='mt-3 ms-1'>Trade Ceritficates</p></div>
                <img className="d-block w-100" width="200px" height="200px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" />
              </div>
            </div>
          </>
          :
          <div>
       <div className="row g-4 row-cols-xl-4 row-cols-lg-3 row-cols-2 row-cols-md-2 mt-2">
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative ">
          <div className=" position-absolute top-0 start-0">
            <span className="badge bg-danger">Sale</span>
          </div>
          <a href="shop-single.html">
            {/* img */}<img src="https://freshcart.codescandy.com/assets/images/products/product-img-1.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Snack &amp;
              Munchies</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Haldiram's Sev Bhujia</a></h2>
        <div>
          {/* rating */}
          <small className="text-warning"> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-half" /></small> <span className="text-muted small">4.5(149)</span>
        </div>
        {/* price */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div><span className="text-dark">$18</span> <span className="text-decoration-line-through text-muted">$24</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative">
          <div className=" position-absolute top-0 start-0">
            <span className="badge bg-success">14%</span>
          </div>
          <a href="shop-single.html">
            {/* img */}<img src="https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Bakery &amp;
              Biscuits</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">NutriChoice Digestive </a>
        </h2>
        <div className="text-warning">
          {/* rating */}
          <small> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-half" /></small> <span className="text-muted small">4.5 (25)</span>
        </div>
        {/* price */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div><span className="text-dark">$24</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative"> <a href="shop-single.html"><img src="https://freshcart.codescandy.com/assets/images/products/product-img-3.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Bakery &amp;
              Biscuits</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Cadbury 5 Star Chocolate</a>
        </h2>
        <div className="text-warning">
          {/* rating */}
          <small> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" /></small> <span className="text-muted small">5 (469)</span>
        </div>
        {/* price */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div><span className="text-dark">$32</span> <span className="text-decoration-line-through text-muted">$35</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative">
          <div className=" position-absolute top-0">
            <span className="badge bg-danger">Hot</span>
          </div>
          <a href="shop-single.html">
            {/* img */}<img src="https://freshcart.codescandy.com/assets/images/products/product-img-4.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Snack &amp;
              Munchies</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Onion Flavour Potato</a></h2>
        <div className="text-warning">
          {/* rating */}
          <small> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-half" />
            <i className="bi bi-star" /></small> <span className="text-muted small">3.5 (456)</span>
        </div>
        {/* price */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div><span className="text-dark">$3</span> <span className="text-decoration-line-through text-muted">$5</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative"> <a href="shop-single.html"><img src="https://freshcart.codescandy.com/assets/images/products/product-img-5.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Instant
              Food</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Salted Instant Popcorn </a>
        </h2>
        <div className="text-warning">
          {/* rating */}
          <small> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-half" /></small> <span className="text-muted small">4.5 (39)</span>
        </div>
        <div className="d-flex justify-content-between mt-4">
          <div><span className="text-dark">$13</span> <span className="text-decoration-line-through text-muted">$18</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative ">
          <div className=" position-absolute top-0">
            <span className="badge bg-danger">Sale</span>
          </div>
          <a href="shop-single.html">
            {/* img */}<img src="https://freshcart.codescandy.com/assets/images/products/product-img-6.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Dairy, Bread
              &amp;
              Eggs</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Blueberry Greek Yogurt</a>
        </h2>
        <div>
          {/* rating */}
          <small className="text-warning"> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-half" /></small> <span className="text-muted small">4.5 (189)</span>
        </div>
        {/* price */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div><span className="text-dark">$18</span> <span className="text-decoration-line-through text-muted">$24</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative"> <a href="shop-single.html"><img src="https://freshcart.codescandy.com/assets/images/products/product-img-7.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Dairy, Bread
              &amp;
              Eggs</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Britannia Cheese Slices</a>
        </h2>
        <div className="text-warning">
          {/* rating */}
          <small> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" /></small> <span className="text-muted small">5 (345)</span>
        </div>
        {/* price */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div><span className="text-dark">$24</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative"> <a href="shop-single.html"><img src="https://freshcart.codescandy.com/assets/images/products/product-img-8.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Instant
              Food</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Kellogg's Original Cereals</a>
        </h2>
        <div className="text-warning">
          {/* rating */}
          <small> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-half" /></small> <span className="text-muted small">4 (90)</span>
        </div>
        {/* price */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div><span className="text-dark">$32</span> <span className="text-decoration-line-through text-muted">$35</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative"> <a href="shop-single.html"><img src="https://freshcart.codescandy.com/assets/images/products/product-img-9.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Snack &amp;
              Munchies</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Slurrp Millet Chocolate </a>
        </h2>
        <div className="text-warning">
          {/* rating */}
          <small> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-half" /></small> <span className="text-muted small">4.5 (67)</span>
        </div>
        {/* price */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div><span className="text-dark">$3</span> <span className="text-decoration-line-through text-muted">$5</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
  {/* col */}
  <div className="col">
    {/* card */}
    <div className="card card-product">
      <div className="card-body">
        {/* badge */}
        <div className="text-center position-relative"> <a href="shop-single.html"><img src="https://freshcart.codescandy.com/assets/images/products/product-img-10.jpg" alt="Grocery Ecommerce Template" className="mb-3 img-fluid" /></a>
          {/* action btn */}
          <div className="card-product-action">
            <a href="#!" className="btn-action" data-bs-toggle="modal" data-bs-target="#quickViewModal"><i className="bi bi-eye" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Quick View" data-bs-original-title="Quick View" /></a>
            <a href="shop-wishlist.html" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Wishlist" data-bs-original-title="Wishlist"><i className="bi bi-heart" /></a>
            <a href="#!" className="btn-action" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare" data-bs-original-title="Compare"><i className="bi bi-arrow-left-right" /></a>
          </div>
        </div>
        {/* heading */}
        <div className="text-small mb-1"><a href="#!" className="text-decoration-none text-muted"><small>Dairy, Bread
              &amp;
              Eggs</small></a></div>
        <h2 className="fs-6"><a href="shop-single.html" className="text-inherit text-decoration-none">Amul Butter - 500 g</a></h2>
        <div className="text-warning">
          {/* rating */}
          <small> <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-fill" />
            <i className="bi bi-star-half" />
            <i className="bi bi-star" /></small> <span className="text-muted small">3.5 (89)</span>
        </div>
        <div className="d-flex justify-content-between mt-4">
          <div><span className="text-dark">$13</span> <span className="text-decoration-line-through text-muted">$18</span>
          </div>
          {/* btn */}
          <div><a href="#!" className="btn btn-primary btn-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus">
                <line x1={12} y1={5} x2={12} y2={19} />
                <line x1={5} y1={12} x2={19} y2={12} />
              </svg> Add</a></div>
        </div>
      </div>
    </div>
  </div>
</div>

          </div>
        }

      </div>

    </Layout >
  );
}

export default Id;
