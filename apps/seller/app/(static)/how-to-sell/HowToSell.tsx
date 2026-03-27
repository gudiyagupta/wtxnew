'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ENQUIRIES,
  OPEN_ACCOUNT,
  OPTIMIZE_SALES,
  PRODUCT_ICON,
  START_SELLING,
  STAY_CONNECTED,
} from 'apps/seller/assets';
import { BUYER_URL } from 'apps/seller/constants';

const HowToSell = () => {
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');
  const [hide, setHide] = useState(false);

  useEffect(() => {
    setHide(platform === 'flutter');
  }, [platform]);

  return (
    <section>
      <div style={{ background: '#F8F8F8' }} className="py-13 pb-16">
  <div className="container how-to-sell-mobile-center">
    <div className="row align-items-center">
      {/* Text Section */}
      <div className="col-12 col-md-6 text-center text-md-start mb-4 mb-md-0">
        <h1 style={{ color: '#183071' }} className="display-5">
          How to start selling on World TradeX
        </h1>
        <p className="fs-5 pt-2 fw">
          Ready to go global? Your business can penetrate new markets and
          reach customers around the world with a World TradeX seller
          account. Here's how to get started!
        </p>
      </div>

      {/* Image Section */}
      <div className="col-12 col-md-6 text-center">
        <img
          src={START_SELLING.src}
          alt=""
          className="img-fluid"
          width={400}
          height={350}
        />
      </div>
    </div>
  </div>
</div>
<div className="container mt-15">
  <div className="row">
    {/* Sidebar (Left) */}
    <div className="col-12 col-lg-3 mb-4 mb-lg-0">
      <div className="d-flex flex-column sticky-column">
        <div id="start-selling-section">
          <h2>Start selling</h2>
          <ul className="ul-none border-left ps-3">
            <li className="pb-1 fs fw">Open an account</li>
            <li className="pb-1 fs fw">Post your products</li>
            <li className="pb-1 fs fw">Create a storefront</li>
            <li className="pb-1 fs fw">Reply to inquiries</li>
            <li className="pb-1 fs fw">Protect orders and payment</li>
          </ul>
        </div>

        <div id="manage-your-account-section" className="mt-4">
          <h2>Manage your account</h2>
          <ul className="ul-none border-left ps-3">
            <li className="pb-1 fs fw">Stay connected with buyers</li>
            <li className="pb-1 fs fw">Nurture your relationships</li>
            <li className="pb-1 fs fw">Optimize sales</li>
          </ul>
        </div>
      </div>
    </div>

    {/* Main Content (Right) */}
    <div className="col-12 col-lg-9 scrollable-content">
      {/* Start Selling Section */}
      <div>
        <h1 style={{ color: '#2F4480' }} className="display-5">
          Start selling
        </h1>
        <p className="fs-5 pt-2 fw">
          As a World TradeX seller, you're getting more than a storefront in a global marketplace.
          You're getting an end-to-end wholesale service platform calibrated to help you grow
          your business, and help you provide services to your buyers.
        </p>

        {/* Step 01 */}
        <div className="row align-items-center py-5 gx-0">
          <div className="col-12 col-md-5 text-center mb-3 mb-md-0">
            <img
              src={OPEN_ACCOUNT.src}
              alt=""
              className="img-fluid mx-auto d-block"
              style={{ maxWidth: "200px", height: "auto" }}
            />
          </div>
          <div className="col-12 col-md-7 px-3">
            <span className="text-blue fs-3">01</span>
            <h1 className="text-dark pb-2">Open an account</h1>
            <p className="text-dark fs" style={{ lineHeight: '24px' }}>
              As a new seller, you may have multiple types of selling packages/plans...
            </p>
            <p className="pt-3 fs-5 text-blue">Chat with consultant</p>
          </div>
        </div>

        {/* Step 02 */}
        <div className="row align-items-center py-5 gx-0">
          <div className="col-12 col-md-7 order-2 order-md-1 px-3">
            <span className="text-blue fs-3">02</span>
            <h1 className="text-dark pb-2">Post your products</h1>
            <p className="text-dark fs m-0">
              You can post products individually, or streamline the process with the bulk upload tool...
            </p>
            <p className="pt-3 fs-5 text-blue">Learn how to build and optimize your product page</p>
          </div>
          <div className="col-12 col-md-5 text-center order-1 order-md-2 mb-3 mb-md-0">
            <img
              src={PRODUCT_ICON.src}
              alt=""
              className="img-fluid mx-auto d-block"
              style={{ maxWidth: "200px", height: "auto" }}
            />
          </div>
        </div>

        {/* Step 03 */}
        <div className="row align-items-center py-5 gx-0">
          <div className="col-12 col-md-7 px-3">
            <span className="text-blue fs-3">03</span>
            <h1 className="text-dark pb-2">Reply to inquiries</h1>
            <p className="text-dark fs">
              After listing your products, you will begin receiving inquiries from potential buyers...
            </p>
          </div>
          <div className="col-12 col-md-5 text-center mb-3 mb-md-0">
            <img
              src={ENQUIRIES.src}
              alt=""
              className="img-fluid mx-auto d-block"
              style={{ maxWidth: "200px", height: "auto" }}
            />
          </div>
        </div>
      </div>

      <hr className="mt-10" />

      {/* Manage your account section */}
      <div className="pt-10">
        <h1 style={{ color: '#2F4480' }} className="display-5">
          Manage your account
        </h1>
        <p className="fs-5 pt-2">
          Once you start getting inquiries and orders, it's time to optimize your process...
        </p>

        {/* Step 01 */}
        <div className="row align-items-center py-5 gx-0">
          <div className="col-12 col-md-7 px-3">
            <span className="text-blue fs-3">01</span>
            <h1 className="text-dark pb-2">Stay connected with buyers</h1>
            <p className="text-dark fs" style={{ lineHeight: '24px' }}>
              After receiving an inquiry, you're more likely to have additional interactions...
            </p>
          </div>
          <div className="col-12 col-md-5 text-center mb-3 mb-md-0">
            <img
              src={STAY_CONNECTED.src}
              alt=""
              className="img-fluid mx-auto d-block"
              style={{ maxWidth: "200px", height: "auto" }}
            />
          </div>
        </div>

        {/* Step 02 */}
        <div className="row align-items-center py-5 gx-0">
          <div className="col-12 col-md-7 px-3">
            <span className="text-blue fs-3">02</span>
            <h1 className="text-dark pb-2">Optimize sales</h1>
            <p className="text-dark fs" style={{ fontSize: '16px', lineHeight: '24px' }}>
              Monitor your activity and gain insights from your personalized dashboard...
            </p>
          </div>
          <div className="col-12 col-md-5 text-center mb-3 mb-md-0">
            <img
              src={OPTIMIZE_SALES.src}
              alt=""
              className="img-fluid mx-auto d-block"
              style={{ maxWidth: "200px", height: "auto" }}
            />
          </div>
        </div>
      </div>

      <hr className="mt-10" />

      {/* Support Section */}
      <div className="mt-10 pt-8">
        <h1 style={{ color: '#2F4480' }} className="display-5">
          Know you're supported
        </h1>
        <p className="fs-5 pt-2 fw">
          Connect with customer service that's there when you need it...
        </p>
        {!hide && (
          <div className="py-10">
            <a href={`${BUYER_URL}/contact-us`}>
              <button className="btn btn-dark fs fw px-10">Contact Us</button>
            </a>
          </div>
        )}
      </div>
    </div>
  </div>
</div>



      <div className="bg-blue py-15">
        <div className="p-15">
          <div className="d-flex flex-column align-items-center justify-content-center">
            <span className="fs-1 text-white">
              Ready to Grow Your Business?
            </span>
            <div className="d-flex align-items-center gap-3 pt-4">
              {!hide && (
                <button
                  className="btn btn-white btn-radius text-black px-7 py-2"
                  type="submit"
                >
                  <a href="/register">
                    <span className="fs-5 text-dark">Start Selling</span>
                  </a>{' '}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowToSell;
