import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import React, { useEffect, useState } from 'react';

import CloseIcon from '../../assets/Close.png';
import backButton from '../../assets/backButton.png';
import Star from '../../components/star/star';
import { GET_REVIEW_BY_PRODUCT_ID } from '../../graphql/queries/review';
import { formatDate } from 'apps/seller/utils/functions';

const ReviewView = (props: any) => {
  const productId = props?.id;
  const [loading, setLoading] = useState<boolean>(false);
  const [productReviewList, setProductReviewList] = useState([]);

  const { data } = useQuery(GET_REVIEW_BY_PRODUCT_ID, {
    variables: {
      productId: productId,
    },
    skip: !productId,
  });

  useEffect(() => {
    if (data) {
      fetchReviewList();
    }
  }, [data]);

  const fetchReviewList = () => {
    try {
      setLoading(true);
      if (data) {
        setProductReviewList(data?.getSellerRatingsAndReviewsForProduct?.data);
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };
  console.log('productReviewList', productReviewList);
  return (
    <Spinner show={loading}>
      <div>
        <div
          className="modal show d-block"
          style={{ background: ' #00000080' }}
          id="reviewViewModal"
          role="dialog"
          aria-labelledby="exampleModalCenterTitle"
          aria-hidden="true"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content position-relative">
              <div className="position-absolute close_icon">
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={props.onClose}
                />
              </div>
              <div className="modal_header_review mt-6">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center mx-1">
                    <img
                      src={backButton.src}
                      alt="close"
                      className="cursor-pointer back-icon"
                      onClick={props.onClose}
                    />
                    <p className="ml-2 mb-0">Back</p>
                  </div>
                  <h6 className="text-center mb-0" id="exampleModalLongTitle">
                    Product Review
                  </h6>
                  <div></div> {/* This empty div is for spacing */}
                </div>
              </div>

              <>
                <div className="modal-body overflow-auto mh600px custom_scrollbar">
                  <div className="container">
                    {productReviewList?.length > 0 ? (
                      <>
                        {productReviewList?.map((item: any, index: any) => {
                          return (
                            <>
                              <div className="row mb-3">
                                <div className="col-md-12 mt-3">
                                  <div
                                    className={`${
                                      productReviewList.length - 1 === index
                                        ? ''
                                        : 'review_details'
                                    }`}
                                  >
                                    <div className="row">
                                      <div className="">
                                        <h6>{item?.productName}</h6>

                                        <div className="">
                                          {/* review comment */}
                                          <div className="">
                                            <div className="">
                                              <p className="overflow_break_word">
                                                {item?.comment}
                                              </p>
                                            </div>
                                          </div>
                                        </div>

                                        {/* review images */}
                                        <div className="d-flex gap-2 overflow-auto col-12 mt-2 mb-3">
                                          {item?.media?.length > 0 &&
                                            item?.media?.map((item: any) =>
                                              item?.type === 'image' ? (
                                                <img
                                                  key={item?.id}
                                                  src={item?.url}
                                                  alt={
                                                    item?.name || 'review_img'
                                                  }
                                                  height={100}
                                                />
                                              ) : null
                                            )}
                                        </div>
                                        <div className="d-flex ">
                                          <p>
                                            By:
                                            <span className="ms-1">
                                              {item?.buyerName}
                                            </span>
                                          </p>
                                          <p className="mx-3">
                                            Order ID:{' '}
                                            <span
                                              className="ms-1 review_info cursor-pointer"
                                              onClick={() => {
                                                window.location.href =
                                                  `/app/order/${item?.orderId}`;
                                              }}
                                            >
                                              {item?.orderId}
                                            </span>
                                          </p>
                                          <div className="d-flex">
                                            <p>Rating </p>{' '}
                                            <Star
                                              rating={item?.rating}
                                              maxRating={5}
                                            />
                                          </div>
                                        </div>

                                        {/* date */}
                                        <div>
                                          <p>
                                            Posted On:{' '}
                                            {formatDate(item?.createdAt)}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </>
                          );
                        })}
                      </>
                    ) : (
                      <>
                        <div className="d-flex align-items-center justify-content-center py-10">
                          <p className="f-16">No Data To Display</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
};

export default ReviewView;
