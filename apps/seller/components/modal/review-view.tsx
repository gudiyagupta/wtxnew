import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import backButton from '../../assets/backButton.png';
import { useRouter } from 'next/navigation';
import Star from '../../components/star/star';
import { useQuery } from '@apollo/client';
import { GET_REVIEW_BY_PRODUCT_ID } from '../../graphql/queries/review';

interface reviewProp {
  productName: string;
  rating: string;
}
const ReviewView = (props: any) => {
  const router = useRouter();
  const productId = props?.id;
  const [loading, setLoading] = useState<boolean>(false);
  const [productReviewList, setProductReviewList] = useState<reviewProp>();
  console.log(productId, 'productId');

  const { data } = useQuery(GET_REVIEW_BY_PRODUCT_ID, {
    variables: {
      productId: productId,
    },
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
        setProductReviewList(data?.getReviewsByProductId?.data[0]);
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };
  console.log(data, 'data of the product list');

  return (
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
                  {productReviewList?.productName}
                </h6>
                <div></div> {/* This empty div is for spacing */}
              </div>
            </div>
            {loading ? (
              <div
                className="d-flex justify-content-center align-items-lg-center"
                style={{ height: '30rem' }}
              >
                <div className="spinner-border primary" role="status"></div>
              </div>
            ) : (
              <>
                <div className="modal-body">
                  <div className="container">
                    <div className="row mb-3">
                      <div className="col-md-12 mt-3 ">
                        {/* changes are pendig from the backend implement it one done from the backend */}
                        {/* {productReviewList?.length > 0 ? (
                          <div className="review_details">
                            <div className="row">
                              <div className="col-md-8">
                                <div className="d-flex  flex-column flex-md-row">
                                  <p>
                                    By{' '}
                                    <span className="review_info">
                                      Buyer Name
                                    </span>
                                  </p>
                                  <p className="mx-md-3 mt-2 mt-md-0">
                                    Order{' '}
                                    <span className="review_info">
                                      Order ID
                                    </span>
                                  </p>
                                  <div className="d-flex mt-2 mt-md-0">
                                    <p>Rating </p>{' '}
                                    <Star
                                      // rating={data?.rating || 0}
                                      rating={3}
                                      maxRating={5}
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="col-md-4">
                                <p>Posted on 11th April, 2024</p>
                              </div>
                            </div>
                            <div className="row">
                              <div className="col-md-12">
                                <p>
                                  lorem ipsum dolor sit amet, consectetur
                                  adipisicing elit, sed do eiusmod tempor
                                  incididunt ut labore et dolore magna aliqua.
                                  Ut enim ad minim veniam, quis nostrud
                                  exercitation ullamco laboris nisi ut aliquip
                                  ex ea commodo consequat. Duis aute irure dolor
                                  in reprehenderit in voluptate velit
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-3">
                            <h3 className="m-0 text-muted py-4">
                              <i className="fa fa-warning me-2" />
                              No Review Found
                            </h3>
                          </div>
                        )} */}
                      </div>
                      <div className="col-md-12 mt-3">
                        <div className="review_details">
                          <div className="row">
                            <div className="col-md-8">
                              <div className="d-flex ">
                                <p>
                                  By{' '}
                                  <span className="review_info">
                                    Buyer Name
                                  </span>
                                </p>
                                <p className="mx-3">
                                  Order{' '}
                                  <span className="review_info">Order ID</span>
                                </p>
                                <div className="d-flex">
                                  <p>Rating </p>{' '}
                                  <Star
                                    // rating={data?.rating || 0}
                                    rating={3}
                                    maxRating={5}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="col-md-4">
                              <p>Posted on 11th April, 2024</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-12">
                              <p>
                                lorem ipsum dolor sit amet, consectetur
                                adipisicing elit, sed do eiusmod tempor
                                incididunt ut labore et dolore magna aliqua. Ut
                                enim ad minim veniam, quis nostrud exercitation
                                ullamco laboris nisi ut aliquip ex ea commodo
                                consequat. Duis aute irure dolor in
                                reprehenderit in voluptate velit
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-12 mt-3">
                        <div className="review_details">
                          <div className="row">
                            <div className="col-md-8">
                              <div className="d-flex ">
                                <p>
                                  By{' '}
                                  <span className="review_info">
                                    Buyer Name
                                  </span>
                                </p>
                                <p className="mx-3">
                                  Order{' '}
                                  <span className="review_info">Order ID</span>
                                </p>
                                <div className="d-flex">
                                  <p>Rating </p>{' '}
                                  <Star
                                    // rating={data?.rating || 0}
                                    rating={3}
                                    maxRating={5}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="col-md-4">
                              <p>Posted on 11th April, 2024</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-12">
                              <p>
                                lorem ipsum dolor sit amet, consectetur
                                adipisicing elit, sed do eiusmod tempor
                                incididunt ut labore et dolore magna aliqua. Ut
                                enim ad minim veniam, quis nostrud exercitation
                                ullamco laboris nisi ut aliquip ex ea commodo
                                consequat. Duis aute irure dolor in
                                reprehenderit in voluptate velit
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-12 mt-3">
                        <div className="review_details">
                          <div className="row">
                            <div className="col-md-8">
                              <div className="d-flex ">
                                <p>
                                  By{' '}
                                  <span className="review_info">
                                    Buyer Name
                                  </span>
                                </p>
                                <p className="mx-3">
                                  Order{' '}
                                  <span className="review_info">Order ID</span>
                                </p>
                                <div className="d-flex">
                                  <p>Rating </p>{' '}
                                  <Star
                                    // rating={data?.rating || 0}
                                    rating={3}
                                    maxRating={5}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="col-md-4">
                              <p>Posted on 11th April, 2024</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-12">
                              <p>
                                lorem ipsum dolor sit amet, consectetur
                                adipisicing elit, sed do eiusmod tempor
                                incididunt ut labore et dolore magna aliqua. Ut
                                enim ad minim veniam, quis nostrud exercitation
                                ullamco laboris nisi ut aliquip ex ea commodo
                                consequat. Duis aute irure dolor in
                                reprehenderit in voluptate velit
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>{' '}
                      <div className="col-md-12 mt-3">
                        <div className="review_details">
                          <div className="row">
                            <div className="col-md-8">
                              <div className="d-flex ">
                                <p>
                                  By{' '}
                                  <span className="review_info">
                                    Buyer Name
                                  </span>
                                </p>
                                <p className="mx-3">
                                  Order{' '}
                                  <span className="review_info">Order ID</span>
                                </p>
                                <div className="d-flex">
                                  <p>Rating </p>{' '}
                                  <Star
                                    // rating={data?.rating || 0}
                                    rating={3}
                                    maxRating={5}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="col-md-4">
                              <p>Posted on 11th April, 2024</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-12">
                              <p>
                                lorem ipsum dolor sit amet, consectetur
                                adipisicing elit, sed do eiusmod tempor
                                incididunt ut labore et dolore magna aliqua. Ut
                                enim ad minim veniam, quis nostrud exercitation
                                ullamco laboris nisi ut aliquip ex ea commodo
                                consequat. Duis aute irure dolor in
                                reprehenderit in voluptate velit
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewView;
