'use client';

import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

import TopRanking from '../../components/top-ranking-new/page';
import NewArrivalProducts from '../../components/new-arrivals/page';
import SearchProduct from '../../components/search-producet/search-product-variant';
import ViewBrowsingHistory from '../../components/browsing-history/page';
import SecondaryMarket from 'apps/buyer/components/secondary-market/page';
import HomePageCard from 'apps/buyer/components/cards/homePage-card';
import takeFactory from '../../assets/takeFactory.png';
import manufacture from '../../assets/manufacturerImg.png';
import getSamples from '../../assets/getSamples.png';
import image4 from '../../assets/image 4.png';
import homePageFrame from '../../assets/homePageFrame.png';
import { PPD_URL, SELLER_URL, TRANSX_URL } from 'apps/buyer/constants/env';
import Cookies from 'js-cookie';
import { useQuery } from '@apollo/client';
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import { usePathname } from 'next/navigation';
import {
  BUYER_BANNER,
  GOX_BANNER,
  PPD_BANNER,
  SELLER_BANNER,
} from 'apps/buyer/assets';
import SearchBar from 'apps/buyer/components/searchbar/SearchBar';
import ChatbotButton from 'apps/buyer/components/chatbot-button/ChatbotButton';
import { useDispatch, useSelector } from 'react-redux';
import { GetAiHistory } from 'apps/buyer/utils/functions';
import AiSearchBar from 'apps/buyer/components/ai-searchbar/searcbBar';
import "./ai-page.css"

