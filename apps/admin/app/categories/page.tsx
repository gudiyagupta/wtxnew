/* eslint-disable */
"use client"
import styles from './page.module.css';
import Layout from '../../components/layout/layout'
import TableHeader from 'apps/admin/components/table-header/table-header';
import { useRouter } from "next/navigation";
import { useEffect, useState, FormEvent, ChangeEvent } from 'react';
import { API, Amplify, Auth, Storage,graphqlOperation } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import { GraphQLQuery } from '@aws-amplify/api';
import moment from 'moment';
import { toast } from 'react-toastify';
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
      productType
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
    total
    nextToken
  }
}
`;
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
const createProductCategory = /* GraphQL */ `
  mutation CreateProductCategory(
    $input: CreateProductCategoryInput!
    $condition: ModelProductCategoryConditionInput
  ) {
    createProductCategory(input: $input, condition: $condition) {
      id
      productType
      name
      image
      active
      productSubCategories {
        nextToken
      }
      products {
        nextToken
      }
      createdAt
      updatedAt
    }
  }
`;
const updateProductCategory = /* GraphQL */ `
  mutation UpdateProductCategory(
    $input: UpdateProductCategoryInput!
    $condition: ModelProductCategoryConditionInput
  ) {
    updateProductCategory(input: $input, condition: $condition) {
      id
      name
      active
      productSubCategories {
        items {
          id
          name
        }
      }
      products {
        items {
          id
          name
        }
      }
    }
  }
`;
const updateProductSubCategory = /* GraphQL */ `
  mutation UpdateProductSubCategory(
    $input: UpdateProductSubCategoryInput!
    $condition: ModelProductSubCategoryConditionInput
  ) {
    updateProductSubCategory(input: $input, condition: $condition) {
      id
      name
    }
  }
`;
const updateProduct = /* GraphQL */ `
  mutation UpdateProduct(
    $input: UpdateProductInput!
    $condition: ModelProductConditionInput
  ) {
    updateProduct(input: $input, condition: $condition) {
      id
      name
    }
  }
