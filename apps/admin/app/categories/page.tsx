/* eslint-disable */
"use client"
import styles from './page.module.css';
import Layout from '../../components/layout/layout'
import TableHeader from 'apps/admin/components/table-header/table-header';
import rows from "../../public/data/Table/categories.json";
import { useRouter } from "next/navigation";
import { useEffect, useState } from 'react';
import { GraphQLQuery } from '@aws-amplify/api';
import { API, Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';

// QUERIES
const searchProductCategories = /* GraphQL */ `
query SearchProductCategories(
  $filter: SearchableProductCategoryFilterInput
  $sort: [SearchableProductCategorySortInput]
  $limit: Int
  $nextToken: String
  $from: Int
  $aggregates: [SearchableProductCategoryAggregationInput]
) {
  searchProductCategories(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
    from: $from
    aggregates: $aggregates
  ) {
    items {
      name
      image
      productSubCategories {
        items {
          name
        }
      }
      id
      products {
        items {
          name
        }
      }
      createdAt
      active
    }
  }
}
`;
// QUERIES END
type SearchProductCategoriesQuery = {
  searchProductCategories?: {
    __typename: "SearchableProductCategoryConnection",
    items: Array<{
      id: string,
      name?: string | null,
      image?: string | null,
      active?: boolean | null,
      createdAt: string,
      total: number | null
      productSubCategories: {
        items: {
          name: string
        },

      }
      products: {
        items: {
          name: string
        }
      }
    } | null>,
    nextToken?: string | null,
    total?: number | null,
    aggregateItems: Array<{
      __typename: "SearchableAggregateResult",
      name: string,
      result: ({
        __typename: "SearchableAggregateScalarResult",
        value: number,
      } | {
        __typename: "SearchableAggregateBucketResult",
        buckets?: Array<{
          __typename: string,
          key: string,
          doc_count: number,
        } | null> | null,
      }
      ) | null,
    } | null>,
  } | null,
};
export interface CategoriesProps {
}

export function Categories(props: CategoriesProps) {
  const column = ['Image', 'Category Name', 'Products', 'Subcategories', 'Registered On', "Status", "Action"];
  const options = ["Active", "Deactive"];
  const [categories, setCategories] = useState<any>();
  const router = useRouter();
  const handleRowClick = () => {
    router.push("/sub-categories/1");
  };
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchCategories()
  }, [])
  const fetchCategories = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<SearchProductCategoriesQuery>>({
        query: searchProductCategories,
      })
      setCategories(res?.data?.searchProductCategories?.items)
    } catch (error) {
      console.log("error", error)
    }
  }
  return (
    <Layout>
      <div className={styles['container']}>
        <div className="row mb-8">
          <div className="col-md-12">
            <div className="d-md-flex justify-content-between align-items-center">
              <div>
                <h2>Categories</h2>
              </div>
              <div>
                <button type='button' data-bs-toggle="modal" data-bs-target="#categoryModal" className={`btn btn-primary`}>
                  Add Categories
                </button>
                {/* MODAL */}
                <div className="modal fade" id="categoryModal" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                  <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5 className="modal-title" id="exampleModalCenterTitle">Add Category</h5>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                        </button>
                      </div>
                      <div className="modal-body">
                        <div className="row">
                          <div className="col-lg-12 col-12">
                            <h4 className="mb-5 h5">Category Image</h4>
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
                            <h4 className="mb-4 h5 mt-5">Category Information</h4>
                            <div className="row">
                              <div className="mb-3 col-lg-6">
                                <label className="form-label">Category Name</label>
                                <input type="text" className="form-control" placeholder="Category Name" required />
                              </div>
                              <div className="mb-3 col-lg-6">
                                <label className="form-label">Parent Category</label>
                                <select className="form-select">
                                  <option value="AGRICULTURE">AGRICULTURE</option>
                                  <option value="COMMODITIES">COMMODITIES</option>
                                </select>
                              </div>
                              <div>
                              </div>
                              {/* input */}
                              <div className="mb-3 col-lg-12 ">
                                <label className="form-label" id="productSKU">Status</label><br />
                                <div className="form-check form-check-inline">
                                  <input className="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio1" defaultValue="option1" defaultChecked />
                                  <label className="form-check-label" htmlFor="inlineRadio1">Active</label>
                                </div>
                                {/* input */}
                                <div className="form-check form-check-inline">
                                  <input className="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio2" defaultValue="option2" />
                                  <label className="form-check-label" htmlFor="inlineRadio2">Inactive</label>
                                </div>
                                {/* input */}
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
      </div>
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 card-lg">
            <TableHeader statusOptions={options} searchPlaceholder='Search Categories' />
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="bg-light">
                    <tr>
                      <th>
                        <div className="form-check">
                          <input className="form-check-input" type="checkbox" id="checkAll" />
                          <label className="form-check-label" htmlFor="checkAll">
                          </label>
                        </div>
                      </th>
                      {column.map((column) => (
                        <th key={column}>
                          {column}
                        </th>))}
                    </tr>
                  </thead>
                  <tbody>
                    {
                      categories?.map((data: any) => (
                        <>
                          <tr onClick={() => handleRowClick()}>
                            <td>
                              <div className="form-check">
                                <input className="form-check-input" type="checkbox" id="productOne" />
                                <label className="form-check-label" htmlFor="productOne">
                                </label>
                              </div>
                            </td>
                            <td>
                              <img src={data?.image} className="icon-shape icon-md" />
                            </td>
                            <td>{data.name}</td>
                            <td>{data?.products?.items?.length}</td>
                            <td>{data?.productSubCategories?.items.length}</td>
                            <td>{data?.createdAt}</td>
                            <td onClick={(e) => e.stopPropagation()}><div className="form-check form-switch">
                              <input className="form-check-input" type="checkbox" role="switch" id="flexSwitchCheckDefault " defaultChecked={data?.active ==true} />
                            </div>
                            </td>
                            <td>
                              <div className="dropdown" onClick={(e) => e.stopPropagation()}>
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5" />
                                </a>
                                <ul className="dropdown-menu" >
                                  <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${data.id}`}><i className="bi bi-pencil me-3" />Edit</button></li>
                                  <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${data.id}` + `${data.name}`}><i className="bi bi-trash3 me-3" />Delete</button></li>
                                </ul>
                                {/* DELETE CATEGORY */}
                                <div className="modal fade" id={`${data.id}` + `${data.name}`} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                  <div className="modal-dialog modal-dialog-centered" role="document">
                                    <div className="modal-content">
                                      <div className="modal-body">
                                        <div className="row">
                                          <div className="col-lg-12 col-12 d-flex justify-content-center">
                                            <h6>Are you sure you want to delete "{data.name}" from categories?</h6>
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
                                <div className="modal fade" id={data.id} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                  <div className="modal-dialog modal-dialog-centered" role="document">
                                    <div className="modal-content">
                                      <div className="modal-header">
                                        <h5 className="modal-title" id="exampleModalCenterTitle">{` Edit ${data.name}`}</h5>
                                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                                        </button>
                                      </div>
                                      <div className="modal-body">
                                        <div className="row">
                                          <div className="col-lg-12 col-12">
                                            <div className="mb-4 d-flex">
                                              <div className="position-relative">
                                                <img className="image  icon-shape icon-xxxl bg-light rounded-4" src={data.image} alt="Image" />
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
  )
}

export default Categories;
