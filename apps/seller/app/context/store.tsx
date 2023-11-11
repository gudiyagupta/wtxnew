'use client';

import { GraphQLQuery } from "@aws-amplify/api";
import { API, Auth } from "aws-amplify";
import { createContext, useContext, Dispatch, SetStateAction, useState, useEffect } from "react";
import toast from "react-hot-toast";

interface ContextProps {
    handleAddPresentSeller: (prod: any, count: number) => void;
    handleAddAllSellers: (index: number) => void;
}

const GlobalContext = createContext<ContextProps>({
    handleAddPresentSeller: (prod: any, count: number) => { },
    handleAddAllSellers: (index: number) => { },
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


    const handleAddPresentSeller = async (prod: any, count: number) => {
        const user = await Auth.currentAuthenticatedUser()
        if (user?.attributes?.sub) {
            try {
                console.log(user?.attributes?.sub, 'user current')
                const allSellers: any = await API.graphql<GraphQLQuery<any>>({
                    query: sellerUsersByUserId,
                    variables: {
                        userId: user?.attributes?.sub
                    }
                })
                if (allSellers?.data?.sellerUsersByUserId?.items?.length) {
                    localStorage.setItem('allSellers', JSON.stringify(allSellers?.data?.sellerUsersByUserId?.items))
                    localStorage.setItem('presentSeller', JSON.stringify(allSellers?.data?.sellerUsersByUserId?.items[0]))
                }
                else {
                    Auth.signOut()
                    window.location.href = '/signin'
                }
            } catch (err) {
                console.log(err)
            }
        }
    };



    const handleAddAllSellers = (index: number) => {
        // Increment the quantity of the item at the specified index
        const updatedCartItems = [...cartItems];
        updatedCartItems[index].quantity += 1;

        // Save the updated cart items to local storage
        localStorage.setItem('cartItems', JSON.stringify(updatedCartItems));
        setCartItems(updatedCartItems);
    };

    return (
        <GlobalContext.Provider value={{ handleAddPresentSeller, handleAddAllSellers }}>
            {props?.children}
        </GlobalContext.Provider>
    )
};

export const useGlobalContext = () => useContext(GlobalContext);

const sellerUsersByUserId = /* GraphQL */ `query SellerUsersByUserId(
  $userId: ID!
  $sortDirection: ModelSortDirection
  $filter: ModelSellerUserFilterInput
  $limit: Int
  $nextToken: String
) {
  sellerUsersByUserId(
    userId: $userId
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      sellerId
      userId
      role
       seller {
        age
        address
        email
        image
        documents
        name
        phone
        profile
        rating
      }
      user {
        email
        id
        deleted
        phone
        photo
        role
        name
      }
      createdAt
      updatedAt
      __typename
    }
    nextToken
    __typename
  }
}
`