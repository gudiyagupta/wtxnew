import { GraphQLQuery } from "@aws-amplify/api";
import { API, Auth } from "aws-amplify";
import { createContext, useContext, useState, useEffect } from "react";

interface ContextProps {
    allSellers: any[];
    presentSeller: any;
}

const GlobalContext = createContext<ContextProps>({
    allSellers: [],
    presentSeller: null
});

interface GlobalContextProviderProps {
    children: React.ReactNode;
}

export const GlobalContextProvider = (props: GlobalContextProviderProps) => {
    const [allSellers, setAllSellers] = useState<any>();
    const [presentSeller, setPresentSeller] = useState<any>()

    useEffect(() => {
        setAllSellers(JSON.parse(localStorage.getItem('all_sellers') || '[]'))
        setPresentSeller(JSON.parse(localStorage.getItem('present_seller') || '{}'))
    }, []);

    return (
        <GlobalContext.Provider value={{ allSellers, presentSeller }}>
            {props?.children}
        </GlobalContext.Provider>
    );
};

export const useGlobalContext = () => useContext(GlobalContext);

const sellerUsersByUserId = /* GraphQL */ `
    query SellerUsersByUserId(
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
`;
