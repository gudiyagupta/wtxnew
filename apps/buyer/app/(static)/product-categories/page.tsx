/* eslint-disable*/
import Layout from 'apps/buyer/components/layout/layout';
// import Card from 'apps/buyer/components/product-card/product-card';
// import Carousel from 'apps/buyer/components/carousel/carousel';
// import data from '../../../data/product-categories.json'
// import categories from '../../../data/categories.json'
// import { Metadata } from 'next';

// export const metadata: Metadata = {
//   title: 'Product Categories - WorldTradeX',
//   description: '',
// };

function ProductCategories() {
  return (
    <Layout>
      <div className=' mt-8 mb-lg-14 mb-8'>
        <div className='container'>
          <div className='row gx-10'>
            <aside className='col-lg-3 col-md-4 mb-6 mb-md-0'>
              <div className='offcanvas offcanvas-start offcanvas-collapse w-md-50 ' tabIndex={-1} id='offcanvasCategory' aria-labelledby='offcanvasCategoryLabel'>
                <div className='offcanvas-header d-lg-none'>
                  <h5 className='offcanvas-title' id='offcanvasCategoryLabel'>Filter</h5>
                  <button type='button' className='btn-close' data-bs-dismiss='offcanvas' aria-label='Close' />
                </div>
                <div className='offcanvas-body ps-lg-2 pt-lg-0'>
                  <div className='mb-8'>
                    <h5 className='mb-3'>Categories</h5>
                    {/* <ul className='nav nav-category' id='categoryCollapseMenu'>
                      {categories.map((data) =>
                      (
                        <li className='nav-item border-bottom w-100 '><a href='/product-categories' className='nav-link collapsed text-primary' data-bs-toggle='collapse' data-bs-target={`#${data.id}`} aria-expanded='false' aria-controls='categoryFlushOne'>{data.title}<i className='feather-icon icon-chevron-right' /></a>
                          {
                            data?.subcategories?.map((sub) =>
                            (
                              <div id={data.id} className='accordion-collapse collapse' data-bs-parent='#categoryCollapseMenu' style={{}}>
                                <div>
                                  <ul className='nav flex-column ms-3'>
                                    <li className='nav-item text-primary'><a href='/product-subcategories' className='nav-link text-primary'>{sub}</a></li>
                                  </ul>
                                </div>
                              </div>
                            ))
                          }
                        </li>
                      ))
                      }
                    </ul> */}
                  </div>
                  <div className='mb-8 position-relative'>
                    {/* Banner Design */}
                    {/* Banner Content */}
                    <div className='position-absolute p-5 py-8'>
                      <h3 className='mb-0'>Fresh Fruits </h3>
                      <p>Get Upto 25% Off</p>
                      <a href='#' className='btn btn-dark'>Shop Now<i className='feather-icon icon-arrow-right ms-1' /></a>
                    </div>
                    {/* Banner Content */}
                    {/* Banner Image */}
                    {/* img */}<img src='https://freshcart.codescandy.com/assets/images/banner/assortment-citrus-fruits.png' className='img-fluid rounded ' />
                    {/* Banner Image */}
                  </div>
                </div>
              </div>
            </aside>
            <section className='col-lg-9 col-md-12'>
              {/* <Carousel /> */}
              <div className='card mb-4 bg-light border-0'>
                <div className=' card-body p-9'>
                  <h2 className='mb-0 fs-1'>Products</h2>
                </div>
              </div>
              <div className='d-lg-flex justify-content-between align-items-center'>
                <div className='mb-3 mb-lg-0'>
                  <p className='mb-0'> <span className='text-dark'>20 </span> Products found </p>
                </div>
                <div className='d-md-flex justify-content-between align-items-center'>
                  <div className='d-flex mt-2 mt-lg-0'>
                    <div className='me-2 flex-grow-1'>
                      <select className='form-select'>
                        <option selected>Show: 50</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={30}>30</option>
                      </select></div>
                    <div>
                      <select className='form-select'>
                        <option selected>Sort by: Featured</option>
                        <option value='Low to High'>Price: Low to High</option>
                        <option value='High to Low'> Price: High to Low</option>
                        <option value='Release Date'> Release Date</option>
                        <option value='Avg. Rating'> Avg. Rating</option>
                      </select></div>
                  </div>
                </div>
              </div>
              <div className='row g-4 row-cols-xl-4 row-cols-lg-3 row-cols-2 row-cols-md-2 mt-2'>
                {/* {data.map((data, index) => (
                  <Card
                    key={index}
                    imageUrl={data.imageUrl}
                    title={data.title}
                    price={data.price}
                    originalPrice={data.originalPrice}
                    rating={data.rating}
                  />
                ))} */}
              </div>
              <div className='row mt-8'>
                <div className='col'>
                  <nav>
                    <ul className='pagination'>
                      <li className='page-item disabled'>
                        <a className='page-link  mx-1 ' href='#' aria-label='Previous'>
                          <i className='feather-icon icon-chevron-left' />
                        </a>
                      </li>
                      <li className='page-item '><a className='page-link  mx-1 active' href='#'>1</a></li>
                      <li className='page-item'><a className='page-link mx-1 text-body' href='#'>2</a></li>
                      <li className='page-item'><a className='page-link mx-1 text-body' href='#'>...</a></li>
                      <li className='page-item'><a className='page-link mx-1 text-body' href='#'>12</a></li>
                      <li className='page-item'>
                        <a className='page-link mx-1 text-body' href='#' aria-label='Next'>
                          <i className='feather-icon icon-chevron-right' />
                        </a>
                      </li>
                    </ul>
                  </nav>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default ProductCategories;
