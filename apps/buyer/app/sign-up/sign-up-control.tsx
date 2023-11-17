'use client';
/* eslint-disable*/
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Categories from "../../data/categories.json"
import { Modal, Spinner } from '@wtx/shared/ui'
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
const onboarding = require('../../data/onboarding.json')
import { useEffect, useState } from 'react';
import { API, Auth } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';


type selectItemsProps = {
  buyerType: any,
  categories: number[]
}

interface CreateBuyerProps {
  createBuyer: {
    id: any,
    buyerType: any,
    categories: any[],
    email: any,
  }
}

interface CreateCartProps {
  createUser: {
    id: any,
    cartBuyerId: any,
  }
}

interface UpdateBuyerProps {
  updateBuyer: {
    id: any,
    buyerCartId: any,
  }
}

interface createBuyerUserProps {
  updateBuyer: {
    id: any,
    buyerId: any,
    userId: any
  }
}

interface CreateUserProps {
  createUser: {
    id: string,
    email: string
  }
}


const SingUpControl = () => {
  const [onboardingCounter, setOnboardingCounter] = useState(0)
  const [userData, setUserData] = useState()
  const [spinner, setSpinner] = useState(false)
  const [selectedItems, setSelectedItems] = useState<selectItemsProps>({
    buyerType: null,
    categories: []
  })
  const [formData, setFormData] = useState({
    name: "",
    phone: ""
  })
  

  const onNext = () => {
    if (onboardingCounter === 0) {
      if (!selectedItems)
      setOnboardingCounter(onboardingCounter + 1)

    }
  }

  const onBack = () => {
    setOnboardingCounter(onboardingCounter - 1)
  }

  const onSelectItem = (type: string, item: number) => {
    if (type === "buyerType") {
      setSelectedItems((prev) => ({ ...prev, buyerType: item }))
    } else {
      const temp = { ...selectedItems }
      setSelectedItems((prev) => ({ ...prev, [type]: [...temp?.categories, item] }))
    }
  }

  const handleChange = (e: any) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSignup = async (user: any) => {
    setSpinner(true)
    try {
      if (!userData) {
        const res = await API.graphql<GraphQLQuery<CreateUserProps>>({
          query: createUser,
          variables: {
            input: {
              id: user?.attributes?.sub,
              email: user?.attributes?.email,
              deleted: false
            }
          }
        })
        if (res) {
          const userId: any = res?.data?.createUser?.id
          setUserData(userId) 
        }
      }
      setSpinner(false)
    } catch (error) {
      console.log(error)
      setSpinner(false)
    }
  }


  const onSumit = async (user: any) => {
    setSpinner(true)
    try {
      if (userData) {
        const buyerType = onboarding[0]?.data[selectedItems?.buyerType].value
        const categories = []

        for (const item of selectedItems?.categories) {
          categories.push(onboarding[1]?.data[item].value)
        }
        const buyer = await API.graphql<GraphQLQuery<CreateBuyerProps>>({
          query: createBuyer,
          variables: {
            input: {
              buyerType: buyerType,
              categories: categories,
              email: user?.attributes?.email,
              name: formData?.name,
              phone: `+91${formData?.phone}`
            }
          }
        })
        const buyerId = buyer?.data?.createBuyer?.id
        if (buyerId) {
          await API.graphql<GraphQLQuery<UpdateBuyerProps>>({
            query: updateBuyer,
            variables: {
              input: {
                id: buyerId,
                buyerCartId: buyerId,
              }
            }
          })
          await API.graphql<GraphQLQuery<CreateCartProps>>({
            query: createCart,
            variables: {
              input: {
                id: buyerId,
                cartBuyerId: buyerId,
              }
            }
          })
          await API.graphql<GraphQLQuery<createBuyerUserProps>>({
            query: createBuyerUser,
            variables: {
              input: {
                buyerId: buyerId,
                userId: userData
              }
            }
          })
          window.location.href = "/";
        }
      }
      setSpinner(false)
    } catch (error) {
      console.log(error)
      setSpinner(false)
    }

  }

  return (
    <Spinner show={spinner}>
    <div className="row">
    <div className="col-md-6 offset-md-3">
    {onboardingCounter > 0 && <h6 className='cursor-pointer' onClick={onBack}><i className="bi bi-chevron-left"></i> Back</h6>}
      <Authenticator initialState='signUp'>
        {
          ({ signOut, user }) => {
            if (user) {
              handleSignup(user)
            }
            return <>
            {onboardingCounter <= 1 && user ?
                                  <>
                                    <div className='py-5'>
                                      <h3 className='pb-3'>{onboarding[onboardingCounter]?.heading}</h3>
                                      <h4>{onboarding[onboardingCounter]?.subHeading}</h4>
                                      <h6 className='text-muted pb-3'>{onboarding[onboardingCounter]?.paragraph}</h6>
                                      <div>
                                        {onboarding[onboardingCounter]?.data?.map((item: any, index: number) => (
                                          <>
                                            <button type="button" className={`btn ${(onboarding[onboardingCounter].type === "buyerType") && (selectedItems?.buyerType === index) ? 'btn-dark text-white' : 'btn-outline-dark'} ${(onboarding[onboardingCounter].type === "categories") && (selectedItems?.categories.includes(index)) ? 'btn-dark text-white' : 'btn-outline-dark'} rounded-pill me-3 mb-3 `} onClick={() => onSelectItem(onboarding[onboardingCounter].type, index)}>{item?.label}</button>
                                          </>
                                        ))}
                                      </div>
                                    </div>
                                    <div className='d-flex justify-content-end mb-5'>
                                      <button className='btn btn-dark' onClick={onNext}>Next</button>
                                    </div>
                                  </>
                                  :
                                  <>
                                    <label>Name</label>
                                    <input type='text' placeholder={"Enter name"} name={"name"} value={formData?.name} className='form-control mb-3' onChange={handleChange}></input>
                                    <label>Phone Number</label>
                                    <input type='number' placeholder={"Enter phone number"} name={"phone"} value={formData?.phone} className='form-control mb-3' onChange={(e: any) => handleChange(e)}></input>
                                    <div className='d-flex justify-content-end'>
                                      <button className='btn btn-dark' onClick={() => onSumit(user)}>Complete</button>
                                    </div>
                                  </>
                                }
            </>
          }
        }
      </Authenticator>
    </div>
  </div>
  </Spinner>
  )
}

export default SingUpControl


const createUser = /* GraphQL */ `mutation CreateUser(
  $input: CreateUserInput!
  $condition: ModelUserConditionInput
) {
  createUser(input: $input, condition: $condition) {
    id
    name
    photo
    phone
    email
    role
    deleted
    buyers {
      nextToken
      __typename
    }
    sellers {
      nextToken
      __typename
    }
    devices {
      nextToken
      __typename
    }
    notifications {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    __typename
  }
}
`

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