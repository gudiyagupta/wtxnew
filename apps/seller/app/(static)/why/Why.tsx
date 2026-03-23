'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

const Why = () => {
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');
  const [hide, setHide] = useState(false);

  useEffect(() => {
    setHide(platform === 'flutter');
  }, [platform]);

  return (
    <section>
      {/* Header */}
      <div className="why-header text-white">
        <div className="pt-18 w-100 w-md-50 ps-2 ps-md-18 text-center text-md-start">
          <h2 className="text-white"> Why sell on World TradeX</h2>
          <p className="fw fs">
            World TradeX makes ecommerce possible for sellers around the world,
            connecting you with new customers and the tools necessary to do
            business on a global scale.
          </p>
        </div>
      </div>

      {/* About Section */}
      <div style={{ background: '#F8F8F8' }}>
        <div className="container py-16 why-mobile-center">
          <div className="row align-items-center">
            <div className="col-12 col-md-6 pe-md-18 mb-4 mb-md-0 text-center text-md-start">
              <h1 className="text-dark pb-2 display-6 display-md-5">About World TradeX</h1>
              <p
                className="text-dark"
                style={{ fontSize: '16px', lineHeight: '24px' }}
              >
                World TradeX is a dedicated B2B ecommerce platform for
                agricultural products, connecting farmers, suppliers, and buyers
                around the world. Our end-to-end suite of tools—from RFQ and
                quotation management to logistics coordination and secure
                payments—streamlines every step of the trade process. With
                built-in quality tracking and real-time market insights, World
                TradeX delivers transparency and efficiency across the
                agricultural supply chain.
              </p>
            </div>
            <div className="col-12 col-md-6 text-center">
              <img
                src="https://cdn.worldtradex.com/img/invest.jpg"
                alt=""
                className="img-fluid rounded"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grow Section */}
      <div style={{ background: '#F2F4F8' }}>
        <div className="container why-mobile-center">
          <div className="py-16">
            <div className="text-center d-flex flex-column gap-2 pb-10">
              <h1 style={{ fontWeight: '500' }}>Grow with World TradeX</h1>
              <p className="fs-4 fw">
                Why sellers around the world use World TradeX for wholesale
                trade?
              </p>
            </div>
            <div className="row align-items-center">
              <div className="col-12 col-md-6 text-center mb-4 mb-md-0">
                <img
                  src="https://cdn.worldtradex.com/img/invest.jpg"
                  alt=""
                  className="img-fluid rounded"
                />
              </div>
              <div className="col-12 col-md-6 ps-md-18 text-center text-md-start">
                <h2 className="mb-4">
                  Reach millions of business buyers globally
                </h2>
                <p className="text-dark fw fs" style={{ lineHeight: '24px' }}>
                  Get your products in front of 20 million+ active buyers who
                  make 280,000+ inquiries daily from 190+ countries and regions.
                </p>
              </div>
            </div>
          </div>
          <hr />
        </div>
      </div>

      {/* CTA */}
      <div className="bg-blue py-15">
        <div className="p-15">
          <div className="d-flex flex-column align-items-center justify-content-center text-center">
            <span className="fs-2 fs-md-1 text-white">
              Ready to Grow Your Business?
            </span>
            <div className="d-flex align-items-center gap-3 pt-4">
              {!hide && (
                <button
                  className="btn btn-white btn-radius text-black px-5 px-md-7 py-2"
                  type="submit"
                >
                  <a href="/register">
                    <span className="fs-6 fs-md-5 text-dark">Start Selling</span>
                  </a>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Why;
