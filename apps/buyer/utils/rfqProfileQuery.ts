import Cookies from 'js-cookie';

export class RFQProfileQuery {
  private static instance: RFQProfileQuery;

  static getInstance(): RFQProfileQuery {
    if (!RFQProfileQuery.instance) {
      RFQProfileQuery.instance = new RFQProfileQuery();
    }
    return RFQProfileQuery.instance;
  }

  // Fetch all RFQs for the new chat modal via GraphQL
  async fetchAllRFQsForNewChat(buyerId: string, tabType: string = 'seller', pageSize: number = 20, currentPage: number = 0, searchTerm?: string) {
    const graphqlEndpoint =
      process.env.NODE_ENV === 'development'
        ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
        : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD;

    const input: any = {
      search: searchTerm || '',
      from: currentPage * pageSize,
      size: pageSize,
    };

    const gqlQuery = `
      query GetChatRFQs($input: GetChatRFQsInput!) {
        getChatRFQs(input: $input) {
          items {
            id
            productName
            title
            status
            openRFQ
            sellerId
            ppdId
            transxId
            quantity
            unit
            createdAt
            updatedAt
          }
          totalHits
        }
      }
    `;

    try {
      const response = await fetch(graphqlEndpoint as string, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': Cookies.get('accessToken') || '',
          'IdToken': Cookies.get('idToken') || '',
        },
        body: JSON.stringify({
          query: gqlQuery,
          variables: { input },
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const json = await response.json();

      if (json.errors) {
        console.error('GraphQL errors:', json.errors);
        return { success: false, data: [], total: 0 };
      }

      const data = json.data?.getChatRFQs;
      return {
        success: true,
        data: data?.items || [],
        total: data?.totalHits || 0,
      };
    } catch (error) {
      console.error('Error fetching RFQs:', error);
      return { success: false, data: [], total: 0 };
    }
  }
}

export const rfqProfileQuery = RFQProfileQuery.getInstance();
