'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
// import AddNewCardModal from '../../../../components/modal/make-payment'
import AddNewCardModal from '../../../../components/modal/add-new-card'
import EditNewCardModal from '../../../../components/modal/edit-new-card'

const SavedCards = () => {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const [open1, setOpen1] = useState(false);

  return (
    <div className="table-tabs rounded h-100vh">
      <div className="d-flex justify-content-between detail-top-box2 position-relative">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
        >
          <i
            className="fa fa-angle-left back-arrow"
            onClick={() => router.back()}
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Save Bank Details</h5>
          <button
            className="btn-absol top-0"
            onClick={() => setShow(true)}
            style={{ background: '#183B59' }}
          >
            Add New Card
          </button>
        </div>
      </div>
      <div className="container pt-5">
        <div className="row d-flex flex-row">
          <div className="w-100 w-sm-auto">
            <img
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-6ayraixt4ul.png"
              alt="card"
              className="w-100 w-sm-auto"
              onClick={() => setOpen(true)}
            />
          </div>
          <div className="w-100 w-sm-auto mt-5 mt-sm-0">
            <img
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-v4tmp61nw09.png"
              alt="card"
              className="w-100 w-sm-auto"
              onClick={() => setOpen1(true)}
            />
          </div>
        </div>
      </div>
      {/* {show && <AddNewCardModal onClose={() => setShow(false)} />} */}
      {show && <AddNewCardModal onClose={() => setShow(false)} />}
      {open && <EditNewCardModal onClose={() => setOpen(false)} />}
      {open1 && <EditNewCardModal onClose={() => setOpen1(false)} />}
    </div>
  );
};

export default SavedCards;
