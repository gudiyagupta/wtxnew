import React from 'react';

interface AccordionItemProps {
  title: string;
  content?: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}

const AccordionItem: React.FC<AccordionItemProps> = ({
  title,
  content,
  isOpen,
  onToggle,
}) => {
  return (
    <div className="accordion-item border-bottom border-light py-4">
      <div className="d-flex justify-content-between align-items-center">
        <div className="accordion-title fw-bold fs-4">{title}</div>
        <button
          className="border-0 bg-transparent fs-3 "
          onClick={onToggle}
          aria-expanded={isOpen}
        >
          {isOpen ? '-' : '+'}
        </button>
      </div>
      {isOpen && content && (
        <div className="accordion-content text-secondary mt-2">{content}</div>
      )}
    </div>
  );
};

export default AccordionItem;
