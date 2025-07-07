'use client';
import { useMutation, useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import { useEffect, useState } from 'react';
// api
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { CREATE_DIRECT_PAYMENT } from 'apps/seller/graphql/mutation/direct-bank';

const useRfq = () => {
  const payxRefreshToken = Cookies.get('payxRefreshToken') as string;

  // userID of seller
  const [currentSellerID, setCurrentSellerID] = useState<any>(null);

  // api - DBT payment
  const [createPaymentAction] = useMutation(CREATE_DIRECT_PAYMENT);

  // api - get seller details
  const { data: SellerDetail } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSellerID,
    },
    skip: !currentSellerID,
  });

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setCurrentSellerID(getToken);
    }
  }, []);

  return {
    payxRefreshToken,
    SellerDetail,
    currentSellerID,
    createPaymentAction,
  };
};

export default useRfq;
