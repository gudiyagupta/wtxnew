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
  // Emitted on reject. The backend now sends it; before this it existed only in a
  // socket handler no client ever called, so a rejection produced nothing at all
  // and the waiting dialog hung forever.
  PAYX_ORDER_FAILED: 'orderFailed',
  // Pushed the moment the backend's server-side accept worker finishes. Inert
  // while that flag is off (it simply never fires), so it is safe to bind now —
  // which is what makes flipping the flag a pure config change with no release.
  PAYX_ORDER_ACCEPTED: 'orderAccepted',
  ERROR: 'Error',
  USER_SUSPENDED: 'userSuspended',
  USER_UNSUSPENDED: 'userUnsuspended',
};

/**
 * `orderPurchased` payload contract.
 *
 * Match on `event` + `success`, never on the outer `message` string: that text
 * is kept unchanged only for back-compat and is not part of the contract.
 *
 * `paymentStage` is what makes the CRB double-fire legible — the event fires
 * twice because there are two stages, not because it is redelivered:
 *   INITIATED — money taken. The actionable one, and the ONLY stage carrying
 *               `paymentId`, which is what Accept RFQ needs.
 *   ESCROWED  — advisory settlement confirmation. No `paymentId`; accepting on
 *               it would send `undefined`.
 */
export const PAYX_PURCHASE = {
  EVENT: 'ORDER_PURCHASED',
  STAGE_INITIATED: 'INITIATED',
  STAGE_ESCROWED: 'ESCROWED',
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
  BLOCK_CHAT: 'blockChat',
  DELETE_CHAT: 'deleteChat',
};
