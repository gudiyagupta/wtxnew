"use client"
// import {PaymentElement} from '@stripe/react-stripe-js';
import { PaymentElement } from '@stripe/react-stripe-js';
import { ToastContainer, toast } from 'react-toastify';


const CheckoutForm = () => {

    const handleSubmit = (e) => {
        e.preventDefault()
        toast.success("Payment Initiated!");
        window.location.href = '/orders';
    };

  return (
    <>
    <form className='card p-5' onSubmit={handleSubmit}>
      <PaymentElement />
      <button className='btn btn-dark text-white mt-4' style={{width: 'fit-content'}}>Submit</button>
    </form>
     <ToastContainer />
    </>
  );
};

export default CheckoutForm;