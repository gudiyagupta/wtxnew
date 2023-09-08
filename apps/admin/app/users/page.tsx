"use client"
/* eslint-disable*/
import Layout from 'apps/admin/components/layout/layout';
import rows from "../../public/data/Table/users.json";
import TableHeader from 'apps/admin/components/table-header/table-header';
import { useState } from 'react';
import { log } from 'console';

export interface UsersProps { }

function Users(props: UsersProps) {
  const column = ['Name', 'Email', 'Role', "Reg. Date", "Action"];
  const options = ["Active", "Deactive"];
  const[userName,setUserName] =useState("");
  const[userEmail,setUserEmail] =useState("");
  const[userRole,setUserRole] =useState("");
  // const[ediUserName,setEditUserName] =useState("");
  // const[editUserEmail,setEditUserEmail] =useState("");
  // const[edituserRole,setEditUserRole] =useState("");
  async function handleInviteUser(e:any){
    e.preventDefault(); 
 console.log("USERNAME:",userName,"USEREMAIL:",userEmail,"USERROLE:",userRole);
 
  }
  // async function handleEditUser(e:any){
  //   e.preventDefault(); 
  //   console.log("EDITED");
    
 
  // }
  return (
    <Layout>
      <div className="row mb-8">
        <div className="col-md-12">
          <div className="d-md-flex justify-content-between align-items-center">
            <div>
              <h2>Users</h2>
            </div>
            <div>
              <button type='button' data-bs-toggle="modal" data-bs-target="#categoryModal" className={`btn btn-primary`}>
                Invite Users
              </button>
              {/*INVITE USER MODAL */}
              <div className="modal fade" id="categoryModal" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title" id="exampleModalCenterTitle">Invite Users</h5>
                      <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                      </button>
                    </div>
                    <form onSubmit={(e)=>handleInviteUser(e)}>
                    <div className="modal-body">
                      <div className="row">
                        <div className="col-lg-12 col-12">
                          <div className="row">
                            <div className="mb-3 col-lg-12">
                              <label className="form-label">Name*</label>
                              <input type="text" className="form-control" placeholder="Enter Name" required onChange={(e)=>setUserName(e.target.value)}/>
                              <label className="form-label mt-3 ">E-mail*</label>
                              <input type="email" className="form-control" placeholder="Enter Email" required onChange={(e)=>setUserEmail(e.target.value)} />
                              <label className="form-label mt-3 ">Role*</label>
                              <select className="form-select" required onChange={(e)=>setUserRole(e.target.value)}>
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
            {/* <TableHeader statusOptions={options} searchPlaceholder='Search Users By Name' /> */}
            <div className="card-body p-0">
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
                      rows.map((rows) => (
                        <>
                          <tr>
                            <td>
                            {rows.Name}
                            </td>
                            <td>{rows.Email}</td>
                            <td>{rows.Role}</td>

                            <td>
                              {rows.createdAt}
                            </td>
                            <td>
                              <div className="dropdown">
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5" />
                                </a>
                                <ul className="dropdown-menu">
                                  {/* <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${rows.id}`}><i className="bi bi-pencil me-3" />Edit</button></li> */}
                                  <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${rows.id}` + `${rows.Name}`}><i className="bi bi-trash3 me-3" />Delete</button></li>
                                </ul>
                                {/* DELETE CATEGORY */}
                                <div className="modal fade" id={`${rows.id}` + `${rows.Name}`} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                  <div className="modal-dialog modal-dialog-centered" role="document">
                                    <div className="modal-content">
                                      <div className="modal-body">
                                        <div className="row">
                                          <div className="col-lg-12 col-12 d-flex justify-content-center">
                                            <h6>Are you sure you want to delete "{rows.Name}" from users?</h6>
                                          </div>
                                        </div>
                                      </div>
                                      <div className='d-flex justify-content-center gap-2 m-3'>
                                        <button type="button" className="btn btn-danger" data-bs-dismiss="modal">No</button>
                                        <button type="button" className="btn btn-success">Yes</button>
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
                        </>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </div>
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
              <span>Showing 1 to 8 of 12 entries</span>
              <nav className="mt-2 mt-md-0">
                <ul className="pagination mb-0 ">
                  <li className="page-item disabled"><a className="page-link " href="#!">Previous</a></li>
                  <li className="page-item"><a className="page-link active" href="#!">1</a></li>
                  <li className="page-item"><a className="page-link" href="#!">2</a></li>
                  <li className="page-item"><a className="page-link" href="#!">3</a></li>
                  <li className="page-item"><a className="page-link" href="#!">Next</a></li>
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
