"use client"
import TableHeader from "apps/admin/components/table-header/table-header";
import { API } from "aws-amplify";
import { useEffect, useState } from "react"
import usersListData from '../../../data/usersList.json';
import moment from "moment";


const sellerUsersBySellerId = /* GraphQL */ `query SellerUsersBySellerId(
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
        __typename
        user {
            name
            id
            email
            photo
            role
            phone
            createdAt
          }
      }
      nextToken
      __typename
    }
  }
  `

const UserList = () => {

    const [currentSellerId, setCurrentSellerId] = useState(null)

    useEffect(() => {
        if (typeof window !== 'undefined' && window.localStorage) {
          let currentSellerId = JSON.parse(window.localStorage.getItem("seller") || '');
          setCurrentSellerId(currentSellerId.sellerId)
        } else {
          console.log("not avaialable");
        }
      }, []);


    const [usersList, setUsersList] = useState([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    useEffect(() =>{
      if(currentSellerId){
        fetchListProducts()
      }
    }, [currentSellerId])

    const fetchListProducts = async () =>{
        setIsLoading(true)
        try {
            const response = await API.graphql<any>({
                query: sellerUsersBySellerId,
                variables: { sellerId: currentSellerId }
              });
              console.log(response, "response");
              
              response.data?.sellerUsersBySellerId?.items.forEach((item:any) => {
                if (item?.createdAt) {
                  item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
                }
              })
            setUsersList(response?.data?.sellerUsersBySellerId?.items)
            setIsLoading(false)           
        } catch (error) {
            console.log(error);
        }
    }    

    

  return (
    <div className="row ">
    <div className="col-xl-12 col-12 mb-5">
      <div className="card h-100 card-lg">
      {/* <TableHeader statusOptions={usersListData?.data[usersListData?.data?.length - 2].options || []} searchPlaceholder='Search By Product Name' onChange={(e) => { setSearchParam(e.target.value) }}  /> */}
        
        {isLoading ?
          (
            <div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
              <div className="spinner-border primary" role="status">
              </div>
            </div>
          ) :
          (
              <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                <thead className="bg-light">
                  <tr>
                    {usersListData?.data[usersListData?.data?.length - 1].tableColumn?.map((column:any) => (
                      <th key={column}>
                        {column}
                      </th>))}
                  </tr>
                </thead>
                <tbody>
                { 
                      usersList.length !== 0 ? (
                          usersList.map((sellerUser:any) => {
                          return (
                          <tr key={sellerUser?.id}>
                          <td> <img src={sellerUser?.user?.photo || 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'} style={{width: '50px'}} alt="" className="img-fluid" /> </td>    
                          <td>{sellerUser?.user?.name ? sellerUser?.user?.name : 'n/a'}</td>    
                          <td>{sellerUser?.user?.email ? sellerUser?.user?.email : 'n/a'}</td>    
                          <td>{sellerUser?.user?.phone ? sellerUser?.user?.phone : 'n/a'}</td>    
                          <td>{sellerUser?.user?.role ? sellerUser?.user?.role : 'n/a'}</td>    
                          <td>{sellerUser?.createdAt ? sellerUser?.createdAt : 'n/a'}</td>    
                          </tr>
                          );
                          })
                      ) : (
                          <tr className='text-center py-3'>
                          <td colSpan={7}>
                              <h3 className='m-0 text-muted py-4'>
                                  <i className="fa fa-warning me-2" />
                                  No Orders Available
                              </h3>
                          </td>
                         </tr>
                      )
                      }
                </tbody>
              </table>
            </div>
          </div>)
        } 

        {/* <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
          <span>Showing {from + 1} to {from + limit} of {count} entries</span>
          <nav className="mt-2 mt-md-0">
            <ul className="pagination mb-0 ">
              <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
              <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalOrders ? "disabled" : ""}`}><a className="text-light">Next</a></li>
            </ul>
          </nav>
        </div> */}
      </div>
    </div>
  </div>
  )
}

export default UserList