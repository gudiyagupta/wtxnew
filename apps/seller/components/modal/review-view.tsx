import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import React, { useEffect, useState } from 'react';

import CloseIcon from '../../assets/Close.png';
import backButton from '../../assets/backButton.png';
import Star from '../../components/star/star';
import { GET_REVIEW_BY_PRODUCT_ID } from '../../graphql/queries/review';

const ReviewView = (props: any) => {
  const productId = props?.id;
  const [loading, setLoading] = useState<boolean>(false);
  const [productReviewList, setProductReviewList] = useState([]);

  const { data } = useQuery(GET_REVIEW_BY_PRODUCT_ID, {
    variables: {
      productId: productId,
    },
    skip: !productId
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
                <div className="modal-body overflow-auto mh600px">
                  <div className="container">
                    {productReviewList?.length > 0 ? (
                      <>
                        {productReviewList?.map((item: any, index: any) => {
                          return (
                            <>
                              <div className="row mb-3">
                                <div className="col-md-12 mt-3">
                                  <div className="review_details">
                                    <div className="row">
                                      <div className="col-md-9">
                                        <h6>{item?.productName}</h6>
                                        <div className="d-flex ">
                                          <p>
                                            By{' '}
                                            <span className="review_info">
                                              {item?.buyerName}
                                            </span>
                                          </p>
                                          <p className="mx-3">
                                            Order{' '}
                                            <span className="review_info">
                                              {item?.id}
                                            </span>
                                          </p>
                                          <div className="d-flex">
                                            <p>Rating </p>{' '}
                                            <Star
                                              // rating={data?.rating || 0}
                                              rating={item?.rating}
                                              maxRating={item?.rating}
                                            />
                                          </div>
                                        </div>
                                      </div>
                                      <div className="col-md-3">
                                        <p>
                                          Posted on{' '}
                                          {moment(item?.createdAt)
                                            .local()
                                            .format('D-MMM-YY, HH:mm')
                                            .toString()}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="row">
                                      <div className="col-md-12">
                                        <p>{item?.comment}</p>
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
