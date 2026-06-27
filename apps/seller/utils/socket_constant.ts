export const SOCKET_EVENTS = {
  SUCCESSFULLY_SUBSCRIBE: 'successfullySubscribe', //emit
  SUCCESSFULLY_SUBSCRIBE_TO_SUMMARIZE: 'successfullySubscribeToSummarize', //emit
  SUCCESSFULLY_SUBSCIBE_TO_LOCATION_UPDATE:
    'successfullySubscribeToLocationUpdate', //emit
  UPDATED_LOCATION: 'UpdatedLocations',
  LIVE_TRACKER_DATA: 'liveTrackerData',
  LAST_UPDATED_CALLED: 'lastUpdateCalled',
  RECORDED_UPDATED: 'RecordUpdated',
  PAYX_ORDER_PURCHASE:'orderPurchased',
  ERROR: 'Error',
  ORDER_CREATE: 'orderCreate',
  PAYX_ERROR: 'error',
  PAYX_STATUS: 'orderStatusUpdated',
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
  USER_ONLINE_MESSAGE_DELIVERED: 'User_Online_Message_Delivered',
  USER_ONLINE_MESSAGE_READ: 'User_Online_Message_Read',
  USER_ONLINE: 'User_Online',
  USER_OFFLINE: 'User_Offline',
  TYPING: 'typing',
  //  Emits
  SEARCH_CHAT: 'searchChats',
  JOIN_GROUP: 'joinGroup',
  CREATE_CHAT: 'createChat',
  CREATE_MESSAGE: 'createMessage',
  CLEAR_CHAT: 'clearChat',
  MUTE_CHAT: 'muteChat',
  DELETE_CHAT: 'deleteChat',
  EMIT_TYPING: 'typing',
  BLOCK_CHAT: 'blockChat',
};
