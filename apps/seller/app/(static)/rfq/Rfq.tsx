'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

const Rfq = () => {
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');
  const [hide, setHide] = useState(false);

  useEffect(() => {
    setHide(platform === 'flutter');
  }, [platform]);

  return (
    <section>
      {/* Hero Section */}
      <div style={{ background: '#F8F8F8' }} className="py-13 pb-16">
        <div className="container">
          <div className="d-flex flex-column flex-lg-row justify-content-center align-items-center gap-4 gap-lg-16 text-center text-lg-start">
            <div className="w-100 w-lg-60">
              <h1 style={{ color: '#183071' }} className="display-5">
                Streamline lead generation and start sales with World TradeX RFQ
              </h1>
              <p className="fs-5 pt-2 fw">
                Connect with buyers with a demand for your products in the
                World TradeX.com Request for Quotation (RFQ) market. Browse order
                requests and provide quotes to warm leads to streamline your
                sales process.
              </p>
            </div>
            {/* Uncomment if you need image */}
            {/* <div className="mt-4 mt-lg-0">
              <img src="https://cdn.worldtradex.com/img/how-to-sell.png" alt="" width={400} height={350} className="img-fluid" />
            </div> */}
          </div>
        </div>
      </div>

      {/* About RFQ Section */}
      <div style={{ background: 'rgb(242, 244, 248)' }}>
        <div className="container py-17">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-center gap-4">
            <div style={{ boxShadow: '20px 30px 200px 0 rgba(37,53,85,.25)' }} className="w-100 w-lg-50 text-center text-lg-start">
              <img
                src="img/rfq-2.jpg"
                alt=""
                width={500}
                className="img-fluid"
              />
            </div>
            <div className="w-100 w-lg-50 mt-4 mt-lg-0">
              <h1 className="display-5">What is World TradeX RFQ?</h1>
              <p>
                RFQ flow in WorldtradeX allows sellers to take the initiative to
                connect with buyers. Prospective buyers post descriptions of
                products they need, and sellers respond with a quote for the
                request.
              </p>
              <div className="accordion accordion-flush" id="accordionFlushExample">
                <div className="accordion-item">
                  <h2 className="accordion-header" id="flush-headingOne">
                    <button
                      className="accordion-button collapsed fs fw text-dark"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#flush-collapseOne"
                      aria-expanded="false"
                      aria-controls="flush-collapseOne"
                    >
                      <i className="bi bi-compass pe-2" /> 20,000 new requests each day
                    </button>
                  </h2>
                  <div
                    id="flush-collapseOne"
                    className="accordion-collapse collapse"
                    aria-labelledby="flush-headingOne"
                    data-bs-parent="#accordionFlushExample"
                  >
                    <div className="accordion-body">
                      Each day, over 20,000 new requests are posted on the RFQ
                      market. Each request presents a unique business
                      opportunity.
                    </div>
                  </div>
                </div>

                <div className="accordion-item">
                  <h2 className="accordion-header" id="flush-headingTwo">
                    <button
                      className="accordion-button collapsed fs fw text-dark"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#flush-collapseTwo"
                      aria-expanded="false"
                      aria-controls="flush-collapseTwo"
                    >
                      <i className="bi bi-bank pe-2" /> Inquiries from 5,000+ industries
                    </button>
                  </h2>
                  <div
                    id="flush-collapseTwo"
                    className="accordion-collapse collapse"
                    aria-labelledby="flush-headingTwo"
                    data-bs-parent="#accordionFlushExample"
                  >
                    <div className="accordion-body">
                      The World TradeX RFQ market has inquiries from more than
                      5000 industries, supporting sellers get opportunities in
                      different businesses.
                    </div>
                  </div>
                </div>

                <div className="accordion-item">
                  <h2 className="accordion-header" id="flush-headingThree">
                    <button
                      className="accordion-button collapsed fs fw text-dark"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#flush-collapseThree"
                      aria-expanded="false"
                      aria-controls="flush-collapseThree"
                    >
                      <i className="bi bi-coin pe-2" /> Trade between 200+ countries
                    </button>
                  </h2>
                  <div
                    id="flush-collapseThree"
                    className="accordion-collapse collapse"
                    aria-labelledby="flush-headingThree"
                    data-bs-parent="#accordionFlushExample"
                  >
                    <div className="accordion-body">
                      World TradeX RFQ connects buyers and sellers from over 200
                      countries. This creates many opportunities for growth via
                      cross-border trade.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Business Boost Section */}
      <div style={{ background: 'rgb(242, 244, 248)' }}>
        <div className="container py-13">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-center gap-4">
            <div className="order-2 order-lg-1 w-100 w-lg-50 mt-4 mt-lg-0">
              <h1 className="display-5">How World TradeX RFQ boosts your business</h1>
              <p className="fs fw pt-2">
                The RFQ helps B2B sellers take their businesses to the next
                level by providing high-quality leads, forging valuable
                professional relationships, and facilitating sales.
              </p>
              <div className="accordion accordion-flush" id="accordionFlushExample2">
                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button
                      className="accordion-button collapsed fs fw text-dark"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#boostOne"
                    >
                      <i className="bi bi-compass pe-2" /> Shortens the sales process
                    </button>
                  </h2>
                  <div id="boostOne" className="accordion-collapse collapse">
                    <div className="accordion-body">
                      On average, it takes 3 days for buyers and sellers to
                      finalize deals that are initiated in the RFQ market.
                    </div>
                  </div>
                </div>

                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button
                      className="accordion-button collapsed fs fw text-dark"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#boostTwo"
                    >
                      <i className="bi bi-bank pe-2" /> Creates long-term relationships
                    </button>
                  </h2>
                  <div id="boostTwo" className="accordion-collapse collapse">
                    <div className="accordion-body">
                      RFQ is about more than one-time sales. It helps buyers and
                      sellers start long-lasting business relationships.
                    </div>
                  </div>
                </div>

                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button
                      className="accordion-button collapsed fs fw text-dark"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#boostThree"
                    >
                      <i className="bi bi-coin pe-2" /> Provides valuable information
                    </button>
                  </h2>
                  <div id="boostThree" className="accordion-collapse collapse">
                    <div className="accordion-body">
                      RFQ provides access to information on buyers’ wants and
                      needs. This is valuable for sales, marketing, and more.
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 order-lg-2 text-center text-lg-start">
              <img src="https://cdn.worldtradex.com/img/rfq-2.jpg" alt="" className="img-fluid" />
            </div>
          </div>
        </div>
      </div>

      {/* How to Use Section */}
      <div style={{ background: '#FDFEFE' }}>
        <div className="container py-13">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-center gap-4">
            <div className="w-100 w-lg-40">
              <h1 className="display-5">How to use RFQ to boost sales</h1>
              <p className="fs fw pt-2">
                All you have to do is browse RFQ postings, select a high-quality
                RFQ, and submit an attractive quote.
              </p>
              <div>
                <div className="d-flex flex-column gap-6 pt-6">
                  <div className="d-flex gap-3 align-items-start">
                    <div className="text-blue fs-1">
                      <i className="bi bi-newspaper" />
                    </div>
                    <div>
                      <h3 className="fs-4">Browse RFQ postings</h3>
                      <p>Browse requests in the RFQ Dashboard. Filter by keywords or categories.</p>
                    </div>
                  </div>
                  <div className="d-flex gap-3 align-items-start">
                    <div className="text-blue fs-1">
                      <i className="bi bi-camera-video" />
                    </div>
                    <div>
                      <h3 className="fs-4">Select a high-quality RFQ</h3>
                      <p>Choose a request you can fulfill and meet requirements fully.</p>
                    </div>
                  </div>
                  <div className="d-flex gap-3 align-items-start">
                    <div className="text-blue fs-1">
                      <i className="bi bi-window-stack" />
                    </div>
                    <div>
                      <h3 className="fs-4">Submit a quote</h3>
                      <p>Send a detailed quote showing your ability to meet buyer needs.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-center text-lg-start">
              <img src="https://cdn.worldtradex.com/img/rfq-2.jpg" alt="" className="img-fluid" />
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue py-15">
        <div className="p-15">
          <div className="d-flex flex-column align-items-center justify-content-center text-center">
            <span className="fs-1 text-white">
              Ready to Grow Your Business?
            </span>
            <div className="d-flex flex-column flex-sm-row align-items-center gap-3 pt-4">
              {!hide && (
                <button
                  className="btn btn-white btn-radius text-black px-7 py-2"
                  type="submit"
                  onClick={() => {
                    window.location.href = "/register"
                  }}
                >
                  <span className="fs-5">Start Selling</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Rfq;
