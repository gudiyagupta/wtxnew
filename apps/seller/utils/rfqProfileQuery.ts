import Cookies from 'js-cookie';

export interface ChatUser {
  id: string;
  buyerId?: string;
  sellerId?: string;
  receiverUser?: {
    fullName: string;
    image?: string;
  };
}

export interface RFQProfileQueryParams {
  chatUser: ChatUser;
  pageSize?: number;
  currentPage?: number;
  searchTerm?: string;
}

export class RFQProfileQuery {
  private static instance: RFQProfileQuery;

  static getInstance(): RFQProfileQuery {
    if (!RFQProfileQuery.instance) {
      RFQProfileQuery.instance = new RFQProfileQuery();
    }
    return RFQProfileQuery.instance;
  }

  // Get current logged-in seller ID
  private getCurrentSellerId(): string {
    return Cookies.get('userId') || '';
  }

  // Build Elasticsearch query for RFQs between seller and buyer
  buildRFQQuery(params: RFQProfileQueryParams) {
    const { chatUser, pageSize = 10, currentPage = 0, searchTerm } = params;
    const sellerId = this.getCurrentSellerId(); // Seller is always the logged-in user
    const buyerId = chatUser.buyerId; // Buyer is the person we're chatting with

    if (!buyerId || !sellerId) {
      console.error('Missing buyerId or sellerId');
      return null;
    }

    // For seller panel, always use seller-rfq index
    const baseUrl = process.env.NEXT_PUBLIC_ELASTIC_SEARCH_BASE_URL || '';
    const indexName = `${baseUrl}seller-rfq`;

    // Build query structure
    const query: any = {
      index: indexName,
      body: {
        from: currentPage * pageSize,
        size: pageSize,
        query: {
          bool: {
            must: [
              {
                term: {
                  "buyerId": buyerId
                }
              },
              {
                bool: {
                  should: [
                    {
                      bool: {
                        must: [
                          {
                            terms: {
                              "status": [
                                "Raised",
                                "Ongoing_Discussion",
                                "Accepted"
                              ]
                            }
                          },
                          {
                            terms: {
                              "quoteSenderIds": [sellerId]
                            }
                          }
                        ]
                      }
                    },
                    {
                      terms: {
                        "cancelledQuoteSenderIds": [sellerId]
                      }
                    },
                    {
                      bool: {
                        must: [
                          {
                            term: {
                              "status": "Raised"
                            }
                          },
                          {
                            term: {
                              "sellerId": sellerId
                            }
                          }
                        ]
                      }
                    }
                  ],
                  minimum_should_match: 1
                }
              }
            ]
          }
        },
        sort: [
          {
            updatedAt: {
              order: "desc"
            }
          }
        ]
      }
    };

    // Add search functionality if searchTerm is provided
    if (searchTerm && searchTerm.trim()) {
      query.body.query.bool.must.push({
        multi_match: {
          query: searchTerm,
          fields: ["productName", "id", "description", "title"]
        }
      });
    }

    return query;
  }

  // Fetch RFQs using the built query
  async fetchRFQs(params: RFQProfileQueryParams) {
    const query = this.buildRFQQuery(params);

    if (!query) {
      return { success: false, data: [], total: 0 };
    }

    try {
      const searchUrl = `${query.index}/_search`;

      const response = await fetch(searchUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${btoa(`${process.env.NEXT_PUBLIC_USER_NAME}:${process.env.NEXT_PUBLIC_USER_PASSWORD}`)}`
        },
        body: JSON.stringify(query.body)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return {
        success: true,
        data: data.hits?.hits?.map((hit: any) => ({
          ...hit._source,
          id: hit._source.id || hit._id
        })) || [],
        total: data.hits?.total?.value || 0
      };
    } catch (error) {
      console.error('Error fetching RFQs:', error);
      return { success: false, data: [], total: 0 };
    }
  }

  // New method for fetching all RFQs for new chat modal
  async fetchAllRFQsForNewChat(buyerId: string, tabType: string = 'seller', pageSize: number = 20, currentPage: number = 0, searchTerm?: string) {
    const baseUrl = process.env.NEXT_PUBLIC_ELASTIC_SEARCH_BASE_URL || '';
    // Try different possible indices for RFQs based on tab type
    const possibleIndices = [
      `${baseUrl}${tabType}-rfq`,
    ];

    const query: any = {
      from: currentPage * pageSize,
      size: pageSize,
      query: {
        bool: {
          should: [
            {
              bool: {
                must: [
                  { term: { status: "Raised" } },
                  { term: { __typename: "OpenRFQ" } }
                ]
              }
            },
            {
              bool: {
                must: [
                  { term: { status: "Raised" } },
                  { term: { __typename: "InvitedRFQ" } },
                  { term: { sellerId: buyerId } }
                ]
              }
            },
            {
              bool: {
                must: [
                  { terms: { status: ["Accepted", "Ongoing_Discussion"] } },
                  { term: { quoteSenderIds: buyerId } }
                ]
              }
            }
          ],
          minimum_should_match: 1
        }
      },
      sort: [
        { updatedAt: { order: 'desc' } }
      ]
    };

    // Add search term if provided
    if (searchTerm) {
      query.query.bool.must = query.query.bool.must || [];
      query.query.bool.must.push({
        multi_match: {
          query: searchTerm,
          fields: ["productName", "id", "description", "title"]
        }
      });
    }

    // Try each possible index until one works
    for (const index of possibleIndices) {
      try {
        const searchUrl = `${index}/_search`;
        console.log(`Trying to fetch ${tabType} RFQs from:`, searchUrl);

        const response = await fetch(searchUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${btoa(`${process.env.NEXT_PUBLIC_USER_NAME}:${process.env.NEXT_PUBLIC_USER_PASSWORD}`)}`
          },
          body: JSON.stringify(query)
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Successfully fetched from index:', index);

          return {
            success: true,
            data: data.hits?.hits?.map((hit: any) => ({
              ...hit._source,
              id: hit._source.id || hit._id
            })) || [],
            total: data.hits?.total?.value || 0
          };
        } else {
          console.log(`Index ${index} returned status: ${response.status}`);
        }
      } catch (error) {
        console.log(`Error with index ${index}:`, error);
        continue;
      }
    }

    // If no index worked, return empty result
    console.error('No working index found for all RFQs');
    return { success: false, data: [], total: 0 };
  }


}

export const rfqProfileQuery = RFQProfileQuery.getInstance();