'use client';
import { useMemo } from 'react';
// custom
import {
  ELASTIC_USER_NAME,
  ELASTIC_USER_PASSWORD,
} from 'apps/buyer/constants/env';
import { OptionType, statusType } from './interface';
import Cookies from 'js-cookie';

const useRfq = () => {
  const buyerID = useMemo(() => {
    return typeof window !== 'undefined'
      ? Cookies.get('userId')
      : null;
  }, []);

  const elasticToken = useMemo(() => {
    return Buffer.from(
      `${ELASTIC_USER_NAME}:${ELASTIC_USER_PASSWORD}`,
      'utf8'
    ).toString('base64');
  }, []);

  const elasticConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Basic ${elasticToken}`,
        'Content-Type': 'application/json',
      },
    }),
    [elasticToken]
  );

  const postedOnOptions = [
    { value: 'today', label: 'Today' },
    { value: 'this_week', label: 'This Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'custom', label: 'Custom' },
  ];

  const options: OptionType[] = [
    { value: 'NEW_TO_OLD', label: 'Latest To Oldest' },
    { value: 'OLD_TO_NEW', label: 'Oldest To Latest' },
  ];

  const typeOptions: OptionType[] = [
    { value: 'Open', label: 'Open RFQ' },
    { value: 'Invited', label: 'Invited RFQ' },
  ];

  const statusOptions: statusType[] = [
    { value: true, label: 'Active' },
    { value: false, label: 'Expired' },
  ];

  const updateTypeOptions: OptionType[] = [
    { value: 'New_Quote_Received', label: 'New Quotes Received' },
    { value: 'Quote_Updated', label: 'Quote Updated' },
  ];

  const getCreatedFor = (tabType: string): string => {
    switch (tabType) {
      case 'Seller':
        return 'Seller';
      case 'PPD':
        return 'PPD';
      case 'TransX':
        return 'Transx';
      default:
        return tabType;
    }
  };

  const formatQuantity = (quantity: number, unit: string) => {
    return quantity && unit ? `${quantity} ${unit}` : 'N/A';
  };

  return {
    buyerID,
    elasticConfig,
    postedOnOptions,
    options,
    typeOptions,
    statusOptions,
    updateTypeOptions,
    getCreatedFor,
    formatQuantity,
  };
};

export default useRfq;
