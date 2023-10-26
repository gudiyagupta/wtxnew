"use client"
/* eslint-disable*/

import Card from 'apps/buyer/components/card/card';
import Carousel from 'apps/buyer/components/carousel/carousel';
import Layout from 'apps/buyer/components/PublicLayout/PublicLayout';
import data from "../../../../data/product-categories.json";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { API } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { useParams } from 'next/navigation';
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
const getProductCategory = /* GraphQL */ `query GetProductCategory($id: ID!) {
  getProductCategory(id: $id) {
    id
    name
    products {
      items {
        name
        rating
        tierPrice
        unitPrice
        listPrice
        image
        id
      }
    }
    __typename
  }
}
`
interface CardData {
  id: number;
  imageUrl: string;
  category?: string;
  title: string;
  rating?: number;
  price?: number;
  originalPrice?: number;
  discount?: string;
  badgeText?: string;
}

const cardsData: CardData[] = [
  {
    id: 1,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-1.jpg",
    category: "Snack & Munchies",
    title: "Haldiram's Sev Bhujia",
    rating: 4.5,
    price: 18,
    originalPrice: 24,
    badgeText: "Sale"
  },
  {
    id: 2,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-2.jpg",
    category: "Bakery & Biscuits",
    title: "NutriChoice Digestive",
    rating: 4.5,
    price: 24,
    originalPrice: 35,
    discount: "30%"
  },
  {
    id: 3,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-3.jpg",
    category: "Bakery & Biscuits",
    title: "Cadbury 5 Star Chocolate",
    rating: 5,
    price: 32,
    originalPrice: 35,
  },
  {
    id: 4,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-4.jpg",
    category: "Snack & Munchies",
    title: "Onion Flavour Potato",
    rating: 3.5,
    price: 3,
    originalPrice: 5,
    badgeText: "Hot"
  },
  {
    id: 5,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-5.jpg",
    category: "Instant Food",
    title: "Salted Instant Popcorn",
    rating: 4.5,
    price: 13,
    originalPrice: 18,
  },
  {
    id: 6,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-6.jpg",
    category: "Dairy, Bread & Eggs",
    title: "Blueberry Greek Yogurt",
    rating: 4.5,
    price: 18,
    originalPrice: 24,
    badgeText: "Sale",
    discount: "25%"
  },
  {
    id: 7,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-8.jpg",
    category: "Instant Food",
    title: "Kellogg's Original Cereals",
    rating: 4,
    price: 32,
    originalPrice: 35,
  },
  {
    id: 8,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-9.jpg",
    category: "Snack & Munchies",
    title: "Slurrp Millet Chocolate",
    rating: 4.5,
    price: 3,
    originalPrice: 5,
  },
  {
    id: 9,
    imageUrl: "https://freshcart.codescandy.com/assets/images/products/product-img-10.jpg",
    category: "Dairy, Bread & Eggs",
    title: "Amul Butter - 500 g",
    rating: 3.5,
    price: 13,
    originalPrice: 18,
  },
];

