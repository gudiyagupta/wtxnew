'use client';

import {
  ANIMALS,
  DAIRY,
  FLOWERS,
  FRUITS,
  NUTS,
  OILSEED,
  SNACKS,
  TREES,
  VINEGARS,
  Supplement,
  Fronge,
  Seasonal
} from 'apps/buyer/assets';
import React from 'react';

interface TopCategoriesProps {
  paddingTop?: string;
  paddingBottom?: string;
}

const TopCategories: React.FC<TopCategoriesProps> = ({
  paddingTop = '80px',
  paddingBottom = '80px',
}) => {
  const categories = [
    { name: 'Nuts', icon: NUTS.src },
    { name: 'Vinegars', icon: VINEGARS.src },
    { name: 'Oilseeds', icon: OILSEED.src },
    { name: 'Animal', icon: ANIMALS.src },
    { name: 'Dairy', icon: DAIRY.src },
    { name: 'Supplements', icon: Supplement.src },
    { name: 'Trees', icon: TREES.src },
    { name: 'Fruits', icon: FRUITS.src },
    { name: 'Snacks', icon: SNACKS.src },
    { name: 'Flowers', icon: FLOWERS.src },
    { name: 'Forage', icon: Fronge.src },
    { name: 'Seasional Fruits', icon: Seasonal.src },
  ];

  return (
    <section
      className="top-categories-section"
      style={{ paddingTop, paddingBottom }}
    >
      {/* Gradient background circles */}
      <div className="gradient-bg-circles">
        <div className="gradient-circle circle-1"></div>
        <div className="gradient-circle circle-2"></div>
        <div className="gradient-circle circle-3"></div>
      </div>

      <div className="container-fluid">
        <div className="text-center mb-5">
            <h2 className="fw-bold display-6 mb-3 text-dark">
            What's moving on the platform
          </h2>
             <p
            className="fs-5 text-muted mx-auto text-start"
            style={{ maxWidth: '600px' }}
          >
            <p>
              Active trade is running across more than 29+ verified categories
            </p>
            <p>
              Buyers post RFQs. AI-matches the verified sellers and PPDs with
              capacity, location, and certifications that fit. Quotes come back
              side-by-side.
            </p>
            <p>
              Citrus shipment from Veracruz. Specialty coffee from Colombia.
              Cold-chain dairy headed to Riyadh. Processed sauce on contract for
              a national grocery brand.
            </p>
            The fragmented food supply chain doesn't get fixed by another
            catalog. It gets fixed by infrastructure.
          </p>
        </div>

        {/* First row of categories */}
        <div className="categories-row d-flex justify-content-center">
          <div className="categories-scroll">
            {categories.slice(0, 6).map((category, index) => (
              <div key={`row1-${index}`} className="category-item">
                <div className="category-icon">
                  <img
                    className="category-emoji"
                    src={category.icon}
                    alt={category.name}
                  />
                  <span className="category-name">{category.name}</span>
                </div>
              </div>
            ))}
            {/* Duplicate first few for seamless scroll */}
            {/* {categories.slice(0, 3).map((category, index) => (
              <div key={`row1-dup-${index}`} className="category-item">
                <div className="category-icon">
                  <img
                    className="category-emoji"
                    src={category.icon}
                    alt={category.name}
                  />
                  <span className="category-name">{category.name}</span>
                </div>
              </div>
            ))} */}
          </div>
        </div>
          <div className="categories-row d-flex justify-content-center">
          <div className="categories-scroll">
            {categories.slice(6 ,12).map((category, index) => (
              <div key={`row1-${index}`} className="category-item">
                <div className="category-icon">
                  <img
                    className="category-emoji"
                    src={category.icon}
                    alt={category.name}
                  />
                  <span className="category-name">{category.name}</span>
                </div>
              </div>
            ))}
            {/* Duplicate first few for seamless scroll */}
            {/* {categories.slice(0, 3).map((category, index) => (
              <div key={`row1-dup-${index}`} className="category-item">
                <div className="category-icon">
                  <img
                    className="category-emoji"
                    src={category.icon}
                    alt={category.name}
                  />
                  <span className="category-name">{category.name}</span>
                </div>
              </div>
            ))} */}
          </div>
        </div>
        {/* Second row of categories */}
        {/* <div className="categories-row d-flex justify-content-center">
          <div className="categories-scroll">
            {categories.slice(4).map((category, index) => (
              <div key={`row2-${index}`} className="category-item">
                <div className="category-icon">
                  <img className="category-emoji"
                  src={category.icon}
                  alt={category.name}
                  />
                <span className="category-name">{category.name}</span>
                </div>
              </div>
            ))}
           
            {categories.slice(6).map((category, index) => (
              <div key={`row2-dup-${index}`} className="category-item">
                <div className="category-icon">
                <img className="category-emoji" src={category.icon} alt={category.name} />
                <span className="category-name">{category.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div> */}
      </div>
    </section>
  );
};

export default TopCategories;
