'use client';

import { Auth } from "aws-amplify";
import { createContext, useContext, Dispatch, SetStateAction, useState, useEffect } from "react";
import toast from "react-hot-toast";

interface ContextProps {
    handleAddToCart: (prod: any, count: number) => void;
    handleIncrement: (index: number) => void;
    handleDecrement: (index: number) => void;
    handleRemove: (index: number) => void;
    cartItems: any[];
    user: any | null;
}

const GlobalContext = createContext<ContextProps>({
    handleAddToCart: (prod: any, count: number) => { },
    handleIncrement: (index: number) => { },
    handleDecrement: (index: number) => { },
    handleRemove: (index: number) => { },
    cartItems: [],
    user: null,
})
interface GlobalContextProviderProps {
    children: React.ReactNode;
}

export const GlobalContextProvider = (props: GlobalContextProviderProps) => {
    const [user, setUser] = useState<any | null>(null);
    const [cartItems, setCartItems] = useState<any[]>([]);
    const [key, setKey] = useState(0);

   
    useEffect(() => {
        // Get existing cart items from local storage when the component mounts
        const existingCartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
        setCartItems(existingCartItems);

        // Get user information
        handleGetUser()
    }, [key]);

    const handleGetUser = async () => {
        try {
            const currentUser = await Auth.currentAuthenticatedUser();
            setUser(currentUser?.attributes);
        } catch (error) {
            console.error("Error fetching user: ", error);
        }
    };


    const handleAddToCart = (prod: any, count: number) => {

        // Get existing cart items from local storage
        const existingCartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');

        // Check if the product is already in the cart
        const existingCartItem = existingCartItems.find((item: any) => item.id === prod.id);


        if (existingCartItem) {
            // If the product is already in the cart, update the quantity
            existingCartItem.quantity += count;
        } else {
            // If the product is not in the cart, add it to the cart
            const cartItem = {
                id: prod?.id,
                name: prod?.name,
                image: prod?.image,
                rating: null,
                review: null,
                quantity: count,
                sellerId: prod?.sellerId,
                price: prod?.listPrice,
                weight: prod?.weight,
                thumbnail: prod?.image,
                tierPrice: prod?.tierPrice,
                unit: prod?.unitType,
                stock: prod?.stock,
                unitPrice: prod?.unitPrice
            };
            existingCartItems.push(cartItem);
        }

        // Save the updated cart items to local storage
        localStorage.setItem('cartItems', JSON.stringify(existingCartItems));
        setCartItems(existingCartItems);
       
    };

    

    const handleIncrement = (index: number) => {
        // Increment the quantity of the item at the specified index
        const updatedCartItems = [...cartItems];
        updatedCartItems[index].quantity += 1;

        // Save the updated cart items to local storage
        localStorage.setItem('cartItems', JSON.stringify(updatedCartItems));
        setCartItems(updatedCartItems);
    };

    const handleDecrement = (index: number) => {
        // Decrement the quantity of the item at the specified index
        const updatedCartItems = [...cartItems];
        if (updatedCartItems[index].quantity > 1) {
            updatedCartItems[index].quantity -= 1;

            // Save the updated cart items to local storage
            localStorage.setItem('cartItems', JSON.stringify(updatedCartItems));
            setCartItems(updatedCartItems);
        }
    };

    const handleRemove = (index: number) => {
        // Remove the item at the specified index from the cart
        const updatedCartItems = [...cartItems];
        updatedCartItems.splice(index, 1);

        // Save the updated cart items to local storage
        localStorage.setItem('cartItems', JSON.stringify(updatedCartItems));
        setCartItems(updatedCartItems);
    };

    return (
        <GlobalContext.Provider value={{ handleAddToCart, cartItems, handleIncrement, handleDecrement, handleRemove, user   }}>
            {props?.children}
        </GlobalContext.Provider>
    )
};

export const useGlobalContext = () => useContext(GlobalContext);