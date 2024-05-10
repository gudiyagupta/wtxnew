'use client';
import React from 'react';

const BankDetails = () => {
  return (
    <div className="container-fluid mt-5">
      <div className="row">
        <div className="col-md-12 col-sm-6 mb-3">
          <div className="row">
            <div className="col-sm-8">
              <h5>Bank Details</h5>
            </div>
            <div className="col-sm-4">
              <button className='bankDetails-edit-Btn'>Edit Details</button>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Name of the recipient</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              id="recipient_name"
              className="form-control custom-input w-50"
              name="recipient_name"
              placeholder="John Smith"
              required
            />
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">
                Address of the recipient
              </span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              id="recipient_name"
              className="form-control custom-input w-50"
              name="recipient_name"
              placeholder="12 Street, 4 Nevada, NY, USA - 66523"
              required
            />
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Name of the Bank</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              id="recipient_name"
              className="form-control custom-input w-50"
              name="recipient_name"
              required
              placeholder="ICICI Bank"
            />
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Bank BIC/SWIFT Code</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              id="recipient_name"
              className="form-control custom-input w-50"
              name="recipient_name"
              placeholder="IC4255"
              required
            />
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Branch Name</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              id="recipient_name"
              className="form-control custom-input w-50"
              name="recipient_name"
              required
              placeholder="Nev"
            />
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Account Type</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              id="recipient_name"
              className="form-control custom-input w-50"
              name="recipient_name"
              required
              placeholder="Current"
            />
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
              <span className="form-label-custom">Account Number</span>
              <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              id="recipient_name"
              className="form-control custom-input w-50"
              name="recipient_name"
              required
              placeholder="1234567879"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankDetails;
