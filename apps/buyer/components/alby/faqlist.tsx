// src/components/FaqList.tsx
import React from "react";
import { Card } from "react-bootstrap";

interface FaqItem {
  id: number;
  question: string;
}

interface FaqListProps {
  faqs: FaqItem[];
}

const FaqList: React.FC<FaqListProps> = ({ faqs }) => {
  return (
    <Card className="p-3 shadow-sm border-0 rounded-3 mt-5">
      {faqs.map((faq) => (
        <div
          key={faq.id}
          className="p-3 border rounded mb-2 faq-item"
          style={{ cursor: "pointer", background: "#f8f9fa" }}
        >
          {faq.question}
        </div>
      ))}
    </Card>
  );
};

export default FaqList;
