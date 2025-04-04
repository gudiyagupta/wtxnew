import React from 'react';
import '../safePayments.css';

interface PaymentCardProps {
  imageSrc: string;
  title: string;
}

export const PaymentCard: React.FC<PaymentCardProps> = ({
  imageSrc,
  title,
}) => {
  return (
    <div className="col-md-6">
      <div className="payment-card">
        <img src={imageSrc} alt={title} />
        <div className="payment-card-title">{title}</div>
      </div>
    </div>
  );
};
