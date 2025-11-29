import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';

import {
  GET_TOTAL_COST,
  OPEN_RFQ_SEND_QUOTE_FORM,
  ONGOING_RFQ_UPDATE,
} from 'apps/seller/graphql/mutation/rfq';
import { GET_OPEN_RFQ_LIST } from 'apps/seller/graphql/queries/rfq';
import {
  GET_FARM_DETAILS,
  GET_PRODUCT_CATEGORY,
  GET_PRODUCT_DETAILS,
  GET_PRODUCT_SUB_CATEGORIES,
  GET_PRODUCTS,
} from 'apps/seller/graphql/queries/product';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';

const useOpenRfqQuote = () => {
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [productId, setProductId] = useState('');

  // send quote - open RFQ
  const [sendForm, { loading: sendFormLoading }] =
    useMutation(OPEN_RFQ_SEND_QUOTE_FORM);

  // update quote - ongoing RFQ
  const [updateOngoingQuote] = useMutation(ONGOING_RFQ_UPDATE);

  // get total cost
  const [getTotalCost] = useMutation(GET_TOTAL_COST);

  // GetProductsBySellerId
  const { data: getProductData } = useQuery(GET_PRODUCTS, {
    variables: {
      sellerId: currentSeller,
      filter: {
        status: 'active',
      },
    },
    skip: !currentSeller,
  });

  const productListData = getProductData?.getProductsBySellerId?.data;

  // GetProductDetailsById
  const { data: productDetailData, loading: productDetailDataLoading } =
    useQuery(GET_PRODUCT_DETAILS, {
      variables: {
        sellerId: currentSeller,
        productId: productId,
      },
      skip: !currentSeller || !productId,
    });

  // category
  const { data: categoryData } = useQuery(GET_PRODUCT_CATEGORY, {
    variables: {
      sellerId: currentSeller,
      productId: productId,
    },
    skip: !currentSeller || !productId,
  });

  // sub category
  const { data: subCategoryData } = useQuery(GET_PRODUCT_SUB_CATEGORIES, {
    variables: {
      sellerId: currentSeller,
      productId: productId,
    },
    skip: !currentSeller || !productId,
  });

  // farmdata
  const { data: _farmData } = useQuery(GET_FARM_DETAILS, {
    variables: {
      sellerId: currentSeller,
      productId: productId,
    },
    skip: !currentSeller,
  });

  // fetch plaid details
  const { data: bankListData } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });

  return {
    currentSeller,
    setcurrentSeller,
    sendForm,
    updateOngoingQuote,
    getTotalCost,
    productListData,
    productId,
    setProductId,
    productDetailData,
    productDetailDataLoading,
    categoryData,
    subCategoryData,
    _farmData,
    bankListData,
    sendFormLoading
  };
};

export default useOpenRfqQuote;
