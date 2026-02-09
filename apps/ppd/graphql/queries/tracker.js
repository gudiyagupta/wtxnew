import { gql } from '@apollo/client';

export const GET_ALL_TRACKERS = gql`
  query GetAllTrackers($input: GetAllTrackersInput!) {
    getAllTrackers(input: $input) {
      success
      message
      data {
        _id
        trackerId
        trackerName
        driverId
        orderId
        sellerId
        connectionStatus
        isDeleted
        createdAt
        updatedAt
      }
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
        page
        total
        limit
        skip
        pages
      }
    }
  }
`;

export const GET_TRACKER_INVENTORY = gql`
  query GetTrackerInventory {
    getTrackerInventory {
      success
      message
      data {
        currentStock
        totalTrackerPurchased
        connectedTrackers
      }
    }
  }
`;

export const GET_TRACKER_ORDERS_BY_SELLER_ID = gql`
  query GetTrackerOrdersBySellerId {
    getTrackerOrdersBySellerId {
      success
      message
      data {
        _id
        orderStatus
        totalTrackerQuantity
        trackingLink
        userId
        createdAt
        updatedAt
      }
    }
  }
`;

export const GET_TRACKER_ORDERS_BY_PPD_ID = gql`
  query GetTrackerOrdersByPpdId {
    getTrackerOrdersByPpdId {
      success
      message
      data {
        _id
        orderStatus
        totalTrackerQuantity
        trackingLink
        userId
        createdAt
        updatedAt
      }
    }
  }
`;

