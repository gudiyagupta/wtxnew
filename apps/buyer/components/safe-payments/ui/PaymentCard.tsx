import React from 'react';
import '../safePayments.css';

interface PaymentCardProps {
  imageSrc?: string;
  title: string;
  h1?: string;
}

export const PaymentCard: React.FC<PaymentCardProps> = ({
  imageSrc,
  title,
  h1,
}) => {
  return (
    <div className="col-md-6">
      <div className="payment-card">
        {imageSrc && <img src={imageSrc} alt={title} />}
        {h1 && <h1 className="pt-12">{h1}</h1>}
        <div className="payment-card-title">{title}</div>
      </div>
    </div>
  );
};
