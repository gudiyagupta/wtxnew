
'use client'
import { useState, useEffect } from "react"
import { API } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { useGlobalContext } from "../../context/store";
import AdminLayout from "apps/seller/components/admin-layout/admin-layout";
import { isOwner, isEditor, isViewer } from "@wtx/helper";
import { Spinner } from "@wtx/shared/ui";
import { Button, Modal } from 'react-bootstrap';
import toast, { Toaster } from "react-hot-toast";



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
    const { presentSeller, allSellers } = useGlobalContext();
    const [spinner, setSpinner] = useState(true)
    const [sellerUser, setSellerUser] = useState<SellerUserStateProp>()
    const [show, setShow] = useState(false)
    const [id, setId] = useState<string | null>(null)

    useEffect(() => {
        if (presentSeller?.sellerId) {
            handleGetSellers(null, true)
        }
    }, [presentSeller])


    const handleGetSellers = async (token: string | null, prev: boolean) => {
        setSpinner(true)
        try {
            const sellerData: any = await API.graphql<GraphQLQuery<SellerUsersBySellerIdProps>>({
                query: customSellerUsersBySellerId,
                variables: {
                    sellerId: presentSeller?.sellerId,
                    sort: { direction: 'desc', field: 'createdAt' },
                }
            })
            if (sellerData?.data?.sellerUsersBySellerId?.items?.length > 0) {
                setSellerUser(sellerData?.data?.sellerUsersBySellerId?.items)
            }
            setSpinner(false)
        } catch (err) {
            console.log(err)
            setSpinner(false)
        }
    }

    const onDelete = async (id: any) => {
        try {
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
            toast.success("User deleted Successfully.")
            setShow(false)
        } catch (error) {
            console.log(error)
            toast.error("Failed to delete user !")
        }

    }


    return (
        <AdminLayout>
            <div className={'container p-0 m-0'}>
                <div className={'container'}>
                    <div className="row mb-8">
                        <div className="col-md-12">
                            <div className="d-md-flex justify-content-between align-items-center">
                                <div>
                                    <h2>Users</h2>
                                </div>
                                <div>
                                    <a className={`btn btn-dark`} href={'/users/invite'}>
                                        Invite User
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <Spinner show={spinner}>
                    <div className="row ">
                        <div className="col-xl-12 col-12 mb-5">
                            <div className="card h-100 card-lg">
                                <div className="px-6 py-6 ">
                                    {/* <div className="d-flex justify-content-between" role="search">
          <div className="col-lg-4 col-md-6 col-12 mb-2 mb-lg-0">
            <input className="form-control" type="search" placeholder='Search User By Name' aria-label="Search" value={search} onChange={(e) => { handleSearch(e) }} />
          </div>
          <div className='dropdown'>
            <a className='dropdown-ellipses' role='button' data-bs-toggle='dropdown' aria-haspopup='true' aria-expanded='true'>
              <button className='btn btn-gray border dropdown-toggle'>{filter ? <>Status: {filter}</> : <>Select Status</>}</button>
            </a>
            <div className='dropdown-menu' aria-labelledby='dropdownMenuLink'>
              <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'OWNER', null, true); setFilter('OWNER') }}>
                Owner
              </div>
              <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'EDITOR', null, true); setFilter('EDITOR') }}>
                Editor
              </div>
              <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'VIEWER', null, true); setFilter('VIEWER') }}>
                Viewer
              </div>
              <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, '', null, true); setFilter('') }}>
                Clear Filter
              </div>
            </div>
          </div>
        </div> */}
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-centered table-hover text-nowrap table-borderless mb-0">
                                            <thead className="bg-light">
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Email</th>
                                                    <th className='text-center'>Role</th>
                                                    <th >Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {sellerUser ? sellerUser?.map((data: SellerProps, index: number) => (
                                                    <tr key={index}>
                                                        <td>{data?.user?.name}</td>
                                                        <td>{data.user?.email}</td>
                                                        <td className='text-center'>{data?.role === 'OWNER' ? 'Owner' : data?.role === 'VIEWER' ? 'Viewer' : data?.role === 'EDITOR' && 'Editor'}</td>
                                                        <td>
                                                            {(isEditor(presentSeller?.role) || isOwner(presentSeller?.role) && <a href={`/users/edit/${data?.id}`}><i className="bi bi-pencil-square me-3" style={{ color: "dimgray" }}></i></a>)}
                                                            {isOwner(presentSeller?.role) && <i className="bi bi-trash3 cursor-pointer" onClick={() => {
                                                                setId(data?.id)
                                                                setShow(true)
                                                            }}></i>}
                                                        </td>
                                                    </tr>
                                                ))
                                                    :
                                                    <div><center><h5>No data available</h5></center></div>
                                                }
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Spinner>
            </div>
            <Modal centered size='lg' show={show} onHide={() => setShow(false)}>
                <form onSubmit={(e) => {
                    e.preventDefault()
                    onDelete(id)
                }}>
                    <Modal.Header>
                        <Modal.Title className='mx-auto'>Do you really want to delete this user ?</Modal.Title>
                    </Modal.Header>
                    <Modal.Footer className='d-flex justify-content-center '>
                        <Button variant="light" onClick={() => setShow(false)}>No</Button>
                        <Button type="submit"> Yes</Button>
                    </Modal.Footer>
                </form>
            </Modal>
            <Toaster />
        </AdminLayout>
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