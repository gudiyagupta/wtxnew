"use client"
import { useEffect, useState } from 'react';
import { Auth } from 'aws-amplify';
import { Spinner } from '@wtx/shared/ui';

function CartPage() {
    const [user, setUser] = useState<any>(null);
    const [cartItems, setCartItems] = useState<any>([]);
    const [spinner, showSpinner] = useState<boolean>(true)

    useEffect(() => {
        handleGetUser();
    }, []);

    const handleGetUser = async () => {
        try {
            const currentUser = await Auth.currentAuthenticatedUser();
            setUser(currentUser.attributes);
            setCartItems(JSON.parse(localStorage.getItem('cartItems') || ''))
            showSpinner(false)
        } catch (error) {
            console.error("Error fetching user: ", error);
        }
    };

    const updateCartInLocalStorage = (updatedCartItems: any) => {
        localStorage.setItem('cartItems', JSON.stringify(updatedCartItems));
    };

    const handleIncrement = (cartItemIndex: number) => {
        const updatedCart: any = [...cartItems];
        updatedCart[cartItemIndex].quantity += 1;
        setCartItems(updatedCart);
        updateCartInLocalStorage(updatedCart);
    };

    const handleDecrement = (cartItemIndex: number) => {
        const updatedCart: any = [...cartItems];
        if (updatedCart[cartItemIndex].quantity > 1) {
            updatedCart[cartItemIndex].quantity -= 1;
            setCartItems(updatedCart);
            updateCartInLocalStorage(updatedCart);
        }
    };

    const handleRemove = (cartItemIndex: number) => {
        const updatedCart = cartItems.filter((item: any, index: number) => index !== cartItemIndex);
        setCartItems(updatedCart);
        updateCartInLocalStorage(updatedCart);
    };

    const handleGoCheckout = () => {
        if (user?.sub) {
            window.location.href = '/checkout';
        } else {
            window.location.href = '/sign-in';
        }
    };

    const totalAmount = cartItems.reduce((acc: any, data: any) => {
        acc = acc + (data?.price * data?.quantity)
        return acc
    }, 0)

    return (
        <Spinner show={spinner}>
            <section className='px-10'>
                {
                    cartItems?.length === 0 ?
                        <div className="row mt-5">
                            <div className="col-6 mx-auto">
                                <div className="card py-1 border-0 mb-8">
                                    <div className='card card-body text-dark'>
                                        Your WorldTradeX Cart is empty
                                        <div className='d-flex gap-3 pt-3'>
                                            <button className='btn btn-dark'><a href='/sign-in' className='nav-link'>Sign in to your account</a></button>
                                            <button className='btn btn-light'><a href='/sign-up' className='nav-link'>Sign up now</a></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div> :
                        <div className="row mb-10">
                            <div className="col-lg-8 col-md-7">
                                <div className="py-3">
                                    {
                                        cartItems?.map((cart: any, index: any) => (
                                            <div key={index}>
                                                <ul className="list-group list-group-flush">
                                                    <li className="list-group-item py-3 py-lg-0 px-0 border-top">
                                                        <div className="row align-items-center">
                                                            <div className="col-3 col-md-2">
                                                                <img src={cart?.thumbnail} alt="Ecommerce" className="img-fluid" /></div>
                                                            <div className="col-4 col-md-5">
                                                                <a href="shop-single.html" className="text-inherit"><h6 className="mb-0">{cart.name}</h6></a>
                                                                <div className="mt-2 small lh-1"> <p className="text-decoration-none text-inherit cursor-pointer "> <span className="me-1 align-text-bottom">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-trash-2 text-success">
                                                                        <polyline points="3 6 5 6 21 6" />
                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2">
                                                                        </path>
                                                                        <line x1={10} y1={11} x2={10} y2={17} />
                                                                        <line x1={14} y1={11} x2={14} y2={17} />
                                                                    </svg></span><span className="text-muted" onClick={() => handleRemove(index)}>Remove</span></p></div>
                                                            </div>
                                                            <div className="col-3 col-md-3 col-lg-2">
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
                                                            <div className="col-2 text-lg-end text-start text-md-end col-md-2">
                                                                <span className="fw-bold">$ {(cart?.price * cart?.quantity).toFixed(2)}</span>
                                                            </div>
                                                        </div>
                                                    </li>
                                                </ul>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                            <div className="col-12 col-lg-4 col-md-5">
                                <div className="mb-5 card mt-6">
                                    <div className="card-body p-6">
                                        <h2 className="h5 mb-4">Cart Subtotal</h2>
                                        <div className="card mb-2">
                                            <ul className="list-group list-group-flush">
                                                {
                                                    cartItems?.map((cart: any, index: any) =>
                                                    (
                                                        <li className="list-group-item d-flex justify-content-between align-items-start" key={index}>
                                                            <div className="me-auto">
                                                                <div>{cart?.name}</div>
                                                            </div>
                                                            <span>$ {(cart?.price * cart?.quantity).toFixed(2)}</span>
                                                        </li>
                                                    ))
                                                }
                                                <li className="list-group-item d-flex justify-content-between align-items-start">
                                                    <div className="me-auto">
                                                        <div className="fw-bold">Subtotal</div>
                                                    </div>
                                                    <span className="fw-bold">${totalAmount.toFixed(2)}</span>
                                                </li>
                                            </ul>
                                        </div>
                                        <div className="d-grid mb-1 mt-4">
                                            <button className="btn btn-dark btn-lg d-flex justify-content-between align-items-center" type="submit" onClick={() => handleGoCheckout()}>
                                                Go to Checkout <span className="fw-bold">${totalAmount.toFixed(2)}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                }
            </section>
        </Spinner>
    );
}

export default CartPage;


const buyerUsersByUserId = /* GraphQL */ `
  query BuyerUsersByUserId(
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
`;



const createBuyer = /* GraphQL */ `mutation CreateBuyer(
  $input: CreateBuyerInput!
  $condition: ModelBuyerConditionInput
) {
  createBuyer(input: $input, condition: $condition) {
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
    lock
    createdAt
    updatedAt
    cartBuyerId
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
    createdAt
    updatedAt
    buyerCartId
    __typename
  }
}
`


const createBuyerUser = /* GraphQL */ `mutation CreateBuyerUser(
  $input: CreateBuyerUserInput!
  $condition: ModelBuyerUserConditionInput
) {
  createBuyerUser(input: $input, condition: $condition) {
    id
    buyerId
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
    userId
    user {
      id
      name
      photo
      phone
      email
      role
      deleted
      createdAt
      updatedAt
      __typename
    }
    role
    productFeedbacks {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    __typename
  }
}
`

const updateCart = /* GraphQL */ `
  mutation UpdateCart(
    $input: UpdateCartInput!
    $condition: ModelCartConditionInput
  ) {
    updateCart(input: $input, condition: $condition) {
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
  }
`;

const getCart = /* GraphQL */ `
  query GetCart($id: ID!) {
    getCart(id: $id) {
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
  }
`;