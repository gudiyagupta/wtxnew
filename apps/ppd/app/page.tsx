'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/header/header';
import Footer from '../components/footer/footer';
import Link from 'next/link';
import SearchBar from '../components/aisearchBar/SearchBar';
import { Globe } from 'lucide-react';
import ChatbotButton from '../components/chatbotButton/ChatbotButton';

const Dashboard = () => {
  const router = useRouter();

  const validateAuth = () => {
    const loggedIn = localStorage.getItem('accessToken');
    return loggedIn;
  };

  // useEffect(() => {
  //   if(!validateAuth()){
  //     router.push("/login")
  //   }
  // }, [])
  return (
    <>
      <Header />
      {/* <div className='d-flex justify-content-center align-items-center' style={{ height:"80vh"}}>Coming Soon</div> */}
      <div className="bg-light">
        <div className="pb-5">
          <div
            className="d-flex flex-column justify-content-center align-items-center"
            style={{
              background:
                'url(https://wtx-cdn.s3.amazonaws.com/img/main-header.png)',
              height: '80vh',
              backgroundSize: 'cover',
              backgroundRepeat: 'no-repeat',
              width: '100%',
            }}
          >
            <section className="container text-light">
              <div className="d-lg-flex justify-content-between gsp-3 py-12">
                <div>
                  <p className="fs-3 m-0 mb-3">Sell on WorldTradeX</p>
                  <h1 className="display-6 text-light">
                    Reach millions of B2B buyers globally
                  </h1>
                  <div className="d-flex gap-5 pt-9">
                    <Link href="/register">
                      <button className="btn btn-light btn-radius">
                        Start Selling
                      </button>
                    </Link>
                    <a href="https://buy.worldtradex.com/" target="_blank">
                      <button className="btn btn-outline-light btn-radius btn-padding">
                        Find buyers now
                      </button>
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="pt-12 container">
            <section className="container mb-10">
              <div className="card bg-white border-gray shadow-sm p-6 px-lg-12">
                <div className="py-3">
                  <div className="text-center pt-lg-7 px-lg-15 pb-lg-7">
                    <h1>
                      WorldTradeX is a leading ecommerce platform that helps
                      SMEs go global
                    </h1>
                  </div>
                  <div className="d-lg-flex justify-content-center gap-16 align-items-center mx-7 mt-5 pb-5">
                    <div className="video-img mb-4">
                      <img
                        src="https://cdn.worldtradex.com/img/verified-supplier-video-image.jpg"
                        className="img-fluid"
                        alt=""
                        width="500"
                      />
                      {/* <h1 onClick={() => showModal(true)}>
                        <i className="bi bi-play-circle"></i>
                      </h1> */}
                    </div>
                    <div>
                      <p className="mb-4 mb-lg-8 fs-4">
                        Connect with millions of business buyers from around the
                        world.
                      </p>
                      <p className="mb-4 mb-lg-8 fs-4">
                        Get the tools and know-how to build a successful
                        ecommerce presence for your business.
                      </p>
                      <p className="mb-4 mb-lg-8 fs-4">
                        Pocket more from each sale, with take rates as low as 0%
                        in some cases.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            {/* <div className="d-flex justify-content-between align-items-center flex-column flex-lg-row">
              <div>
                <h3>
                  Don't wait for buyers to find you! Find them first with RFQ.
                </h3>
                <p>
                  5,000+ industries with data on in-demand products and 20,000+
                  buyers post RFQs every day.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline-dark btn-radius me-10 px-7"
              >
                Find buyers now
              </button>
            </div> */}
          </div>
        </div>
      </div>
      <div className="gradient-background d-flex flex-column align-items-center justify-content-center">
        {/* Pill Badge */}
        <div className="container d-flex flex-column align-items-center justify-content-center">
          <div className="pill-badge mb-6">
            <Globe size={16} />
            <span>The Future of Global B2B Commerce</span>
          </div>

          {/* Main Heading */}
          <h1
            className="fs-1 text-white fw-bold mb-6"
            // style={{ fontSize: 'calc(1.5rem + 2vw)' }}
          >
            WorldTradeX AI Assistant
          </h1>

          {/* Subheading */}
          <p
            className="fs-4 text-white mb-6"
            // style={{ maxWidth: '800px' }}
          >
            Your intelligent guide to global trade, procurement, manufacturing,
            and logistics
          </p>

          {/* Search Bar */}
          <div className="w-100 mb-5" style={{ maxWidth: '800px' }}>
            <SearchBar id="search-section" />
          </div>
        </div>
      </div>
      <div className="bg-blue py-5 mt-12">
        <div className="p-15">
          <div className="d-flex flex-column align-items-center justify-content-center">
            <span className="fs-1 text-white">
              Ready to Grow Your Business?
            </span>
            <div className="d-flex align-items-center gap-3 pt-4">
              {/* <button
                type="button"
                className="btn btn-outline-white btn-radius btn-padding py-2"
              >
                <span className="fs-5">Chat with consultant</span>
              </button> */}
              <Link href="/register">
                <button
                  className="btn btn-white btn-radius text-black px-7 py-2"
                  type="submit"
                >
                  <span className="fs-5">Start Selling</span>
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
      <ChatbotButton targetId="search-section" />
    </>
  );
};

export default Dashboard;
