import { useLazyQuery } from '@apollo/client';
import { useCallback } from 'react';
import { GET_ALL_RFQS_LIST } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';

export interface GetAllRFQsInput {
  buyerId: string;
  createdFor?: string[];
  sort?: 'NEW_TO_OLD' | 'OLD_TO_NEW';
  status?: string[];
  size?: number;
  from?: number;
  search?: string | null;
  isConnected?: boolean;
  isLivestockRFQ?: boolean;
  createdAt?: {
    gte?: string | null;
    lte?: string | null;
  };
}
export const useGetAllRFQs = () => {
  const [getAllRFQs, { data, loading, error, refetch }] = useLazyQuery(
    GET_ALL_RFQS_LIST,
    {
      fetchPolicy: 'network-only',
    }
  );

  const fetchRFQs = useCallback(
    async (input: GetAllRFQsInput) => {
      try {
        const result = await getAllRFQs({
          variables: { input },
        });

        // Log for debugging
        if (result.error) {
          console.error('GraphQL Error:', result.error);
        }

        if (result.data?.getAllRFQs) {
          const response = result.data.getAllRFQs;
          const items = response.items;

          return {
            total: response.total || 0,
            success: response.success || false,
            message: response.message || '',
            items: items,
          };
        }

        return {
          total: 0,
          success: false,
          message: 'No Data Found',
          items: [],
        };
      } catch (err) {
        return {
          total: 0,
          success: false,
          message: err instanceof Error ? err.message : 'Unknown error',
          items: [],
        };
      }
    },
    [getAllRFQs]
  );

  return {
    fetchRFQs,
    data: data?.getAllRFQs
      ? {
          total: data.getAllRFQs.total || 0,
          success: data.getAllRFQs.success || false,
          message: data.getAllRFQs.message || '',
          items: data.getAllRFQs.items || [],
        }
      : null,
    loading,
    error,
    refetch: async (input: GetAllRFQsInput) => {
      if (refetch) {
        const result = await refetch({ input });
        if (result.data?.getAllRFQs) {
          return {
            total: result.data.getAllRFQs.total || 0,
            success: result.data.getAllRFQs.success || false,
            message: result.data.getAllRFQs.message || '',
            items: result.data.getAllRFQs.items || [],
          };
        }
      }
      return {
        total: 0,
        success: false,
        message: 'No data Found',
        items: [],
      };
    },
  };
};
