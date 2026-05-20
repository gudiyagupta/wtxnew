'use client';
import { useLazyQuery, useMutation } from '@apollo/client';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { Storage } from 'aws-amplify';
import 'react-datepicker/dist/react-datepicker.css';
import CloseIcon from '../../../assets/Close.png';
import {
  ADD_REVIEW,
  LIST_RATING_QUESTIONS_BY_ROLE,
} from '../../../graphql/queries/new-rfq/new-rfq';
import * as yup from 'yup';
const validationSchema = yup.object().shape({
  description: yup.string().max(500, 'Comment must be at most 500 characters'),
  reg_certificate: yup.array(),
});

interface AddReviewProps {
  userId?: string;
  productId: string;
  openModal: any;
  SetOpenModel: any;
  OrderID: any;
  PoType: any;
  revieweeId?: string;
}
const AddReview: React.FC<AddReviewProps> = ({
  SetOpenModel,
  OrderID,
  PoType,
  revieweeId,
}) => {
  const [addReview] = useMutation(ADD_REVIEW);
  const [listRatingQuestionsByRole] = useLazyQuery(LIST_RATING_QUESTIONS_BY_ROLE);
  const [rating, setRating] = useState<any>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleStarClick = (selectedRating: number) => {
    setRating(selectedRating);
  };

  const renderStars = () => {
    const maxRating = 5;
    const stars = [];

    for (let i = 1; i <= maxRating; i++) {
      stars.push(
        rating >= i ? (
          <i
            className={`bi bi-star-fill rating_star_fill me-2 cursor-pointer`}
            key={i}
            onClick={() => handleStarClick(i)}
          />
        ) : (
          <i
            className={`bi bi-star-fill rating_star me-2 cursor-pointer`}
            key={i}
            onClick={() => handleStarClick(i)}
          />
        )
      );
    }

    return stars;
  };

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      if (e.target.files[0].size === 0) {
        toast.error('File is empty.');
        return;
      }
      if (values.reg_certificate.length >= 6) {
        toast.error('You can only upload up to 6 attachments.');
        return;
      }

      if (e.target.files[0].size > 10485760) {
        toast.error('The file is too large.');
        return;
      }
      if (
        e.target.files[0].type === 'application/pdf' ||
        e.target.files[0].type === 'application/msword'
      ) {
        toast.error('File type not supported');
        return;
      }
      if (e.target.files[0].type === 'video/mp4') {
        toast.error('File type not supported');
        return;
      }

      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(values?.reg_certificate);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        // newState[idx].medias.pop()
        newState.push(temp);

        toast.success('Uploaded');

        setFieldValue('reg_certificate', newState);
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };
  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const target =
        PoType === 'Seller' ? 'Seller' : PoType === 'Transx' ? 'Transx' : 'Ppd';
      const reviewType =
        PoType === 'Seller' ? 'Product' : PoType === 'Transx' ? 'Delivery' : 'Order';

      if (!revieweeId) {
        toast.error('Unable to submit review right now.');
        setLoading(false);
        return;
      }

      const orderFlow =
        PoType === 'Ppd' ? 'BSPG' : PoType === 'Transx' ? 'B2B' : 'BSG';

      const toRole =
        target === 'Transx' ? 'GoX' : target === 'Ppd' ? 'PPD' : target;

      const { data: questionsData } = await listRatingQuestionsByRole({
        variables: {
          input: {
            fromRole: 'Buyer',
            orderFlow,
            toRole,
          },
        },
        fetchPolicy: 'network-only',
      });

      const questionRatings = (questionsData?.listRatingQuestionsByRole?.items || [])
        .filter((item: any) => item?.id && item?.isActive !== false)
        .sort((a: any, b: any) => (a?.sequence || 0) - (b?.sequence || 0))
        .map((item: any) => ({
          questionId: item.id,
          rating,
        }));

      if (!questionRatings.length) {
        toast.error('Unable to load review questions right now.');
        setLoading(false);
        return;
      }

      const body = {
        reviewMedia: values?.reg_certificate?.length
          ? values.reg_certificate.map((file: any) => ({
              fileType: file?.type || null,
              fileUrl: file?.url || null,
            }))
          : null,
        comment: values?.description?.trim() ? values.description.trim() : null,
        orderId: OrderID,
        questionRatings,
        reviewType,
        revieweeId,
        target,
      };

      const { data } = await addReview({
        variables: {
          input: body,
        },
      });
      if (data?.addReview?.success) {
        SetOpenModel(false);
        setRating(null);
        toast.success('Review Added Successfully');
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        SetOpenModel(false);
        setRating(null);
        toast.error(data?.addReview?.message);
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <div>
      <div
        className="modal show d-block bg-black"
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div className="modal-content position-relative">
            <div className="position-absolute p-abs">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={() => SetOpenModel(false)}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                {PoType === 'Seller'
                  ? 'Product Review'
                  : PoType === 'Transx'
                  ? 'Delivery Review'
                  : 'Order Review'}
              </h5>
            </div>
            <div className="modal-body m-body">
              <Formik
                initialValues={{
                  description: '',
                  reg_certificate: [],
                }}
                validationSchema={validationSchema}
                enableReinitialize
                onSubmit={(values) => {
                  if (!rating) {
                    toast.error('Rating is required');
                    return;
                  }
                  handleSubmit(values);
                }}
                // onSubmit={(values) => {
                //   handleSubmit(values);
                // }}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleSubmit,
                  setFieldValue,
                  /* and other goodies */
                }) => (
                  <form onSubmit={handleSubmit}>
                    <div>
                      <label
                        htmlFor="validationTextarea"
                        className="form-label"
                      >
                        {PoType === 'Seller'
                          ? 'Rate Product'
                          : PoType === 'Transx'
                          ? 'Rate Delivery'
                          : 'Rate Order'}

                        <span className="form-label-required"> *</span>
                      </label>
                      <div>{renderStars()}</div>
                    </div>

                    <div className="mt-3">
                      <label
                        htmlFor="validationTextarea"
                        className="form-label"
                      >
                        Description
                      </label>
                      <textarea
                        className="form-control"
                        id="validationTextarea"
                        placeholder=""
                        name="description"
                        rows={6}
                        value={values.description}
                        onChange={handleChange}
                      />
                      {errors.description &&
                        touched.description &&
                        errors.description && (
                          <p className="text-danger">{errors?.description}</p>
                        )}
                    </div>
                    <div className="mb-3 mt-2">
                      <label
                        htmlFor="textarea-input "
                        className="form-label-custom"
                      >
                        Attachment
                      </label>
                      <p className="text-danger font-size-14">
                        Max File Size: 10MB, Types Supported: jpg, jpeg, png.
                      </p>
                      <label
                        htmlFor={'idx_reg'}
                        className="bg-white d-block w-100 cursor-pointer"
                      ></label>
                      <div>
                        <div className="d-flex gap-2 cursor-pointer flex-wrap">
                          <input
                            id={'idx_reg'}
                            type="file"
                            disabled={isLoading}
                            style={{ display: 'none' }}
                            accept=".png, .jpeg, .jpg,"
                            onChange={(e) =>
                              handleUploadDocx(e, values, setFieldValue)
                            }
                          />
                          <>
                            <label
                              htmlFor={'idx_reg'}
                              className="bg-white d-flex justify-content-center align-items-center attach-label"
                            >
                              <strong>
                                <i className="fs-5 bi bi-upload" />{' '}
                              </strong>
                            </label>
                            <label
                              htmlFor={'idx_reg'}
                              style={{ cursor: 'pointer' }}
                              className="bg-white d-block w-100"
                            >
                              <p className="upload-text ms-2">Upload</p>
                            </label>
                          </>
                          {values?.reg_certificate?.map(
                            (media: any, i: any) => (
                              <div key={i} className="mb-6">
                                {media?.type === 'image' ? (
                                  <div className="position-relative ">
                                    <a href={media?.url} target="_blank">
                                      <img
                                        alt="docx"
                                        src={media?.url}
                                        height={100}
                                        width={100}
                                        style={{
                                          cursor: 'pointer',
                                          objectFit: 'cover',
                                          borderRadius: 7,
                                        }}
                                      />
                                    </a>
                                    <i
                                      className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer"
                                      onClick={() => {
                                        const updatedMedias =
                                          values?.reg_certificate?.filter(
                                            (item: any, ind: any) => ind !== i
                                          );
                                        setFieldValue(
                                          'reg_certificate',
                                          updatedMedias
                                        );
                                      }}
                                    ></i>
                                  </div>
                                ) : (
                                  <div className="position-relative ">
                                    <a href={media?.url} target="_blank">
                                      <img
                                        alt="docx"
                                        src={
                                          'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                        }
                                        height={100}
                                        width={100}
                                        style={{
                                          cursor: 'pointer',
                                          objectFit: 'contain',
                                          borderRadius: 7,
                                        }}
                                      />
                                    </a>
                                    <i
                                      className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                      onClick={() => {
                                        const updatedMedias =
                                          values?.reg_certificate?.filter(
                                            (item: any, ind: any) => ind !== i
                                          );
                                        setFieldValue(
                                          'reg_certificate',
                                          updatedMedias
                                        );
                                      }}
                                    ></i>
                                  </div>
                                )}
                              </div>
                            )
                          )}
                        </div>
                        {errors.reg_certificate &&
                          touched.reg_certificate &&
                          errors.reg_certificate && (
                            <p className="text-danger">
                              {errors?.reg_certificate}
                            </p>
                          )}
                      </div>
                    </div>

                    <div className=" mt-3">
                      <button
                        type="submit"
                        className="btn-internal-5 w-100 mb-8"
                        data-dismiss="modal"
                        disabled={loading}
                      >
                        {!loading ? (
                          'Submit'
                        ) : (
                          <>
                            <span
                              className="spinner-border spinner-border-sm loader-btn"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            <span className="sr-only"> Loading...</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddReview;
