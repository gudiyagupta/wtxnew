import React from "react";

interface CoverageCardProps {
  iconSrc: string;
  title: string;
  description: string;
}

const CoverageCard: React.FC<CoverageCardProps> = ({
  iconSrc,
  title,
  description,
}) => {
  return (
    <article className="border-1 self-stretch flex min-w-60 flex-col flex-1 shrink basis-[0%] my-auto p-6 rounded-[10px] border-[#183B59] border-solid max-md:max-w-full max-md:px-5">
      <img
        src={iconSrc}
        alt={`${title} icon`}
        className="aspect-[1] object-contain w-[70px]"
      />
      <h3 className="w-[330px] max-w-full text-xl text-[rgba(37,61,78,1)] font-bold mt-5">
        {title}
      </h3>
      <p className="text-[rgba(138,138,138,1)] text-lg font-semibold leading-7 self-stretch mt-5 max-md:max-w-full">
        {description}
      </p>
    </article>
  );
};

const CoverageSection: React.FC = () => {
  return (
    <section className="bg-[rgba(242,249,255,1)] w-full px-[142px] py-20 max-md:max-w-full max-md:px-5">
      <h2 className="text-[rgba(37,61,78,1)] text-4xl font-bold leading-loose text-center max-md:max-w-full">
        What is covered
      </h2>
      <div className="flex w-full items-center gap-[40px_50px] flex-wrap mt-[47px] max-md:max-w-full max-md:mt-10">
        <CoverageCard
          iconSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/dd4a3008356c43e0655ae806beddc4ecd1a4274d?placeholderIfAbsent=true"
          title="Secure & Easy Payments"
          description="Every payment is encrypted and processed securely within hours. Pay via trusted methods, including bank transfers, credit cards, and local currency options."
        />
        <CoverageCard
          iconSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/4168e66070f52a8485456f579fb6e0b24ea734e3?placeholderIfAbsent=true"
          title="Reliable Shipping & Logistics"
          description="With WorldTradeX Logistics, track your shipments in real-time and enjoy our On-Time Delivery Guarantee—get compensated if delivery deadlines aren't met."
        />
      </div>
    </section>
  );
};

export default CoverageSection;
