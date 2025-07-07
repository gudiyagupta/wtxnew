import React from 'react';
import { IndustryCategory as IndustryCategoryData } from 'apps/buyer/data/IndustryCategory';
import './verifiedSupplier.css';

const IndustryCategory: React.FC = () => {
  const stats = [
    {
      value: '200M+',
      label: 'Agricultural Products',
    },
    {
      value: '150K+',
      label: 'Verified Suppliers',
    },
    {
      value: '5,000+',
      label: 'Product Categories',
    },
    {
      value: '180+',
      label: 'Countries and Regions',
    },
  ];

  return (
    <>
      <div className="container">
        {/* <h2 className="ag-title">
          Explore millions of farm products tailored to your needs
        </h2>

        <div className="stats-container">
          {stats.map((stat, index) => (
            <div key={index} className="verified-supplier-stat-card">
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          ))}
        </div> */}

        <h3 className="categories-title mt-13">Industry Categories We Serve</h3>

        <div className="categories-container">
          {IndustryCategoryData.map((category, index) => (
            <div key={index} className="category-card">
              <div className="category-icon">
                <img className="w-50" src={category.icon} alt={category.name} />
              </div>
              <span className="category-name">{category.name}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default IndustryCategory;
