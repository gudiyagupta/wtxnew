import React from 'react';
import './safePayments.css';

export const Transaction: React.FC = () => {
  return (
    <section className="feature-bg pt-14 pb-6">
      <div className="container">
        <div className="row">
          <div className="col-12 text-center">
            <h2 className="fw-bold transaction-heading">
              Safe & Reliable Transactions
            </h2>
            <p className="mx-auto">
              WorldTradeX ensures your payments are secure and hassle-free so
              you can focus on growing your business. Every transaction is
              encrypted and follows strict compliance standards to safeguard
              your funds.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
