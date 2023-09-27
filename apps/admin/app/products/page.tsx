"use client"
/* eslint-disable */
import Layout from '../../components/layout/layout';
import Header from '../../../../libs/shared/ui/src/components/header/header';
import TableHeader from 'apps/admin/components/table-header/table-header';
import styles from './page.module.css';
import { useEffect, useState, FormEvent } from 'react';
import { API, Amplify, Auth, Storage,graphqlOperation } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import { GraphQLQuery } from '@aws-amplify/api';
import { useRouter } from "next/navigation";
import { toast } from 'react-toastify';
import moment from 'moment';
// QUERIES
const searchProducts = /* GraphQL */ `
  query SearchProducts(
    $filter: SearchableProductFilterInput
    $sort: [SearchableProductSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductAggregationInput]
  ) {
    searchProducts(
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
        image
        listPrice
        unitPrice
        tierPrice
        active
        verified
        createdAt
        updatedAt
        productCategory {
          name
        }
      }
      total
      nextToken
    }
  }
`;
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
         id
        productSubCategories {
          items {
            name
            id
          }
        }
      }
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
const updateProduct = /* GraphQL */ `
  mutation UpdateProduct(
    $input: UpdateProductInput!
    $condition: ModelProductConditionInput
  ) {
    updateProduct(input: $input, condition: $condition) {
      id
      name
      description
      image
      images
      documents
      listPrice
      unitPrice
      tierPrice
      unitType
      taxCategoryId
      attributes
      weight
      active
      verified
      taxExempt
      keywords
      leadTime
      rating
      stock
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
        createdAt
        updatedAt
        __typename
      }
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        createdAt
        updatedAt
        __typename
      }
      productSubCategoryId
      productSubCategory {
        id
        name
        image
        active
        productCategoryId
        createdAt
        updatedAt
        __typename
      }
      feedbacks {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
// MUTATIONS END
// INTERFACES

// PRODUCT INTERFACE
interface Product {
  id: string;
  name: string;
  image: string;
  listPrice: number;
  unitPrice: number;
  tierPrice: string | null;
  active: boolean;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
  productCategory: {
    name: string;
  };
}
interface SearchProductsQuery {
  searchProducts?: {
    items: Array<Product>,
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
// CATEGORIES INTERFACE
interface ProductSubcategory {
  name: string;
  id: string;
}

interface ProductCategory {
  name: string;
  id: string;
  productSubCategories: {
    items: ProductSubcategory[];
  };
}

interface SearchProductCategoriesQuery {
  searchProductCategories?: {
    items: ProductCategory[];
    total:number|null;
    nextToken?: string | null;
  } | null,
};



export interface ProductsProps { }

function Products(props: ProductsProps) {
  
  const options = ["All","Active","Inactive",]
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [totalProducts, setTotalProducts] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>();
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [editImage, setEditImage] = useState<string>();
  const [error, setError] = useState<string>();
  const [searchParam, setSearchParam] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState(null);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [count, setCount] = useState<number | null>(null);
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    Amplify.configure(awsExports);
    // fetchProducts()
  }, [])
  useEffect(() => {
    fetchProducts()
  }, [from, searchParam,selectFilter])
  useEffect(() => {
    Amplify.configure(awsExports);
    // fetchCategories()
  }, [])
  useEffect(() => {
    fetchCategories()
  }, [])
  useEffect(() => {
    getData(null)
  }, [])
  useEffect(() => {
    fetchUser();
  }, [])
  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      let filter = {}
      if(selectFilter){
        if(selectFilter === "active") filter = {active : {eq : true}}
        if(selectFilter === "inactive") filter = {active : {eq : false}}
        if(selectFilter === "all") filter = {active : {eq : null}}
      }
      if(searchParam.length !== 0){
        filter = {name: { wildcard: `${searchParam}*` }}
      }
      if(searchParam.length !==0 && selectFilter){
        if(selectFilter === "active") filter = {active : {eq : true},name: { wildcard: `${searchParam}*` }}
        if(selectFilter === "inactive") filter = {active : {eq : false},name: { wildcard: `${searchParam}*` }}
      }
      const res = await API.graphql<GraphQLQuery<SearchProductsQuery>>({
        query: searchProducts,
        variables: { limit, from, filter :filter }
      })
      res.data?.searchProducts?.items.forEach((item: Product) => {
        if (item?.createdAt) {
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      setProducts(res?.data?.searchProducts?.items ?? []);
      setTotalProducts(res?.data?.searchProducts?.total ?? 0);
      setIsLoading(false);
    } catch (error) {
      console.log("eror", error)
    }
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
  const getData = async (nextToken: string | null = null) => {
    let count = 0;
    do {
      const result: any = await numberOfProducts(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setCount(count);
  }
  const numberOfProducts = async (token: string | null) => {
    const res = await API.graphql<GraphQLQuery<SearchProductsQuery>>({
      query: searchProducts,
      variables: { limit: 1000, nextToken: token,  }
    })
    return { count: res?.data?.searchProducts?.items?.length, nextToken: res?.data?.searchProducts?.nextToken };
  }
  const fetchCategories = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<SearchProductCategoriesQuery>>({
        query: searchProductCategories,
      })
      setCategories(res?.data?.searchProductCategories?.items || [])
    } catch (error) {
      console.log("eror", error)
    }
  }
  const handleRowClick = (productID: string) => {
    router.push(`/products/${productID}`);
  };
  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit)
    } else {
      setFrom(0)
    }
  }
  const nextPage = () => {
    if (from + limit < totalProducts) {
      setFrom(from + limit)
    }
  }
  const handleCategoryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(event.target.value);
    setSelectedSubcategory(null);
  };
  const handleSubcategoryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSubcategory(event.target.value);
  };

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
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
      setEditImage(res.substring(0, res.indexOf("?")));
      setError("")
    } catch (err) {
      console.error(err);
    }
  }
  async function handleUpdateProduct(e: FormEvent, proID: string) {
    try {
      e.preventDefault();
      await API.graphql({
        query: updateProduct,
        variables: {
          input: {
            id: proID,
            productSubCategoryId: selectedSubcategory,
            productCategoryId: selectedCategory,
            image: editImage,
            active: true,
            verified: true,
          },
        },
      });
      toast.success("Sucessfully Edited Product ")
    } catch (error: any) {
      console.log("ERROR", error);
      toast.error("Something went wrong, Please try again!!");
    }
  }
  async function handleStatus(proId: string, status: boolean) {
    try {
      await API.graphql({
        query: updateProduct,
        variables: {
          input: {
            id: proId,
            active: !status
          },
        },
      });

    } catch (error: any) {
      console.log("ERROR", error);
    }
  }
  const column = role!=="VIEWER"?['Image', 'Product Name', 'Category', 'Price', 'Created At', 'Status', "Action"]:['Image', 'Product Name', 'Category', 'Price', 'Created At', 'Status']
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Products' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search Products By Name ' onChange={(e) => {setSearchParam(e.target.value)}} handleChange={(e:any)=>setSelectFilter(e.target.value)} />
              {
                isLoading ?
                  (
                    <div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
                      <div className="spinner-border primary" role="status">
                      </div>
                    </div>
                  )
                  :
                  (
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
                              products?.map((data: Product) => (
                                <tr key={data?.id} className="cursor-pointer" onClick={() => handleRowClick(data?.id)}>
                                  <td>
                                    <a href="#!"> <img src={data?.image} className="icon-shape icon-md" /></a>
                                  </td>
                                  <td><a href="#" className="text-reset">{data?.name}</a></td>
                                  <td>{data?.productCategory?.name}</td>
                                  <td>${data?.listPrice}
                                  </td>
                                  <td>{data?.createdAt}</td>
                                  <td onClick={(e) => e.stopPropagation()}>
                                    <div className="form-check form-switch">
                                      <input className="form-check-input cursor-pointer" type="checkbox" disabled={role==="VIEWER"} role="switch" id="flexSwitchCheckDefault " defaultChecked={data?.active == true} onChange={() => handleStatus(data?.id, data?.active)} />
                                    </div>
                                  </td>
                                  { role!=="VIEWER"&&
                                  <td><div className="dropdown" onClick={(e) => e.stopPropagation()}>
                                    <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                      <i className="feather-icon icon-more-vertical fs-5" />
                                    </a>
                                    <ul className="dropdown-menu" >
                                      <li><button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${data.id}`}><i className="bi bi-pencil me-3" />Edit</button></li>
                                    </ul>
                                    {/* EDIT PRODUCT MODAL*/}
                                    <div className="modal fade" id={data?.id} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                                      <div className="modal-dialog modal-dialog-centered" role="document">
                                        <div className="modal-content">
                                          <div className="modal-header">
                                            <h5 className="modal-title" id="exampleModalCenterTitle">{` Edit ${data?.name}`}</h5>
                                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close">
                                            </button>
                                          </div>
                                          <form onSubmit={(e) => handleUpdateProduct(e, data?.id)}>
                                            <div className="modal-body">
                                              <div className="row">
                                                <div className="col-lg-12 col-12">
                                                  <h4 className="mb-5 h5">Product Image</h4>
                                                  <div className="mb-4 d-flex">
                                                    <div className="position-relative">
                                                      <img className="image  icon-shape icon-xxxl bg-light rounded-4" src={editImage || data?.image} alt="Image" />
                                                      <div className="file-upload position-absolute end-0 top-0 mt-n2 me-n1">
                                                        <input type="file" className="file-input " onChange={handleFileSelect} />
                                                        <span className="icon-shape icon-sm rounded-circle bg-white">
                                                          <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-pencil-fill text-muted" viewBox="0 0 16 16">
                                                            <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                                                          </svg>
                                                        </span>
                                                      </div>
                                                    </div>
                                                  </div>
                                                  <h4 className="mb-4 h5 mt-5">Product Information</h4>
                                                  <label className='mb-2'>Change Category</label>
                                                  <select className="form-select form-select-sm" aria-label=".form-select-sm example" onChange={handleCategoryChange} value={selectedCategory || ''}>
                                                    <option value="">Select a category</option>
                                                    {
                                                      categories.map((category: ProductCategory) =>
                                                      (
                                                        <option key={category?.id} value={category?.id}>{category.name}</option>
                                                      ))
                                                    }
                                                  </select>
                                                  <label className='mb-2 mt-4'>Change Subcategory</label>
                                                  <select className="form-select form-select-sm" aria-label=".form-select-sm example" onChange={handleSubcategoryChange} value={selectedSubcategory || ''}>
                                                    <option value="">Select Subcategory</option>
                                                    {categories
                                                      .find((category: ProductCategory) => category.id === selectedCategory)
                                                      ?.productSubCategories.items.map((subcategory: ProductSubcategory) => (
                                                        <option key={subcategory.id} value={subcategory.id}>
                                                          {subcategory.name}
                                                        </option>
                                                      ))}
                                                  </select>
                                                </div>
                                              </div>
                                            </div>

                                            <div className='d-flex justify-content-center gap-2 m-3'>
                                              <button type="button" className="btn btn-danger" data-bs-dismiss="modal">Close</button>
                                              <button type="submit" className="btn btn-success">Update</button>
                                            </div>
                                          </form>
                                        </div>
                                      </div>
                                    </div>
                                  </div></td>
}
                                </tr>
                              ))
                            }
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
              }

              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing {from + 1} to {from + limit} of {count} entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li onClick={prevPage} className={`page-item primary ${from - limit < 0 ? "disabled" : ""}`}><a className="page-link">Previous</a></li>
                    <li onClick={nextPage} className={`page-item primary ${from + limit > totalProducts ? "disabled" : ""}`}><a className="page-link">Next</a></li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Products;