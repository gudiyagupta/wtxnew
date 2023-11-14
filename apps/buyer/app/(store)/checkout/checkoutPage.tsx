'use client'
import { useEffect, useState } from 'react';
import { useGlobalContext } from '../../Context/store';
import { API } from 'aws-amplify';
import { GraphQLQuery, graphqlOperation } from '@aws-amplify/api';
import LocationSearch from './LocationSearch';
import { ToastContainer, toast } from 'react-toastify';
import {Elements} from '@stripe/react-stripe-js';
import {loadStripe} from '@stripe/stripe-js';
import {PaymentElement} from '@stripe/react-stripe-js';
import CheckoutForm from './CheckoutForm';

const buyerUsersByUserId = /* GraphQL */ `query BuyerUsersByUserId(
    $userId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelBuyerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    buyerUsersByUserId(
      userId: $userId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        buyerId
        userId
        role
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`

const getBuyer = /* GraphQL */ `query GetBuyer($id: ID!) {
    getBuyer(id: $id) {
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
      cart {
        id
        items
        subTotal
        taxTotal
        deliveryTotal
        total
        lock
        createdAt
        updatedAt
        cartBuyerId
        __typename
      }
      rating
      age
      gender
      orders {
        nextToken
        __typename
      }
      users {
        nextToken
        __typename
      }
      chats {
        nextToken
        __typename
      }
      messages {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      buyerCartId
      __typename
    }
  }
  `

