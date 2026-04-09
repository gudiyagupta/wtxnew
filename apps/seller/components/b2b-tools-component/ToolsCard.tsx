'use client';
import React from 'react';
import AccordionItem from './AccordianItem';
import FeatureItem from './FeatureItem';

interface AccordionItemType {
  title: string;
  content?: React.ReactNode;
  isOpen?: boolean;
}

interface FeatureItemType {
  title: string;
  description: string;
}

interface FeatureSectionProps {
  title: string;
  heading: string;
  description: string;
  items: (AccordionItemType | FeatureItemType)[];
  imageSrc: string;
  imageAlt: string;
  imageOnRight: boolean;
  itemType: 'accordion' | 'feature';
}

const ToolsCard: React.FC<FeatureSectionProps> = ({
  title,
  heading,
  description,
  items,
  imageSrc,
  imageAlt,
  imageOnRight,
  itemType,
}) => {
  const [openItems, setOpenItems] = React.useState<Record<string, boolean>>(
    () => {
      if (itemType === 'accordion') {
        const initialState: Record<string, boolean> = {};
        (items as AccordionItemType[]).forEach((item, index) => {
          initialState[index] = item.isOpen || false;
        });
        return initialState;
      }
      return {};
    }
  );

  const toggleItem = (index: number) => {
    setOpenItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const contentSection = (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column gap-3">
        <h2 className="fw-bold">{title}</h2>
        <h3 className="fw-bold display-6">{heading}</h3>
        <p className="text-secondary">{description}</p>
      </div>
      <div
        className={`items-container ${
          itemType === 'feature' ? 'feature-list' : 'accordion-list'
        }`}
      >
        {itemType === 'accordion'
          ? (items as AccordionItemType[]).map((item, index) => (
              <AccordionItem
                key={index}
                title={item.title}
                content={item.content}
                isOpen={openItems[index] || false}
                onToggle={() => toggleItem(index)}
              />
            ))
          : (items as FeatureItemType[]).map((item, index) => (
              <FeatureItem
                key={index}
                title={item.title}
                description={item.description}
              />
            ))}
      </div>
    </div>
  );

  const imageSection = (
    <div>
      <img src={imageSrc} className="img-fluid" alt={imageAlt} />
    </div>
  );

  return (
    <section className="py-5 py-md-6">
      <div className="container tools-card-mobile-center">
        <div className="row g-10 tools-card-mobile-row">
          {imageOnRight ? (
            <>
              <div className="col-lg-6 order-lg-1">{contentSection}</div>
              <div className="col-lg-6 d-flex justify-content-center align-items-center order-lg-2">
                {imageSection}
              </div>
            </>
          ) : (
            <>
              <div className="col-lg-6  d-flex justify-content-center align-items-center">
                {imageSection}
              </div>
              <div className="col-lg-6">{contentSection}</div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default ToolsCard;
