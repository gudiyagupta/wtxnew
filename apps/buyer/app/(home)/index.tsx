'use client';

import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

import TopRanking from '../../components/top-ranking-new/page';
import NewArrivalProducts from '../../components/new-arrivals/page';
import SearchProduct from '../../components/search-producet/search-product-variant';
import ViewBrowsingHistory from '../../components/browsing-history/page';
import SecondaryMarket from 'apps/buyer/components/secondary-market/page';
import HomePageCard from 'apps/buyer/components/cards/homePage-card';

import homePageFrame from '../../assets/homePageFrame.png';
import { PPD_URL, SELLER_URL, TRANSX_URL } from 'apps/buyer/constants/env';
import Cookies from 'js-cookie';
import { useQuery } from '@apollo/client';
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import { usePathname } from 'next/navigation';
import {
  BUYER_BANNER,
  FOOTER_COVER,
  GOX_BANNER,
  HERO_IMG,
  PPD_BANNER,
  SELLER_BANNER,
} from 'apps/buyer/assets';
import SearchBar from 'apps/buyer/components/searchbar/SearchBar';
import ChatbotButton from 'apps/buyer/components/chatbot-button/ChatbotButton';
import { useDispatch, useSelector } from 'react-redux';
import { GetAiHistory } from 'apps/buyer/utils/functions';
import AiSearchBar from 'apps/buyer/components/ai-searchbar/searcbBar';
import "./ai-page.css"
import HeroContent from 'apps/buyer/components/homepageComponents/HeroContent';
import HeroSlider from 'apps/buyer/components/homepageComponents/HeroSlider';
import FeaturesShowcase from 'apps/buyer/components/homepageComponents/FeaturesShowcase';
import TradeConfidence from 'apps/buyer/components/homepageComponents/TradeConfidence';
import TopCategories from 'apps/buyer/components/homepageComponents/TopCategories';
import SourceHero from 'apps/buyer/components/homepageComponents/SourceHero';
import { EcosystemMap } from 'apps/buyer/components/homepageComponents/ecosystem/EcosystemMap';
import { BECOME_BUYER, BECOME_LOGISTICS, BECOME_PPD, BECOME_SELLER } from '../../assets';

export default function Home() {
  const pathname = usePathname();
  const dispatch = useDispatch()
  const [buyerId, setBuyerId] = useState('');
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const getLoggedUser = () => {
    return Cookies.get('accessToken') || '';
  };
  const token = getLoggedUser()
  console.log("AiData", AiData)
  console.log("getBuyerID", getLoggedUser())
  useEffect(() => {
    if (getLoggedUser() && AiData?.length === 0) {
      GetAiHistory(dispatch);
    }
  }, []);

  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
    setBuyerId(userID);
  };
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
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
      <div className='main-content new-hero-section-margin'>
        <div
          className={`position-relative w-100 hero-banner-height shadow rounded  ${!pathname.includes('/app') && !pathname.includes('/onboarding')
              ? 'layout-margin'
              : 'mt-16 mt-md-6'
            }  `}>
          <HeroSlider />
          {/* <HeroContent/> */}
        </div>

        {/* CARDS  */}
        {!buyerId && (
          <div className="py-12">
          <div className="container mt-4">
            <div className="row g-4">
              <div className="col-12 col-sm-6 col-lg-3">
              <HomePageCard
                image={BECOME_BUYER}
                title="Buyer"
                description="Discover fresh and top-quality agricultural products at your fingertips—start sourcing now!"
                buttonText="Become a Buyer"
                buttonLink="/register"
              />
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
              <HomePageCard
                image={BECOME_SELLER}
                title="Seller"
                description="Expand your reach and grow your business by selling your agricultural goods on our platform today!"
                buttonText="Become a Seller"
                buttonLink={`${SELLER_URL}/register`}
              />
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
              <HomePageCard
                image={BECOME_PPD}
                title="Packers, Processors & Distributors"
                description="Be the backbone of the supply chain—process and distribute agricultural products with ease."
                buttonText="Become a PPD"
                buttonLink={`${PPD_URL}/register`}
              />
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
              <HomePageCard
                image={BECOME_LOGISTICS}
                title="Logistics"
                description="Drive the future of agriculture by delivering products swiftly and reliably—partner with us now!"
                buttonText="Become a Logistics"
                buttonLink={`${TRANSX_URL}/register`}
              />
              </div>
            </div>
          </div>
        </div>)}
        {
          buyerId &&
        
        <div className="container-fluid">
          {buyerId && (<div className="mt-10 container" id="top-ranking">
            <TopRanking limit={4} />
          </div>)}
          {buyerId && (<div className="mt-7 container" id="new-arrivals">
            {/* {loggedIn && <ViewBrowsingHistory limit={6} />} */}
            <ViewBrowsingHistory limit={4} />
          </div>)}
          {buyerId && (<div className="mt-7 container" id="new-arrivals">
            <NewArrivalProducts limit={4} />
          </div>)}
          {buyerId && (<div className="mt-7 container" id="new-arrivals">
            <SecondaryMarket limit={4} buyertoken={getLoggedUser()} />
          </div>)}
        </div>
}
        
        {/* Ecosystem Map section */}
        <div className="wtx-page">
          <div className="mx-auto max-w-7xl px-6 py-8">
            <EcosystemMap />
          </div>
        </div>
        
        {/* Trade Confidence section */}
        <TradeConfidence />
        {/* Source Hero section */}
        <SourceHero />
        
        {/* Circular Gradient Background Container */}
        <div className="position-relative">
          {/* Circular Gradient Background */}
          <div  />
          
          {/* Top Categories section */}
          <div className="position-relative" style={{ zIndex: 1 }}>
            <TopCategories />
          </div>
        </div>
          <div className="position-relative container rounded">
            <div className="rounded">
              <div className="position-relative">
                <img src={FOOTER_COVER.src} alt="" className="w-100 rounded" />
              </div>
                    <div className="position-absolute top-50 new-bottom-banner-css translate-middle d-flex text-start flex-column gap-md-4 w-50 ">
                <h1 className="my-1 text-white fw-bold responsive-heading">
                    This is not for every business
                </h1>
                 <p className="footer-banner-text">
                  <span className="footer-para">World TradeX is built for food businesses serious about sourcing, selling, or moving goods across borders with full traceability, regulated payments, and digital custody at every step.</span>
                  <span className="footer-para">If you&apos;re looking for the cheapest catalog of unverified suppliers, there are other platforms.</span>
                  <span className="footer-para">If you&apos;re building the kind of business that wins because its supply chain is faster, cleaner, and traceable end-to-end, apply for access.</span>
                  Verification typically clears in 48–72 hours. We review every application personally because the integrity of the network depends on it.
                </p>
                {!buyerId && (<div>
                  <a
                    href="/register"
                    className="btn btn-light btn-sm py-1 py-md-3 px-5 px-md-14 text-dark"
                  >
                       Apply for Access
                  </a>
                </div>)}
              </div>
            </div>
          </div>
        {/* Chatbot Button */}
        {/* <ChatbotButton targetId="search-section" /> */}
      </div>
    </>
  );
}
