'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import React, { useState } from 'react';
import CloseIcon from '../../../assets/Close.png';
import { toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { Storage } from 'aws-amplify';
import 'react-datepicker/dist/react-datepicker.css';

const createProductFeedback = /* GraphQL */ `
  mutation CreateProductFeedback(
    $input: CreateProductFeedbackInput!
    $condition: ModelProductFeedbackConditionInput
  ) {
    createProductFeedback(input: $input, condition: $condition) {
      id
      productId
      buyerUserId
      comment
      isVerified
      rating
      media
      createdAt
      updatedAt
      productFeedbackSellerId
      __typename
    }
  }
`;
interface AddReviewProps {
  userId?: string;
  productId: string;
  openModal: any;
  SetOpenModel: any;
}
const AddReview: React.FC<AddReviewProps> = ({
  productId,
  userId,
  openModal,
  SetOpenModel,
}) => {
  const [rating, setRating] = useState<any>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [comments, setComments] = useState<string>('');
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
      if (e.target.files[0].size > 10485760) {
        toast.error('The file is too large.');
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
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    SetOpenModel(false);
    setRating(null);
    setComments('');

    const data = {
      buyerUserId: userId,
      productId: productId,
      comment: comments,
      rating: rating,
    };

    await API.graphql<GraphQLQuery<any>>({
      query: createProductFeedback,
      variables: { input: data },
    });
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
                Product Review
              </h5>
            </div>
            <div className="modal-body m-body">
              <Formik
                initialValues={{
                  name: '',
                  quantity: '',
                  details: ``,
                  unit: '',
                  reg_certificate: [],
                }}
                enableReinitialize
                onSubmit={(values) => {
                  toast.success('Review Added Successfully');
                  SetOpenModel(true);
                }}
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
                        Rate Product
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
                        rows={6}
                        required
                        value={comments}
                        onChange={(e: any) => setComments(e.target.value)}
                      />
                    </div>
                    <div className="mb-3 mt-2">
                      <label
                        htmlFor="textarea-input "
                        className="form-label-custom"
                      >
                        Attachement
                      </label>
                      <label
                        htmlFor={'idx_reg'}
                        className="bg-white d-block w-100 cursor-pointer"
                      >
                        <p className="text-danger font-size-14">
                          Max File Size: 10MB, Types Supported: jpg, jpeg, png,
                          pdf, docx, doc
                        </p>
                      </label>
                      <div>
                        <div className="d-flex gap-2 cursor-pointer flex-wrap">
                          <input
                            id={'idx_reg'}
                            type="file"
                            disabled={isLoading}
                            style={{ display: 'none' }}
                            accept=".png, .jpeg,.pdf, .jpg, .docx, .doc "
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
                      >
                        Submit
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
