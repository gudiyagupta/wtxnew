'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

// Static imports
import { formatDate } from 'apps/ppd/utils';
import RFDMessageModal from '../../../components/modal/rfd-message';
import OrderMessageModal from '../../../components/modal/order-message';
import { MENTION_PO, MENTION_RFQ } from '../../../graphql/queries/index';
import { Spinner } from '@wtx/shared/ui';
import 'yet-another-react-lightbox/styles.css';
import {
  Messagesocket,
  MessageSocketListener,
} from 'apps/ppd/utils/messageSocket';
import { useMessageSocketHook } from 'apps/ppd/utils/useMessageSocketHook';
import ChatSidebar from 'apps/ppd/components/message/chat-sidebar';
import ChatHeader from 'apps/ppd/components/message/chat-header';
import { SOCKET_MESSAGE_EVENTS } from 'apps/ppd/constants/socket_constant';
import ChatSidebarSearch from 'apps/ppd/components/message/chat-sidebar-search';
import ChatBox from 'apps/ppd/components/message/chat-box';
import ChatComponent from 'apps/ppd/components/message/chat-message';
import ChatNotFound from 'apps/ppd/components/message/chat-not-found';

const Message = () => {
  const router = useRouter();
  const [loading, setloading] = useState<boolean>(true);
  const [messsageLoading, setmesssageLoading] = useState<boolean>(false);
  const chatContainerRef = useRef<any>(null);
  const [messageId, setMessageId] = useState('');
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [media, setMedia] = useState<any>([]);
  const [searchType, setSearchType] = useState('');
  const [searchMessage, setSearchMessage] = useState<any>('');
  const [searchChatList, setSearchChatList] = useState<any>([]);
  const [searchMessageList, setSearchMessageList] = useState<any>([]);
  const [searchChat, setSearchChat] = useState(""); 
  const [hoveredUser, setHoveredUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [chatList, setChatList] = useState<any>([]);
  const [messageList, setMessageList] = useState<any>([]);
  const selectedUserIdRef = useRef<string | null>(null);
  const mainChatList = searchChat?.length > 0 ? searchChatList : chatList;

  // @ts-ignore:next-line
  // const mainChatList = searchChat.length > 0 ? searchChatList : Object.values(chatList)?.sort((a:any,b:any)=> new Date(b.updatedAt) - new Date(a.updatedAt));

  const [mentionedPoList, setMentionedPoList] = useState<any>([]);
  const [mentionedRfqList, setMentionedRfqList] = useState<any>([]);
  const [customSelected, setCustomSelected] = useState<any>(false);
  const [startDate, SetStartDate] = useState<any>('');
  const [endDate, SetEndDate] = useState('');
  const [userName, setUserName] = useState<{
    name: string;
    index: number;
  } | null>(null);

  const { data: poData } = useQuery(MENTION_PO, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: selectedUser === null || !selectedUser?.id,
  });
  const { data: rfqdata } = useQuery(MENTION_RFQ, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: selectedUser === null || !selectedUser?.id,
  });

 useEffect(() => {
    selectedUserIdRef.current = selectedUser?.id || null;
  }, [selectedUser]);

  // Message Socket Initilization
  useMessageSocketHook();
  useEffect(() => {
    const cleanup = MessageSocketListener(
      Messagesocket,
      setChatList,
      setloading,
      setMessageList,
      () => selectedUserIdRef.current,
    );
    return cleanup;
  }, [Messagesocket]);

  // Scroll to the bottom of the chat container when component mounts or when chatContainerRef changes
  useEffect(() => {
    if (chatContainerRef.current) {
      setTimeout(() => {
        chatContainerRef.current.scrollTop =
          chatContainerRef.current?.scrollHeight;
      }, 0);
    }
  }, [selectedUser, messageList]);

  useEffect(() => {
  if (selectedUser) {
    setUserName({
      name: selectedUser?.receiverUser?.fullName,
      index: activeChatIndex,
    });
  }
}, [selectedUser, activeChatIndex]);

