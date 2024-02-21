"use client"
import Pagination from 'apps/admin/components/pagination';
import TableHeader from 'apps/admin/components/table-header/TableHeader';
import { handleNext, handlePrev, selectColor } from 'apps/admin/components/utils/utils';
import { API } from 'aws-amplify';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Select from 'react-select';
import Categories from "../../../data/users.json"


const Users = () => {
  const [users, setUsers] = useState<any>([])
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [token, setToken] = useState(null);
  const [tokens, setTokens] = useState<[]>([]);
  const [nextToken, setNextToken] = useState(null);
  const [total, setTotal] = useState(0)
  const [allow,setAllow] = useState(false)
  const [sortingParam, setSortingParam] = useState<any>({
    direction: "desc",
    field: "createdAt"
})
  const [page, setPage] = useState(1);
  const LIMIT = 10;

  const sortTable = (keyName: string) => {
    const params = {
        direction: sortingParam?.direction === "asc" ? "desc" : "asc",
        field: keyName
    }
    setSortingParam(params);
    fetchUsers(params, null)
  }
  
  const gotoNextPage = (index:number) => {
    setPage(index);
    fetchUsers(null, index);
  }


  const fetchUsers = async (params:any,  pageCount: any) => {
    setIsLoading(true)
    let filter: any = {}
    if (search) {
      filter = {...filter, name: { matchPhrasePrefix: search },email: { matchPhrasePrefix: search } }
    }

    try {
      const res = await API.graphql<any>({
        query: searchUsers,
        variables: { limit: LIMIT,from: (pageCount ? pageCount-1 : page-1)*LIMIT, filter: filter, nextToken, sort: params ? params : sortingParam },
      });
      setTotal(res.data.searchUsers.total)
      setToken(res.data.searchUsers.nextToken);
      setTokens((prev): any => [...prev!, res.data.searchUsers.nextToken]);

      setUsers(res?.data?.searchUsers?.items)
      setIsLoading(false)
    } catch (error) {
      console.log(error);
    }
  }
  
  const toggleRole = async (role:string,id:string)=>{
    try {
      if(!allow) return toast.error("No access ...")
        await API.graphql({query : updateUser,variables:{input : {id,role}}})
        let idx = users.findIndex((item:any)=>item.id === id)
        let temp = structuredClone(users)
        temp[idx].role = role
        toast.success("User Role updated.")
    } catch (error) {
      console.log(error)
      toast.error("Failed to update role !")
    }
  }

  useEffect(() => {
    setToken(null)
    let timer = setTimeout(() => {
      fetchUsers(null, null);
    }, 600)

    return () => clearTimeout(timer)
  }, [search, nextToken]);


  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        let user = JSON.parse(window.localStorage.getItem("user") || '');
        if(user?.role === "OWNER") setAllow(true)
      } else {
        console.log("not avaialable");
      }
    } catch (error) {
      console.log(error)
    }
   
  }, []);

  if(!allow) return <p>Not Authorized...</p>

  return (
    <div className="row ">
      <div className='d-flex justify-content-between my-3'>
        <h3>Users</h3>
        {/* <button className='btn btn-primary' onClick={() => window.location.href = "/app/subcategories/create"}>Create Subcategory</button> */}
      </div>
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <TableHeader setSearch={setSearch} setTokens={setTokens}  search={search}/>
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
                <table className="table table-striped  table-hover text-nowrap table-borderless ">
                    <thead className="bg-primary-subtle">
                      <tr>
                      {Categories?.data[Categories?.data?.length - 1].tableColumn?.map((column:any) => (
                        <th key={column?.name}>
                            <span>
                            {column?.name}
                            </span>
                            <span className={`${!column?.status && 'd-none'} cursor-pointer`} style={{ marginLeft: "5px"}} onClick={() => sortTable(column?.key)}>
                                <i className="fa fa-fw fa-sort"></i>
                            </span>
                        </th>))}
                      </tr>
                    </thead>
                    <tbody>
                      {users?.length > 0 ? users?.map((item: any) => (
                        <tr key={item?.id}>
                          <td><img src={item?.photo || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='user_img' height={40} width={40} style={{ objectFit: "cover", borderRadius: 7 }} /> <span className='ms-2'>{item?.name}</span></td>

                          <td>{item?.email}</td>
                          <td>{item?.phone}</td>

                          <td><Select theme={selectColor} isDisabled={JSON.parse(window.localStorage.getItem("user") || '')?.role !== "OWNER"} defaultValue={{label: item?.role,value : item?.role}} 
                          options={[{ label: "OWNER", value: "OWNER" }, { label: "EDITOR", value: "EDITOR" }, { label: "VIEWER", value: "VIEWER" }]}
                          onChange={(e)=>{toggleRole(e?.value,item?.id)}}
                          /></td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h4 className='m-0 text-muted py-4'>
                              No Users Found
                            </h4>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>)
          }
             <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
          {total !== 0 && !isLoading && <>
            <span>Showing {((page-1) *LIMIT) + 1} to {(page === (Math.ceil(total / LIMIT)) ? total : page*LIMIT)} of {total} entries</span>
              { total > LIMIT && <nav aria-label="Page navigation example">
              <ul className="pagination pagination-sm">
              <li onClick={() => page !== 1 && gotoNextPage(page-1)} className={`page-item ${page === 1 && 'disabled'} cursor-pointer`}><a className="page-link">Prev</a></li>
              {Array(Math.ceil(total / LIMIT))?.fill(0).map((item: any, i:number) => {
              return <li onClick={() => gotoNextPage(i+1)} key={i} className={`page-item ${page === i+1 && 'active'} cursor-pointer`}><a className="page-link" >{i+1}</a></li>
          })}
              <li onClick={() => page !== Math.ceil(total / LIMIT) && gotoNextPage(page+1)} className={`page-item ${page >=  Math.ceil(total / LIMIT) && 'disabled'} cursor-pointer`}><a className="page-link">Next</a></li>
              </ul> 
              </nav> }
              </>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Users;

export const searchUsers = /* GraphQL */ `query SearchUsers(
  $filter: SearchableUserFilterInput
  $sort: [SearchableUserSortInput]
  $limit: Int
  $nextToken: String
  $from: Int
  $aggregates: [SearchableUserAggregationInput]
) {
  searchUsers(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
    from: $from
    aggregates: $aggregates
  ) {
    items {
      id
      name
      photo
      phone
      email
      role
      deleted
    }
    nextToken
    total
    __typename
  }
}
`;


export const updateUser = /* GraphQL */ `mutation UpdateUser(
  $input: UpdateUserInput!
  $condition: ModelUserConditionInput
) {
  updateUser(input: $input, condition: $condition) {
    id
  }
}
` ;