export default function Home() {
  const pathname = usePathname();
  const dispatch=useDispatch()
  const [buyerId, setBuyerId] = useState('');
    const AiData = useSelector((state: any) => state?.AiQueryData);
    const getLoggedUser = () => {
      return window.localStorage.getItem('accessToken') || '';
    };
    const token=getLoggedUser()
    console.log("AiData",AiData)
    console.log("getBuyerID",getLoggedUser())
    useEffect(() => {
      if (getLoggedUser() && AiData?.length === 0) {
        GetAiHistory(dispatch);
      }
    }, []);

  const getBuyerID = () => {
    const userID = window.localStorage.getItem('userId') || '';
    setBuyerId(userID);
  };
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
  });
  const buyerData = profileData?.getBuyer?.data;
  useEffect(() => {
    getBuyerID();
  }, []);
  useEffect(() => {
    if (buyerData) {
      Cookies.set('refreshAccessToken', buyerData?.refreshAccessToken, {
        expires: 1,
        secure: true,
      });
      Cookies.set('PayxId', buyerData?.payxAccountId, {
        expires: 1,
        secure: true,
      });
    }
  }, [buyerData]);

  return (
    <>
    <div className='main-content'>
      <div
        className={`position-relative w-100 ratio ratio-16x9 shadow rounded  ${
          !pathname.includes('/app') && !pathname.includes('/onboarding')
            ? 'layout-margin'
            : 'mt-16 mt-md-6'
        }  `}
      >
        <iframe
          className="embed-responsive-item"
          loading="lazy"
          src="https://www.canva.com/design/DAF-G6zz4Ps/g9s-z2Seo0rrL-L870UzIA/view?embed"
          allowFullScreen
          allow="fullscreen"
        ></iframe>
      </div>

      {/* CARDS  */}
      <div className="container-fluid bg-light py-12">
        <div className="container d-flex flex-wrap justify-content-center gap-8">
          <div className="col-lg-5">
            <HomePageCard
              image={BUYER_BANNER}
              title="Buyer"
              description="Discover fresh and top-quality agricultural products at your fingertips—start sourcing now!"
              buttonText="Become a Buyer"
              buttonLink="/register"
            />
          </div>
          <div className="col-lg-5">
            <HomePageCard
              image={SELLER_BANNER}
              title="Seller"
              description="Expand your reach and grow your business by selling your agricultural goods on our platform today!"
              buttonText="Become a Seller"
              buttonLink={`${SELLER_URL}/register`}
            />
          </div>
          <div className="col-lg-5">
            <HomePageCard
              image={PPD_BANNER}
              title="Packers, Processors & Distributors"
              description="Be the backbone of the supply chain—process and distribute agricultural products with ease."
              buttonText="Become a PPD"
              buttonLink={`${PPD_URL}/register`}
            />
          </div>
          <div className="col-lg-5">
            <HomePageCard
              image={GOX_BANNER}
              title="Logistics"
              description="Drive the future of agriculture by delivering products swiftly and reliably—partner with us now!"
              buttonText="Become a Logistics"
              buttonLink={`${TRANSX_URL}/register`}
            />
          </div>
        </div>
      </div>
      {/* <div className="container-fluid">
          <div className="mt-10 container" id="new-arrivals">
            <div className="mx-3 ">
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
        </div> */}

      <div className="gradient-background d-flex flex-column align-items-center justify-content-center"
      id="search-section">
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
            className="fs-4 text-white text-center mb-6"
            // style={{ maxWidth: '800px' }}
          >
            Your intelligent guide to global trade, procurement, manufacturing,
            and logistics
          </p>

          {/* Search Bar */}
          <div className="w-100 mb-5" style={{ maxWidth: '800px' }}>
              <div className="search-container-wrapper">
                        <div className="search-container-main bg-white position-relative mx-auto">
                          <AiSearchBar />
                        </div>
                      </div>
          </div>
        </div>
      </div>

      <div className="container-fluid">
        <div className="mt-7 container" id="top-ranking">
          <TopRanking limit={4} />
        </div>
        <div className="mt-7 container" id="new-arrivals">
          {/* {loggedIn && <ViewBrowsingHistory limit={6} />} */}
          <ViewBrowsingHistory limit={4} />
        </div>
        <div className="mt-7 container" id="new-arrivals">
          <NewArrivalProducts limit={4} />
        </div>
        <div className="mt-7 container" id="new-arrivals">
          <SecondaryMarket limit={4} buyertoken={getLoggedUser()} />
        </div>
      </div>
      <div className="container-fluid bg-light py-12 mt-12 ">
        <div className="container">
          <h2 className="text-start mb-6 fw-bold fs-2">
            Trade with confidence from production quality to purchase protection
          </h2>
          <div className="row g-15">
            {/* Verified Suppliers Card */}
            <div className="col-lg-6">
              <div className="border border-secondary  rounded p-8 h-100 shadow-sm">
                <h4 className="mb-3">Ensure production quality with</h4>
                <h3 className="text-primary">Verified Suppliers</h3>
                <p className="fs-5">
                  Verified suppliers are a cornerstone of reliable and
                  quality-driven business transactions. Ensuring that suppliers
                  undergo a thorough verification process guarantees
                  authenticity, compliance with standards, and reliability in
                  product delivery. Verified suppliers inspire trust among
                  customers, reduce risks associated with counterfeit or
                  substandard products, and contribute to the overall
                  credibility and success of businesses in various industries.
                </p>
              </div>
            </div>

            {/* Trade Assurance Card */}
            <div className="col-lg-6">
              <div className="border border-secondary rounded p-8 h-100 shadow-sm">
                <h4 className="mb-3">Protect your purchases with</h4>
                <h3 className="text-primary">Trade Assurance</h3>
                <p className="fs-5">
                  Trade Assurance is a valuable service that provides buyers
                  with confidence and protection when conducting transactions on
                  online platforms. It offers safeguards such as payment
                  protection, product quality assurance, and on-time shipment
                  guarantees. By utilizing Trade Assurance, buyers can mitigate
                  risks, ensure transparency in deals, and build trust with
                  suppliers, fostering a secure and efficient trading
                  environment for businesses worldwide.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container-fluid py-10 ">
        <div className="container">
          <h2 className="mb-4 fw-bold ms-4 ">
            Source direct from Farmer, Producer or PPD (Packer, Processor,
            Distributors)
          </h2>
        </div>
        <div className="container">
          <div className="d-flex justify-content-between">
            {/* Left Side: Two Cards */}
            <div className="col-lg-6 d-flex flex-column gap-md-2">
              <div className="card h-100 border-0 position-relative">
                <img
                  src={takeFactory.src}
                  className="card-img position-relative"
                  alt="Take Factory Live Tours"
                />
                <div className="card-img-overlay d-flex align-items-end p-3">
                  <h5 className="text-white fw-bold mb-4 ms-4 responsive-para">
                    Take Factory Live Tours
                  </h5>
                </div>
              </div>
              {/* Card 2 */}
              <div className="card h-100 border-0 position-relative">
                <img
                  src={manufacture.src}
                  className="card-img position-relative"
                  alt="Get Samples"
                />
                <div className="card-img-overlay d-flex align-items-end p-3">
                  <h5 className="text-white fw-bold mb-4 ms-4 responsive-para">
                    {' '}
                    Connect With Top Manufacturers
                  </h5>
                </div>
              </div>
            </div>

            {/* Right Side: Single Card */}
            <div className="col-lg-6">
              <div className="card h-100 border-0 position-relative">
                <img
                  src={getSamples.src}
                  className="card-img h-100 position-relative"
                  alt="Connect With Top Manufacturers"
                />
                <div className="card-img-overlay d-flex align-items-end p-3">
                  <h5 className="text-white fw-bold mb-4 ms-4 responsive-para">
                    Get Samples
                  </h5>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container-fluid bg-light py-5 mt-5 d-flex justify-content-center">
        {/* <div className="container row align-items-center py-10 d-flex justify-content-between gap-2">
      
          <div className="col-lg-6">
            <h2 className="fw-bold fs-1">
              Personalise your Agriculture Storefront with curated benefits
            </h2>
            <p>
              Transforming your agriculture storefront into a personalized oasis
              involves curating a range of benefits that resonate with your
              customers. Showcase a carefully selected range of agricultural
              products tailored to their needs, offer expert advice and support
              through consultations and workshops, provide exclusive discounts
              and promotions to reward loyalty, highlight your commitment to
              sustainability, streamline the buying process with convenient
              ordering and delivery options, and keep customers engaged with
              informative content and engaging events. By integrating these
              curated benefits, you can create a unique and memorable experience
              for your customers, fostering trust, loyalty, and business growth
              in the agricultural industry.
            </p>
            <div className="d-flex justify-content-center justify-content-lg-start">
              <a
                href="/register"
                className="btn btn-dark mt-3 px-11 py-3 text-center"
              >
                More Stories
              </a>
            </div>
          </div>

          <div className="col-lg-4 d-flex justify-content-center">
            <img
              src={image4.src}
              alt="Agriculture Storefront"
              className="img-fluid rounded"
            />
          </div>
        </div> */}
      </div>
      {/* <GetStarted /> */}
      <div className="container-fluid">
        <div className="container p-8">
          <h1 className="text-start fw-bold">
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
          <div className="d-flex flex-wrap gap-3 mt-10 mb-10">
            <div className="col-lg-4 col-md-5 col-12">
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
            <div className="col-lg-4 col-md-5 col-12">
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
            <div className="col-lg-4 col-md-5 col-12">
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
      {
        !token &&
      
      <div className="position-relative">
        <div className="">
          <div className="position-relative">
            <img src={homePageFrame.src} alt="" className="w-100" />
          </div>
          <div className="position-absolute top-50 start-50 translate-middle d-flex text-center flex-column gap-md-6 w-75 w-md-auto">
            <h1 className="text-white fw-bold responsive-heading">
              Ready to get started
            </h1>
            <p className="text-white responsive-para px-2 px-md-0">
              Explore from millions of products from trusted suppliers by
              signing up today
            </p>
            <div>
              <a
                href="/register"
                className="btn btn-light py-1 py-md-3 px-5 px-md-14 text-dark"
              >
                Sign Up
              </a>
            </div>
          </div>
        </div>
      </div>
}
      {/* Chatbot Button */}
      <ChatbotButton targetId="search-section" />
      </div>
    </>
  );
}
