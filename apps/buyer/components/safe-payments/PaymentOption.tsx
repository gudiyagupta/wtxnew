import React from 'react';
import { PaymentCard } from './ui/PaymentCard';
import './safePayments.css';

export const PaymentOption: React.FC = () => {
  return (
    <section className="payment-options-section pb-14">
      <div className="container">
        <div className="row text-center">
          <div className="col-12">
            <h2 className='display-6'>Multiple Payment Options</h2>
            <p>Pay the way that suits you best! Choose from:</p>
          </div>
        </div>
        <div className="row mt-4 g-4">
          <PaymentCard
            h1="Coming Soon"
            // imageSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/7e6506c04540267b38f0028d48efbab8eb604d16?placeholderIfAbsent=true"
            title="Credit/Debit Cards"
          />
          <PaymentCard
            imageSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/b34893e994e87f942106b5cf2231fb294104f627?placeholderIfAbsent=true"
            title="Bank Transfers with escrow protection"
          />
        </div>
      </div>
    </section>
  );
};
