import { STEP1_ICON, STEP2_ICON, STEP3_ICON } from "apps/buyer/assets";
import Image, { StaticImageData } from "next/image";
import React from "react";

interface ProcessStepProps {
  iconSrc: string | StaticImageData;
  title: string;
  description: string;
}

const ProcessStep: React.FC<ProcessStepProps> = ({
  iconSrc,
  title,
  description,
}) => {
  return (
    <div className="flex min-w-60 gap-[18px] flex-wrap grow shrink w-[438px] my-auto rounded-[0px_0px_0px_0px] max-md:max-w-full">
      <Image
        src={iconSrc}
        alt={`${title} icon`}
        className="aspect-[1] object-contain w-[54px] shrink-0 rounded-[27px]"
      />
      <div className="grow shrink-0 basis-0 w-fit mt-3 max-md:max-w-full">
        <h3 className="text-[rgba(1,30,43,1)] text-2xl font-bold leading-none max-md:max-w-full">
          {title}
        </h3>
        <p className="text-[rgba(130,130,130,1)] text-base font-semibold leading-6 mt-2 max-md:max-w-full">
          {description}
        </p>
      </div>
    </div>
  );
};

const SafeguardProcess: React.FC = () => {
  return (
    <section className="bg-white flex w-full flex-col items-center justify-center p-20 max-md:max-w-full max-md:px-5">
      <div className="flex w-full max-w-[1156px] flex-col items-center max-md:max-w-full">
        <header className="self-stretch text-center max-md:max-w-full">
          <h2 className="text-[rgba(1,30,43,1)] text-[42px] font-bold leading-none max-md:max-w-full">
            How We Safeguard Your Agricultural Purchases
          </h2>
          <p className="text-[rgba(138,138,138,1)] text-base font-semibold leading-7 mt-4 max-md:max-w-full">
            WorldTradeX Protection simplifies and secures global agricultural
            trade. Here&apos;s how it works:
          </p>
        </header>

        <div className="self-stretch flex w-full items-center gap-[40px_90px] flex-wrap mt-[88px] max-md:max-w-full max-md:mt-10">
          <ProcessStep
            iconSrc={STEP1_ICON}
            title="Place a Secure Order"
            description="Discuss and finalize an order with a verified supplier on our platform."
          />
          <ProcessStep
            iconSrc={STEP2_ICON}
            title="Pay Safely Through Our Platform"
            description="Choose from multiple online payment methods or make a bank transfer securely."
          />
        </div>

        <div className="flex w-[519px] max-w-full gap-[18px] flex-wrap mt-[49px] max-md:mt-10">
          <Image
            src={STEP3_ICON}
            alt="Escrow icon"
            className="aspect-[1] object-contain w-[54px] shrink-0 rounded-[27px]"
          />
          <div className="grow shrink-0 basis-0 w-fit mt-3 max-md:max-w-full">
            <h3 className="text-[rgba(1,30,43,1)] text-2xl font-bold leading-none max-md:max-w-full">
              Funds Held in Escrow
            </h3>
            <p className="text-[rgba(130,130,130,1)] text-base font-semibold leading-6 mt-2 max-md:max-w-full">
              Your payment is held securely and released only when you confirm
              product quality upon delivery.
            </p>
          </div>
        </div>

        <figure className="!mt-[73px] max-md:mt-10">
          <img
            src="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/053f800cab89e72a47d0f188a4d29953290e4cb2?placeholderIfAbsent=true"
            alt="Trade assurance process diagram"
            className="aspect-[5.18] object-contain w-[975px] max-w-full"
          />
          <figcaption className="flex w-[942px] max-w-full items-stretch gap-5 text-2xl text-black font-bold leading-none justify-between mt-5">
            <div>The Buyer</div>
            <div className="text-[rgba(37,61,78,1)]">Trade Assurance</div>
            <div>The Supplier</div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default SafeguardProcess;
