'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client';

import { GET_REVIE_LIST } from 'apps/ppd/graphql/queries';
import Star from '../../../components/star/star';
import moment from 'moment';
import CustomPagination from '../../../components/pagination/customPagination';

type ReviewsProps = {
  averageRating?: number;
};

const Reviews = ({ averageRating }: ReviewsProps) => {
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 5;

  const { data } = useQuery(GET_REVIE_LIST, {
    variables: {
      skip: '0',
      limit: '100',
    },
    fetchPolicy: 'network-only',
  });
  const ReviewList = data?.getReviewsList?.data;

  // Calculate pagination
  const totalItems = ReviewList?.length || 0;
  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentReviews = ReviewList?.slice(startIndex, endIndex) || [];

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  return (
    <>
      <div className="">
        <h5 className="fw-bold">Reviews</h5>

        <span className="d-flex align-items-center my-3 pb-3">
          <span>Average Rating</span>
          <span className="star ps-4">
            <Star rating={averageRating || 0} maxRating={5} />
          </span>
        </span>

        <>
          {currentReviews?.length > 0 ? (
            <>
              {currentReviews.map((item: any) => (
                <div className="mb-8 p-3 border-top" key={item?.buyerId}>
                  <div className="d-flex">
                    <img
                      src={
                        item?.buyer?.image ||
                        'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                      }
                      className="rounded-circle avatar-lg"
                      alt="buyer avatar"
                    />
                    <div className="ms-5 mt-2">
                      <div className="d-flex">
                        <h6 className="mb-1">{item?.buyerName}</h6>
                        {/* <span className="ms-3">
                      <ReactCountryFlag
                        countryCode={item?.buyer?.address?.country}
                        svg
                      />
                    </span> */}
                      </div>
                      <p className="small">
                        <span className="text-muted">
                          {moment(item?.createdAt)?.format('LL')}
                        </span>
                      </p>
                      <div className="mt-2">
                        <p>
                          PO ID :
                          <span>
                            <a
                              href={`/app/order-history/${item?.orderId}?poType=Main`}
                            >
                              {item?.orderId}
                            </a>
                          </span>
                        </p>
                      </div>
                      <div className="mb-2">
                        <div className="star-rating">
                          <span className="star">
                            <Star rating={item?.rating} maxRating={5} />
                          </span>
                        </div>
                      </div>
                      <p className="text-break">{item?.comment}</p>
                      <div className="d-flex">
                        {item?.media?.map((item1: any, index: any) => (
                          <div
                            key={index}
                            className="d-flex align-items-center ms-2 cursor-pointer"
                          >
                            <img
                              src={item1?.url}
                              width={50}
                              height={50}
                              alt="media"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Pagination */}
              {totalItems > itemsPerPage && (
                <div className="mt-4">
                  <CustomPagination
                    totalItems={totalItems}
                    currentPage={currentPage}
                    pageSize={itemsPerPage}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-5">
              <p className="text-muted">No reviews yet</p>
            </div>
          )}
        </>
      </div>
    </>
  );
};

export default Reviews;
