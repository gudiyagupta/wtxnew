"use client"
/* eslint-disable*/
import Layout from 'apps/admin/components/layout/layout';
import TableHeader from 'apps/admin/components/table-header/table-header';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import awsExports from '../../../../../src/aws-exports';
import { API, Amplify } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
// QUERIES START
const getProductCategory = /* GraphQL */ `
query GetProductCategory($id: ID!) {
  getProductCategory(id: $id) {
    id
    name
    productSubCategories {
      items {
        name
        image
        id
        createdAt
        active
        updatedAt
      }
    }
    createdAt
    updatedAt
    __typename
  }
}
`;
// QUERIES END

// INTERFACES
interface ProductSubCategory {
  name: string;
  image: string;
  id: string;
  createdAt: string;
  active: boolean;
  updatedAt: string;
}

interface ProductCategory {
  id: string;
  name?: string | null;
  createdAt: string;
  updatedAt: string;
  productSubCategories?: {
    __typename: "ModelProductSubCategoryConnection";
    items: ProductSubCategory[];
  } | null;
}

interface GetProductCategoryQuery {
  getProductCategory?: {
    __typename: "ProductCategory",
    id: string,
    name?: string | null,
    createdAt: string,
    updatedAt: string,
    productSubCategories?: {
      __typename: "ModelProductSubCategoryConnection",
      items: ProductSubCategory[];
    } | null,
  } | null,
};

export interface IdProps { }

function Id(props: IdProps) {
  const column = ['Image', 'Category', 'Subcategory Name', "Status", "Action"];
  const [subcategories, setSubcategories] = useState<Array<ProductSubCategory>>();
  const [category, setCategory] = useState<ProductCategory | null>(null);
  const [totalSubCategories, setTotalSubCategories] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const options = ["Active", "Deactive"];
  const params = useParams();
  const Id = params.id
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchSubcategory()
  }, [])
  useEffect(() => {
    fetchSubcategory()
  }, [from])
  const fetchSubcategory = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<GetProductCategoryQuery>>({
        query: getProductCategory,
        variables: { id: Id, limit, from }
      })
      setCategory(res?.data?.getProductCategory || null);
      setSubcategories(res?.data?.getProductCategory?.productSubCategories?.items);
      setTotalSubCategories(res?.data?.getProductCategory?.productSubCategories?.items.length ?? 0)
    } catch (error) {
      console.log("error", error)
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
    if (from + limit < totalSubCategories) {
      setFrom(from + limit)
    }
  }
  return (
    <Layout>
      <div className="row mb-8">
        <div className="col-md-12">
          <div className="d-md-flex justify-content-between align-items-center">
            <div>
              <h2>{category?.name}</h2>
            </div>
            <div>
              <button type='button' data-bs-toggle="modal" data-bs-target="#categoryModal" className={`btn btn-primary`}>
                Add Subcategories
              </button>
              {/* MODAL */}
              <div className="modal fade" id="categoryModal" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title" id="exampleModalCenterTitle">Add Subcategory</h5>
                      <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                      </button>
                    </div>
                    <div className="modal-body">
                      <div className="row">
                        <div className="col-lg-12 col-12">
                          <div className="mb-4 d-flex">
                            <div className="position-relative">
                              <img className="image  icon-shape icon-xxxl bg-light rounded-4" src="../assets/images/icons/bakery.svg" alt="Image" />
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
                          <div className="row">
                            <div className="mb-3 col-lg-12">
                              <input type="text" className="form-control" placeholder="Subcategory Name" required />
                            </div>
                            <div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-danger" data-bs-dismiss="modal">Close</button>
                      <button type="button" className="btn btn-success">Save changes</button>
                    </div>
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
            <TableHeader statusOptions={options} searchPlaceholder='Search Subcategories' />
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
                      subcategories?.map((data) => (            
                          <tr key={data?.id}>

                            <td>
                              <img src={data?.image} className="icon-shape icon-md" />
                            </td>
                            <td>{category?.name}</td>
                            <td>{data?.name}</td>

                            <td><div className="form-check form-switch">
                              <input className="form-check-input" type="checkbox" role="switch" id="flexSwitchCheckDefault " defaultChecked={data?.active == true} />
                            </div>
                            </td>
                            <td>
                              <div className="dropdown">
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5" />
                                </a>
                                <ul className="dropdown-menu">
                                  <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${data?.id}`}><i className="bi bi-pencil me-3" />Edit</button></li>
                                  <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${data?.id}` + `${data?.name}`}><i className="bi bi-trash3 me-3" />Delete</button></li>
                                </ul>
                                {/* DELETE CATEGORY */}
                                <div className="modal fade" id={`${data?.id}` + `${data?.name}`} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                  <div className="modal-dialog modal-dialog-centered" role="document">
                                    <div className="modal-content">
                                      <div className="modal-body">
                                        <div className="row">
                                          <div className="col-lg-12 col-12 d-flex justify-content-center">
                                            <h6>Are you sure you want to delete "{data?.name}" from subcategories?</h6>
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
                                <div className="modal fade" id={data?.id} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                  <div className="modal-dialog modal-dialog-centered" role="document">
                                    <div className="modal-content">
                                      <div className="modal-header">
                                        <h5 className="modal-title" id="exampleModalCenterTitle">{` Edit ${data?.name}`}</h5>
                                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                                        </button>
                                      </div>
                                      <div className="modal-body">
                                        <div className="row">
                                          <div className="col-lg-12 col-12">
                                            <div className="mb-4 d-flex">
                                              <div className="position-relative">
                                                <img className="image  icon-shape icon-xxxl bg-light rounded-4" src={data?.image} alt="Image" />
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
                                            <div className="row">
                                              <div className="mb-3 col-lg-12">
                                                <label className="form-label">Category Name</label>
                                                <input type="text" className="form-control" placeholder="Category Name" required />
                                              </div>
                                              <div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                      <div className="modal-footer">
                                        <button type="button" className="btn btn-danger" data-bs-dismiss="modal">Close</button>
                                        <button type="button" className="btn btn-success">Update Changes</button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </div>
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
              <span>Showing {from + 1} to {totalSubCategories > limit ? from + limit : totalSubCategories} of {totalSubCategories} entries</span>
              <nav className="mt-2 mt-md-0">
                <ul className="pagination mb-0 ">
                  <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                  <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalSubCategories ? "disabled" : ""}`}><a className="text-light">Next</a></li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Id;
