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
  const itemsPerPage = 4;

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

  const groupedReviews: Array<[any | null, any | null]> = [];
  for (let i = 0; i < currentReviews.length; i += 2) {
    groupedReviews.push([currentReviews[i] ?? null, currentReviews[i + 1] ?? null]);
  }

  const renderReviewCell = (item: any | null) => {
    if (!item) return <div />;

    return (
      <div className="d-flex gap-3">
        <img
          src={
            item?.buyer?.image || 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
          }
          className="rounded-circle"
          style={{ width: 48, height: 48, objectFit: 'cover' }}
          alt="buyer avatar"
        />

        <div className="flex-grow-1">
          <div className="d-flex justify-content-between align-items-start gap-3">
            <div>
              <div className="fw-semibold">{item?.buyerName}</div>
              <div className="small text-muted">
                {moment(item?.createdAt)?.format('LL')}
              </div>
            </div>

            <span className="star">
              <Star rating={item?.rating || 0} maxRating={5} allowHalf />
            </span>
          </div>

          <div className="mt-2 small text-muted">
            PO ID:{' '}
            <a
              className="text-success text-decoration-none fw-semibold"
              href={`/app/order-history/${item?.orderId}?poType=Main`}
            >
              {item?.orderId}
            </a>
          </div>

          <div className="mt-1 text-break fw-semibold">{item?.comment}</div>

          {item?.media?.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mt-3">
              {item?.media?.map((mediaItem: any) => (
                <img
                  key={mediaItem?.id || mediaItem?.url}
                  src={mediaItem?.url}
                  className="rounded border"
                  style={{ width: 52, height: 52, objectFit: 'cover' }}
                  alt={mediaItem?.name || 'review media'}
                  loading="lazy"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="table-responsive border rounded">
        <table className="table table-bordered mb-0">
          <thead>
            <tr>
              <th className="fw-bold py-3 px-4">Reviews</th>
              <th className="text-end py-3 px-4">
                <span className="d-inline-flex align-items-center gap-2">
                  <span className=" fw-normal">Average Rating</span>
                  <span className="star">
                    <Star rating={averageRating || 0} maxRating={5} allowHalf />
                  </span>
                </span>
              </th>
            </tr>
          </thead>

          <tbody>
            {currentReviews?.length > 0 ? (
              groupedReviews.map(([left, right], rowIndex) => (
                <tr key={rowIndex}>
                  <td className="p-4 align-top" style={{ width: '50%' }}>
                    {renderReviewCell(left)}
                  </td>
                  <td className="p-4 align-top" style={{ width: '50%' }}>
                    {renderReviewCell(right)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="text-center py-5" colSpan={2}>
                  <p className="text-muted mb-0">No reviews yet</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
  );
};

export default Reviews;