`;
// MUTATIONS END

interface CategoriesProps {
}
// CATEGORIES INTERFACE START
interface ProductSubCategory {
  name: string;
}
interface Product {
  name: string;
}
interface ProductCategory {

  name: string;
  image: string;
  productType: string;
  productSubCategories: {
    items: ProductSubCategory[];
  };
  id: string;
  products: {
    items: Product[];
  };
  createdAt: string;
  active: boolean;
}

interface SearchProductCategoriesQuery {
  searchProductCategories?: {
    items: Array<ProductCategory>,
    total?: number | null,
    nextToken?: string | null,
  } | null,
};

// CATEGORIES INTERFACE END


function Categories(props: CategoriesProps) {
  const options = ["All", "Active", "Inactive"];
  const [categories, setCategories] = useState<Array<ProductCategory>>();
  const [totalCategories, setTotalCategories] = useState<number>(0)
  const [error, setError] = useState("")
  const [categoryImage, setCategoryImage] = useState<string>()
  const [categoryName, setCategoryName] = useState<string>('');
  const [parentCategory, setParentCategory] = useState<string>('AGRICULTURE');
  const [status, setStatus] = useState<boolean>(true);
  const [editCategoryName, setEditCategoryName] = useState<string>('')
  const [editCategoryImage, setEditCategoryImage] = useState<string>('')
  const [searchParam, setSearchParam] = useState<string>("")
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const router = useRouter();
  const [selectFilter, setSelectFilter] = useState(null);
  const [count, setCount] = useState<number | null>(null);
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    Amplify.configure(awsExports);
    // fetchCategories();
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [from, searchParam, selectFilter])
  useEffect(() => {
    fetchUser();
  }, [])

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      let filter = {}
      if (selectFilter) {
        if (selectFilter === "active") filter = { active: { eq: true } }
        if (selectFilter === "inactive") filter = { active: { eq: false } }
        if (selectFilter === "all") filter = { active: { eq: null } }
      }
      if (searchParam.length !== 0) {
        filter = { name: { wildcard: `${searchParam}*` } }
      }
      if (searchParam.length !== 0 && selectFilter) {
        if (selectFilter === "active") filter = { active: { eq: true }, name: { wildcard: `${searchParam}*` } }
        if (selectFilter === "inactive") filter = { active: { eq: false }, name: { wildcard: `${searchParam}*` } }
      }
      const res = await API.graphql<GraphQLQuery<SearchProductCategoriesQuery>>({
        query: searchProductCategories,
        variables: { limit, from, filter: filter }
      })
      res.data?.searchProductCategories?.items.forEach((item: ProductCategory) => {
        if (item?.createdAt) {
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      setCategories(res.data?.searchProductCategories?.items)
      setTotalCategories(res.data?.searchProductCategories?.total ?? 0)
      setIsLoading(false);
    } catch (error) {
      console.log("error:", error)
    }
  }

  useEffect(() => {
    getData(null)
  }, [])

  const getData = async (nextToken: string | null = null) => {
    let count = 0;
    do {
      const result: any = await numberOfCategories(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setCount(count);
  }
  const numberOfCategories = async (token: string | null) => {
    const res = await API.graphql<GraphQLQuery<SearchProductCategoriesQuery>>({
      query: searchProductCategories,
      variables: { limit: 1000, nextToken: token, }
    })
    return { count: res?.data?.searchProductCategories?.items?.length, nextToken: res?.data?.searchProductCategories?.nextToken };
  }
  async function fetchUser() {
    try {
      const cognito = await Auth.currentAuthenticatedUser();
      const res = await API.graphql<any>(
        graphqlOperation(searchUsers, {
          filter: { id: { eq: cognito.username } },
        })
      );
      console.log("USER DATA", res?.data?.searchUsers?.items[0].role);
      setRole(res?.data?.searchUsers?.items[0].role)
     
    }
    catch (e) {
      console.log(e)
    }
  }
  const handleRowClick = (categoryId: string) => {
    router.push(`/sub-categories/${categoryId}`);
  };

  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit)
    } else {
      setFrom(0)
    }
  }
  const nextPage = () => {
    if (from + limit < totalCategories) {
      setFrom(from + limit)
    }
  }
  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    try {
      const file = e.target.files?.[0];
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (file && file.size > maxSize) {
        setError("Image size should be less than 5MB")
        toast.error("Add an image less than 5MB")
        return;
      }
      const result = await Storage.put(
        Math.random().toString(36).substring(2, 15) +
        "." +
        file?.type.substring(file?.type.indexOf("/")).substring(1),
        file,
        {
          contentType: file?.type,
        }
      );
      const res = await Storage.get(result.key);
      setCategoryImage(res.substring(0, res.indexOf("?")));
      setError("")
    } catch (err) {
      console.error(err);
    }
  }
  async function handleFileEdit(e: React.ChangeEvent<HTMLInputElement>) {
    try {
      const file = e.target.files?.[0];
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (file && file.size > maxSize) {
        setError("Image size should be less than 5MB")
        toast.error("Add an image less than 5MB");
        return;
      }
      const result = await Storage.put(
        Math.random().toString(36).substring(2, 15) +
        "." +
        file?.type.substring(file?.type.indexOf("/")).substring(1),
        file,
        {
          contentType: file?.type,
        }
      );
      const res = await Storage.get(result.key);
      setEditCategoryImage(res.substring(0, res.indexOf("?")));
      setError("")
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong, Please try again!!")
    }
  }

  async function handleAddCategories(e: FormEvent,) {
    try {
      e.preventDefault();
      await API.graphql({
        query: createProductCategory,
        variables: {
          input: {
            name: categoryName,
            image: categoryImage,
            productType: parentCategory,
            active: status,
          },
        },
      });
      toast.success("Category Added")
      setCategoryName("");
      setCategoryImage("");
      setParentCategory("");
    } catch (error: any) {
      console.log("ERROR", error);
      toast.error("Something went wrong, Please try again!!")
    }
  }

  async function handleEditCategory(e: FormEvent, catId: string) {
    try {
      e.preventDefault();
      await API.graphql({
        query: updateProductCategory,
        variables: {
          input: {
            id: catId,
            name: editCategoryName,
          },
        },
      });
      setEditCategoryName("");
      toast.success("Successfully Edited Category");
    } catch (error: any) {
      console.log("ERROR", error);
      toast.error("Something went wrong, Please try again!!");
    }
  }

  async function handleStatus(catId: string, status: boolean) {
    try {
      const categoryResponse = await API.graphql<any>({
        query: updateProductCategory,
        variables: {
          input: {
            id: catId,
            active: !status
          },
        },
      });
      const categoryData = categoryResponse.data.updateProductCategory
      const categoryStatus = categoryResponse.data.updateProductCategory.active
      const subcategoryIds = categoryData.productSubCategories.items.map(
        (subcategory: any) => subcategory.id
      );
      const productIds = categoryData.products.items.map(
        (product: any) => product.id
      );
      // Creating an array of promises to update subcategories
      const subcategoryPromises = subcategoryIds.map((subcategoryId: string) =>
        API.graphql({
          query: updateProductSubCategory,
          variables: {
            input: {
              id: subcategoryId,
              active: categoryStatus,
            },
          },
        })
      );

      // Creating an array of promises to update products
      const productPromises = productIds.map((productId: string) =>
        API.graphql({
          query: updateProduct,
          variables: {
            input: {
              id: productId,
              active: categoryStatus,
            },
          },
        })
      );

      //Executing  all subcategory and product updates
      await Promise.all([...subcategoryPromises, ...productPromises]);
    } catch (error: any) {
      console.log("ERROR", error);
    }
  }
  async function handleAddCategoryClose() {
    setCategoryName("");
    setCategoryImage("");
    setParentCategory("");
    setStatus(true);
  }
  async function handleEditCategoryClose() {
    setEditCategoryName("");
    setEditCategoryImage("");
  }
    const column = role!=="VIEWER"?['Image', 'Category Name', 'Products', 'Subcategories', 'Parent', 'Registered On', "Status","Action"]:['Image', 'Category Name', 'Products', 'Subcategories', 'Parent', 'Registered On', "Status"];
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
                
               {
                 role!=="VIEWER" &&
                <button type='button' data-bs-toggle="modal" data-bs-target="#categoryModal" className={`btn btn-primary`}>
                  Add Categories
                </button>
                }

                {/* MODAL */}
                <div className="modal fade" id="categoryModal" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                  <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5 className="modal-title" id="exampleModalCenterTitle">Add Category</h5>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" onClick={handleAddCategoryClose}>
                        </button>
                      </div>
                      <form onSubmit={handleAddCategories}>
                        <div className="modal-body">
                          <div className="row">
                            <div className="col-lg-12 col-12">
                              <h4 className="mb-5 h5">Category Image</h4>
                              <div className="mb-4 d-flex">
                                <div className="position-relative">
                                  <img className="image  icon-shape icon-xxxl bg-light rounded-4" src={categoryImage} alt="Image" />
                                  <div className="file-upload position-absolute end-0 top-0 mt-n2 me-n1">
                                    <input type="file" className="file-input "onChange={handleFileSelect} required />
                                    <span className="icon-shape icon-sm rounded-circle bg-white">
                                      <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-pencil-fill text-muted" viewBox="0 0 16 16">
                                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                                      </svg>
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <i className='text-danger'>{error}</i>
                              <h4 className="mb-4 h5 mt-5">Category Information</h4>
                              <div className="row">
                                <div className="mb-3 col-lg-6">
                                  <label className="form-label">Category Name</label>
                                  <input type="text" className="form-control" placeholder="Category Name" value={categoryName} required onChange={(e) => setCategoryName(e.target.value)} />
                                </div>
                                <div className="mb-3 col-lg-6">
                                  <label className="form-label">Parent Category</label>
                                  <select className="form-select" value={parentCategory}
                                    onChange={(e) => setParentCategory(e.target.value)} >
                                    <option value="AGRICULTURE">AGRICULTURE</option>
                                    <option value="COMMODITY">COMMODITIES</option>
                                  </select>
                                </div>
                                <div>
                                </div>
                                {/* input */}
                                <div className="mb-3 col-lg-12 ">
                                  <label className="form-label" id="productSKU">Status</label><br />
                                  <div className="form-check form-check-inline">
                                    <input className="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio1" defaultValue="option1" defaultChecked value="Active"
                                      checked={status === true}
                                      onChange={() => setStatus(true)} />
                                    <label className="form-check-label" htmlFor="inlineRadio1">Active</label>
                                  </div>
                                  {/* input */}
                                  <div className="form-check form-check-inline">
                                    <input className="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio2" defaultValue="option2" value="Inactive"
                                      checked={status === false}
                                      onChange={() => setStatus(false)}
                                    />
                                    <label className="form-check-label" htmlFor="inlineRadio2">Inactive</label>
                                  </div>
                                  {/* input */}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="modal-footer">
                          <button type="button" className="btn btn-danger" data-bs-dismiss="modal" onClick={handleAddCategoryClose}>Close</button>
                          <button type="submit" className="btn btn-success">Save changes</button>
                        </div>
                      </form>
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
            <TableHeader statusOptions={options} searchPlaceholder='Search Categories ' onChange={(e) => { setSearchParam(e.target.value) }} handleChange={(e: any) => setSelectFilter(e.target.value)} />
            {isLoading ?
              (
                <div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
                  <div className="spinner-border primary" role="status">
                  </div>
                </div>
              ) : (<div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-centered table-hover text-nowrap table-borderless mb-0">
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
                        categories?.map((data) => (
                          <tr key={data?.id} onClick={() => handleRowClick(data?.id)} className="cursor-pointer">
                            <td>
                              <img src={data?.image} className="icon-shape icon-md" />
                            </td>
                            <td>{data.name}</td>
                            <td>{data?.products?.items?.length}</td>
                            <td>{data?.productSubCategories?.items.length}</td>
                            <td>{data?.productType}</td>
                            <td>{data?.createdAt}</td>
                            <td onClick={(e) => e.stopPropagation()}><div className="form-check form-switch">
                              <input className="form-check-input cursor-pointer" type="checkbox" role="switch" id="flexSwitchCheckDefault " disabled={role==="VIEWER"} defaultChecked={data?.active == true} onChange={() => handleStatus(data?.id, data?.active)} />
                            </div>
                            </td>
                            { role!=="VIEWER"?
                            (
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
                                <form onSubmit={(e) => handleEditCategory(e, data?.id)}>
                                  <div className="modal fade" id={data.id} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                    <div className="modal-dialog modal-dialog-centered" role="document">
                                      <div className="modal-content">
                                        <div className="modal-header">
                                          <h5 className="modal-title" id="exampleModalCenterTitle">{` Edit ${data.name}`}</h5>
                                          <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" onClick={handleEditCategoryClose}>
                                          </button>
                                        </div>
                                        <div className="modal-body">
                                          <div className="row">
                                            <div className="col-lg-12 col-12">
                                              <div className="mb-4 d-flex">
                                                <div className="position-relative">
                                                  <img className="image  icon-shape icon-xxxl bg-light rounded-4" src={editCategoryImage || data?.image} alt="Image" />
                                                  <div className="file-upload position-absolute end-0 top-0 mt-n2 me-n1">
                                                    <input type="file" className="file-input " onChange={handleFileEdit} />
                                                    <span className="icon-shape icon-sm rounded-circle bg-white">
                                                      <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-pencil-fill text-muted" viewBox="0 0 16 16">
                                                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                                                      </svg>
                                                    </span>
                                                  </div>
                                                </div>
                                              </div>
                                              <i className='text-danger'>{error}</i>
                                              <div className="row">
                                                <div className="mb-3 col-lg-12">
                                                  <label className="form-label">Category Name</label>
                                                  <input type="text" className="form-control" placeholder="Category Name" value={editCategoryName} required onChange={(e) => setEditCategoryName(e.target.value)} />
                                                </div>
                                                <div>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                        <div className="modal-footer">
                                          <button type="button" className="btn btn-danger" data-bs-dismiss="modal" onClick={handleEditCategoryClose}>Close</button>
                                          <button type="submit" className="btn btn-success">Update Changes</button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </form>
                              </div>
                            </td>
                            ):
                            (<></>)
}
                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>)

            }
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
              <span>Showing {from + 1} to {from + limit} of {count} entries</span>
              <nav className="mt-2 mt-md-0">
                <ul className="pagination mb-0 ">
                  <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                  <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalCategories ? "disabled" : ""}`}><a className="text-light">Next</a></li>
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
