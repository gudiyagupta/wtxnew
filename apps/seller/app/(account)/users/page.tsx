"use client"
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { useEffect, useState } from 'react';

/* eslint-disable-next-line */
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

function Users() {
  // const presentSeller: any = JSON.parse(localStorage.getItem('present_seller') || '')
  // const allSellers: any = JSON.parse(localStorage.getItem('all_sellers') || '')

  const [filterArr, setFilterArray] = useState<any>([])
  const [filter, setFilter] = useState<string>('')
  const [sellerUser, setSellerUser] = useState<SellerUserStateProp>()
  const [search, setSearch] = useState<string>("");
  const [nextArr, setNextArr] = useState<any>([])

  useEffect(() => {
    handleGetSellers(null, true)
  }, [])

  useEffect(() => {
    setSellerUser([])
  }, [filter])

  const handleGetSellers = async (token: string | null, prev: boolean) => {
    try {
      // const sellerData = await API.graphql<GraphQLQuery<SellerUsersBySellerIdProps>>({
      //   query: customSellerUsersBySellerId,
      //   variables: {
      //     sellerId: presentSeller?.id,
      //     sort: { direction: 'desc', field: 'createdAt' },
      //     limit: 7,
      //     nextToken: token
      //   }
      // })
      // if (sellerData?.data?.sellerUsersBySellerId?.items?.length) {
      //   if (sellerData?.data?.sellerUsersBySellerId?.nextToken && prev) {
      //     const newSellers = sellerData?.data?.sellerUsersBySellerId?.nextToken
      //     setNextArr((prev: string) => ([...prev, newSellers]))
      //   }
      //   setSellerUser(sellerData?.data?.sellerUsersBySellerId?.items)
      // }
    } catch (err) {
      console.log(err)
    }
  }

  const nextPage = () => {
    if (!filter) {
      if (nextArr[nextArr.length - 1] !== null) {
        handleGetSellers(nextArr[nextArr.length - 1], true)
      }
    } else {
      if (filterArr[filterArr.length - 1] !== null) {
        handelSearchFilter(search, filter, filterArr[filterArr.length - 1], true)
      }
    }
  }

  const prevPage = () => {
    if (!filter) {
      if (nextArr.length <= 3) {
        handleGetSellers(null, false)
        if (nextArr.length === 3) {
          setNextArr(nextArr.slice(0, -1))
        }
      } else {
        handleGetSellers(nextArr[nextArr.length - 3], false)
        setNextArr(nextArr.slice(0, -1))
      }
    } else {
      if (filterArr.length <= 3) {
        handelSearchFilter(search, filter, null, false)
        if (filterArr.length === 3) {
          setFilterArray(filterArr.slice(0, -1))
        }
      } else {
        handelSearchFilter(search, filter, filterArr[filterArr.length - 3], false)
        setFilterArray(filterArr.slice(0, -1))
      }
    }
  }

  const handelSearchFilter = async (search: string, status: string, token: string | null, prev: boolean) => {
    if (status && search) {
      try {
        // const searchData = await API.graphql<GraphQLQuery<SellerUsersBySellerIdProps>>({
        //   query: customSellerUsersBySellerId,
        //   variables: {
        //     sellerId: presentSeller?.id,
        //     filter: { role: { eq: status } },
        //     sort: { direction: 'desc', field: 'createdAt' },
        //     limit: 7,
        //     nextToken: token
        //   }
        // })
        // if (searchData?.data?.sellerUsersBySellerId?.items?.length) {
        //   if (searchData?.data?.sellerUsersBySellerId?.nextToken && prev) {
        //     const newProducts = searchData?.data?.sellerUsersBySellerId?.nextToken
        //     setFilterArray((prev: string) => ([...prev, newProducts]))
        //   }
        //   setSellerUser(searchData?.data?.sellerUsersBySellerId?.items)
        // }
      } catch (err) {
        console.log(err)
      }
    } else if (status) {
      try {
        // const searchData = await API.graphql<GraphQLQuery<SellerUsersBySellerIdProps>>({
        //   query: customSellerUsersBySellerId,
        //   variables: {
        //     sellerId: presentSeller?.id,
        //     filter: { role: { eq: status } },
        //     sort: { direction: 'desc', field: 'createdAt' },
        //     limit: 7,
        //     nextToken: token
        //   }
        // })
        // if (searchData?.data?.sellerUsersBySellerId?.items?.length) {
        //   if (searchData?.data?.sellerUsersBySellerId?.nextToken && prev) {
        //     const newProducts = searchData?.data?.sellerUsersBySellerId?.nextToken
        //     setFilterArray((prev: string) => ([...prev, newProducts]))
        //   }
        //   setSellerUser(searchData?.data?.sellerUsersBySellerId?.items)
        // }
      } catch (err) {
        console.log(err)
      }
    }
    else {
      setSearch('')
      handleGetSellers(nextArr[nextArr.length - 2], false)
    }
  }

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value, 'hello value')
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
                {/* {
                  isOwner((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) &&
                  <div>
                    <a className={`btn btn-primary`}>
                      Invite User
                    </a>
                  </div>
                } */}
                 <div>
                    <a className={`btn btn-dark`} href={'/users/invite'}>
                      Invite User
                    </a>
                  </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            <div className="card h-100 card-lg">
              <div className="px-6 py-6 ">
                <div className="d-flex justify-content-between" role="search">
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
                </div>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-centered table-hover text-nowrap table-borderless mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th className='text-center'>Role</th>
                        <th className='text-center'>Reg.Date</th>
                        {/* {!isViewer((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) &&
                          <th className='text-center'>Actions</th>
                        } */}
                      </tr>
                    </thead>
                    <tbody>
                      {sellerUser?.map((data: SellerProps, index: number) => (
                        <tr key={index}>
                          <td>{data?.user?.name}</td>
                          <td>{data.user?.email}</td>
                          <td className='text-center'>{data?.role === 'OWNER' ? 'Owner' : data?.role === 'VIEWER' ? 'Viewer' : data?.role === 'EDITOR' && 'Editor'}</td>
                          <td className='text-center'>{data?.createdAt && new Date(data?.createdAt).toLocaleDateString('en-US', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}</td>
                          {/* {!isViewer((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) &&
                            <td className='text-center' onClick={(e) => e.stopPropagation()}>
                              <div className="dropdown">
                                <a className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5" />
                                </a>
                                <ul className="dropdown-menu" >
                                  <li><button type="button" className="dropdown-item"><i className="bi bi-pencil me-3" />Edit</button></li>
                                </ul>
                              </div>
                            </td>
                          } */}
                        </tr>
                      ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>
              {!search &&
                <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                  <nav className="mt-2 mt-md-0">
                    <ul className="pagination mb-0 ">
                      <li onClick={prevPage} className={`btn btn-primary`}><a className="text-light">Previous</a></li>
                      <li onClick={nextPage} className={`btn btn-primary ms-2`}><a className="text-light">Next</a></li>
                    </ul>
                  </nav>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Users;
