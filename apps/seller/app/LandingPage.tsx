'use client';
// third-party
import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
// custom
import PublicFooter from '../components/public-footer/public-footer';
import PublicHeader from '../components/public-header/public-header';
import SearchBar from '../components/aisearchBar/SearchBar';
import ChatbotButton from '../components/chatbotButton/ChatbotButton';
import { BUYER_URL } from '../constants';
import Cookies from 'js-cookie';

const LandingPage = () => {
  const [token, setToken] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');
  const [hide, setHide] = useState(false);

  useEffect(() => {
    setHide(platform === 'flutter');
  }, [platform]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setToken(Cookies.get('accessToken')!);
    }
  }, []);

  // handle redirection based on logged in user
  const handleStartSelling = () => {
    const accessToken = Cookies.get('accessToken');
    const onBoardingStatus =  Cookies.get('onboardedStatus');
    if (accessToken) {
      if (onBoardingStatus === 'false') {
        window.location.href = '/onboarding';
      } else {
        window.location.href = '/app/dashboard';
      }
    } else {
      window.location.href = '/register';
    }
  };

  return (
    <>
      {!hide && <PublicHeader />}
      <div className="bg-light">
        <div className="pb-5">
          {/* Hero Section */}
          <div
            className="d-flex flex-column justify-content-center align-items-center text-center text-lg-start"
            style={{
              background:
                'url(https://wtx-cdn.s3.amazonaws.com/img/main-header.png)',
              height: '80vh',
              backgroundSize: 'cover',
              backgroundRepeat: 'no-repeat',
              width: '100%',
            }}
          >
            <section className="container text-light d-flex d-lg-block justify-content-center">
              <div className="row align-items-center py-12">
                <div className="col-12 col-lg-8">
                  <p className="fs-4 fs-lg-3 m-0 mb-3">Sell on World TradeX</p>
                  <h1 className="display-6 text-light fw-bold mb-4">
                    Reach millions of B2B buyers globally
                  </h1>
                  <div className="d-flex flex-column flex-sm-row gap-3 gap-lg-5 pt-3 pt-lg-9 justify-content-center justify-content-lg-start">
                    {!hide && (
                      <button
                        className="btn btn-light btn-radius px-4"
                        onClick={()=>handleStartSelling()}
                      >
                        Start Selling
                      </button>
                    )}
                    {!hide && (
                      <button
                        className="btn btn-outline-light btn-radius btn-padding px-4"
                        onClick={() =>
                          window.open(
                            `${BUYER_URL}`,
                            '_blank',
                            'noopener,noreferrer'
                          )
                        }
                      >
                        Find buyers now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* AI Assistant Section */}
        
            {!hide && (
            <div className="gradient-background d-flex flex-column align-items-center justify-content-center mt-12">
              {/* Pill Badge */}
              <div className="container d-flex flex-column align-items-center justify-content-center">
                <div className="pill-badge mb-6">
                  <Globe size={16} />
                  <span>The Future of Global B2B Commerce</span>
                </div>
                <h1 className="fs-1 text-white fw-bold mb-6">
                  World TradeX AI Assistant
                </h1>
                <p className="fs-4 text-white mb-6">
                  Your intelligent guide to global trade, procurement,
                  manufacturing, and logistics
                </p>

                {/* Search Bar */}
                <div className="w-100 mb-5" style={{ maxWidth: '800px' }}>
                  <SearchBar id="search-section" />
                </div>
              </div>
            </div>
          )}


          {/* About Section */}
          <div className="pt-12 container">
            <section className="container mb-10">
              <div className="card bg-white border-gray shadow-sm p-4 p-md-6 px-lg-12">
                <div className="py-3">
                  <div className="text-center pt-lg-7 px-lg-15 pb-lg-7">
                    <h1>
                      World TradeX is a leading ecommerce platform that helps
                      SMEs go global
                    </h1>
                  </div>
                  <div className="d-flex flex-column flex-lg-row justify-content-center gap-4 gap-lg-16 align-items-center mx-2 mx-lg-7 mt-4 pb-4">
                    <div className="video-img mb-3 mb-lg-4 text-center">
                      <img
                        src="https://cdn.worldtradex.com/img/verified-supplier-video-image.jpg"
                        className="img-fluid rounded shadow-sm"
                        alt=""
                        width="500"
                      />
                    </div>
                    <div className="text-center text-lg-start">
                      <p className="mb-3 mb-lg-4 fs-5 fs-lg-4">
                        Connect with millions of business buyers from around the
                        world.
                      </p>
                      <p className="mb-3 mb-lg-4 fs-5 fs-lg-4">
                        Get the tools and know-how to build a successful
                        ecommerce presence for your business.
                      </p>
                      <p className="mb-3 mb-lg-4 fs-5 fs-lg-4">
                        Pocket more from each sale, with take rates as low as 0%
                        in some cases.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* CTA Section (only when not logged in) */}
      {!token && (
        <div className="bg-blue py-5 mt-14 text-center">
          <div className="p-4 p-md-15">
            <div className="d-flex flex-column align-items-center justify-content-center">
              <span className="fs-2 fs-md-1 text-white fw-bold">
                Ready to Grow Your Business?
              </span>
              <div className="d-flex flex-column flex-sm-row align-items-center gap-3 pt-4">
                <button
                  className="btn btn-white btn-radius text-black px-5 px-md-7 py-2"
                  type="button"
                  onClick={handleStartSelling}
                >
                  <span className="fs-5">Start Selling</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
      {!hide && <ChatbotButton targetId="search-section" />}
    </>
  );
};

export default LandingPage;
