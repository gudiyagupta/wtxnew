import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';

import { OPEN_RFQ_SEND_QUOTE_FORM } from 'apps/seller/graphql/mutation/rfq';
import { GET_OPEN_RFQ_LIST } from 'apps/seller/graphql/queries/rfq';
import {
  GET_FARM_DETAILS,
  GET_PRODUCT_CATEGORY,
  GET_PRODUCT_DETAILS,
  GET_PRODUCT_SUB_CATEGORIES,
  GET_PRODUCTS,
} from 'apps/seller/graphql/queries/product';

const useOpenRfqQuote = () => {
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [productId, setProductId] = useState('');

  // open rfq list
  const { data: openRfqList } = useQuery(GET_OPEN_RFQ_LIST, {
    variables: {
      filter: {},
    },
  });

  // send quote 
  const [sendForm] = useMutation(OPEN_RFQ_SEND_QUOTE_FORM);

  // GetProductsBySellerId
  const { data: getProductData } = useQuery(GET_PRODUCTS, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
  });

  const productListData = getProductData?.getProductsBySellerId?.data;

  // GetProductDetailsById
  const { data: productDetailData, loading: productDetailDataLoading } = useQuery(
    GET_PRODUCT_DETAILS,
    {
      variables: {
        sellerId: currentSeller,
        productId: productId,
      },
      skip: !currentSeller || !productId,
    }
  );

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


  return {
    currentSeller,
    setcurrentSeller,
    openRfqList,
    sendForm,
    productListData,
    productId,
    setProductId,
    productDetailData,
    productDetailDataLoading,
    categoryData,
    subCategoryData,
    _farmData,
  };
};

export default useOpenRfqQuote;
