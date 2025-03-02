'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
// Static imports
import RFDMessageModal from '../../../components/modal/rfd-message';
import OrderMessageModal from '../../../components/modal/order-message';

import {
  GET_MESSAGES,
  MENTION_PO,
  MENTION_RFQ,
} from '../../../graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import { formatDate } from 'apps/buyer/utils/functions';
import { useMessageSocketHook } from 'apps/buyer/utils/useMessageSocketHook';
import { Messagesocket } from 'apps/buyer/utils/messageSocket';
import { MessageSocketListener } from 'apps/buyer/utils/SocketData';
import ChatSidebar from 'apps/buyer/components/message/chat-sidebar';
import ChatHeader from 'apps/buyer/components/message/chat-header';
import { SOCKET_MESSAGE_EVENTS } from 'apps/buyer/constants/socket_constant';
import ChatSidebarSearch from 'apps/buyer/components/message/chat-sidebar-search';
import ChatBox from 'apps/buyer/components/message/chat-box';
import ChatComponent from 'apps/buyer/components/message/chat-message';
import ChatNotFound from 'apps/buyer/components/message/chat-not-found';

const Message = () => {
  const router = useRouter();
  const [loading, setloading] = useState<boolean>(false);
  const chatContainerRef = useRef<any>(null);
  const [messageId, setMessageId] = useState('');
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [media, setMedia] = useState<any>([]);
  const [searchMessage, setSearchMessage] = useState<any>('');
  const [searchChatList, setSearchChatList] = useState<any>([]);
  const [searchMessageList, setSearchMessageList] = useState<any>([]);
  const [hoveredUser, setHoveredUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [chatList, setChatList] = useState<any>([]);
  const [messageList, setMessageList] = useState<any>([]);
  const mainChatList = searchChatList?.length > 0 ? searchChatList : chatList;
  const [mentionedPoList, setMentionedPoList] = useState<any>([]);
  const [mentionedRfqList, setMentionedRfqList] = useState<any>([]);
  const [customSelected, setCustomSelected] = useState<any>(false);
  const [startDate, SetStartDate] = useState<any>('');
  const [endDate, SetEndDate] = useState('');
  const [userName, setUserName] = useState<{
    name: string;
    index: number;
  } | null>(null);
  useMessageSocketHook();
  const {
    data: messageData,
    loading: messageLoader,
    refetch: refetchMessages,
  } = useQuery(GET_MESSAGES, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    // Initialize socket listeners
    const cleanup = MessageSocketListener(
      Messagesocket,
      setChatList,
      setloading,
      setMessageList
    );
    // Cleanup listeners on unmount or socket change
    return cleanup;
  }, [Messagesocket]);
  console.log('chatList', chatList);

  const { data: poData } = useQuery(MENTION_PO, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
  });
  const { data: rfqdata } = useQuery(MENTION_RFQ, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
  });

  // Scroll to the bottom of the chat container when component mounts or when chatContainerRef changes
  useEffect(() => {
    if (chatContainerRef.current) {
      setTimeout(() => {
        chatContainerRef.current.scrollTop =
          chatContainerRef.current?.scrollHeight;
      }, 0);
    }
  }, [
    chatContainerRef,
    selectedUser,
    messageData,
    messageList,
    media,
    chatList,
    activeChatIndex,
    searchMessageList,
    mentionedPoList,
    mentionedRfqList,
  ]);

  // Updating messageList in new message list
  useEffect(() => {
    const list: any = messageData?.searchMessages?.items || [];
    if (list?.length > 0) {
      const sortedData = list
        ?.slice()
        ?.sort(
          (a: any, b: any) =>
            new Date(a?.updatedAt).getTime() - new Date(b?.updatedAt).getTime()
        );
      setMessageList(sortedData);
    } else {
      if (messageData?.searchMessages?.items === null || list?.length === 0) {
        setMessageList([]);
      }
    }
  }, [selectedUser, messageData]);
  // Listen Socket on Chat List event Data
  useEffect(() => {
    const mDetails = localStorage.getItem('mDetails');
    if (!mDetails) {
      setSelectedUser(chatList.length ? chatList[activeChatIndex] : {});
      return;
    }

    const parsedDetails = JSON.parse(mDetails);
    const { buyerId, sellerId, ppdId, transxId, image, name } = parsedDetails;

    const findUser = (item: any) =>
      (buyerId && item.buyerId === buyerId) ||
      (sellerId && item.sellerId === sellerId) ||
      (ppdId && item.ppdId === ppdId) ||
      (transxId && item.transxId === transxId);

    const existingUser = chatList.find(findUser);

    if (!existingUser) {
      // Create a new user object
      const newUser = {
        id: '',
        buyerId: buyerId || null,
        sellerId: sellerId || null,
        ppdId: ppdId || null,
        transxId: transxId || null,
        updatedAt: '',
        chatMessageId: '',
        receiverUser: { image, fullName: name },
        muted: { buyer: false, seller: false, ppd: false, transx: false },
        lastMessage: {},
        unreadCount: { buyer: 0, seller: 0, ppd: 0, transx: 0 },
      };

      setChatList([newUser, ...chatList]);
      setSelectedUser(newUser);
      setMessageId(parsedDetails);
    } else {
      setChatList(chatList);
      setSelectedUser(existingUser);
    }
  }, [chatList]);

  // When user clicks on particular chat
  const handleUserClick = (user: any, index: number) => {
    setUserName({ name: user.receiverUser?.fullName, index });
    setSelectedUser(user);
    setIsChatOpen(true);
    MarkMessageAsRead(user?.id);
    setActiveChatIndex(index);
    setMentionedPoList([]);
    setMentionedRfqList([]);
    setValue('');
  };

  //  Clear chat socket Emit
  const clearChatHandler = async () => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CLEAR_CHAT, {
        chatId: selectedUser?.id,
      });

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.CLEAR_CHAT_RESPONSE,
        (response: any) => {
          if (!response?.success) {
            toast.error(response?.message);
          } else {
            toast.success(response?.message);
            refetchMessages(); // Ensure UI updates after clearing chat
          }
        }
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };
  // Create chat Socket Emit
  const createChatHandler = async () => {
    const CreateChatBody = {
      ...(selectedUser?.ppdId && { ppdId: selectedUser?.ppdId }),
      ...(selectedUser?.sellerId && { sellerId: selectedUser?.sellerId }),
      ...(selectedUser?.transxId && { transxId: selectedUser?.transxId }),
    };
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.CLEAR_CHAT_RESPONSE,
        (response: any) => {
          if (!response?.success) {
            toast.error(response?.message);
          } else {
            toast.success(response?.message);
          }
        }
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };
  // Join Group Chat Socket Emit
  const joinGroupHandler = async () => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.JOIN_GROUP, {
        chatId: selectedUser?.id,
      });

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.JOIN_GROUP_RESPONSE,
        (response: any) => {
          if (!response?.success) {
            toast.error(response?.message);
          } else {
            toast.success(response?.message);
          }
        }
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };
  // Create Message Socket Emit
  const createMessageHandler = async () => {
    const CreateMessageBody = {
      chatId: selectedUser?.id,
      ...(value?.length && {
        content: {
          text: value,
          type: 'text',
        },
      }),
      ...(media?.length > 0 && { media }),
      ...(mentionedPoList?.length > 0 && {
        mentionedPOs: mentionedPoList,
      }),
      ...(mentionedRfqList?.length > 0 && {
        mentionedRFQs: mentionedRfqList,
      }),
    };
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateMessageBody);

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.CLEAR_CHAT_RESPONSE,
        (response: any) => {
          if (!response?.success) {
            toast.error(response?.message);
          } else {
            toast.success(response?.message);
          }
        }
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };
  // Mute Unmute chat socket emit
  const muteUnMuteChatHandler = async (mute: boolean) => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.MUTE_CHAT, {
        chatId: selectedUser?.id,
        muteSeller: selectedUser?.sellerId ? mute : false,
        mutePpd: selectedUser?.ppdId ? mute : false,
        muteTransx: selectedUser?.transxId ? mute : false,
      });

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MUTE_CHAT_RESPONSE,
        (response: any) => {
          if (!response?.success) {
            toast.error(response?.message);
          } else {
            toast.success(response?.message);
          }
        }
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };
  // Delete chat Socket Emit
  const deleteChatHandler = async (mute: boolean) => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.DELETE_CHAT, {
        chatId: selectedUser?.id,
        muteSeller: selectedUser?.sellerId ? mute : false,
        mutePpd: selectedUser?.ppdId ? mute : false,
        muteTransx: selectedUser?.transxId ? mute : false,
      });

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.DELETE_CHAT_RESPONSE,
        (response: any) => {
          if (!response?.success) {
            toast.error(response?.message);
          } else {
            toast.success(response?.message);
          }
        }
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };
  //  Mark Message Read socket emit
  const MarkMessageAsRead = async (chatUserId: any) => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.READ_MESSAGE, {
        chatId: chatUserId,
      });

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.READ_MESSAGE_RESPONSE,
        (response: any) => {
          if (!response?.success) {
            toast.error(response?.message);
          } else {
            toast.success(response?.message);
          }
        }
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };
  // Create Message & Create Chat socket emit function call based on chat Id Existence
  const sendMessageHandler = async () => {
    try {
      let chatId = selectedUser?.id;
      if (!chatId) {
        chatId = await createChatHandler();
      }
      if (chatId?.length) {
        createMessageHandler();
        // refetch();
        setActiveChatIndex(0);
        setValue('');
        setMedia([]);
        setMentionedPoList([]);
        setMentionedRfqList([]);
        if (messageId) {
          setMessageId('');
        }
      }
    } catch {
      console.log('error');
    }
  };

  return (
    <Spinner show={loading || messageLoader}>
      {chatList?.length > 0 ? (
        <div className="container">
          <div className="row h-100">
            <div className="col-sm-12 col-md-12 mt-5 h-100">
              <div className="card chat-fixed-height p-0 pe-2">
                <div className="card-body">
                  <div className="container-fluid h-100">
                    <div className="row h-100">
                      <div
                        className={`col-md-12 col-lg-3 bg-white sidebar chat-fixed-height ${
                          isChatOpen ? 'd-none d-lg-block' : 'd-block'
                        }`}
                      >
                        {/* Chat Sidebar Search */}
                        <ChatSidebarSearch
                          chatList={chatList}
                          setSearchChatList={setSearchChatList}
                        />
                        {/* Chat side bar */}
                        <ChatSidebar
                          mainChatList={mainChatList}
                          selectedUser={selectedUser}
                          hoveredUser={hoveredUser}
                          setHoveredUser={setHoveredUser}
                          handleUserClick={handleUserClick}
                          formatDate={formatDate}
                        />
                      </div>

                      <div
                        className={`col-md-12 col-lg-9 chat chat-fixed-height ${
                          !isChatOpen ? 'd-none d-lg-block' : 'd-block'
                        }`}
                      >
                        {/* Main Chat Header*/}
                        <ChatHeader
                          selectedUser={selectedUser}
                          userName={userName}
                          searchMessage={searchMessage}
                          setSearchMessage={setSearchMessage}
                          messageList={messageList}
                          setSearchMessageList={setSearchMessageList}
                          SetStartDate={SetStartDate}
                          SetEndDate={SetEndDate}
                          setCustomSelected={setCustomSelected}
                          clearChatHandler={clearChatHandler}
                          muteUnMuteChatHandler={muteUnMuteChatHandler}
                          setIsChatOpen={setIsChatOpen}
                        />
                        {/* Main Chat Component */}
                        <ChatComponent
                          media={media}
                          searchMessage={searchMessage}
                          mentionedPoList={mentionedPoList}
                          mentionedRfqList={mentionedRfqList}
                          startDate={startDate}
                          endDate={endDate}
                          searchMessageList={searchMessageList}
                          customSelected={customSelected}
                          messageList={messageList}
                          chatContainerRef={chatContainerRef}
                          setSearchMessageList={setSearchMessageList}
                          SetStartDate={SetStartDate}
                          rfqdata={rfqdata}
                          router={router}
                        />

                        <div>
                          {/* Main Chat Box Bottom */}
                          <ChatBox
                            media={media}
                            mentionedPoList={mentionedPoList}
                            mentionedRfqList={mentionedRfqList}
                            value={value}
                            setValue={setValue}
                            sendMessageHandler={sendMessageHandler}
                            setOpenMessageOrder={setOpenMessageOrder}
                            setOpenRFD={setOpenRFD}
                            setMedia={setMedia}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {openRFD && (
              <RFDMessageModal
                data={rfqdata}
                setMentionedRfqList={setMentionedRfqList}
                mentionedRfqList={mentionedRfqList}
                onClose={() => setOpenRFD(false)}
              />
            )}
            {openMessageOrder && (
              <OrderMessageModal
                mentionedPoList={mentionedPoList}
                setMentionedPoList={setMentionedPoList}
                data={poData}
                onClose={() => setOpenMessageOrder(false)}
              />
            )}
          </div>
        </div>
      ) : (
        <ChatNotFound />
      )}
    </Spinner>
  );
};

export default Message;
