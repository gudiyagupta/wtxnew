'use-client'
// src/App.tsx
import React from "react";
import FaqList from "./faqlist";
import ProductDetailsWithFaq from "./productDataList";

const AlbyData: React.FC = () => {
  const faqData = [
    { id: 1, question: "What is the shelf life of this Himalayan salt?" },
    { id: 2, question: "Which season is best to store this product?" },
    { id: 3, question: "What are the dimensions and weight of the package?" },
    { id: 4, question: "What users typically buy along with this product?" },
    { id: 5, question: "How should I store this salt for best quality?" },
  ];

  const productDetails = {
    title: "The D14 Destroyer LED Motorcycle Headlight Upgrade Kit includes:",
    items: [
      "2x D14 Destroyer Headlights",
      "1x Road Glide Mounting Brackets & Hardware",
      "1x Plug & Play Wiring Harness",
    ],
  };

  const productFaqs = [
    { id: 1, question: "How does the headlight adjust on-the-fly?" },
    { id: 2, question: "How does the modular lens system work?" },
    { id: 3, question: "How does the waterproof feature work?" },
    { id: 4, question: "Is installation really that easy?" },
    { id: 5, question: "What is the installation process like?" },
  ];

  return (
    <div className="container py-4">
      <FaqList faqs={faqData} />

      <ProductDetailsWithFaq details={productDetails} faqs={productFaqs} />
    </div>
  );
};

export default AlbyData;
