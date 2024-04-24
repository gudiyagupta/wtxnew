'use client';

import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import DatePicker from 'react-datepicker';
import moment from 'moment';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import datepickerImage from '../../../../../assets/datepicker.png';
import { GET_PRODUCTS } from '../../../../../graphql/queries';
import Counter from '../../../../../components/cartCounter/cartCounter';

const initialState = {
  quantity: 1,
  details: '',
  date: '',
};

const RequestForQuotation = (props: any) => {
  const id = props?.params?.id;

  const { data } = useQuery(GET_PRODUCTS, {
    variables: { getProductId: id },
  });
  const product = data ? data.getProduct.data : {};

  const router = useRouter();
  const [values, setValues] = useState<any>(initialState);
  const [errors, setErrors] = useState<any>({});

  const handleChange = async (e: any) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // let currentBuyerId = JSON.parse(window.localStorage.getItem("buyer") || '');
        // setBuyerId(currentBuyerId?.buyerId)
      } else {
        console.log('not avaialable');
      }
    } catch (error) {
      console.log(error);
    }
  }, []);

  const handleSubmit = async (e: any) => {
    // setLoading(true);
    const validationErrors: any = {};

    e.preventDefault();

    if (!values.quantity) {
      setErrors({ quantity: 'Quantity is Required' });
      return;
    }

    if (!values.details || values.details.trim() === '') {
      validationErrors.details = 'Details are Required';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const { quantity, details } = values;
    const detailsData = {
      details: details,
    };

    const { sellerId, id: productId } = product;

    const data = {
      quantity: quantity,
      details: JSON.stringify(detailsData),
      // buyerId: buyerID,
      productId: productId,
      sellerId: sellerId,
      status: 'PENDING',
    };

    try {
      await API.graphql<GraphQLQuery<any>>({
        query: createQuote,
        variables: { input: data },
      });
      // setLoading(false);
    } catch (error) {
      console.log(error);
    }

    toast.success('Quatation Sent!');
    setValues(initialState);
    setErrors({});
    // handleClose();
  };

  const handleSuccess = (e:any) => {
    e.preventDefault();
    toast.success("Raised the request for Quotation to the Seller.")
    router.push(`/product/${id}`)
  }

  return (
    <div className={`container-fluid custom-tab-container px-0 px-lg-7 py-5`}>
      <div className="container p-0 m-0 max-width-none">
        <div className="row p-0 m-0">
          <div className="col-lg-12 col-md-12 col-12 pl-2 p-lg-0 d-flex align-items-center">
            <img
              src="/data/backButton.png"
              alt="back"
              className="back-button1 cursor-pointer"
              onClick={() => router.back()}
            />
            <h2 className="m-0 p-0 ms-2">Raise Request for Quotation</h2>
          </div>
        </div>
      </div>
      <div className="p-5">
        <form onClick={handleSuccess}>
          <div className="mt-5">
            <h3 className="rfq-title">Product Details</h3>
            <p className="rfq-title1">
              Specify your purchase details and let the supplier know your
              requirements.
            </p>
            <p className="rfq-title2">Qingdado Yokid Food Co. Ltd</p>
          </div>
          <div className="row">
            <div className="col-12 col-md-2">
              <img
                src={
                  product?.image ||
                  'https://www.shutterstock.com/image-photo/red-whole-sliced-onion-isolated-260nw-1684863088.jpg'
                }
                alt={product?.name}
                className="img-fluid rfq-image"
              />
            </div>
            <div className="col-12 col-md-10">
              <h6>{product?.name || 'Fresh Red Onion'}</h6>
              <p>MOQ: 10 Metric Tons</p>
              <div className="counter-container">
                <h6 className="d-flex m-0 me-5 rfq-title3">
                  USD 350.00 <p className="rfq-title1 m-0">/ Metric Ton</p>
                </h6>
                <Counter ProductID={product?.id} />
                <h6 className="d-flex m-0 ms-5 me-5 rfq-title3">USD 4500.00</h6>
              </div>
            </div>
          </div>
          <div className="mb-3 mt-3">
            <label htmlFor="textarea-input" className="form-label">
              Additional notes to seller
            </label>
            <textarea
              name="details"
              className="form-control"
              id="textarea-input"
              rows={5}
              placeholder="Enter Description"
              value={values.details}
              onChange={handleChange}
            />
            {/* <span className="text-danger">{errors && errors?.details}</span> */}
          </div>
          <div className="container w-100 p-0 m-0">
            <div className="row w-100 p-0 m-0">
              <div className="col-12 col-sm-5 m-0 p-0">
                <div className="mb-3">
                  <label className="form-label" htmlFor="textInput">
                    Expected Ready for Pickup (Days)
                  </label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    min={0}
                    className="form-control"
                    placeholder="Quantity"
                    value={values.quantity}
                    onChange={handleChange}
                  />
                  {/* <span className="text-danger">
                  {errors && errors?.quantity}
                </span> */}
                </div>
                <div className="mb-3 add-vehicle">
                  <label className="form-label" htmlFor="email">
                    <span className="form-label">RFQ Expiry Date</span>
                  </label>
                  <div className="w-100">
                    <label className="w-100">
                      <DatePicker
                        showIcon
                        // minDate=}
                        name="reg_date"
                        icon={
                          <img
                            src={datepickerImage.src}
                            alt="datepicker"
                            className="cursor-pointer"
                          />
                        }
                        value={values.date ? moment(values.date).format('l') : values.date}
                        onChange={(e) => {
                          setValues({ ...values, date: e });
                        }}
                      />
                    </label>
                  </div>
                  {/* {errors.reg_date && touched.reg_date && errors.reg_date && (
                <p className="text-danger">{errors?.reg_date}</p>
              )} */}
                </div>
              </div>
            </div>
          </div>
          <div className="text-center mt-5">
            <button
              type="submit"
              className="btn btn-dark mb-2 w-100 w-md-50 w-lg-50 w-xl-25"
            >
              Raise Request for Quotation to Seller
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestForQuotation;

const createQuote = /* GraphQL */ `
  mutation CreateQuote(
    $input: CreateQuoteInput!
    $condition: ModelQuoteConditionInput
  ) {
    createQuote(input: $input, condition: $condition) {
      id
      productId
      product {
        id
        code
        name
        description
        image
        images
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        taxCategoryId
        attributes
        weight
        active
        verified
        taxExempt
        keywords
        leadTime
        rating
        stock
        sellerId
        productCategoryId
        productSubCategoryId
        createdAt
        updatedAt
        __typename
      }
      buyerId
      buyer {
        id
        buyerType
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
        __typename
      }
      sellerId
      seller {
        id
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        rating
        bank
        age
        gender
        details
        productDetails
        industryId
        businessId
        createdAt
        updatedAt
        __typename
      }
      quantity
      amount
      media
      details
      status
      createdAt
      updatedAt
      __typename
    }
  }
`;
