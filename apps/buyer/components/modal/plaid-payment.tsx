import React from 'react';
import { useRouter } from 'next/navigation';

const PlaidPayment = (props: any) => {
  const router = useRouter();
  const handleNavigate = () => {
    window.location.href = '/app/payment-confirmation';
    // GTI
    // routerr.push('/app/payment-confirmation');
  };
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080', zIndex: 99999 }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog modal-sm modal-dialog-centered"
          role="document"
        >
          <div className="modal-content position-relative">
            <div className="modal-header"></div>
            <div className="modal-body mt-0 mb-0">
              <h2 className="text-center">Plaid Pop-up</h2>
              <div className="mx-auto d-block text-center mt-10">
                <button
                  className="btn btn-outline-dark"
                  onClick={handleNavigate}
                >
                  Post Payment
                </button>
              </div>
            </div>
            <div className="modal-footer border-0"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaidPayment;
