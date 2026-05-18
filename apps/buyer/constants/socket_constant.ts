export const SOCKET_EVENTS = {
  SUCCESSFULLY_SUBSCRIBE: 'successfullySubscribe',
  SUCCESSFULLY_SUBSCRIBE_TO_SUMMARIZE: 'successfullySubscribeToSummarize',
  SUCCESSFULLY_SUBSCIBE_TO_LOCATION_UPDATE:
    'successfullySubscribeToLocationUpdate',
  UPDATED_LOCATION: 'UpdatedLocations',
  LIVE_TRACKER_DATA: 'liveTrackerData',
  LAST_UPDATED_CALLED: 'lastUpdateCalled',
  RECORDED_UPDATED: 'RecordUpdated',
  CREATE_SECONDARY_ORDER_EVENT: 'newlyCreateSecondaryMarketplaceOrder',
  DELETE_SECONDARY_ORDER_EVENT: 'deleteSecondaryMarketplace',
  CONFIRM_SECONDARY_ORDER_EVENT: 'confirmSecondaryMarketplaceOrder',
  AUCTION_EVENT: 'auction',
  AUCTION_END_EVENT: 'auctionEnd',
  ORDER_CREATE: 'orderCreate',
  PAYX_ERROR: 'error',
  PAYX_STATUS: 'orderStatusUpdated',
  PAYX_ORDER_PURCHASE:'orderPurchased',
  ERROR: 'Error',
  USER_SUSPENDED: 'userSuspended',
  USER_UNSUSPENDED: 'userUnsuspended',
};
export const SOCKET_MESSAGE_EVENTS = {
  // Listener
  LIST_CHAT: 'listChat',
  NEW_MESSAGE: 'newMessage',
  USER_MESSAGE: 'userMessages',
  UNREAD_COUNT: 'unReadCount',
  MESSAGE_SUCCESS: 'success',
  MESSAGE_ERROR: 'Error',
  //  Emits
  SEARCH_CHAT: 'searchChats',
  JOIN_GROUP: 'joinGroup',
  CREATE_CHAT: 'createChat',
  CREATE_MESSAGE: 'createMessage',
  CLEAR_CHAT: 'clearChat',
  MUTE_CHAT: 'muteChat',
  DELETE_CHAT: 'deleteChat',
};
