'use client';

import { useEffect, useState } from 'react';

import TopRanking from '../../components/top-ranking-new/page';
import NewArrivalProducts from '../../components/new-arrivals/page';
import ViewBrowsingHistory from '../../components/browsing-history/page';
import SecondaryMarket from 'apps/buyer/components/secondary-market/page';
import HomePageCard from 'apps/buyer/components/cards/homePage-card';

import { PPD_URL, SELLER_URL, TRANSX_URL } from 'apps/buyer/constants/env';
import Cookies from 'js-cookie';
import { useQuery } from '@apollo/client';
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import { usePathname } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { GetAiHistory } from 'apps/buyer/utils/functions';
import "./ai-page.css"
import HeroSlider from 'apps/buyer/components/homepageComponents/HeroSlider';
import { WTXAboutSections } from 'apps/buyer/components/homepageComponents/about/WTXAboutSections';
import { BECOME_BUYER, BECOME_LOGISTICS, BECOME_PPD, BECOME_SELLER } from '../../assets';

export default function Home() {
  const pathname = usePathname();
  const dispatch = useDispatch()
  const [buyerId, setBuyerId] = useState('');
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const getLoggedUser = () => {
    return Cookies.get('accessToken') || '';
  };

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

        {buyerId && (
          <div className="container-fluid">
            {buyerId && (<div className="mt-10 container" id="top-ranking">
              <TopRanking limit={4} />
            </div>)}
            {buyerId && (<div className="mt-7 container" id="new-arrivals">
              <ViewBrowsingHistory limit={4} />
            </div>)}
            {buyerId && (<div className="mt-7 container" id="new-arrivals">
              <NewArrivalProducts limit={4} />
            </div>)}
            {buyerId && (<div className="mt-7 container" id="new-arrivals">
              <SecondaryMarket limit={4} buyertoken={getLoggedUser()} />
            </div>)}
          </div>
        )}

        <WTXAboutSections />

      </div>
    </>
  );
}