const updateBuyer = /* GraphQL */ `mutation UpdateBuyer(
    $input: UpdateBuyerInput!
    $condition: ModelBuyerConditionInput
  ) {
    updateBuyer(input: $input, condition: $condition) {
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
      cart {
        id
        items
        subTotal
        taxTotal
        deliveryTotal
        total
        lock
        createdAt
        updatedAt
        cartBuyerId
        __typename
      }
      rating
      age
      gender
      orders {
        nextToken
        __typename
      }
      users {
        nextToken
        __typename
      }
      chats {
        nextToken
        __typename
      }
      messages {
        nextToken
        __typename
      }
      payments {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      buyerCartId
      __typename
    }
  }
  `

  const createCart = /* GraphQL */ `mutation CreateCart(
    $input: CreateCartInput!
    $condition: ModelCartConditionInput
  ) {
    createCart(input: $input, condition: $condition) {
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

  const processCart = /* GraphQL */ `mutation ProcessCart($id: ID!, $userId: ID!) {
    processCart(id: $id, userId: $userId)
  }
  `


type buyerUsersByUserIdProps = {
    id: string;
    buyerId: string;
    userId: string;
    role: string;
    createdAt: string;
    updatedAt: string;
    __typename: string;

}[]

interface BuyerUsersByUserIdQueryResult {
    buyerUsersByUserId: {
        items: buyerUsersByUserIdProps;
    };
}


const initialState = {
    country: "",
    country_code: "",
    label: "",
    address_line1: "",
    address_line2: "",
    location: "",
    city: "",
    state: "",
    latitude: "",
    longitude: "",
    state_code: "",
    postal_code: "",
}

// stripe 
const stripePromise = loadStripe('pk_test_51NJA07Hgbfz47ameydpOkl3Cc7VsRgeXV3IHKNobh8kzRdBxOdqjoJ3q1nzNDiyezjtod7iAKHrUa5a9aqtM4rRX00dAVgOYuF');

const CheckoutPage = () => {
    const [loading, setLoading] = useState(false)
    const { user } = useGlobalContext();
    const [buyerUserId, setBuyerUserId] = useState<string | undefined>(undefined);
    const [buyerAddress, setBuyerAddress] = useState<any>([]);
    const [deliveryAddress, setDeliveryAddress] = useState(initialState);
    const [deliveryInstructions, setDeliveryInstructions] = useState("")
    const [selectedAddress, setSelectedAddress] = useState<any>(null);
    const { cartItems, handleIncrement, handleDecrement, handleRemove } = useGlobalContext();
    const [method, setMethod] = useState<any>()
    const [stripeSecret, setStripeSecret] = useState<any>('');
    

    const areObjectsEqual = (obj1: any, obj2: any) => {
        if (obj1 === null || obj2 === null || typeof obj1 !== 'object' || typeof obj2 !== 'object') {
            return obj1 === obj2;
        }
        const keys1 = Object.keys(obj1);
        const keys2 = Object.keys(obj2);
        if (keys1.length !== keys2.length) {
            return false;
        }
        for (const key of keys1) {
            if (!areObjectsEqual(obj1[key], obj2[key])) {
                return false;
            }
        }
        return true;
    };


    const handleSelectAddress = (address: any) => {
        const isSelected = areObjectsEqual(selectedAddress, address);
        if (!isSelected) {
            setSelectedAddress(address);
        }
    };

    const addressData = JSON.parse(buyerAddress?.address || '[]');

    useEffect(() => {
        if (user?.sub) {
            handleFetchBuyerUser();
        }
    }, [user?.sub]);


    useEffect(() => {
        if (buyerUserId) {
            getBuyUser();
        }
    }, [buyerUserId]);

  // totalAmount 
  const totalAmount = cartItems?.reduce((acc: any, data: any) => {
    acc = acc + (data?.unitPrice * data?.quantity)
    return acc;
}, 0)

    // handleFetchBuyerUser 
    const handleFetchBuyerUser = async () => {
        try {
            const response = await API.graphql<GraphQLQuery<BuyerUsersByUserIdQueryResult>>({
                query: buyerUsersByUserId,
                variables: { userId: user?.sub }
            });

            const buyerResponse = response?.data?.buyerUsersByUserId?.items;

            if (buyerResponse && buyerResponse.length > 0) {
                const firstBuyer = buyerResponse[0];

                setBuyerUserId(firstBuyer?.buyerId);
            }
        } catch (error) {
            console.log(error);
        }
    }


    const getBuyUser = async () => {
        try {
            setLoading(true)
            if (buyerUserId) {
                const response = await API.graphql<any>({
                    query: getBuyer,
                    variables: { id: buyerUserId }
                });
                setBuyerAddress(response?.data?.getBuyer);
                setLoading(false);
            } else {
                console.error("buyerUserId is null or undefined");
            }
        } catch (error) {
            setLoading(false);
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    // handleChange 
    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setDeliveryAddress({ ...deliveryAddress, [name]: value })
    }



    const upateDeliveryAddress = async (deliveryAddress: any) => {
        try {
            if (buyerUserId) {
                const response = await API.graphql<any>({
                    query: getBuyer,
                    variables: { id: buyerUserId },
                });
                const existingAddresses = response?.data?.getBuyer?.address || '[]';
                const existingAddressArray = JSON.parse(existingAddresses);
                existingAddressArray.push(deliveryAddress);
                await API.graphql({
                    query: updateBuyer,
                    variables: { input: { address: JSON.stringify(existingAddressArray), id: buyerUserId } },
                });
            } else {
                console.error("buyerUserId is null or undefined");
            }
        } catch (error) {
            console.log(error);
        }
    }

    const handleDeleteAddress = async (addressIndex: number) => {
        try {
            const updatedAddresses = addressData.filter((_: any, index: any) => index !== addressIndex);
            console.log(updatedAddresses, "updatedAddresses updatedAddresses");


            if (buyerUserId) {
                await API.graphql({
                    query: updateBuyer,
                    variables: { input: { address: JSON.stringify(updatedAddresses), id: buyerUserId } },
                });
                setBuyerAddress({ ...buyerAddress, address: JSON.stringify(updatedAddresses) });
            }
        } catch (error) {
            console.error("Error deleting address:", error);
        }
    };

    // handleSubmit 
    const handleSubmit = async (e: any) => {
        e.preventDefault();
        await upateDeliveryAddress(deliveryAddress)
        await getBuyUser()
        setDeliveryAddress(initialState);
    }


    
    // createcartcheckout  
    const createCartCheckout = async () =>{
        const data = {
            billingAddress: JSON.stringify(selectedAddress),
            cartBuyerId: buyerUserId,
            deliveryAddress: JSON.stringify(selectedAddress),
            pickupAddress: JSON.stringify(selectedAddress),
            deliveryTotal: totalAmount,
            items: JSON.stringify(cartItems),
            subTotal: totalAmount,
            taxTotal: 0,
            total: totalAmount,
            id: buyerUserId
        }
        try {
            await API.graphql<any>({ 
                query: createCart, 
                variables: { input: data }
              });
            //   toast.success("Products Added")
        } catch (error) {
            console.log(error);
        }
    }


    // processcart 
    const ProcessCartCheckout = async () =>{
        try {
            const response = await API.graphql<any>(graphqlOperation(processCart, { id: buyerUserId, userId: user?.sub }));                     
            const stripeResponse = JSON.parse(response?.data?.processCart) 
            setStripeSecret(stripeResponse?.body);
        } catch (error) {
            console.log(error);
        }
    }    
    
    
    const handlePayment = async (e:any) =>{
        e.preventDefault()

        if(method === "PAYPAL"){
            alert("Pay With Paypal")
        }

        if(method === "CARD"){
            toast.success("Make Your Payment")
            await createCartCheckout()
            await ProcessCartCheckout()
        }
    }


    return (
        <>
     

            <div className="row mt-5">
                {/* col */}
                <div className="col-12">
                    <div>
                        <div className="mb-8">
                            {/* text */}
                            <h1 className="fw-bold mb-0">Checkout</h1>
                        </div>
                    </div>
                </div>
            </div>
            <div className='mb-10'>
                <div className="row">
                    <div className="col-lg-7 col-md-12">
                        <div className="accordion accordion-flush" id="accordionFlushExample">
                            <div className="accordion-item py-4">
                                <div className="d-flex justify-content-between align-items-center">
                                    <a href="#" className="fs-5 text-inherit text-primary h4 collapsed" data-bs-toggle="collapse" data-bs-target="#flush-collapseOne" aria-expanded="false" aria-controls="flush-collapseOne">
                                        <i className="feather-icon icon-map-pin me-2 text-muted" />Add delivery address
                                    </a>
                                    <button type="button" className="btn btn-outline-dark btn-sm" data-bs-toggle="modal" data-bs-target="#exampleModalCenter">Add a new address </button>
                                </div>
                                <div>
                                    {/* Modal */}
                                    <div className="modal fade" id="exampleModalCenter" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                        <div className="modal-dialog modal-dialog-centered" role="document">
                                            <div className="modal-content">
                                                <div className="modal-header">
                                                    <h5 className="modal-title" id="exampleModalCenterTitle">Add Delivery Address</h5>
                                                    <button type="button" className="btn-close btn-dark" data-bs-dismiss="modal" aria-label="Close">
                                                    </button>
                                                </div>
                                                <div className="modal-body">
                                                    <div className="row g-3">

                                                        <form onSubmit={handleSubmit}>
                                                            <div className="col-12 mb-3">
                                                                <LocationSearch onChange={handleChange} value={deliveryAddress.location} deliveryAddress={deliveryAddress} setDeliveryAddress={setDeliveryAddress} />
                                                            </div>
                                                            <div className="col-12 mb-3">
                                                                <input type="text" className="form-control" required placeholder="Address Label" name="label" value={deliveryAddress.label} onChange={handleChange} />
                                                            </div>
                                                            <div className="col-12 mb-3">
                                                                <input type="text" className="form-control" required placeholder="Address Line 1" name="address_line1" value={deliveryAddress.address_line1} onChange={handleChange} />
                                                            </div>
                                                            <div className="col-12 mb-3">
                                                                <input type="text" className="form-control" required placeholder="Address Line 2" name="address_line2" value={deliveryAddress.address_line2} onChange={handleChange} />
                                                            </div>
                                                            <div className="col-12 mb-3">
                                                                <input type="text" className="form-control" required placeholder="City" name="city" value={deliveryAddress.city} onChange={handleChange} />
                                                            </div>
                                                            <div className="col-12 mb-3">
                                                                <input type="text" className="form-control" required placeholder="State" name="state" value={deliveryAddress.state} onChange={handleChange} />
                                                            </div>
                                                            <div className="col-12 mb-3">
                                                                <input type="text" className="form-control" required placeholder="Zip Code" name="postal_code" value={deliveryAddress.postal_code} onChange={handleChange} />
                                                            </div>
                                                            <div className="col-12 mb-3 text-end">
                                                                <button className="btn btn-dark" type="submit" disabled={loading}>  {loading ? "Saving..." : "Save Address"} </button>
                                                            </div>
                                                        </form>

                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>


                                


                                <div id="flush-collapseOne" className="accordion-collapse collapse" data-bs-parent="#accordionFlushExample">
                                    <div className="mt-5">
                                        <div className="row">
                                            {addressData.length === 0 ? <h2>No Address Found</h2> : addressData?.map((item: any, index: any) => {
                                                return (
                                                    <div className={`col-lg-6 col-12 mb-4`}>
                                                        <div className={`card card-body p-6`} style={{ border: areObjectsEqual(selectedAddress, item) ? '1px solid green' : '1px solid #e3dfdf' }}>
                                                            <div className="form-check mb-4">
                                                                <input className="form-check-input" type="radio" name="flexRadioDefault" defaultChecked id={`addressRadio${index}`}
                                                                    onChange={() => handleSelectAddress(item)} checked={selectedAddress === item} />
                                                                <label className="form-check-label text-dark" htmlFor="homeRadio">
                                                                    {item?.label}
                                                                </label>
                                                            </div>
                                                            <address> <strong>{user?.name}</strong> <br />
                                                                {item?.address_line1} <br />
                                                                <b>city:</b> {item?.city}<br />
                                                                <b>state:</b> {item?.state}<br />
                                                                <b>country:</b> {item?.country}<br />
                                                                <b>postal code:</b> {item?.postal_code}<br />
                                                            </address>

                                                            <div className="text-end">
                                                                <button className="btn btn-danger" style={{ width: 'fit-content' }} onClick={() => handleDeleteAddress(index)}>Delete</button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>

                                    </div>
                                </div>
                            </div>
                            {/* <div className="accordion-item py-4">
                                <a href="#" className="text-inherit h5 collapsed text-primary" data-bs-toggle="collapse" data-bs-target="#flush-collapseThree" aria-expanded="false" aria-controls="flush-collapseThree">
                                    <i className="feather-icon icon-shopping-bag me-2 text-muted" />Delivery instructions </a>
                                <div id="flush-collapseThree" className="accordion-collapse collapse " data-bs-parent="#accordionFlushExample">
                                    <div className="mt-5">
                                        <i className="feather-icon icon-map-pin me-2 text-muted" /> Add Billing address
                                        <label htmlFor="DeliveryInstructions" className="form-label  sr-only">Delivery instructions</label>
                                        <textarea 
                                        className="form-control" 
                                        id="DeliveryInstructions" 
                                        rows={3} 
                                        placeholder="Write delivery instructions" 
                                        defaultValue={""} 
                                        value={deliveryInstructions} onChange={(e)=> setDeliveryInstructions(e.target.value)} />
                                        <p className="form-text">Add instructions for how you want your order shopped and/or delivered</p>
                                        <div className="mt-5 d-flex justify-content-end">
                                            <a href="#" className="btn btn-outline-gray-400 text-muted collapsed" data-bs-toggle="collapse" data-bs-target="#flush-collapseTwo" aria-expanded="false" aria-controls="flush-collapseTwo">Prev</a>
                                            <a href="#" className="btn btn-dark ms-2 collapsed" data-bs-toggle="collapse" data-bs-target="#flush-collapseFour" aria-expanded="false" aria-controls="flush-collapseFour">Next</a>
                                        </div>
                                    </div>
                                </div>
                            </div> */}
                            <div className="accordion-item py-4">
                                <a href="#" className="text-inherit h5 collapsed text-primary" data-bs-toggle="collapse" data-bs-target="#flush-collapseFour" aria-expanded="false" aria-controls="flush-collapseFour">
                                    <i className="feather-icon icon-credit-card me-2 text-muted" />Payment Method</a>
                                <div id="flush-collapseFour" className="accordion-collapse collapse " data-bs-parent="#accordionFlushExample">
                                    <div className="mt-5">
                                        <form onSubmit={handlePayment}>
                                            {/* <div className="card card-bordered shadow-none mb-2">
                                                <div className="card-body p-6">
                                                   <div className="d-flex">
                                                        <div className="form-check">
                                                        <input
                                                            className="form-check-input"
                                                            type="radio"
                                                            name="payment_mode"
                                                            id="codradio"
                                                            value="PAYPAL"
                                                            onChange={(e)=> setMethod("PAYPAL")}
                                                            />
                                                            <label className="form-check-label ms-2" htmlFor="paypal">
                                                            </label>
                                                        </div>
                                                        <div>
                                                            <h5 className="mb-1 h6"> Payment with Paypal</h5>
                                                            <p className="mb-0 small">You will be redirected to PayPal website to complete your purchase
                                                                securely.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div> */}
                                            <div className="card card-bordered shadow-none mb-2">
                                                <div className="card-body p-6">
                                                    <div className="d-flex mb-4">
                                                        <div className="form-check ">
                                                           <input
                                                            className="form-check-input"
                                                            type="radio"
                                                            name="payment_mode"
                                                            id="cardradio"
                                                            value="CARD"
                                                            onChange={(e)=> setMethod("CARD")}
                                                            />
                                                            <label className="form-check-label ms-2" htmlFor="creditdebitcard">
                                                            </label>
                                                        </div>
                                                            <div>
                                                            <h5 className="mb-1 h6"> Credit / Debit Card Through Stripe</h5>
                                                            <p className="mb-0 small">Safe money transfer using your bank accou k account. We support
                                                                Mastercard tercard, Visa, Discover and Stripe.</p>
                                                        </div>
                                                    </div>
                                                    {/* <div className="row g-2">
                                                        <div className="col-12">
                                                            <div className="mb-3">
                                                                <label className="form-label">Card Number</label>
                                                                <input type="text" className="form-control" placeholder="1234 4567 6789 4321" />
                                                            </div>
                                                        </div>
                                                        <div className="col-md-6 col-12">
                                                            <div className="mb-3 mb-lg-0">
                                                                <label className="form-label">Name on card </label>
                                                                <input type="text" className="form-control" placeholder="Enter your first name" />
                                                            </div>
                                                        </div>
                                                        <div className="col-md-3 col-12">
                                                            <div className="mb-3  mb-lg-0 position-relative">
                                                                <label className="form-label">Expiry date </label>
                                                                <input className="form-control flatpickr flatpickr-input" type="text" placeholder="Select Date" />
                                                                <div className="position-absolute bottom-0 end-0 p-3 lh-1">
                                                                    <i className="bi bi-calendar text-muted" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-md-3 col-12">
                                                            <div className="mb-3  mb-lg-0">
                                                                <label className="form-label">CVV code </label>
                                                                <input type="password" className="form-control" placeholder="***" />
                                                            </div>
                                                        </div>
                                                    </div> */}
                                                </div>
                                            </div>
                                            <div className="mt-5 d-flex justify-content-end">
                                                <a href="#" className="btn btn-outline-gray-400 text-muted collapsed" data-bs-toggle="collapse" 
                                                data-bs-target="#flush-collapseThree" aria-expanded="false" aria-controls="flush-collapseThree">Prev</a>
                                                <button type='submit' className="btn btn-dark ms-2">Place Order</button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 offset-lg-1 col-lg-4">
                        <div className="mt-4 mt-lg-0">
                            <div className="card shadow-sm">
                                <h5 className="px-6 py-4 bg-transparent mb-0">Order Details</h5>
                                <ul className="list-group list-group-flush">

                                    {
                                        cartItems?.map((cart: any, index: any) =>
                                        (
                                            <li className="list-group-item px-4 py-3" key={index}>
                                                <div className="row align-items-center">
                                                    <div className="col-2 col-md-2">
                                                        <img src={cart?.thumbnail} alt="Ecommerce" className="img-fluid" /></div>
                                                    <div className="col-4 col-md-4">
                                                        <h6 className="mb-0">{cart?.name}</h6>
                                                    </div>
                                                    <div className="col-3 col-md-3 text-center text-muted">
                                                               <div className="input-group input-spinner">
                                                                    <input
                                                                        className="button-minus btn btn-sm"
                                                                        type="button"
                                                                        value="-"
                                                                        onClick={() => handleDecrement(index)}
                                                                    />
                                                                    <input
                                                                        className="quantity-field form-control-sm form-input"
                                                                        type="number"
                                                                        value={cart.quantity}
                                                                        readOnly
                                                                    />
                                                                    <input
                                                                        className="button-plus btn btn-sm"
                                                                        type="button"
                                                                        value="+"
                                                                        onClick={() => handleIncrement(index)}
                                                                    />
                                                                </div>
                                                    </div>
                                                    <div className="col-3 text-lg-end text-start text-md-end col-md-3">
                                                        <span className="fw-bold"> 
                                                        {/* {`(${cart?.unitPrice} * ${cart?.quantity}) =`} */}
                                                         ${`${(cart?.unitPrice * cart?.quantity).toFixed(2)}`}</span>
                                                    </div>
                                                </div>
                                            </li>
                                        ))
                                    }
                                    {/* list group item */}
                                    <li className="list-group-item px-4 py-3">
                                        <div className="d-flex align-items-center justify-content-between fw-bold">
                                            <div>
                                                 Subtotal
                                            </div>
                                            <div>
                                                $ {(totalAmount).toFixed(2)}
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

           
           <div className="container-fluid">
           {stripeSecret &&  <Elements stripe={stripePromise} options={stripeSecret}>
            <CheckoutForm />
            </Elements>}
           </div>
          
          <ToastContainer />
        </>
    )
}

export default CheckoutPage