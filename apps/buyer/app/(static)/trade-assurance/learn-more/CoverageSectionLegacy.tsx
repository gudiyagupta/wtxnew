'use client';
import Image, { StaticImageData } from 'next/image';
import React from 'react';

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
    <article className="border p-4 col-8 col-md-6 rounded-3 flex-fill d-flex flex-column align-items-start">
      <Image src={iconSrc} alt={`${title} icon`} width={70} height={70} className="mb-3" />
      <h3 className="fs-5 text-primary fw-bold">{title}</h3>
      <p className="text-left text-secondary fw-semibold mt-2">{description}</p>
    </article>
  );
};

interface CoverageSectionProps {
  title: string;
  subTitle?: string;
  titleClassName?: string;
  coverageData: CoverageCardProps[];
}

const CoverageSection: React.FC<CoverageSectionProps> = ({
  title = '',
  subTitle = '',
  titleClassName = '',
  coverageData,
}) => {
  return (
    <section style={{ backgroundColor: "#F2F9FF" }} className={`py-12 px-4  ${titleClassName}`}>
      <h2 className="text-primary fs-3 fw-bold">
        {title}
      </h2>
      {subTitle && <p className="text-secondary fs-5 fw-semibold mt-2">{subTitle}</p>}
      <div className="d-flex flex-column flex-md-row justify-content-center align-items-center gap-4 mt-10">
        {coverageData?.map((item, index: number) => (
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
