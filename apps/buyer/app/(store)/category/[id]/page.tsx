"use client"

import { Spinner } from '@wtx/shared/ui';
import algoliasearch from 'algoliasearch';
import Layout from 'apps/buyer/components/layout/layout';
import { ProductCard } from 'apps/buyer/components/product-card/product-card';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

const algolia = algoliasearch("3F1EKTQZV9", "d53537a2c2ad07b694530cf08f59dc9b");

function Id() {

  const param = useParams();

  const [spinner, showSpinner] = useState<any>(true);
  const [subCategories, setSubCategories] = useState<any>();
  const [category, setCategory] = useState<any>();
  const [products, setProducts] = useState<any>();

  useEffect(() => {
    algolia.initIndex('product-category')
      .findObject((item: any) => item.id == param.id)
      .then((obj: any) => setCategory(obj.object))

    algolia.initIndex('product-subcategory').search('', {
      'filters': `productCategoryId:${param.id}`,
      'hitsPerPage': 100,
      'page': 0
    }).then(({ hits }) => setSubCategories(hits));

    algolia.initIndex('product').search('', {
      'filters': `productCategoryId:${param.id}`,
      'hitsPerPage': 100,
      'page': 0
    }).then(({ hits }) => {
      setProducts(hits)
      showSpinner(false);
    });
  }, []);

  return (
    <Layout>
      <div className="mt-8 mb-lg-14 mb-8">
        <div className="container-fluid">
          <Spinner show={spinner}>
            <div className="row gx-10 px-3">

              <aside className="col-xl-2 col-lg-3 col-md-4 mb-6 mb-md-0">
                <div className="offcanvas offcanvas-start offcanvas-collapse w-md-50 " tabIndex={-1} id="offcanvasCategory" aria-labelledby="offcanvasCategoryLabel">
                  <div className="offcanvas-header d-lg-none">
                    <h5 className="offcanvas-title" id="offcanvasCategoryLabel">Filter</h5>
                    <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close" />
                  </div>
                  <div className="offcanvas-body ps-lg-2 pt-lg-0">
                    <div className="mb-8">
                      <ul className="nav nav-category" id="categoryCollapseMenu">
                        {
                          subCategories?.map((subCategory: any) =>
                          (
                            <li className="nav-item border-bottom w-100 ">
                              <a href={`/sub-category/${subCategory?.id}`} className="nav-link collapsed text-primary">
                                {subCategory?.name} <i className="feather-icon icon-chevron-right" />
                              </a>
                            </li>
                          ))
                        }
                      </ul>
                    </div>
                  </div>
                </div>
              </aside>

              <section className="col-xl-10 col-lg-9 col-md-12">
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

                <div className="row g-4 row-cols-xl-5 row-cols-md-3 row-cols-2 mt-2">
                  {console.log('products', products)}
                  {
                    products?.map((product: any, index: any) => (
                      <ProductCard product={product} />
                    ))
                  }
                </div>
              </section>

            </div>
          </Spinner>
        </div>
      </div>
    </Layout>
  );
}

export default Id;