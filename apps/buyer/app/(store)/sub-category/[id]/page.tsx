/* eslint-disable react/no-unescaped-entities */
'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import Link from 'next/link';
import { TOP_RANKING_PRODUCT_BY_SUB_CATEGORY } from '../../../../graphql/queries';
import { TableHeader } from '../../../../components/table-header/TableHeader';
import { ProductCard1 } from '../../../../components/cards/product-card-1';
import { useRouter } from 'next/navigation';
import Loader from '../../../../components/Loader';

export default function TopRanking(props: any) {
  const id = props?.params?.id;
  const router = useRouter();
  const { data, loading } = useQuery(TOP_RANKING_PRODUCT_BY_SUB_CATEGORY, {
    variables: {
      subCategoryId: id,
    },
  });

  // const listTopRankings = data?.topRankingProductsBySubCategory?.data;

  return (
    <>
      <div
        className={`container-fluid custom-tab-container ${
          !props?.limit && 'my-4'
        } px-7`}
      >
        <div className="top-banner-sub-category">
          <h1 className='top-banner-sub-category-title'>Industrial Machinery</h1>
          <h5 className='top-banner-sub-category-title1'>Discover new and trending products</h5>
        </div>
        <div className="d-flex align-items-center w-100">
          <div className="container p-0 m-0 max-width-none">
            <div className="row p-0 m-0 justify-content-end">
              <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                <form
                  className="d-flex justify-content-end"
                  role="search"
                  // onSubmit={handleFormSubmit}
                >
                  <input
                    className="form-control max-width-none"
                    type="search"
                    placeholder="Search"
                    aria-label="Search"
                    // onChange={handleOnChange}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* {!props?.limit && <h3 className="mb-4 text-start">Top Rankings</h3>} */}
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          {loading ? (
            <Loader />
          ) : (
            <div className="row p-0">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item: any) => {
                return (
                  <ProductCard1
                    subCategory={true}
                    key={item.key}
                    item={{
                      image:
                        'https://img.freepik.com/free-photo/photo-automobile-production-line-welding-car-body-modern-car-assembly-plant-auto-industry_645730-133.jpg',
                    }}
                    limit={5}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
