"use client"
// import {PaymentElement} from '@stripe/react-stripe-js';
import { PaymentElement } from '@stripe/react-stripe-js';
import { API } from 'aws-amplify';
import { FunctionComponent, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';

const updateCart = /* GraphQL */ `mutation UpdateCart(
  $input: UpdateCartInput!
  $condition: ModelCartConditionInput
) {
  updateCart(input: $input, condition: $condition) {
    id
    buyer {
      id
      buyerType
      name
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      categories
      rating
      age
      gender
      createdAt
      updatedAt
      buyerCartId
      __typename
    }
    items
    subTotal
    taxTotal
    deliveryTotal
    total
    pickupAddress
    billingAddress
    deliveryAddress
    lock
    createdAt
    updatedAt
    cartBuyerId
    __typename
  }
}
`

interface CheckoutFormProps {
  buyerUserId: any; 
}


const CheckoutForm: FunctionComponent<CheckoutFormProps> = ({buyerUserId}) => {
  
    const updateCartCheckout = async (buyerUserId:any) =>{
        try {
          await API.graphql({
            query: updateCart,
            variables: { input: {id: buyerUserId, items: JSON.stringify([])} }
          });
        } catch (error) {
            console.log(error);
        }
    }

    const handleSubmit = async (e:any) => {
        e.preventDefault()
        if(buyerUserId){
          await updateCartCheckout(buyerUserId)
        }
        localStorage.setItem('cartItems', JSON.stringify([]));
        toast.success("Payment Initiated!");
        window.location.href = '/success';
    };

  return (
    <>
   <div className="row">
     <div className="col-lg-6">
     <form className='card p-5' onSubmit={handleSubmit}>
      <PaymentElement />
      <button className='btn btn-dark text-white mt-4' style={{width: 'fit-content'}}>Submit</button>
    </form>
      </div> 
   </div>
     <ToastContainer />
    </>
  );
};

export default CheckoutForm;