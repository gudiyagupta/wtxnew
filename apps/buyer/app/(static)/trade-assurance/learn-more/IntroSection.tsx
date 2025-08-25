import React from 'react';

const IntroSection: React.FC = () => {
  const statistics = [
    { value: '150+', label: 'Countries and Regions' },
    { value: '30+', label: 'Agricultural Industries' },
    { value: '4,500+', label: 'Product Categories' },
    { value: '12', label: 'Languages Translated' },
  ];

  return (
    <section className="flex flex-col items-center w-full px-[142px] py-20 max-md:px-[60px] max-sm:px-5 max-sm:py-10 bg-white">
      <div className="flex flex-col items-center gap-4 w-full max-w-[1156px]">
        <h1 className="text-[#011E2B] text-4xl font-bold leading-[48px] max-md:text-[32px] max-sm:text-[28px]">
          What is World TradeX?
        </h1>
        <p className="text-[#8A8A8A] text-base font-semibold leading-[26px] text-center max-w-[1177px] max-md:text-sm max-sm:text-sm">
          World TradeX is a leading global marketplace for agricultural products,
          connecting buyers and suppliers across the world. With years of
          experience in B2B agricultural trade, we make sourcing, purchasing,
          and shipping for businesses of all sizes.
        </p>
      </div>
      <div className="flex justify-between items-center w-full max-w-[1156px] mt-[70px] max-md:flex-wrap max-md:gap-10 max-sm:flex-col max-sm:gap-[30px]">
        {statistics.map((stat, index) => (
          <div
            key={index}
            className="flex flex-col items-start gap-[11px] pl-[31px] border-l-[6px] border-[#6CC358]"
          >
            <div className="text-[#011E2B] text-[56px] font-bold leading-[56px] max-md:text-5xl max-sm:text-[40px]">
              {stat.value}
            </div>
            <div className="text-[#011E2B] text-xl font-bold leading-[23px] max-md:text-lg max-sm:text-base">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default IntroSection;
