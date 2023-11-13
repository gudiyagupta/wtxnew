'use client'
import AdminLayout from "apps/seller/components/admin-layout/admin-layout"
import { useParams } from 'next/navigation';
import { useEffect, useState } from "react";
import { API, Auth } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { toast } from "react-toastify";
import { Spinner } from "@wtx/shared/ui";

interface sellerProps {
    getSellerUser: {
        items: any,
        id: any
    }
}

function Page() {
    const params = useParams()
    const [spinner, setSpinner] = useState(true)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: '',
    });

    useEffect(() => {
        if (params?.id) {
            fetchData(params?.id)
        }
    }, [])

    const fetchData = async (id: any) => {
        setSpinner(true)
        try {
            const seller = await API.graphql<GraphQLQuery<sellerProps>>({
                query: getSellerUser,
                variables: {
                    id: id
                }
            })
            if (seller?.data?.getSellerUser) {
                const item: any = seller?.data?.getSellerUser
                setFormData({
                    name: item?.user?.name,
                    email: item?.user?.email,
                    role: item?.role,
                })
            }
            setSpinner(false)
        } catch (error) {
            setSpinner(false)
        }

    }

    const onSubmit = async (e: any) => {
        e.preventDefault()
        try {
            if (params?.id) {
                const seller = await API.graphql<GraphQLQuery<sellerProps>>({
                    query: updateSellerUser,
                    variables: {
                        input: {
                            id: params?.id,
                            role: formData?.role
                        }
                    }
                })

                if (seller) {
                    toast.success("User updated successfully")
                    window.location.href = '/users'
                }

            } else {
                toast.error("Something went wrong, Please try again later")
            }
        } catch (error) {
            toast.error("Something went wrong, Please try again later")
        }
    }

    const handleChange = (e: any) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <AdminLayout>
            <div className={'container'}>
                <div className="row mb-8">
                    <div className="col-md-12">
                        <div className="d-md-flex justify-content-between align-items-center">
                            <div>
                                <h2>Update User</h2>
                            </div>
                        </div>
                    </div>
                </div>
                <Spinner show={spinner}>
                    <form onSubmit={onSubmit}>
                        <div className="form-group pb-3">
                            <label className="form-label">
                                Name<span className="text-danger">*</span>
                            </label>
                            <input
                                className="form-control bg-light"
                                type="text"
                                name="name"
                                value={formData?.name}
                                style={{ cursor: 'not-allowed' }}
                                disabled
                            />
                        </div>
                        <div className="form-group pb-3">
                            <label className="form-label">
                                Email<span className="text-danger">*</span>
                            </label>
                            <input
                                className="form-control bg-light"
                                type="text"
                                name="email"
                                value={formData?.email}
                                style={{ cursor: 'not-allowed' }}
                                disabled
                            />
                        </div>
                        <div className="form-group pb-3">
                            <label className="form-label">
                                Role<span className="text-danger">*</span>
                            </label>
                            <select
                                className="form-control bg-light"
                                name="role"
                                onChange={handleChange}
                                value={formData?.role}
                            >
                                <option selected disabled>
                                    Select Role
                                </option>
                                <option value={'OWNER'}>Owner</option>
                                <option value={'VIEWER'}>Viewer</option>
                                <option value={'EDITOR'}>Editor</option>
                            </select>
                        </div>
                        <button className="btn btn-dark" type="submit">Update</button>
                    </form>
                </Spinner>
            </div>
        </AdminLayout>
    )
}

export default Page

const getSellerUser = /* GraphQL */ `query GetSellerUser($id: ID!) {
    getSellerUser(id: $id) {
      id
      sellerId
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

const updateSellerUser = /* GraphQL */ `mutation UpdateSellerUser(
    $input: UpdateSellerUserInput!
    $condition: ModelSellerUserConditionInput
  ) {
    updateSellerUser(input: $input, condition: $condition) {
      id
      sellerId
      userId
      role
      createdAt
      updatedAt
      __typename
    }
  }
  `