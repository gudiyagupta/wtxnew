import React from 'react';
import FeatureCard from '../../../components/verified-supplier/ui/FeatureCard';
import IndustryCategory from 'apps/buyer/components/verified-supplier/IndustryCategory';
import ProductQuality from 'apps/buyer/components/verified-supplier/ProductQuality';
import OrderProcessSection from 'apps/buyer/components/verified-supplier/OrderProcessSection';
import TopRanking from 'apps/buyer/components/top-ranking-new/page';
import { features } from 'apps/buyer/data/features';

const VerifiedSupplier: React.FC = () => {
  return (
    <>
      <section className="feature-bg py-14 mt-16">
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
        <div className="mt-7 container" id="top-ranking">
          <TopRanking limit={4} />
        </div>
      </section>
      <section className="mt-14">
        <ProductQuality />
      </section>
      <section className="mt-2">
        <OrderProcessSection />
      </section>
    </>
  );
};

export default VerifiedSupplier;
