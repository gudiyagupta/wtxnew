import Cookies from 'js-cookie';

export interface ChatUser {
  id: string;
  buyerId?: string;
  sellerId?: string;
  ppdId?: string;
  transxId?: string;
  receiverUser?: {
    fullName: string;
    image?: string;
  };
}

export interface RFQProfileQueryParams {
  chatUser: ChatUser;
  tabType?: 'all' | 'seller' | 'ppd' | 'transx';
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

  // Get current logged-in user ID
  private getCurrentUserId(): string {
    return Cookies.get('userId') || '';
  }

  // Determine the other user ID based on chat user data
  private getOtherUserId(chatUser: ChatUser): { userId: string; userType: string } | null {
    const currentUserId = this.getCurrentUserId();
    
    // Check if current user is the buyer
    if (chatUser.buyerId === currentUserId) {
      if (chatUser.sellerId) {
        return { userId: chatUser.sellerId, userType: 'seller' };
      } else if (chatUser.ppdId) {
        return { userId: chatUser.ppdId, userType: 'ppd' };
      } else if (chatUser.transxId) {
        return { userId: chatUser.transxId, userType: 'transx' };
      }
    }
    
    // If current user is not the buyer, they must be the other user type
    if (chatUser.sellerId === currentUserId) {
      return { userId: chatUser.buyerId || '', userType: 'buyer' };
    } else if (chatUser.ppdId === currentUserId) {
      return { userId: chatUser.buyerId || '', userType: 'buyer' };
    } else if (chatUser.transxId === currentUserId) {
      return { userId: chatUser.buyerId || '', userType: 'buyer' };
    }

    return null;
  }

  // Build Elasticsearch query for RFQs between two users
  buildRFQQuery(params: RFQProfileQueryParams) {
    const { chatUser, tabType = 'all', pageSize = 10, currentPage = 0, searchTerm } = params;
    const currentUserId = this.getCurrentUserId();
    const otherUser = this.getOtherUserId(chatUser);

    if (!otherUser) {
      console.error('Could not determine other user from chat data');
      return null;
    }

    // Determine the correct index based on user type
    const getIndexName = (userType: string) => {
      const baseUrl = process.env.NEXT_PUBLIC_ELASTIC_SEARCH_BASE_URL || '';
      return `${baseUrl}${userType}-rfq`;
    };

    // Resolve index by explicit tabType when provided; fallback to inferred other user's type
    const resolvedUserType = tabType !== 'all' ? tabType : otherUser.userType;

    // Base query structure
    const query: any = {
      index: getIndexName(resolvedUserType),
      body: {
        from: currentPage * pageSize,
        size: pageSize,
        query: {
          bool: {
            must: []
          }
        },
        sort: [
          { updatedAt: { order: 'desc' } }
        ]
      }
    };

    // Add buyerId filter (always required)
    query.body.query.bool.must.push({
      term: {
        "buyerId": chatUser.buyerId
      }
    });

    // Add search functionality if searchTerm is provided
    if (searchTerm && searchTerm.trim()) {
      query.body.query.bool.must.push({
        multi_match: {
          query: searchTerm,
          fields: ["productName", "id", "description", "title"]
        }
      });
    }

    // Build the nested boolean query for different user types
    const shouldClauses = [];

    if (tabType === 'all') {
      // Show RFQs for all user types in this chat
      if (chatUser.sellerId) {
        shouldClauses.push({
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
                  "quoteSenderIds": [chatUser.sellerId]
                }
              }
            ]
          }
        });
        shouldClauses.push({
          terms: {
            "cancelledQuoteSenderIds": [chatUser.sellerId]
          }
        });
      }
      
      if (chatUser.ppdId) {
        shouldClauses.push({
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
                  "quoteSenderIds": [chatUser.ppdId]
                }
              }
            ]
          }
        });
        shouldClauses.push({
          terms: {
            "cancelledQuoteSenderIds": [chatUser.ppdId]
          }
        });
      }
      
      if (chatUser.transxId) {
        shouldClauses.push({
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
                  "quoteSenderIds": [chatUser.transxId]
                }
              }
            ]
          }
        });
        shouldClauses.push({
          terms: {
            "cancelledQuoteSenderIds": [chatUser.transxId]
          }
        });
      }
    } else {
      // Filter by specific user type
      let userId = null;
      switch (tabType) {
        case 'seller':
          userId = chatUser.sellerId;
          break;
        case 'ppd':
          userId = chatUser.ppdId;
          break;
        case 'transx':
          userId = chatUser.transxId;
          break;
      }
      
      if (userId) {
        shouldClauses.push({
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
                  "quoteSenderIds": [userId]
                }
              }
            ]
          }
        });
        shouldClauses.push({
          terms: {
            "cancelledQuoteSenderIds": [userId]
          }
        });
      }
    }

    // Add the nested boolean query
    if (shouldClauses.length > 0) {
      query.body.query.bool.must.push({
        bool: {
          should: shouldClauses,
          minimum_should_match: 1
        }
      });
    }

    // Update sort to match your specification
    query.body.sort = [
      {
        updatedAt: {
          order: "desc"
        }
      }
    ];

    return query;
  }

  // Fetch RFQs using the built query
  async fetchRFQs(params: RFQProfileQueryParams) {
    const query = this.buildRFQQuery(params);
    
    if (!query) {
      return { success: false, data: [], total: 0 };
    }

    try {
      // Use the dynamically constructed index URL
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
    
    console.log(`=== RFQ API CALL ===`);
    console.log(`Fetching RFQs for tab type: ${tabType}`);
    console.log(`Base URL: ${baseUrl}`);
    
    // Try different possible indices for RFQs based on tab type
    const possibleIndices = [
      `${baseUrl}${tabType}-rfq`,
    ];
    
    console.log(`Possible indices for ${tabType}:`, possibleIndices);
    console.log(`First index URL: ${possibleIndices[0]}`);
    
    const query: any = {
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
              term: {
                "__typename": "InvitedRFQ"
              }
            },
            {
              terms: {
                "status": ["Raised", "Accepted", "Ongoing_Discussion"]
              }
            }
          ]
        }
      },
      sort: [
        { updatedAt: { order: 'desc' } }
      ]
    };

    // Add search term if provided
    if (searchTerm) {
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
