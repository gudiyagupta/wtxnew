/* eslint-disable*/
'use client';
import Layout from 'apps/buyer/components/PublicLayout/PublicLayout';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { API } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Spinner } from '@wtx/shared/ui'









export interface ProfileProps { }

interface getBuyerByUserProps {
  buyerUsersByUserId: {
    userId: string,
    items: any
  }
}
interface getBuyerProps {
  getBuyer: {
    id: string,
    name: string
    phone: string
    email: string
    address: string
    city: string
    state: string
    code: string
    gender: string
    image: string
    age: number
  }
}

interface updateBuyerProps {
  getBuyer: {
    id: string,
    name: string
    phone: string
    email: string
    address: string
    city: string
    state: string
    code: string
    gender: string
    image: string
    age: number
  }
}

function Profile(props: ProfileProps) {
  const reduxState = useSelector((state: any) => state.slice)
  const [spinner, setSpinner] = useState(true)
  const [buyerData, setBuyerData] = useState<any>()
  const [formData, setFormData] = useState<any>({
    name: '',
    phone: '',
    email: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    code: '',
    gender: '',
    image: '',
    age: ''
  })

  useEffect(() => {
    if(reduxState?.user?.sub){
      async function getbuyerId(){
        const res = await API.graphql<GraphQLQuery<getBuyerByUserProps>>({
          query: buyerUsersByUserId,
          variables: {
            userId: reduxState?.user?.sub,
          }
        })

        if(res?.data?.buyerUsersByUserId?.items[0].buyerId){
          const buyer = await API.graphql<GraphQLQuery<getBuyerProps>>({
            query: getBuyer,
            variables: {
                id: res?.data?.buyerUsersByUserId?.items[0].buyerId,
            }
          })
          if(buyer?.data?.getBuyer){
            const address = JSON.parse(buyer?.data?.getBuyer?.address)
            const data = {
              id: buyer?.data?.getBuyer?.id,
              name:  buyer?.data?.getBuyer?.name,
              phone:  buyer?.data?.getBuyer?.phone,
              email:  buyer?.data?.getBuyer?.email,
              address1: address?.address1,
              address2: address?.address2,
              city: address?.city,
              state: address?.state,
              code: address?.code,
              gender:  buyer?.data?.getBuyer?.gender,
              image:  buyer?.data?.getBuyer?.image,
              age:  buyer?.data?.getBuyer?.age
            }
            setBuyerData(data)
          }
        }
      }
      getbuyerId()
    }
  },[])

  useEffect(() => {
    setSpinner(true)
    if(buyerData){
      setFormData({
        id: buyerData?.id,
        name: buyerData?.name,
        phone: buyerData?.phone,
        email: buyerData?.email,
        address1: buyerData?.address1,
        address2: buyerData?.address2,
        city: buyerData?.city,
        state: buyerData?.state,
        code: buyerData?.code,
        gender: buyerData?.gender,
        image: buyerData?.image,
        age: buyerData?.age
      })
    setSpinner(false)
    }
  },[buyerData])


  const handleChange = (e: any) => {
    setFormData((prev: any) => ({...prev, [e.target.name]: e.target.value}))
  }

  const onSubmit = async (e:any) => {
    e.preventDefault()
    setSpinner(true)
    try {
      const address = {
              address1: formData?.address1,
              address2: formData?.address2,
              city: formData?.city,
              state: formData?.state,
              code: formData?.code
      }
      await API.graphql<GraphQLQuery<updateBuyerProps>>({
        query: updateBuyer,
        variables: {
          input: {
            id: buyerData?.id,
            name: formData?.name,
            phone: `+${String(formData?.phone)}`,
            email: formData?.email,
            gender: formData?.gender,
            image: formData?.image,
            age: formData?.age,
            address: JSON.stringify(address)
          }
        }
      })
      toast.success("Profile updated!!")
      setSpinner(false)
    } catch (error: any) {
      console.log(error)
      toast.error(error)
    setSpinner(false)
    }
  }
  
  return (
    <Spinner show={spinner}>
    <div className="container">
        <div className="row mt-5">
        <div className="col-lg-12 col-12">
          {/* card */}
          <div className="card mb-6 shadow border-0">
            {/* card body */}
            <div className="card-body p-6 ">
              <h4 className="mb-5 h5">Profile Image</h4>
              <div className="mb-4 d-flex">
                <div className="position-relative">
                  <img className="image  icon-shape icon-xxxl bg-light rounded-4" src="https://freshcart.codescandy.com/assets/images/icons/bakery.svg" alt="Image" />
                  <div className="file-upload position-absolute end-0 top-0 mt-n2 me-n1">
                    <input type="file" className="file-input " />
                    <span className="icon-shape icon-sm rounded-circle bg-white">
                      <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-pencil-fill text-muted" viewBox="0 0 16 16">
                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
              <h4 className="mb-4 h5 mt-5">Profile Information</h4>
              <form onSubmit={onSubmit}>
              <div className="row">
                <div className="mb-3 col-lg-12">
                  <label className="form-label">Full Name</label>
                  <input type="text" name="name" className="form-control" onChange={handleChange} placeholder="Full Name" value={formData?.name} required />
                </div>
                <div className="mb-3 col-lg-12">
                  <label className="form-label">Phone number</label>
                  <input type="number" name="phone" className="form-control" onChange={handleChange} placeholder="Enter Phone number With Countrty Code" value={Number(formData?.phone)} required />
                </div>
                <div className="mb-3 col-lg-12">
                  <label className="form-label">Email</label>
                  <input type="email" name="email" className="form-control" onChange={handleChange} placeholder="Enter Email" value={formData?.email} required />
                </div>
                <div className="mb-3 col-lg-12">
                  <label className="form-label">Gender</label>
                  <select className="form-control" name="gender" onChange={handleChange} value={formData?.gender} required >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="mb-3 col-lg-12">
                  <label className="form-label">Age</label>
                  <input type="number" name="age" className="form-control" max={100} onChange={handleChange} placeholder="Enter Age" value={formData?.age} required />
                </div>
                <h4 className="h5 mt-3 mb-4">Add Address</h4>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">Line 1</label>
                  <input type="text" name="address1" value={formData?.address1} className="form-control" onChange={handleChange} placeholder="Enter Line 1" required />
                </div>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">Line 2</label>
                  <input type="text" name="address2" value={formData?.address2} className="form-control" onChange={handleChange} placeholder="Enter Line 2" required />
                </div>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">City</label>
                  <input type="text" name="city" value={formData?.city} className="form-control" onChange={handleChange} placeholder="Enter CIty" required />
                </div>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">State</label>
                  <input type="text" name="state" value={formData?.state} className="form-control" onChange={handleChange} placeholder="Enter Email" required />
                </div>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">Postal code</label>
                  <input type="number" name="code" value={formData?.code} className="form-control" onChange={handleChange} placeholder="Enter Postal Code" required />
                </div>
                <div>
                </div>
                {/* input */}
                <div className="col-lg-12 d-flex justify-content-end mt-3">
                  <button type='submit' className="btn btn-primary">
                    Update
                  </button>
                </div>
              </div>
              </form>
            </div>
          </div>
        </div>
        </div>

    </div>
    </Spinner>
  );
}

export default Profile;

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

const getBuyer = /* GraphQL */ `
  query GetBuyer($id: ID!) {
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
      }
      rating
      age
      gender
      orders {
        nextToken
      }
      users {
        nextToken
      }
      chats {
        nextToken
      }
      messages {
        nextToken
      }
      createdAt
      updatedAt
      buyerCartId
    }
  }
`;

const updateBuyer = /* GraphQL */ `
  mutation UpdateBuyer(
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
      }
      rating
      age
      gender
      orders {
        nextToken
      }
      users {
        nextToken
      }
      chats {
        nextToken
      }
      messages {
        nextToken
      }
      createdAt
      updatedAt
      buyerCartId
    }
  }
`;
