"use client"
import { GraphQLQuery } from '@aws-amplify/api';
import { Spinner } from '@wtx/shared/ui';
import { API } from 'aws-amplify';
import React, { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';


const customGetProduct = /* GraphQL */ `query GetProduct($id: ID!) {
    getProduct(id: $id) {
      id
      code
      name
      description
      image
      images
      documents
      listPrice
      unitPrice
      tierPrice
      unitType
      taxCategoryId
      attributes
      weight
      active
      verified
      taxExempt
      keywords
      leadTime
      rating
      stock
      sellerId
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        sort
        createdAt
        updatedAt
        __typename
      }
      productSubCategoryId
      productSubCategory {
        id
        name
        image
        active
        sort
        productCategoryId
        createdAt
        updatedAt
        __typename
      }
      feedbacks {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
  `

interface CounterProps {
    ProductID: string;
}

const Counter = (props: CounterProps) => {
    const [count, setCount] = useState(1);
    const [prod, setProd] = useState<any>([])
    const [spinner, showSpinner] = useState<boolean>(false)

    useEffect(() => {
        handleGetProduct()
    }, [])

    const handleGetProduct = async () => {
        const ProductData = await API.graphql<GraphQLQuery<any>>({
            query: customGetProduct,
            variables: {
                id: props?.ProductID
            }
        })
        setProd(ProductData?.data?.getProduct)
    }

    const handleIncrement = () => {
        setCount(count + 1);
    };

    const handleDecrement = () => {
        if (count > 1) {
            setCount(count - 1);
        }
    };
    const handleAddToCart = () => {
        showSpinner(true)
        if (prod?.stock > count) {
            const existingCartItemsString = localStorage.getItem('cartItems');
            const existingCartItems = existingCartItemsString ? JSON.parse(existingCartItemsString) : [];
            const existingCartItem = existingCartItems.find((item: any) => item.id === prod?.id);
            if (existingCartItem) {
                existingCartItem.quantity += count;
            } else {
                const cartItem = {
                    id: prod?.id,
                    name: prod?.name,
                    rating: null,
                    review: null,
                    quantity: count,
                    sellerId: prod?.id,
                    price: prod?.listPrice,
                    weight: prod?.weight,
                    thumbnail: prod?.image,
                    tierPrice: prod?.tierPrice,
                    unit: prod?.unitType
                };
                existingCartItems.push(cartItem);
            }
            const updatedCartItemsString = JSON.stringify(existingCartItems);
            localStorage.setItem('cartItems', updatedCartItemsString);
            toast.success("Item Added to cart");
            setTimeout(() => {
                showSpinner(false)
                window.location.reload()
            }, 2000)
        }

        else {
            // setError("Unfortunately we don't have the number of items you are requesting for.");
            toast.error("Out of stock!!")
        }
    };
    return (
        <Spinner show={spinner}>
            <div>
                <div className="input-group input-spinner">
                    <input
                        className="button-minus btn btn-sm"
                        type="button"
                        value="-"
                        onClick={handleDecrement}
                    />
                    <input
                        className="quantity-field form-control-sm form-input"
                        type="number"
                        value={count}
                        readOnly
                    />
                    <input
                        className="button-plus btn btn-sm"
                        type="button"
                        value="+"
                        onClick={handleIncrement}
                    />
                </div>
            </div>
            <div className="mt-3 row justify-content-start g-2 align-items-center">
                <div className="col-xxl-4 col-lg-4 col-md-5 col-5 d-grid">
                    <button type="button" className="btn btn-dark" onClick={handleAddToCart}><i className="feather-icon icon-shopping-bag me-2" />
                        Add to Cart
                    </button>
                </div>
            </div>
            <Toaster />
        </Spinner>
    );
};

export default Counter;