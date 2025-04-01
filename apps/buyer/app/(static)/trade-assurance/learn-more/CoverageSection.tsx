import Image, { StaticImageData } from "next/image";
import React from "react";

interface CoverageCardProps {
  iconSrc: string | StaticImageData;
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
      <Image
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
interface CoverageSectionProps {
  title: string;
  subTitle?: string;
  coverageData: CoverageCardProps[];
}

const CoverageSection: React.FC<CoverageSectionProps> = ({ title='', subTitle='', coverageData }) => {
  return (
    <section className="bg-[rgba(242,249,255,1)] w-full px-[142px] py-20 max-md:max-w-full max-md:px-5">
      <h2 className="text-[rgba(37,61,78,1)] text-4xl font-bold leading-loose text-center max-md:max-w-full">
        {title}
      </h2>
      <div className="flex w-full items-center gap-[40px_50px] flex-wrap mt-[47px] max-md:max-w-full max-md:mt-10">
      {coverageData?.map((item, index:number) => (
          <CoverageCard
            key={index}
            iconSrc={item?.iconSrc}
            title={item?.title}
            description={item?.description}
          />
        ))}
      </div>
    </section>
  );
};

export default CoverageSection;
