export const SOCKET_EVENTS = {
  SUCCESSFULLY_SUBSCRIBE: 'successfullySubscribe', //emit
  SUCCESSFULLY_SUBSCRIBE_TO_SUMMARIZE: 'successfullySubscribeToSummarize', //emit
  SUCCESSFULLY_SUBSCIBE_TO_LOCATION_UPDATE:
    'successfullySubscribeToLocationUpdate', //emit
  UPDATED_LOCATION: 'UpdatedLocations',
  LIVE_TRACKER_DATA: 'liveTrackerData',
  LAST_UPDATED_CALLED: 'lastUpdateCalled',
  RECORDED_UPDATED: 'RecordUpdated',
  ERROR: 'Error',
  ORDER_CREATE: 'orderCreate',
  PAYX_ERROR: 'error',
  PAYX_STATUS: "orderStatusUpdated",
};

export const SOCKET_MESSAGE_EVENTS = {
  SEARCH_CHAT: "searchChats",
  LIST_CHAT: "listChat",
  CREATE_CHAT: "createChat",
  CREATE_MESSAGE: "createMessage",
  READ_MESSAGE: "readMessage",
  READ_MESSAGE_RESPONSE: "readMessageResponse",
  NEW_MESSAGE: "newMessage",
  CLEAR_CHAT: "createChat",
  CLEAR_CHAT_RESPONSE: "clearChatResponse",
  MUTE_CHAT_RESPONSE: "muteChatResponse",
  JOIN_GROUP_RESPONSE: "joinGroupResponse",
  UNREAD_COUNT: "unReadCount",
  DELETE_CHAT: "deleteChat",
  DELETE_CHAT_RESPONSE: "deleteCHatResponse",
  MUTE_CHAT: "muteChat",
  USER_MESSAGE: "userMessages",
  JOIN_GROUP: "joinGroup"
}