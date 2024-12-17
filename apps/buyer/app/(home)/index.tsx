'use client';

import { useEffect, useState } from 'react';
// import { useSelector } from 'react-redux';

import GetStarted from '../../components/home/getStarted';
import TopRanking from '../../components/top-ranking-new/page';
import NewArrivalProducts from '../../components/new-arrivals/page';
import SearchProduct from '../../components/search-producet/search-product-variant';
import ViewBrowsingHistory from '../../components/browsing-history/page';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import SecondaryMarket from 'apps/buyer/components/secondary-market/page';
// import { getToken } from 'firebase/messaging';
// import { messaging } from 'apps/buyer/firebase';

export default function Home() {
  const [name, setName] = useState<any>('');

  const getProfile = () => {
    const profile = window.localStorage.getItem('profile');
    if (profile) {
      const parsedData = JSON.parse(profile);
      setName(parsedData?.fullName);
    }
  };
  // const requestPermission = async () => {
  //   try {
  //     const currentToken = await getToken(messaging, { vapidKey: 'YOUR_VAPID_KEY' });
  //     if (currentToken) {
  //       console.log('Device token:', currentToken);
  //     } else {
  //       console.log('No registration token available. Request permission to generate one.');
  //     }
  //   } catch (error) {
  //     console.error('An error occurred while retrieving token. ', error);
  //   }
  // };
  // useEffect(() => {
  //   if ('serviceWorker' in navigator) {
  //     navigator.serviceWorker.register('/firebase-messaging-sw.js')
  //       .then((registration) => {
  //         console.log('Service Worker registration successful with scope: ', registration.scope);
  //       }).catch((err) => {
  //         console.log('Service Worker registration failed: ', err);
  //       });
  //   }
  // }, []);

  useEffect(() => {
    getProfile();
    // requestPermission()
  }, []);
  useSocketHook();
  return (
    <>
      <div className="position-relative">
        <img
          src="https://wtx-cdn.s3.amazonaws.com/img/main-header.png"
          style={{ width: '100%', height: '80%' }}
        />
        <div
          className="position-absolute text-white"
          style={{
            top: '40%',
            left: '30%',
            transform: 'translate(-40%, -30%)',
          }}
        >
          <h4 className="text-white">
            <i className="bi bi-play-circle-fill"></i> Learn More About World
            Trade X
          </h4>
          <h1 className="text-white">The Leading E-commerce</h1>
          <h1 className="text-white">Platform for Trade</h1>
          <div className="col-lg-12 d-none d-lg-block">
            {/* <SearchProduct /> */}
          </div>
        </div>
        {/* <div
          style={{
            position: 'relative',
            width: '100%',
            height: 0,
            paddingTop: '56.2500%',
            paddingBottom: 0,
            boxShadow: '0 2px 8px 0 rgba(63,69,81,0.16)',
            overflow: 'hidden',
            willChange: 'transform',
          }}
        >
          <iframe
            loading="lazy"
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              border: 'none',
              padding: 0,
              margin: 0,
            }}
            src="https:&#x2F;&#x2F;www.canva.com&#x2F;design&#x2F;DAF-G6zz4Ps&#x2F;g9s-z2Seo0rrL-L870UzIA&#x2F;view?embed"
            allowFullScreen
            allow="autoplay"
          ></iframe>
        </div> */}
      </div>
      {/* CARDS  */}
      <div className="container-fluid bg-light p-5">
        <div className="container mt-10 mb-10">
          <div className="row">
            <div className="col-md-6 col-lg-3">
              <a href="/register">
                <div className="card p-6" style={{ minHeight: '18rem' }}>
                  <div className="mb-8 mb-xl-0">
                    <div className="mb-6">
                      <img
                        src="https://cdn.worldtradex.com/img/suppliers.svg"
                        className="rounded-circle icon-shape icon-xl"
                      />
                    </div>
                    <h3 className="h5 mb-3">Investing</h3>
                    <p>Invest direct into agriculture or commodities.</p>
                  </div>
                </div>
              </a>
            </div>
            <div className="col-md-6 col-lg-3">
              <a href="/register">
                <div className="card p-6" style={{ minHeight: '18rem' }}>
                  <div className="mb-8 mb-xl-0">
                    <div className="mb-6">
                      <img
                        src="https://cdn.worldtradex.com/img/outside-china.svg"
                        className="rounded-circle icon-shape icon-xl"
                      />
                    </div>
                    <h3 className="h5 mb-3">Logistics</h3>
                    <p>
                      Global logistics including <u>integrity tracker</u>{' '}
                      options.
                    </p>
                  </div>
                </div>
              </a>
            </div>
            <div className="col-md-6 col-lg-3">
              <a href="/register">
                <div className="card p-6" style={{ minHeight: '18rem' }}>
                  <div className="mb-8 mb-xl-0">
                    <div className="mb-6">
                      <img
                        src="https://cdn.worldtradex.com/img/inside-china.svg"
                        className="rounded-circle icon-shape icon-xl"
                      />
                    </div>
                    <h3 className="h5 mb-3">Finance</h3>
                    <p>
                      Send and recieved funds globally with absolute security.
                      Trade Insurance + optional riders available.
                    </p>
                  </div>
                </div>
              </a>
            </div>
            <div className="col-md-6 col-lg-3">
              <a href="/register">
                <div className="card p-6" style={{ minHeight: '18rem' }}>
                  <div className="mb-8 mb-xl-0">
                    <div className="mb-6">
                      <img
                        src="https://cdn.worldtradex.com/img/Buyers.svg"
                        className="rounded-circle icon-shape icon-xl"
                      />
                    </div>
                    <h3 className="h5 mb-3">Buyer & Seller</h3>
                    <p>
                      Single global platform for farmers to have a global
                      audience and market exposure to sell direct to the buyer.
                    </p>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
      {/* <Counter heading='Trade Assurance covers every stage of your purchasing journey'
        text='We provide buyers on WorldTradeX.com with secure ways to pay, protect against unforeseen circumstances such as product or shipping issues, and mediate between buyers and suppliers to resolve any issues related to the purchase.'
        linkText='Watch to learn more'
        counter1='160M+'
        counter2='35M+'
        counter3='200K+'
        counter4='200M+'
        counterDescription1='Trade Assurance orders'
        counterDescription2='Purchased from us'
        counterDescription3='Suppliers'
        counterDescription4='Products'
        url='/'
      /> */}
      <div>
        <div className="container-fluid">
          <div className="mt-10 container" id="new-arrivals">
            <div className="mx-3 ">
              <h1 className="p-0 mb-5 main-banner-title">
                Welcome to WorldTradeX, {name}
              </h1>
              <div className="w-100 d-flex justify-content-center search-container1">
                <div className="w-100 w-lg-50">
                  <h3 className="p-0 mb-5 text-center">Search for a product</h3>
                  <div className="mt-5">
                    <SearchProduct />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container-fluid">
        <div className="mt-7 container" id="new-arrivals">
          {/* {loggedIn && <ViewBrowsingHistory limit={6} />} */}
          <ViewBrowsingHistory limit={6} />
        </div>
        <div className="mt-7 container" id="top-ranking">
          <TopRanking limit={4} />
        </div>
        <div className="mt-7 container" id="new-arrivals">
          <NewArrivalProducts limit={5} />
        </div>
        <div className="mt-7 container" id="new-arrivals">
          <SecondaryMarket limit={4} />
        </div>
      </div>
      <div className="container-fluid">
        <div className="container">
          <h1 className="mt-5 pt-5">
            Source direct from Farmer, Producer or PPD (Packer, Processor,
            Distributors)
          </h1>
          <div className="row mt-10">
            <div className="col-4">
              <div className="card position-relative p-0">
                <img
                  className="rounded"
                  // src="https://cdn.worldtradex.com/img/factories.jpg"
                  src="https://static7.depositphotos.com/1086305/731/i/450/depositphotos_7315837-stock-photo-storm-is-coming-on-american.jpg"
                  style={{ height: '15rem', filter: 'opacity(80%)' }}
                />
                <div
                  className="position-absolute"
                  style={{
                    top: '5%',
                    left: '5%',
                    backgroundColor: 'white',
                    borderRadius: '20px',
                    padding: '5px',
                  }}
                >
                  <h5
                    style={{
                      color: 'black',
                      marginBottom: '0px',
                      fontSize: '14px',
                    }}
                  >
                    Take factory live tours
                  </h5>
                </div>
              </div>
            </div>
            <div className="col-4">
              <div className="card position-relative rounded p-0">
                <img
                  // src="https://cdn.worldtradex.com/img/samples.jpg"
                  className="rounded"
                  src="https://www.mining-technology.com/wp-content/uploads/sites/19/2021/03/4.jpg"
                  style={{ height: '15rem', filter: 'opacity(80%)' }}
                />
                <div
                  className="position-absolute"
                  style={{
                    top: '5%',
                    left: '5%',
                    backgroundColor: 'white',
                    borderRadius: '20px',
                    padding: '5px',
                  }}
                >
                  <h5
                    style={{
                      color: 'black',
                      marginBottom: '0px',
                      fontSize: '14px',
                    }}
                  >
                    Get Samples
                  </h5>
                </div>
              </div>
            </div>
            <div className="col-4">
              <div className="card position-relative p-0">
                <img
                  className="rounded"
                  // src="https://cdn.worldtradex.com/img/most-popular.jpg"
                  src="https://i0.wp.com/summerfruit.es/wp-content/uploads/2015/03/DAV1806.jpg?fit=300%2C200&ssl=1"
                  style={{ height: '15rem', filter: 'opacity(80%)' }}
                />
                <div
                  className="position-absolute"
                  style={{
                    top: '5%',
                    left: '5%',
                    backgroundColor: 'white',
                    borderRadius: '20px',
                    padding: '5px',
                  }}
                >
                  <h5
                    style={{
                      color: 'black',
                      marginBottom: '0px',
                      fontSize: '14px',
                    }}
                  >
                    Connect with top manufacturers
                  </h5>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container-fluid mb-10">
        <div className="container">
          <h1 style={{ marginTop: '60px' }}>
            Trade with confidence from production quality to purchase protection
          </h1>

          <div className="row mt-5">
            <div className="col-12 col-md-6 mb-3 mb-lg-0">
              <div>
                <div
                  className="py-10 px-8 rounded"
                  style={{
                    background: 'url(/img/verified-suppliers.jpg)no-repeat',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'contrast(0.7)',
                  }}
                >
                  <div>
                    <h6>Ensure production quality with</h6>
                    <h3 className="fw-bold mb-1">Verified Suppliers</h3>
                    <p className="mb-4 text-primary text-justify-all">
                      Verified suppliers are a cornerstone of reliable and
                      quality-driven business transactions. Ensuring that
                      suppliers undergo a thorough verification process
                      guarantees authenticity, compliance with standards, and
                      reliability in product delivery. Verified suppliers
                      inspire trust among customers, reduce risks associated
                      with counterfeit or substandard products, and contribute
                      to the overall credibility and success of businesses in
                      various industries.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-6 ">
              <div>
                <div
                  className="py-10 px-8 rounded"
                  style={{
                    background: 'url(/img/trade-assurance.jpg)no-repeat',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'contrast(0.7)',
                  }}
                >
                  <div>
                    <h6>Protect your purchases with</h6>
                    <h3 className="fw-bold mb-1">Trade Assurance</h3>
                    <p className="mb-4 text-primary text-justify-all">
                      Trade Assurance is a valuable service that provides buyers
                      with confidence and protection when conducting
                      transactions on online platforms. It offers safeguards
                      such as payment protection, product quality assurance, and
                      on-time shipment guarantees. By utilizing Trade Assurance,
                      buyers can mitigate risks, ensure transparency in deals,
                      and build trust with suppliers, fostering a secure and
                      efficient trading environment for businesses worldwide.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="px-16 pb-6 bg-light mb-5">
        <div className="pt-2 container">
          <h1 className="text-center py-10">
            Personalise your Agriculture Storefront with curated benefits
          </h1>
          <p className="text-justify-all">
            Transforming your agriculture storefront into a personalized oasis
            involves curating a range of benefits that resonate with your
            customers. Showcase a carefully selected range of agricultural
            products tailored to their needs, offer expert advice and support
            through consultations and workshops, provide exclusive discounts and
            promotions to reward loyalty, highlight your commitment to
            sustainability, streamline the buying process with convenient
            ordering and delivery options, and keep customers engaged with
            informative content and engaging events. By integrating these
            curated benefits, you can create a unique and memorable experience
            for your customers, fostering trust, loyalty, and business growth in
            the agricultural industry.
          </p>
          {/* <SliderLayout slides={SliderData} /> */}
        </div>
        <div className="text-center pt-8 pb-10">
          <a
            // href="/more-stories"
            href="/register"
            type="button"
            className="btn btn-outline-dark btn-radius btn-padding px-8"
          >
            More Stories
          </a>
        </div>
      </div>
      <GetStarted />
      <div className="container-fluid">
        <div className="container p-8">
          <h1 className="text-center">
            Empowering Farmers creating micro economies
          </h1>
          <p className="text-justify-all mt-10 mb-10">
            Empowering farmers not only transforms their individual livelihoods
            but also plays a crucial role in creating thriving micro-economies
            within communities. By providing farmers with access to resources
            such as modern agricultural technologies, sustainable farming
            practices, and financial literacy programs, they gain the knowledge
            and tools needed to improve crop yields, reduce costs, and enhance
            overall productivity. This empowerment not only boosts the economic
            well-being of individual farmers but also ripples out to benefit
            local communities by generating employment opportunities, fostering
            innovation in agricultural practices, and contributing to food
            security.
          </p>
          <div className="row mt-10 mb-10">
            <div className="col-4">
              <div className="card position-relative p-0">
                <img
                  className="rounded"
                  // src="https://s.alicdn.com/@sc02/kf/S53803b89b44d4afdaed8fcc693395a00h.jpg_720x720.jpg"
                  src="https://media.istockphoto.com/id/1221688781/photo/classic-red-barn-in-a-corn-field.jpg?s=612x612&w=0&k=20&c=DTN1UF_fiDQ8hnbtFttHPOU8pWUwDg0BUWIa8jc7WzM="
                  style={{ height: '15rem', filter: 'opacity(80%)' }}
                />
                <div
                  className="position-absolute"
                  style={{
                    top: '5%',
                    left: '5%',
                    backgroundColor: 'white',
                    borderRadius: '20px',
                    padding: '5px',
                  }}
                >
                  <h5
                    style={{
                      color: 'black',
                      marginBottom: '0px',
                      fontSize: '14px',
                    }}
                  >
                    Creating thriving micro-economies
                  </h5>
                </div>
              </div>
            </div>
            <div className="col-4">
              <div className="card position-relative p-0">
                <img
                  className="rounded"
                  // src="https://s.alicdn.com/@sc02/kf/Sbb30aa5ba0054e46814ac26b09a15243T.jpg_720x720.jpg"
                  src="https://images.pexels.com/photos/235725/pexels-photo-235725.jpeg?cs=srgb&dl=pexels-pixabay-235725.jpg&fm=jpg"
                  style={{ height: '15rem', filter: 'opacity(80%)' }}
                />
                <div
                  className="position-absolute"
                  style={{
                    top: '5%',
                    left: '5%',
                    backgroundColor: 'white',
                    borderRadius: '20px',
                    padding: '5px',
                  }}
                >
                  <h5
                    style={{
                      color: 'black',
                      marginBottom: '0px',
                      fontSize: '14px',
                    }}
                  >
                    {' '}
                    Modern agricultural technologies
                  </h5>
                </div>
              </div>
            </div>
            <div className="col-4">
              <div className="card position-relative p-0">
                <img
                  className="rounded"
                  // src="https://s.alicdn.com/@sc02/kf/Sfc4190d1ef184ed6a390de72b806f1d1D.png_720x720.jpg"
                  src="https://media.istockphoto.com/id/863542630/photo/summer-sunset-with-a-red-barn-in-rural-montana-and-rocky-mountains.jpg?s=612x612&w=0&k=20&c=c0-_YxwHBEbwL0SpzPrF_mWGlEtX2GQzPaezpn_o0EY="
                  style={{ height: '15rem', filter: 'opacity(80%)' }}
                />
                <div
                  className="position-absolute"
                  style={{
                    top: '5%',
                    left: '5%',
                    backgroundColor: 'white',
                    borderRadius: '20px',
                    padding: '5px',
                  }}
                >
                  <h5
                    style={{
                      color: 'black',
                      marginBottom: '0px',
                      fontSize: '14px',
                    }}
                  >
                    Generating employment opportunities
                  </h5>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
