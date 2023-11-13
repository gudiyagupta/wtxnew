
'use client'
import { useState, useEffect } from "react"
import { API } from 'aws-amplify';
import { useSelector } from 'react-redux';
import { GraphQLQuery } from '@aws-amplify/api';



type SellerUserStateProp = {
    id: string | null
    sellerId: string | null
    userId: string | null
    createdAt: string | null
    role: string | null
    user: {
        email: string | null
        id: string | null
        name: string | null
        photo: string | null
        role: string | null
        deleted: boolean | null
    }
}[]


interface SellerUsersBySellerIdProps {
    sellerUsersBySellerId: {
        items: {
            id: string | null
            sellerId: string | null
            userId: string | null
            role: string | null
            createdAt: string | null
            user: {
                email: string | null
                id: string | null
                name: string | null
                photo: string | null
                role: string | null
                deleted: boolean | null
            }
        }[]
        nextToken: string | null
    }
}

type SellerProps = {
    id: string | null
    sellerId: string | null
    userId: string | null
    createdAt: string | null
    role: string | null
    user: {
        email: string | null
        id: string | null
        name: string | null
        photo: string | null
        role: string | null
        deleted: boolean | null
    }
}

const UserController = () => {
    const reduxState = useSelector((state: any) => state.slice);
    const [sellerUser, setSellerUser] = useState<SellerUserStateProp>()


    useEffect(() => {
        handleGetSellers(null, true)
    }, [reduxState?.present_seller?.sellerId])



    const handleGetSellers = async (token: string | null, prev: boolean) => {
        try {
            console.log("sellerData?.data?.sellerUsersBySellerId?.items")

            const sellerData: any = await API.graphql<GraphQLQuery<SellerUsersBySellerIdProps>>({
                query: customSellerUsersBySellerId,
                variables: {
                    sellerId: reduxState?.present_seller?.sellerId,
                    sort: { direction: 'desc', field: 'createdAt' },
                    limit: 7,
                    nextToken: token
                }
            })

            if (sellerData?.data?.sellerUsersBySellerId?.items?.length > 0) {
                setSellerUser(sellerData?.data?.sellerUsersBySellerId?.items)
            }
        } catch (err) {
            console.log(err)
        }
    }


    const onDelete = async (id: any) => {
        const deleteUser: any = await API.graphql<GraphQLQuery<SellerUsersBySellerIdProps>>({
            query: deleteSellerUser,
            variables: {
                input: {
                    id: id
                }
            }
        })
        if (deleteUser) {
            const filter = sellerUser?.filter((item: any) => item?.id !== id)
            setSellerUser(filter)
        }
    }


    return (
        <tbody>
            {sellerUser?.map((data: SellerProps, index: number) => (
                <tr key={index}>
                    <td>{data?.user?.name}</td>
                    <td>{data.user?.email}</td>
                    <td className='text-center'>{data?.role === 'OWNER' ? 'Owner' : data?.role === 'VIEWER' ? 'Viewer' : data?.role === 'EDITOR' && 'Editor'}</td>
                    <td>
                        {(reduxState?.present_seller?.role === 'EDITOR' || reduxState?.present_seller?.role === 'OWNER') && <a href={`/users/edit/${data?.id}`}><i className="bi bi-pencil-square me-3"></i></a>}
                        {reduxState?.present_seller?.role === 'OWNER' && <i className="bi bi-trash3 cursor-pointer" onClick={() => onDelete(data?.id)}></i>}
                    </td>
                </tr>
            ))
            }
        </tbody>
    )
}
export default UserController


const customSellerUsersBySellerId = /* GraphQL */ `
  query SellerUsersBySellerId(
    $sellerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelSellerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    sellerUsersBySellerId(
      sellerId: $sellerId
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
        createdAt
        updatedAt
         user {
        email
        id
        name
        photo
        role
        deleted
      }
      }
      nextToken
    }
  }
`;

const deleteSellerUser = /* GraphQL */ `mutation DeleteSellerUser(
    $input: DeleteSellerUserInput!
    $condition: ModelSellerUserConditionInput
  ) {
    deleteSellerUser(input: $input, condition: $condition) {
      id
      sellerId
      seller {
        id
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
        rating
        bank
        age
        gender
        createdAt
        updatedAt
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
      createdAt
      updatedAt
      __typename
    }
  }
  `