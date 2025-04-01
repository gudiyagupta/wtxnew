import React from "react";

const StatItem: React.FC<{ value: string; label: string }> = ({
  value,
  label,
}) => {
  return (
    <div className="flex items-center">
      <div className="w-1 bg-green-500 h-20 mr-6"></div>
      <div className="self-stretch min-h-[95px] min-w-60 my-auto">
        <div className="min-h-14 text-[56px] whitespace-nowrap leading-none max-md:text-[40px]">
          {value}
        </div>
        <div className="text-xl leading-none mt-[11px]">{label}</div>
      </div>
    </div>
  );
};

const ProtectionOverview: React.FC = () => {
  return (
    <section className="bg-[rgba(242,249,255,1)] flex w-full flex-col items-center justify-center px-[70px] py-[79px] max-md:max-w-full max-md:px-5">
      <div className="flex w-full max-w-[1156px] items-center gap-[18px] justify-between flex-wrap max-md:max-w-full">
        <article className="self-stretch flex min-w-60 flex-col items-stretch font-semibold w-[526px] my-auto max-md:max-w-full">
          <h2 className="w-full text-4xl text-[rgba(1,30,43,1)] font-bold leading-[48px] max-md:max-w-full">
            WorldTradeX Protection ensures a smooth and safe buying experience
          </h2>
          <p className="text-[rgba(138,138,138,1)] text-base leading-[26px] mt-4 max-md:max-w-full">
            We provide farmers, agribusinesses, and distributors with a secure
            way to purchase agricultural products, ensuring protection against
            unexpected issues like product quality concerns or shipping delays.
            With WorldTradeX Protection, we mediate between buyers and suppliers
            to guarantee a hassle-free purchasing journey.
            <br />
          </p>
          <a
            href="#"
            className="flex min-h-[21px] text-sm text-[#011E2B] text-center underline leading-none mt-4"
            aria-label="Learn more about WorldTradeX Protection"
          >
            Click here to learn more
          </a>
        </article>

        <div className="self-stretch flex min-w-60 flex-col items-stretch text-[rgba(1,30,43,1)] font-bold w-[612px] my-auto max-md:max-w-full">
          <h3 className="text-[32px] leading-[48px] max-md:max-w-full">
            Trusted by Thousands in the Agriculture Industry
          </h3>

          <div className="flex w-full items-center gap-10 mt-[46px] max-md:max-w-full max-md:mt-10">
            <StatItem value="120M+" label="Secured Orders" />
            <StatItem value="50M+" label="Agricultural Products Purchased" />
          </div>

          <div className="flex items-center gap-10  mt-[46px] max-md:max-w-full max-md:mt-10">
            <StatItem value="180K+" label="Verified Suppliers" />
            <StatItem value="250M+" label="Products Available" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProtectionOverview;
