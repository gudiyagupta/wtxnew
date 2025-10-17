import { AdvantageFeature } from 'apps/buyer/components/cards/advantage-feature';
import { TrustCard } from 'apps/buyer/components/cards/trustcard';
import { SELLER_URL } from 'apps/buyer/constants/env';

const GetToKnowUs = () => {
  const trustCards = [
    // {
    //   title: 'Detailed Assessment Report',
    //   description:
    //     "Gain customer trust with a comprehensive evaluation of your company's key capabilities.",
    // },
    {
      title: 'Verified Photos & Videos',
      description:
        'Showcase your agricultural production facilities with verified images and videos on your mini-site, eliminating the need for buyers to visit in person.',
    },
    {
      title: 'Exclusive Pavilion',
      description:
        'Only Verified Suppliers are featured in the Source from Farms entry and Find Agricultural Manufacturers portal, increasing visibility among potential buyers.',
    },
  ];
  const SupplierCard = [
    {
      title: 'Special Events',
      description:
        'Participate in exclusive promotional events only for Verified Suppliers.',
    },
    {
      title: 'Success Stories',
      description:
        'Learn how Verified Suppliers on World TradeX achieve business growth.',
    },
    {
      title: 'Comprehensive Support',
      description:
        'Our expert team helps you navigate the Verified Supplier process with ease.',
    },
  ];
  const features = [
    {
      title: 'Star Direct',
      description:
        'Receive 4-star direct/5-star direct status and enjoy a traffic boost for your featured products for six months.',
    },
    {
      title: 'RFQ Access',
      description:
        'Gain priority access to high-value Request for Quotations (RFQs) and connect with premium buyers.',
    },
    // {
    //   title: 'Showcase Advantage',
    //   description:
    //     'Enjoy 60 showcase spots per month to enhance your product visibility in search results.',
    // },
  ];
  const featureRight = [
    {
      title: 'Verified Supplier Center',
      description:
        'Access an all-in-one toolkit and exclusive online events designed to enhance your selling experience.',
    },
    {
      title: 'Product Advisor',
      description:
        'Stay ahead by exploring trending agricultural product categories and emerging market demands.',
    },
    {
      title: 'VIP 1-on-1 Coaching',
      description:
        'Enjoy personalized consulting from industry specialists to refine your selling strategy.',
    },
    {
      title: 'Learning & Development',
      description:
        'Participate in specialized training programs exclusively available for Verified Suppliers.',
    },
  ];
  return (
    <>
      <header
        className="container-fluid py-5 mt-15"
        style={{
          backgroundImage: "url('/data/get-know-hero.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          height: '400px',
        }}
      >
        <div className="container mt-7">
          <div className="row">
            <div className="col-md-10 col-lg-8">
              <div className="py-2">
                <h1 className="display-4 fw-bold text-white">
                  Build Confidence, Grow Trust by Verified Supplier on
                  World TradeX
                </h1>
                <p className="fw-semibold" style={{ color: '#D2D2D2', fontSize: '0.8rem' }}>
                  Verified Supplier is World TradeX's exclusive membership tier
                  for top-quality agricultural suppliers. We offer on-site
                  verification services through a trusted third-party inspection
                  company, ensuring that your customers have complete confidence
                  in your brand.
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>
      <section
        className="container-fluid py-10 "
        style={{ backgroundColor: '#F2F9FF' }}
      >
        <div className="container">
          <div className="row mb-5">
            <div className="col-12 text-center">
              <h2
                className="display-5 fw-bold mb-3"
                style={{ color: '#011E2B' }}
              >
                Build Trust Through Transparency
              </h2>
              <p
                className="lead fw-semibold mx-auto"
                style={{ color: '#8A8A8A', maxWidth: '800px' }}
              >
                The Verified Supplier program includes a thorough assessment
                conducted by an independent inspection company. This
                verification report is accessible to all buyers, helping
                establish credibility and attracting more business
                opportunities.
              </p>
            </div>
          </div>
          <div className="row justify-content-center">
            {trustCards.map((card, index) => (
              <div className="col-md-4 mb-4" key={index}>
                <TrustCard title={card.title} description={card.description} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-white py-5 py-md-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <header className="mb-4">
                <h1
                  className="fw-bold mb-3"
                  style={{ color: '#253D4E', fontSize: '2.25rem' }}
                >
                  Stay Ahead of Your Competition
                </h1>
                <p className="fw-semibold" style={{ color: '#828282' }}>
                  Verified Suppliers enjoy exclusive benefits designed to
                  accelerate business growth.
                </p>
              </header>

              {features.map((feature, index) => (
                <AdvantageFeature
                  key={index}
                  title={feature.title}
                  description={feature.description}
                />
              ))}
            </div>
            <div className="col-lg-6 d-flex justify-content-center">
              <img
                src="/data/get-know-right.png"
                alt="Business advantage illustration"
                className="img-fluid rounded"
                style={{ maxHeight: '500px', objectFit: 'contain' }}
              />
            </div>
          </div>
        </div>
      </section>
      {/* <section
        className="container-fluid py-10"
        style={{ backgroundColor: '#F2F9FF' }}
      >
        <div className="container">
          <div className="row mb-5">
            <div className="col-12 text-center">
              <h2
                className="display-5 fw-bold mb-3"
                style={{ color: '#011E2B' }}
              >
                Why Buyers trust Verified Suppliers
              </h2>
            </div>
          </div>
          <div className="row">
            {SupplierCard.map((card, index) => (
              <div className="col-md-4 mb-4" key={index}>
                <TrustCard title={card.title} description={card.description} />
              </div>
            ))}
          </div>
        </div>
      </section> */}
      {/* <section className="bg-white py-5 mt-8 py-md-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 d-flex justify-content-center">
              <img
                src="/data/get-know-arow.png"
                alt="Business advantage illustration"
                className="img-fluid rounded"
                style={{ maxHeight: '500px', objectFit: 'contain' }}
              />
            </div>
            <div className="col-lg-6 mb-4 mb-lg-0">
              <header className="mb-4">
                <h1
                  className="fw-bold mb-3"
                  style={{ color: '#253D4E', fontSize: '2.25rem' }}
                >
                  With the Right Support, You Can Succeed
                </h1>
                <p className="fw-semibold" style={{ color: '#828282' }}>
                  No prior experience? No problem! Our dedicated B2B specialists
                  customize service programs to maximize your success on
                  World TradeX.
                </p>
              </header>

              {featureRight.map((feature, index) => (
                <AdvantageFeature
                  key={index}
                  title={feature.title}
                  description={feature.description}
                />
              ))}
            </div>
          </div>
        </div>
      </section> */}

      {/* <section className="py-5 py-md-5" style={{ backgroundColor: '#F2F9FF' }}>
        <div className="container">
          <div className="row">
            <div className=" d-flex col-lg-6 mb-4 mb-lg-0 justify-content-center align-items-center">
              <header className="mb-4 text-center ">
                <h1
                  className="fw-bold mb-3"
                  style={{ color: '#253D4E', fontSize: '2.00rem' }}
                >
                  Verified Supplier Learning Club
                </h1>
                <p className="fw-semibold" style={{ color: '#828282' }}>
                  Watch and learn how to maximize the benefits of the Verified
                  Supplier program and grow your agricultural business on
                  World TradeX.
                </p>
              </header>
            </div>
            <div className="col-lg-6 d-flex justify-content-center">
              <img
                src="/data/get-know-right-2.png"
                alt="Business advantage illustration"
                className="img-fluid rounded"
                style={{ maxHeight: '500px', objectFit: 'contain' }}
              />
            </div>
          </div>
        </div>
      </section> */}
      <section
        className=" py-5 py-md-6"
        style={{
          backgroundImage: "url('/data/get-know-cta.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          height: '300px',
        }}
      >
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-12 col-md-10 col-lg-8">
              <div className="d-flex flex-column align-items-center">
                <div className="mb-4">
                  <h2 className="text-white fw-bold display-6 mb-2 mt-5">
                    Ready to Expand Your Business?
                  </h2>
                  <p className="text-white fw-semibold">
                    Join World TradeX today and unlock new growth opportunities
                    on World TradeX!
                  </p>
                </div>
                <a href={`${SELLER_URL}`}>
                  <button
                    className="btn btn-light btn-lg fw-semibold px-4 rounded-3 text-capitalize"
                    style={{ color: '#253D4E', transition: 'all 0.3s ease' }}
                  >
                    Join Now
                  </button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
export default GetToKnowUs;