function Id() {
  const [categorieslist, setCategoriesList] = useState<any>();
  const [category, setCategory] = useState<any>();
  const [products, setProducts] = useState<any>();
  const param = useParams();
  const Id =param.id
  
  useEffect(() => {
    fetchCategories()
  }, [])
  useEffect(() => {
    fetchProduct()
  }, [])
  const fetchCategories = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<any>>({
        query: searchProductCategories,
      })
      setCategoriesList(res?.data?.searchProductCategories.items)
    } catch (error) {
      console.log("error:", error)
    }
  }
  const fetchProduct = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<any>>({
        query: getProductCategory,
        variables: { id: Id }
      })
      console.log("PROD CAT res------->>>>>>>>>>", res?.data?.getProductCategory?.products?.items)
      setCategory(res?.data?.getProductCategory)
      setProducts(res?.data?.getProductCategory?.products?.items)
    } catch (error) {
      console.log("error", error)
    }
  }
  return (
    <Layout>
    <div className=" mt-8 mb-lg-14 mb-8">
        <div className="container">
          <div className="row gx-10">
            <aside className="col-lg-3 col-md-4 mb-6 mb-md-0">
              <div className="offcanvas offcanvas-start offcanvas-collapse w-md-50 " tabIndex={-1} id="offcanvasCategory" aria-labelledby="offcanvasCategoryLabel">
                <div className="offcanvas-header d-lg-none">
                  <h5 className="offcanvas-title" id="offcanvasCategoryLabel">Filter</h5>
                  <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close" />
                </div>
                <div className="offcanvas-body ps-lg-2 pt-lg-0">
                  <div className="mb-8">
                    <h5 className="mb-3">Categories</h5>
                    <ul className="nav nav-category" id="categoryCollapseMenu">
                      {categorieslist?.map((data:any) =>
                      (
                        <li className="nav-item border-bottom w-100 "><Link href={`/app/categories/${categorieslist?.id}`} className="nav-link collapsed text-primary" data-bs-toggle="collapse" data-bs-target={`#${data?.id}`} aria-expanded="false" aria-controls="categoryFlushOne">{data?.name}<i className="feather-icon icon-chevron-right" /></Link>
                          {
                            data?.productSubCategories?.items?.map((sub:any) =>
                            (
                              <div id={data?.id} className="accordion-collapse collapse" data-bs-parent="#categoryCollapseMenu" style={{}}>
                                <div>
                                  <ul className="nav flex-column ms-3">
                                    <li className="nav-item text-primary"><Link href="/product-subcategories" className="nav-link text-primary">{sub?.name}</Link></li>
                                  </ul>
                                </div>
                              </div>
                            ))
                          }
                        </li>
                      ))
                      }
                    </ul>
                  </div>
                  <div className="mb-8 position-relative">
                    <div className="position-absolute p-5 py-8">
                      <h3 className="mb-0">Fresh Fruits </h3>
                      <p>Get Upto 25% Off</p>
                      <a href="#" className="btn btn-dark">Shop Now<i className="feather-icon icon-arrow-right ms-1" /></a>
                    </div>
                    {/* Banner Content */}
                    {/* Banner Image */}
                    {/* img */}<img src="https://freshcart.codescandy.com/assets/images/banner/assortment-citrus-fruits.png" className="img-fluid rounded " />
                    {/* Banner Image */}
                  </div>
                </div>
              </div>
            </aside>
            <section className="col-lg-9 col-md-12">
              <Carousel />
              <div className="card mb-4 bg-light border-0">
                <div className=" card-body p-9">
                  <h2 className="mb-0 fs-1">{category?.name}</h2>
                </div>
              </div>
              <div className="d-lg-flex justify-content-between align-items-center">
                <div className="mb-3 mb-lg-0">
                  <p className="mb-0"> <span className="text-dark">{products?.length} </span> Products found </p>
                </div>
                <div className="d-md-flex justify-content-between align-items-center">
                  <div className="d-flex mt-2 mt-lg-0">
                    <div className="me-2 flex-grow-1">
                      <select className="form-select">
                        <option selected>Show: 50</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={30}>30</option>
                      </select></div>
                    <div>
                      <select className="form-select">
                        <option selected>Sort by: Featured</option>
                        <option value="Low to High">Price: Low to High</option>
                        <option value="High to Low"> Price: High to Low</option>
                        <option value="Release Date"> Release Date</option>
                        <option value="Avg. Rating"> Avg. Rating</option>
                      </select></div>
                  </div>
                </div>
              </div>
              <div className="row g-4 row-cols-xl-4 row-cols-lg-3 row-cols-2 row-cols-md-2 mt-2">
                {products?.map((data:any, index:any) => (
                  <Card
                    key={index}
                    imageUrl={data?.image}
                    title={data?.name}
                    price={data?.listPrice}
                    originalPrice={data?.unitPrice}
                    rating={data?.rating}
                    id={data?.id}
                  />
                ))}

              </div>
              {/* <div className="row mt-8">
                <div className="col">
                  <nav>
                    <ul className="pagination">
                      <li className="page-item disabled">
                        <a className="page-link  mx-1 " href="#" aria-label="Previous">
                          <i className="feather-icon icon-chevron-left" />
                        </a>
                      </li>
                      <li className="page-item "><a className="page-link  mx-1 active" href="#">1</a></li>
                      <li className="page-item"><a className="page-link mx-1 text-body" href="#">2</a></li>
                      <li className="page-item"><a className="page-link mx-1 text-body" href="#">...</a></li>
                      <li className="page-item"><a className="page-link mx-1 text-body" href="#">12</a></li>
                      <li className="page-item">
                        <a className="page-link mx-1 text-body" href="#" aria-label="Next">
                          <i className="feather-icon icon-chevron-right" />
                        </a>
                      </li>
                    </ul>
                  </nav>
                </div>
              </div> */}
            </section>
          </div>
        </div>
      </div>

    </Layout>
    
  );
}

export default Id;
