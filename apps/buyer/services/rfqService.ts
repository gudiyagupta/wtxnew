import { useLazyQuery } from '@apollo/client';
import { useCallback } from 'react';
import { GET_ALL_RFQS_LIST } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { GET_DM_PROFILE_QUOTES_RFQS } from 'apps/buyer/graphql/queries/new-rfq/dm-profile-quotes-rfq';

// BusinessRole enum accepted by getDMProfileQuotesRFQs. GOX and TRANSX both return TranX RFQs.
export type DMProfileBusinessRole = 'PPD' | 'TRANSX' | 'GOX' | 'SELLER';

export interface GetDMProfileQuotesRFQsInput {
  // The chat user's id = the Seller / PPD / GoX company whose DM/profile is open.
  userId: string;
  page?: number;
  limit?: number;
  search?: string | null;
}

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

// DM Profile → Quotes tab data source. Fetches a buyer's RFQs for a given business role
// through GraphQL (replaces the previous direct Elasticsearch call). The returned items are
// normalised so the existing Quotes UI keeps working unchanged: `createdFor` is derived from
// the API's `businessType` because the view-details routing keys off `createdFor`.
export const useGetDMProfileQuotesRFQs = () => {
  const [getDMProfileQuotesRFQs] = useLazyQuery(GET_DM_PROFILE_QUOTES_RFQS, {
    fetchPolicy: 'network-only',
  });

  const fetchDMProfileQuotesRFQs = useCallback(
    async (input: GetDMProfileQuotesRFQsInput) => {
      try {
        const result = await getDMProfileQuotesRFQs({
          variables: { input },
        });

        if (result.error) {
          console.error('GraphQL Error:', result.error);
        }

        const response = result.data?.getDMProfileQuotesRFQs;
        if (response) {
          const items = (response.items || []).map((item: any) => ({
            ...item,
            // Preserve the existing routing contract in the Quotes UI, which reads `createdFor`.
            createdFor: item.businessType,
          }));

          return {
            total: response.total || 0,
            page: response.page || input.page || 1,
            limit: response.limit || input.limit || 10,
            hasMore: response.hasMore || false,
            success: response.success || false,
            message: response.message || '',
            items,
          };
        }

        return {
          total: 0,
          page: input.page || 1,
          limit: input.limit || 10,
          hasMore: false,
          success: false,
          message: 'No Data Found',
          items: [],
        };
      } catch (err) {
        return {
          total: 0,
          page: input.page || 1,
          limit: input.limit || 10,
          hasMore: false,
          success: false,
          message: err instanceof Error ? err.message : 'Unknown error',
          items: [],
        };
      }
    },
    [getDMProfileQuotesRFQs]
  );

  return { fetchDMProfileQuotesRFQs };
};
