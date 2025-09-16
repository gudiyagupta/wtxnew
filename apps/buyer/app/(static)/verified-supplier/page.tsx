'use client';
import React, { useEffect, useState } from 'react';
import FeatureCard from '../../../components/verified-supplier/ui/FeatureCard';
import IndustryCategory from 'apps/buyer/components/verified-supplier/IndustryCategory';
import ProductQuality from 'apps/buyer/components/verified-supplier/ProductQuality';
import OrderProcessSection from 'apps/buyer/components/verified-supplier/OrderProcessSection';
import { features } from 'apps/buyer/data/features';
import Banner from 'apps/buyer/components/banner/Banner';
import { BOTTOM_BANNER, VERIFIED_SUPPLIER_BANNER } from 'apps/buyer/assets';
import BottomBanner from 'apps/buyer/components/banner/BottomBaner';
import TrendingProducts from 'apps/buyer/components/verified-supplier/TrendingProducts';
import Cookies from 'js-cookie';

const VerifiedSupplier: React.FC = () => {
  const [token, setToken] = useState('');

  useEffect(() => {
    const getLoggedUser = () => {
      return Cookies.get('accessToken') || '';
    };
    setToken(getLoggedUser());
  }, []);

  return (
    <>
      <Banner
        imageUrl={VERIFIED_SUPPLIER_BANNER}
        text="The leading B2B e-commerce platform for global agricultural trade"
      />
      <section className="feature-bg py-14 ">
        <div className="container py-4 px-10">
          <div className="d-flex justify-content-between flex-wrap">
            {features.map((feature, index) => (
              <div key={index}>
                <FeatureCard
                  iconSrc={feature.iconSrc}
                  title={feature.title}
                  description={feature.description}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="my-14">
        <div className="container">
          <IndustryCategory />
        </div>
      </section>
      <section>
        <div className="mt-7" id="top-ranking">
          <TrendingProducts />
        </div>
      </section>
      <div className="container text-center mt-2 mb-14">
        <h1>New Products Added Daily</h1>
        <p>
          Over 85,000+ new agricultural products are listed each week from
          verified suppliers.
        </p>
      </div>
      {/* <section className="mt-14">
        <ProductQuality />
      </section> */}
      <section className="mt-2">
        <OrderProcessSection />
      </section>
      {!token && (
        <BottomBanner
          imageUrl={BOTTOM_BANNER}
          heading="Ready to grow your agricultural business?"
          description="Sign up today and start sourcing high-quality farm products from verified suppliers worldwide!"
          buttonText="Sign Up Now"
          buttonLink="/register"
        />
      )}
    </>
  );
};

export default VerifiedSupplier;
