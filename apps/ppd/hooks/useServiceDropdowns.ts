import { useQuery } from '@apollo/client';
import { useMemo } from 'react';
import {
  GET_PPD_SERVICE_ORDER_SIZE_RANGES,
  GET_PPD_SERVICE_MARKET_GEOGRAPHIES,
  GET_PPD_SERVICE_PRODUCT_TYPES,
} from '../graphql/queries/index';

export type DropdownOption = {
  id: string;
  name: string;
  displayOrder: number;
  isActive: boolean;
};

export type ServiceDropdowns = {
  orderSizes: DropdownOption[];
  marketGeographies: DropdownOption[];
  productTypes: DropdownOption[];
  loading: boolean;
  error?: Error;
};

/**
 * Custom hook to fetch service dropdown data
 * Fetches order size ranges, market geographies, and product types from GraphQL
 * Memoizes results to avoid unnecessary re-fetches
 * Returns data sorted by displayOrder with only active items
 */
export const useServiceDropdowns = (): ServiceDropdowns => {
  const { data: orderSizesData, loading: orderSizesLoading, error: orderSizesError } = useQuery(
    GET_PPD_SERVICE_ORDER_SIZE_RANGES
  );
  const { data: geographiesData, loading: geographiesLoading, error: geographiesError } = useQuery(
    GET_PPD_SERVICE_MARKET_GEOGRAPHIES
  );
  const { data: productTypesData, loading: productTypesLoading, error: productTypesError } = useQuery(
    GET_PPD_SERVICE_PRODUCT_TYPES
  );

  const result = useMemo(() => {
    const orderSizes = orderSizesData?.getPpdServiceOrderSizeRanges?.items?.filter(
      (item: DropdownOption) => item.isActive
    ) || [];
    const marketGeographies = geographiesData?.getPpdServiceMarketGeographies?.items?.filter(
      (item: DropdownOption) => item.isActive
    ) || [];
    const productTypes = productTypesData?.getPpdServiceProductTypes?.items?.filter(
      (item: DropdownOption) => item.isActive
    ) || [];

    return {
      orderSizes: orderSizes.sort((a: DropdownOption, b: DropdownOption) => a.displayOrder - b.displayOrder),
      marketGeographies: marketGeographies.sort(
        (a: DropdownOption, b: DropdownOption) => a.displayOrder - b.displayOrder
      ),
      productTypes: productTypes.sort((a: DropdownOption, b: DropdownOption) => a.displayOrder - b.displayOrder),
      loading: orderSizesLoading || geographiesLoading || productTypesLoading,
      error: orderSizesError || geographiesError || productTypesError,
    };
  }, [
    orderSizesData,
    geographiesData,
    productTypesData,
    orderSizesLoading,
    geographiesLoading,
    productTypesLoading,
    orderSizesError,
    geographiesError,
    productTypesError,
  ]);

  return result;
};
