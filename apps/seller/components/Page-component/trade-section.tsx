import React from 'react';

interface FeatureCardProps {
  title: string;
  description?: string;
  sections: any;
}
export const TradeSection: React.FC<FeatureCardProps> = ({
  sections,
  title,
  description,
}) => {
  return (
    <section
      className="py-14 "
      style={{
        backgroundColor: '#F2F9FF',
      }}
    >
      <div className="container">
        <h2 className="text-center fw-bold fs-1 mb-5">{title}</h2>
        <p className="text-secondary mt-2 text-center">{description}</p>
        {sections.map((section: any, index: any) => (
          <div className="row mb-5 mt-8" key={index}>
            <div
              className={`col-md-6 d-flex align-items-center justify-content-center ${
                index % 2 !== 0 ? 'order-md-2' : ''
              }`}
            >
              <div className="mb-4">
                <h3 className="fw-bold">{section.title}</h3>
                <p className="text-secondary">{section.description}</p>
                {section.subtext && (
                  <p className="text-dark">{section.subtext}</p>
                )}
                {section.points && (
                  <ul>
                    {section.points.map((item, index) => (
                      <li key={index} className="mb-2">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className={`col-md-6 ${index % 2 !== 0 ? 'order-md-1' : ''}`}>
              <div className="d-flex justify-content-center">
                <img
                  src={section.imageUrl}
                  alt={section.title}
                  className="img-fluid"
                  style={{ maxHeight: '300px', objectFit: 'contain' }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// Example Usage

// Render component
// <TradeSection sections={sectionsData} />