const selectAndJoinChat = (user: any, index: number) => {
    setSelectedUser(user);
    setActiveChatIndex(index);
    setIsChatOpen(true);
    joinGroupHandler(user.id);
  };

  // Listen Socket on Chat List event Data
  useEffect(() => {
    const mDetails = localStorage.getItem('mDetails');
    if (mDetails) {
      const parsedDetails = JSON.parse(mDetails);
      const { buyerId, sellerId, ppdId, transxId, image, name } = parsedDetails;
  
      const findUser = (item: any) =>
        (buyerId && item.buyerId === buyerId) ||
        (sellerId && item.sellerId === sellerId) ||
        (ppdId && item.ppdId === ppdId) ||
        (transxId && item.transxId === transxId);
  
      const existingUser = chatList.find(findUser);
  
      if (existingUser && !loading) {
      selectAndJoinChat(existingUser, chatList.findIndex(findUser));
       localStorage.removeItem('mDetails');
      } else {
        // Add new user and set pendingMDetails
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
        localStorage.removeItem('mDetails');
      }
    } else if (!selectedUser && chatList.length > 0) {
      selectAndJoinChat(chatList[0], 0);
    }
  }, [chatList]);

  const handleUserClick = (user: any, index: number) => {
    setmesssageLoading(true);
    setUserName({ name: user?.receiverUser?.fullName, index });
    selectAndJoinChat(user, index);

    setMentionedPoList([]);
    setMentionedRfqList([]);
    setValue('');
  };

  // Handle Message Response
  const handleMessageResponse = (response: any) => {
    console.log('response', response);

    if (!response?.success) {
      toast.error(response?.message);
    } else {
      toast.success(response?.message);
    }
    Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
    Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR);
  };

  useEffect(() => {
    if (!Messagesocket) return;

    const handleUserMessage = (data: any) => {
      const updatedList = [...(data?.items || [])]?.sort(
        (a: any, b: any) =>
          new Date(a?.updatedAt).getTime() - new Date(b?.updatedAt).getTime()
      );
      setMessageList(updatedList || []);
      setmesssageLoading(false);
    };

    // Add listener once
    Messagesocket.on(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, handleUserMessage);

    // Cleanup on unmount or socket change
    return () => {
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, handleUserMessage);
    };
  }, [Messagesocket]);

  // Join Group Chat Socket Emit
  const joinGroupHandler = async (Id: any) => {
    try {
      setChatList((prev: any[]) =>
        prev.map((chat) =>
          chat.id === Id
            ? {
              ...chat,
              unreadCount: {
                ...chat.unreadCount,
                ppd: 0,
              },
            }
            : chat
        )
      );
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.JOIN_GROUP, {
        chatId: Id,
      });
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const clearChatHandler = async () => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CLEAR_CHAT, {
        chatId: selectedUser?.id,
      });
      setmesssageLoading(true);
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, (data: any) => {
        const updatedList = [...(data?.items || [])]?.sort(
          (a: any, b: any) =>
            new Date(a?.updatedAt).getTime() - new Date(b?.updatedAt).getTime()
        );
        setMessageList(updatedList || []);
        setmesssageLoading(false);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_MESSAGE);
      });
      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
        handleMessageResponse
      );
    } catch (err: any) {
      console.log('Error:', err.message);
    }
  };

  // Mute Unmute chat socket emit
  const muteUnMuteChatHandler = async (mute: boolean) => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.MUTE_CHAT, {
        chatId: selectedUser?.id,
        muteSeller: selectedUser?.sellerId ? mute : false,
        muteBuyer: selectedUser?.buyerId ? mute : false,
        muteTransx: selectedUser?.transxId ? mute : false,
      });
       Messagesocket.on(
      SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS,
      (response: any) => {
        handleMessageResponse(response);
        // Update local state for mute/unmute instantly
        setChatList((prev: any[]) =>
          prev.map((chat) =>
            chat.id === selectedUser?.id
              ? {
                  ...chat,
                  muted: {
                    ...chat.muted,
                    seller: selectedUser?.sellerId ? mute : chat.muted.seller,
                    buyer: selectedUser?.buyerId ? mute : chat.muted.buyer,
                    transx: selectedUser?.transxId ? mute : chat.muted.transx,
                  },
                }
              : chat
          )
        );
        setSelectedUser((prev: any) =>
          prev
            ? {
                ...prev,
                muted: {
                  ...prev.muted,
                  seller: prev?.sellerId ? mute : prev.muted.seller,
                  buyer: prev?.buyerId ? mute : prev.muted.buyer,
                  transx: prev?.transxId ? mute : prev.muted.transx,
                },
              }
            : prev
        );

        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
      }
    );
      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
        handleMessageResponse
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const createChatHandler = async () => {
    const myBuyerId = localStorage.getItem('userId');

    return new Promise<string | undefined>((resolve, reject) => {
      const CreateChatBody = {
        ppdId: myBuyerId,
        ...(selectedUser?.buyerId && { buyerId: selectedUser?.buyerId }),
        ...(selectedUser?.sellerId && { sellerId: selectedUser?.sellerId }),
        ...(selectedUser?.transxId && { transxId: selectedUser?.transxId }),
      }
      try {
        Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, (data: any) => {
          console.log("data",data)
          if (data?.success) {
            toast.success(data?.message);
            setChatList((prev: any) => {
              const filtered = prev.filter((c: any) => c.id !== '');
              return [data.data, ...filtered];
            });
            resolve(data?.data?.id); // Return the new chatId
          } else {
            reject(new Error(data?.message));
          }
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
        });
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, (err: any) => {
          reject(new Error(err?.message));
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR);
        });
      } catch (err: any) {
        reject(err);
      }
    });
  };

  const createMessageHandler = async (Id?: any) => {
    console.log('createmessage handler');
    const CreateMessageBody = {
      chatId: Id ? Id : selectedUser?.id,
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
    const tempMessage = {
      sender: 'ppd',
      __typename: 'Message',
      content: CreateMessageBody.content || null,
      mentionedRFQs: CreateMessageBody.mentionedRFQs || null,
      mentionedPOs: CreateMessageBody.mentionedPOs || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      id: crypto.randomUUID(), // Temporary ID before server response
      chatId: CreateMessageBody.chatId,
      media: CreateMessageBody.media || null,
    };
    console.log('tempMess', tempMessage);

    try {
      Messagesocket.emit(
        SOCKET_MESSAGE_EVENTS.CREATE_MESSAGE,
        CreateMessageBody
      );
        Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
        handleMessageResponse
      );
      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS,
        (serverMessage: any) => {
        console.log("serverMessage",serverMessage)
          if (serverMessage?.success) {
            setMessageList((prevMessages: any) => [
              ...prevMessages,
              tempMessage,
            ]);
          }
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
        }
      );
    } catch (err: any) {
       toast.error(err);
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
        await createMessageHandler(chatId);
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
    <Spinner show={loading}>
      {!loading && chatList?.length > 0 ? (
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
                          setSearchChat={setSearchChat} 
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
                          messageLoading={messsageLoading}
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
