/* eslint-disable react/no-unescaped-entities */
'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import Link from 'next/link';
import { SEARCH_PRODUCTS } from '../../../graphql/queries';
import Tabs from '../../../components/custom-tab/index';
import { TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';

export default function TopRanking(props: any) {
  const router = useRouter()
  const { data } = useQuery(SEARCH_PRODUCTS, {
    variables: {
      sort: { direction: 'asc', field: 'rating' },
    },
  });

  const listTopRankings = data?.searchProducts?.items;

  const [options, setOptions] = useState([
    {
      name: 'All',
      status: true,
    },
    {
      name: 'Agriculture',
      status: false,
    },
    {
      name: 'Foods & Beverage',
      status: false,
    },
    {
      name: 'Fabric & Textile Raw Material',
      status: false,
    },
    {
      name: 'Shoes & Accessories',
      status: false,
    },
    {
      name: 'Packaging & Printing',
      status: false,
    },
    {
      name: 'Metals & Alloys',
      status: false,
    },
    {
      name: 'Beauty',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  return (
    <>
      <div
        className={`container-fluid custom-tab-container ${
          !props?.limit && 'my-5'
        } px-7`}
      >
        <div className='overflow-hidden'>
          <Tabs options={options} updateState={updateOptions} />
        </div>
        <TableHeader
          searchPlaceholder="Search"
          // onChange={(e: any) => {
          //   setSearchParam(e.target.value);
          // }}
          // handleChange={(e: any) => setSelectFilter(e.target.value)}
        />

        {/* {!props?.limit && <h3 className="mb-4 text-start">Top Rankings</h3>} */}
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          <div className="row p-0">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9]
              ?.slice(0, !props?.limit ? 18 : props?.limit)
              .map((item: any) => {
                return (
                  <div
                    key={item}
                    className="col-xl-4 col-lg-6 col-md-6 col-12 p-0"
                  >
                    <div className="card card-3">
                      <div
                        className="d-flex justify-content-between"
                        style={{ height: '50px' }}
                      >
                        <p className="text-truncate card-3-label1">
                          Fresh Garlic
                        </p>
                        <img
                          src="/data/next.png"
                          onClick={() => router.push('/top-ranking/category')}
                          alt="Grocery Ecommerce Template"
                          className="arrowRight"
                        />
                      </div>
                      <div
                        className="container p-0"
                        style={{ height: '230px' }}
                      >
                        <div className="row w-100 h-100 m-0">
                          {[1, 2, 3].map((item: any, index: number) => (
                            <div
                              key={item}
                              className="col-4 p-1 h-100 cursor-pointer"
                            >
                              <img
                                src={
                                  index % 2 === 0
                                    ? 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-1nv9xxo0y5d.png'
                                    : 'https://wtx101702-prod.s3.amazonaws.com/public/1699176066169.png'
                                }
                                alt="Grocery Ecommerce Template"
                                className="card-3-image"
                              />
                              <div className="d-flex flex-column align-items-start mt-2">
                                <p className="text-truncate card-1-label1 w-100">
                                  Product Name
                                </p>
                                <p className="card-1-label">Price: $100.00</p>
                                <p className="" style={{ fontSize: '14px' }}>
                                  Min Order : 10 tons
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </>
  );
}
