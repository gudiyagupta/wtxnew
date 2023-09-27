"use client"
/* eslint-disable*/
import Layout from 'apps/admin/components/layout/layout';
import awsExports from '../../../../src/aws-exports';
import { useEffect, useState } from 'react';
import { API, Amplify, Auth, graphqlOperation } from 'aws-amplify';
import moment from 'moment';
import { toast } from 'react-toastify';
import TableHeader from 'apps/admin/components/table-header/table-header';
// QUERIES START
const searchUsers = /* GraphQL */ `
  query SearchUsers(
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
        createdAt
        updatedAt
        __typename
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
              __typename
            }
          }
        }
        __typename
      }
      __typename
    }
  }
`;
// QUERIES END

// MUTATIONS START
const deleteUser = /* GraphQL */ `
  mutation DeleteUser(
    $input: DeleteUserInput!
    $condition: ModelUserConditionInput
  ) {
    deleteUser(input: $input, condition: $condition) {
      id
    }
  }
`;
const createUser = /* GraphQL */ `
  mutation CreateUser(
    $input: CreateUserInput!
    $condition: ModelUserConditionInput
  ) {
    createUser(input: $input, condition: $condition) {
      id
    }
  }
`;

// MUTATIONS END
export interface UsersProps { }

function Users(props: UsersProps) {
  const column = ['Name', 'Email', 'Role', "Reg. Date", "Action"];
  const options = ["All", "Owner", "Editor", "Viewer"];
  const [user, setUser] = useState([])
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("");
  const [totalUsers, setTotalUsers] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [updatedData, setUpdateData] = useState<number>();
  const [isLoading,setIsLoading]=useState<boolean>(true)
  const [searchParam, setSearchParam] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState(null);
  const [role, setRole] = useState<string | null>(null);
  // const[ediUserName,setEditUserName] =useState("");
  // const[editUserEmail,setEditUserEmail] =useState("");
  // const[edituserRole,setEditUserRole] =useState("");
  // async function handleEditUser(e:any){
  //   e.preventDefault(); 
  //   console.log("EDITED");
  // }
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchData();
  }, [])
  useEffect(() => {
    fetchData();
  }, [searchParam]);
  async function handleInviteUser(e: any) {
    e.preventDefault();
    console.log("USERNAME:", userName, "USEREMAIL:", userEmail, "USERROLE:", userRole);
    try {
      const cognitoData = await Auth.signUp({
        username: userEmail,
        password: "Password@1",
        attributes: { name: userName },
      });
      const res = await API.graphql({
        query: createUser,
        variables: {
          input: {
            id: cognitoData.userSub,
            role: userRole,
            name: userName,
            email: userEmail,
            deleted: false,
          },
        },
      });
      console.log("USER ADDED");
      toast.success("User Added Successfully")
      setUpdateData(new Date().getMilliseconds());
    }
    catch (e) {
      console.log(e);
      toast.error("Something went wrong, Please try again!!");
    }
  }
  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit)
    } else {
      setFrom(0)
    }
  }
  const nextPage = () => {
    if (from + limit < totalUsers) {
      setFrom(from + limit)
    }
  }
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const res = await Auth.currentAuthenticatedUser();
      const queryResult = await API.graphql<any>(
        graphqlOperation(searchUsers, {
          filter: {
            id: { ne: res?.attributes?.sub },
            or: [
              { role: { eq: "VIEWER" } },
              { role: { eq: "EDITOR" } },
              { role: { eq: "OWNER" } },
            ],
            name: { wildcard: `${searchParam}*` }
          },
        })
      );
      console.log("RES", queryResult?.data?.searchUsers?.items);
      queryResult.data?.searchUsers?.items.forEach((item: any) => {
        if (item?.createdAt) {
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      setUser(queryResult?.data?.searchUsers?.items);
      setTotalUsers((queryResult?.data?.searchUsers?.items)?.length);
      setIsLoading(false);
      setRole(res?.data?.searchUsers?.items[0].role)
    } catch (error) {
      console.error("An error occurred:", error);
    }
  };
  const handleDeleteUser = async (userId: string) => {
    console.log("userID", userId);
  }
  console.log("FILTER DATA:", selectFilter);
  
  return (
    <Layout>
      <div className="row mb-8">
        <div className="col-md-12">
          <div className="d-md-flex justify-content-between align-items-center">
            <div>
              <h2>Users</h2>
            </div>
            <div>
              { role=="OWNER"&&
              <button type='button' data-bs-toggle="modal" data-bs-target="#categoryModal" className={`btn btn-primary`}>
                Invite Users
              </button>
}
              {/*INVITE USER MODAL */}
              <div className="modal fade" id="categoryModal" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title" id="exampleModalCenterTitle">Invite Users</h5>
                      <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                      </button>
                    </div>
                    <form onSubmit={(e) => handleInviteUser(e)}>
                      <div className="modal-body">
                        <div className="row">
                          <div className="col-lg-12 col-12">
                            <div className="row">
                              <div className="mb-3 col-lg-12">
                                <label className="form-label">Name*</label>
                                <input type="text" className="form-control" placeholder="Enter Name" required onChange={(e) => setUserName(e.target.value)} />
                                <label className="form-label mt-3 ">E-mail*</label>
                                <input type="email" className="form-control" placeholder="Enter Email" required onChange={(e) => setUserEmail(e.target.value)} />
                                <label className="form-label mt-3 ">Role*</label>
                                <select className="form-select" required onChange={(e) => setUserRole(e.target.value)}>
                                  <option value="">Select Role</option>
                                  <option value="OWNER">Owner</option>
                                  <option value="EDITOR">Editor</option>
                                  <option value="VIEWER">Viewer</option>
                                </select>
                              </div>
                              <div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="modal-footer">
                        <button type="submit" className="btn btn-primary">Invite</button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 card-lg">
            <TableHeader statusOptions={options} searchPlaceholder='Search Users By Name' onChange={(e) => { setSearchParam(e.target.value) }} handleChange={(e: any) => setSelectFilter(e.target.value)}/>
            {isLoading? 
            (<div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
            <div className="spinner-border primary" role="status">
            </div>
          </div>):(<div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="bg-light">
                    <tr>
                      {column.map((column) => (
                        <th key={column}>
                          {column}
                        </th>))}
                    </tr>
                  </thead>
                  <tbody>
                    {
                      user?.map((data: any) => (
                     
                          <tr key={data?.id}>
                            <td>
                              {data.name}
                            </td>
                            <td>{data.email}</td>
                            <td>{data.role}</td>

                            <td>
                              {data.createdAt}
                            </td>
                            <td>
                              <div className="dropdown">
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5" />
                                </a>
                                <ul className="dropdown-menu">
                                  {/* <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${rows.id}`}><i className="bi bi-pencil me-3" />Edit</button></li> */}
                                  <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${data.id}` + `${data.name}`}><i className="bi bi-trash3 me-3" />Delete</button></li>
                                </ul>
                                {/* DELETE CATEGORY */}
                                <div className="modal fade" id={`${data.id}` + `${data.name}`} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                  <div className="modal-dialog modal-dialog-centered" role="document">
                                    <div className="modal-content">
                                      <div className="modal-body">
                                        <div className="row">
                                          <div className="col-lg-12 col-12 d-flex justify-content-center">
                                            <h6>Are you sure you want to delete "{data?.name}" from users?</h6>
                                          </div>
                                        </div>
                                      </div>
                                      <div className='d-flex justify-content-center gap-2 m-3'>
                                        <button type="button" className="btn btn-danger" data-bs-dismiss="modal">No</button>
                                        <button type="button" className="btn btn-success" onClick={() => handleDeleteUser(data?.id)}>Yes</button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                {/* EDIT CATEGORY MODAL */}
                                {/* <div className="modal fade" id={rows.id} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                <div className="modal-dialog modal-dialog-centered" role="document">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title" id="exampleModalCenterTitle">Edit Users</h5>
                      <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                      </button>
                    </div>
                    <form onSubmit={handleEditUser}>
                    <div className="modal-body">
                      <div className="row">
                        <div className="col-lg-12 col-12">
                          <div className="row">
                            <div className="mb-3 col-lg-12">
                              <label className="form-label">Name*</label>
                              <input type="text" className="form-control" placeholder="Enter Name" required />
                              <label className="form-label mt-3 ">E-mail*</label>
                              <input type="text" className="form-control" placeholder="Enter Email" required />
                              <label className="form-label mt-3 ">Role*</label>
                              <select className="form-select">
                                <option value="OWNER">Owner</option>
                                <option value="EDITOR">Editor</option>
                                <option value="VIEWER">Viewer</option>
                              </select>
                            </div>
                            <div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                    </form>
                  </div>
                </div>
                                </div> */}
                              </div>
                            </td>
                          </tr>
                  
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </div>)
          }
            
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
              <span>Showing {from + 1} to {totalUsers > limit ? from + limit : totalUsers} of {totalUsers} entries</span>
              <nav className="mt-2 mt-md-0">
                <ul className="pagination mb-0 ">
                  <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                  <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalUsers ? "disabled" : ""}`}><a className="text-light">Next</a></li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Users;
