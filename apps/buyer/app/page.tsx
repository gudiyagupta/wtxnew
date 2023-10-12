'use client';
/* eslint-disable*/

import PublicLayout from '../components/PublicLayout/PublicLayout';
import SliderLayout from '../components/card/slider-layout/slider-layout';
import SliderData from "../data/slider.json"
export default async function Index() {

  return (
    <PublicLayout>
      <div className='position-relative'>
        <img src='https://freshcart.codescandy.com/assets/images/slider/slide-1.jpg' style={{ width: '100%', height: '100%' }} />
        <div className='position-absolute' style={{ top: '40%', left: '30%', transform: 'translate(-40%, -30%)' }}>
          <h4><i className='bi bi-play-circle-fill'></i> Learn About World Trade X</h4>
          <h1>The Leading Platform for E-commerce</h1>
          <h2>platform for trade</h2>
          <div className='col-lg-12 d-none d-lg-block'>
            <form action='#'>
              <div className='input-group '>
                <input className='form-control rounded' type='search' placeholder='Search' />
                <span className='input-group-append'>
                  <button className='btn bg-white border border-start-0 ms-n10 rounded-0 rounded-end' type='button'>
                    <svg xmlns='http://www.w3.org/2000/svg' width={16} height={16} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round' className='feather feather-search'>
                      <circle cx={11} cy={11} r={8} />
                      <line x1={21} y1={21} x2='16.65' y2='16.65' />
                    </svg>
                  </button>
                </span>
              </div>
            </form>
          </div>

        </div>
      </div>
      {/* CARDS  */}
      <div className='container-fluid bg-light p-5'>
        <div className='container'>
          <div className='row'>
            <div className='col-md-6 col-lg-3'>
              <div className='card p-6' style={{ minHeight: '18rem' }} >
                <div className='mb-8 mb-xl-0'>
                  <div className='mb-6'><img src='/images/suppliers.svg' className='rounded-circle icon-shape icon-xl' /></div>
                  <h3 className='h5 mb-3'>
                    Millions of business offerings
                  </h3>
                  <p>Explore Products and supplier for your business from millions of offerings worldwide.</p>
                </div>
              </div>
            </div>
            <div className='col-md-6 col-lg-3'>
              <div className='card p-6' style={{ minHeight: '18rem' }} >
                <div className='mb-8 mb-xl-0'>
                  <div className='mb-6'><img src='/images/outside-china.svg' className='rounded-circle icon-shape icon-xl' /></div>
                  <h3 className='h5 mb-3'>
                    Millions of business offerings
                  </h3>
                  <p>Explore Products and supplier for your business from millions of offerings worldwide.</p>
                </div>
              </div>
            </div>
            <div className='col-md-6 col-lg-3'>
              <div className='card p-6' style={{ minHeight: '18rem' }} >
                <div className='mb-8 mb-xl-0'>
                  <div className='mb-6'><img src='/images/inside-china.svg' className='rounded-circle icon-shape icon-xl' /></div>
                  <h3 className='h5 mb-3'>
                    Millions of business offerings
                  </h3>
                  <p>Explore Products and supplier for your business from millions of offerings worldwide.</p>
                </div>
              </div>
            </div>
            <div className='col-md-6 col-lg-3'>
              <div className='card p-6' style={{ minHeight: '18rem' }} >
                <div className='mb-8 mb-xl-0'>
                  <div className='mb-6'><img src='/images/Buyers.svg' className='rounded-circle icon-shape icon-xl' /></div>
                  <h3 className='h5 mb-3'>
                    Millions of business offerings
                  </h3>
                  <p>Explore Products and supplier for your business from millions of offerings worldwide.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
      {/* COUNTER */}
      <div className='bg-dark py-14'>
        <div className='container-fluid'>
          <div className='container'>
            <div className='row'>
              {/* col */}
              <div className='offset-lg-1 col-lg-10'>
                <div className='row'>
                  {/* col */}
                  <div className='col-xl-4 col-md-6'>
                    <div className='text-white me-8 mb-12'>
                      {/* text */}
                      <h2 className='text-white mb-4 '>Trusted by retailers. Loved by customers.</h2>
                      <p>We give everyone access to the food they love and more time to enjoy it together.</p>
                    </div>
                  </div>
                  <div className='row row-cols-2 row-cols-md-4'>
                    {/* col */}
                    <div className='col mb-4 mb-md-0'>
                      <h3 className='display-5 fw-bold text-white mb-0'>500k</h3>
                      <span className='fs-6 text-white'>Shoppers</span>
                    </div>
                    {/* col */}
                    <div className='col mb-4 mb-md-0'>
                      <h3 className='display-5 fw-bold text-white mb-0'>4,500+</h3>
                      <span className='fs-6 text-white'>Cities</span>
                    </div>
                    {/* col */}
                    <div className='col mb-4 mb-md-0'>
                      <h3 className='display-5 fw-bold text-white mb-0'>40k+</h3>
                      <span className='fs-6 text-white'>Stores</span>
                    </div>
                    {/* col */}
                    <div className='col mb-4 mb-md-0'>
                      <h3 className='display-5 fw-bold text-white mb-0'> 650+
                      </h3>
                      <span className='fs-6 text-white'>Retail Brands</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
      <div className='container-fluid'>
        <div className='container'>
          <h3 className='mt-4'>Discover your next business opportunity</h3>
          <div className='row mt-8'>
            <div className='col-lg-4'>
              <div className='d-flex justify-content-between'>
                <h5>Top Ranking</h5>
                <a>View more</a>
              </div>
              <div className='card p-4'>
                <b className='text-dark'>Most Popular</b>
                <p>Poly mailing bags</p>
                <div className="card">
                  <img src='https://s.alicdn.com/@sc02/kf/S5b07c63b905e4422a1262c38af151c5fm.png_720x720.jpg' />
                </div>
              </div>
            </div>
            <div className='col-lg-4'>
              <div className='d-flex justify-content-between'>
                <h5>Top Ranking</h5>
                <a>View more</a>
              </div>
              <div className='card p-4'>
                <b className='text-dark'>Most Popular</b>
                <p>Poly mailing bags</p>
                <div className="card">
                  <img src='https://s.alicdn.com/@sc02/kf/Sa4353555d52b4facbdf20d4e3b38debfI.jpg_720x720.jpg' />
                </div>
              </div>
            </div>
            <div className='col-lg-4'>
              <div className='d-flex justify-content-between'>
                <h5>Top Ranking</h5>
                <a>View more</a>
              </div>
              <div className='card p-4'>
                <b className='text-dark'>Most Popular</b>
                <p>Poly mailing bags</p>
                <div className="card">
                  <img src='https://s.alicdn.com/@sc02/kf/Sde82b8d489d74abb8dc969a663edfe38g.png_720x720.jpg' />
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
      <div className="container-fluid">
        <div className="container">
          <h3 className="mt-4">Source direct from factory </h3>
          <div className="row mt-8">
            <div className="col-4">
              <div className="card position-relative">
                <img src='https://s.alicdn.com/@sc02/kf/S53803b89b44d4afdaed8fcc693395a00h.jpg_720x720.jpg' style={{ height: "15rem", filter: "opacity(70%)" }} />
                <div className="position-absolute" style={{ top: "5%", left: "10%" }}>
                  <h5>Take factory live tours</h5>
                </div>
              </div>
            </div>
            <div className="col-4">
              <div className="card position-relative">
                <img src='https://s.alicdn.com/@sc02/kf/Sbb30aa5ba0054e46814ac26b09a15243T.jpg_720x720.jpg' style={{ height: "15rem", filter: "opacity(70%)" }} />
                <div className="position-absolute" style={{ top: "5%", left: "5%" }}>
                  <h5>Get Samples</h5>
                </div>
              </div>
            </div>
            <div className="col-4">
              <div className="card position-relative">
                <img src='	https://s.alicdn.com/@sc02/kf/Sfc4190d1ef184ed6a390de72b806f1d1D.png_720x720.jpg' style={{ height: "15rem", filter: "opacity(70%)" }} />
                <div className="position-absolute" style={{ top: "5%", left: "5%" }}>
                  <h5>Connect with top manufacturers</h5>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container-fluid mb-10">
        <div className="container">
          <h1 className="mt-10">Trade with confidence from production quality to purchase protection</h1>

          <div className="row mt-10">
            <div className="col-12 col-md-6 mb-3 mb-lg-0">
              <div>
                <div className="py-10 px-8 rounded" style={{ background: 'url(https://freshcart.codescandy.com/assets/images/banner/grocery-banner.png)no-repeat', backgroundSize: 'cover', backgroundPosition: 'center',  filter: 'contrast(0.7)' }}>
                  <div>
                    <h6>Ensure production quality with</h6>
                    <h3 className="fw-bold mb-1">Verified Suppliers
                    </h3>
                    <p className="mb-4 text-primary">Lorem ipsum dolor sit amet consectetur adipisicing elit. Nulla ea debitis possimus, hic nesciunt ratione itaque, exercitationem obcaecati provident dicta omnis voluptatem distinctio illo qui? Adipisci ab, praesentium modi debitis fugiat molestiae, officia at ut, neque hic nobis laborum libero?</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-6 ">
              <div>
                <div className="py-10 px-8 rounded" style={{ background: 'url(https://freshcart.codescandy.com/assets/images/banner/grocery-banner.png)no-repeat', backgroundSize: 'cover', backgroundPosition: 'center', filter: 'contrast(0.7)' }}>
                  <div>
                    <h6>Protect your purchases with</h6>
                    <h3 className="fw-bold mb-1">Trade Assurance
                    </h3>
                    <p className="mb-4 text-primary">Lorem ipsum dolor sit amet consectetur adipisicing elit. Nulla ea debitis possimus, hic nesciunt ratione itaque, exercitationem obcaecati provident dicta omnis voluptatem distinctio illo qui? Adipisci ab, praesentium modi debitis fugiat molestiae, officia at ut, neque hic nobis laborum libero?</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className='px-16 pb-6  bg-light'>
        <div className='pt-10 container'>
          <h1 className='text-center py-10'>Personalise your trading experiences with curated benefits</h1>
          <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quibusdam praesentium cumque pariatur architecto similique dolorem omnis impedit sunt excepturi modi, nobis saepe quod ab, rerum maxime quaerat! Quaerat rerum similique illum, et est veniam commodi tempore error nam nisi harum consectetur veritatis dolores necessitatibus laborum voluptatum quas cumque rem blanditiis!</p>
          <SliderLayout slides={SliderData} />
        </div>
        <div className='text-center pt-8 pb-10'>
          <button type='button' className='btn btn-outline-dark btn-radius btn-padding px-8'>More Stories</button>
        </div>
      </div>
      <div className="container-fluid"  style={{ background: 'url(https://freshcart.codescandy.com/assets/images/banner/grocery-banner.png)'}}>
        <div className="container text-center p-8">
          <h1> Ready to get started</h1>
          <p>Explore from millions of products from trusted suppliers by signing up today.</p>
          <button className="btn btn-dark">Sign up</button>
        </div>
      </div>
      <div className="container-fluid">
        <div className="container text-center p-8">
          <h1>Empowering Business through local trade</h1>
          <p>Lorem ipsum dolor sit, amet consectetur adipisicing elit. Facilis exercitationem quae iusto quidem. Sed ab aliquam, totam, nesciunt vel odio soluta recusandae cumque vitae nulla fuga iusto magnam quo itaque? Cumque debitis explicabo perferendis nisi, accusantium nemo eum, doloribus sint necessitatibus hic repellat? Molestiae nisi consequatur mollitia nihil voluptates labore atque sed, id officia. Ut vitae eius laboriosam magni est?</p>
          <div className="row mt-8">
            <div className="col-4">
              <div className="card position-relative">
                <img src='https://s.alicdn.com/@sc02/kf/S53803b89b44d4afdaed8fcc693395a00h.jpg_720x720.jpg' style={{ height: "15rem", filter: "opacity(70%)" }} />
                <div className="position-absolute" style={{ top: "5%", left: "10%" }}>
                  <h5>Make it easy to do business everywhere</h5>
                </div>
              </div>
            </div>
            <div className="col-4">
              <div className="card position-relative">
                <img src='https://s.alicdn.com/@sc02/kf/Sbb30aa5ba0054e46814ac26b09a15243T.jpg_720x720.jpg' style={{ height: "15rem",filter: "opacity(70%)" }} />
                <div className="position-absolute" style={{ top: "5%", left: "5%" }}>
                  <h5>We have teams around the world</h5>
                </div>
              </div>
            </div>
            <div className="col-4">
              <div className="card position-relative">
                <img src='	https://s.alicdn.com/@sc02/kf/Sfc4190d1ef184ed6a390de72b806f1d1D.png_720x720.jpg' style={{ height: "15rem",filter: "opacity(70%)" }} />
                <div className="position-absolute" style={{ top: "5%", left: "5%" }}>
                  <h5>Responsible technology.Sustainable future</h5>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </PublicLayout>
  );
}
