"use client"
/* eslint-disable @nx/enforce-module-boundaries */
import { AdminPageHeader } from "@wtx/shared/ui";
import { useRef } from 'react'
import { useEffect, useState } from "react";
import { API } from "aws-amplify";
import { GraphQLQuery, GraphQLSubscription, graphqlOperation } from "@aws-amplify/api";
import moment from "moment";
import { OnUpdateMessageSubscriptionVariables } from "graphql";
import toast from "react-hot-toast";

const Chat = () => {
    const [chatId, setChatId] = useState<string>('')
    const [chats, setChats] = useState<any>()
    const [currentSeller, setCurrentSeller] = useState<any>({})
    const [chatMessages, setChatMessages] = useState<any>([])
    const [sendMessage, setSendMessage] = useState('')
    const subRef = useRef<any>(null);

    useEffect(() => {
        let temp = JSON.parse(localStorage?.getItem('seller') || '')
        setCurrentSeller(temp)
        getCreatedMessages()
    }, [])

    useEffect(() => {
        if (currentSeller?.sellerId)
            handleGetChat()
    }, [currentSeller])

    const getCreatedMessages = () => {
        if (subRef.current) {
            subRef.current.unsubscribe();
        }
        const variables = {
            filter: { chatId: { eq: chatId } }
        }
        subRef.current = API.graphql<GraphQLSubscription<OnUpdateMessageSubscriptionVariables>>(
            graphqlOperation(onCreateMessage, variables)
        ).subscribe({
            next: ({ provider, value }: any) => {
                setChatMessages((prev: any) => {
                    const newMessage = {
                        content: JSON.parse(value?.data?.onCreateMessage?.content),
                        senderReceiver: value?.data?.onCreateMessage?.senderReceiver
                    };
                    const updatedMessages: any = [newMessage, ...prev];
                    return updatedMessages;
                });
            },
            error: (error) => console.warn(error)
        });
    }

    useEffect(() => {
        if (chatId) {
            handleGetChatMessages()
        }
        getCreatedMessages()
    }, [chatId])




    const handleGetChatMessages = async () => {
        try {
            const chatMessages = await API.graphql<GraphQLQuery<any>>({
                query: searchMessages,
                variables: {
                    filter: { chatId: { eq: chatId } },
                    sort: { direction: 'desc', field: 'updatedAt' }
                }
            })
            chatMessages?.data?.searchMessages?.items?.map((item: any) => {
                item.content = JSON.parse(item?.content || '')
            })
            setChatMessages(chatMessages?.data?.searchMessages?.items)
        } catch (err) {
            console.log(err)
        }

    }

    const handleGetChat = async () => {
        try {
            const allChats = await API.graphql<GraphQLQuery<any>>({
                query: searchChats,
                variables: {
                    filter: { sellerId: { eq: currentSeller?.sellerId } },
                    sort: { direction: 'desc', field: 'chatMessageId' }
                }
            })
            if (allChats?.data?.searchChats?.items[0]?.message) {
                allChats?.data?.searchChats?.items?.map((item: any) => {
                    item.message.content = JSON.parse(item?.message?.content || '[]')
                })
            }
            setChats(allChats?.data?.searchChats?.items)
        } catch (err) {
            console.log(err)
        }
    }

    const handleSendMessage = async () => {
        if (sendMessage?.trim()) {
            try {
                const buyerId = chats[chats.findIndex((item: any) => item?.id === chatId)]?.buyerId
                const content =
                {
                    "productQuantity": null,
                    "productImage": null,
                    "productId": null,
                    "text": sendMessage,
                    "type": "text",
                    "productName": null
                }
                const messageCreate = API.graphql<GraphQLQuery<any>>({
                    query: createMessage,
                    variables: {
                        input: {
                            chatId: chatId,
                            messageSenderId: currentSeller?.user?.id,
                            senderReceiver: `${currentSeller?.sellerId}:${buyerId}`,
                            content: JSON.stringify(content)
                        }
                    }
                })
                setSendMessage('')
            } catch (err) {
                console.log(err)
            }
        } else {
            toast.error('please enter valid message')
        }
    }

    return (
        <>
            <div className="mx-7">
                <AdminPageHeader name='Chat' />
            </div>
            <div className="mx-10 bg-light" style={{ height: "75vh" }}>
                <div className="row mx-2 py-2" style={{ height: "100%" }}>
                    <div className="chat col-lg-4" style={{ height: "100%", overflowY: "auto" }} id="scroll-style">
                        {
                            chats?.map((charData: any) => (
                                <div className="cursor-pointer mb-3" key={charData?.id} onClick={() => setChatId(charData?.id)}>
                                    <Contact userId={chatId || ''} id={charData?.id} name={charData?.buyer?.name} image_url={charData?.buyer?.image} last_message={charData?.message?.content?.text} date={(moment(charData?.message?.createdAt).local().format("D-MMM-YY, HH:mm")).toString()} />
                                </div>
                            ))
                        }
                    </div>
                    <div className="message col-lg-8 bg-white pb-3 pe-5" style={{ height: "100%" }} >
                        <div className="w-100 d-flex flex-column-reverse p-2 my-2" style={{ height: "90%", overflowY: "auto" }} id="scroll-style">
                            {!chatId && <p>Welcome to Chat</p>}
                            {chatId &&
                                chatMessages?.map((message: any, index: any) => {
                                    return message?.senderReceiver?.split(':')[0] === currentSeller?.sellerId ? (
                                        <div>
                                            <SenderMessage key={index} content={message?.content?.text} timestamp={(moment(message?.updatedAt).local().format("D-MMM-YY, HH:mm")).toString()} />
                                        </div>
                                    ) : (
                                        <div>
                                            <ReceiverMessage key={index} content={message?.content?.text} timestamp={(moment(message?.updatedAt).local().format("D-MMM-YY, HH:mm")).toString()} />
                                        </div>
                                    )
                                })
                            }
                        </div>
                        {chatId &&
                            <form className="form d-flex align-items-end justify-content-center" onSubmit={(e) => e.preventDefault()}>
                                <div className="form-group mx-sm-3 mt-2 col-10">
                                    <input type="text" className="form-control" id="inputtext" placeholder="Text message" value={sendMessage || ''} onChange={(e) => setSendMessage(e.target.value)} />
                                </div>
                                <button className="btn btn-primary mt-2 me-1 col-1" onClick={() => handleSendMessage()}><i className="bi bi-send"></i></button>
                                <div className="btn-group dropup-center">
                                    <button type="button" className="btn btn-secondary" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                                        <i className="bi bi-paperclip"></i>
                                    </button>
                                    <div className="dropdown-menu">
                                        <div className="file-input">
                                            <input type="file" name="file-input" id="file-input" className="file-input__input" />
                                            <label className="file-input__label" htmlFor="file-input">
                                                <i className="bi bi-image primary"></i>
                                                <span className="ms-1">Image</span></label>
                                        </div>

                                        <div className="file-input">
                                            <input type="file" name="file-input" id="file-input" className="file-input__input" />
                                            <label className="file-input__label" htmlFor="file-input">
                                                <i className="bi bi-play-btn primary"></i>
                                                <span className="ms-1">Video</span></label>
                                        </div>

                                        <div className="file-input">
                                            <input type="file" name="file-input" id="file-input" className="file-input__input" />
                                            <label className="file-input__label" htmlFor="file-input">
                                                <i className="bi bi-file-earmark primary"></i>
                                                <span className="ms-1">Document</span></label>
                                        </div>

                                    </div>
                                </div>
                            </form>
                        }
                    </div>
                </div>
            </div>
        </>
    )
}

export default Chat;

interface ContactProps {
    name: string;
    image_url: string;
    last_message: string;
    date: string;
    id: string,
    userId: any
}

const Contact = ({ name, image_url, last_message, date, id, userId }: ContactProps) => {
    return (
        <div className="p-2 d-flex gap-1 align-items-center" style={{ background: userId === id ? 'black' : 'white', color: userId === id ? 'white' : 'black' }}>
            <div className="d-flex justify-content-start align-items-center m-2">
                <img src={image_url} alt="dp" width={40} height={40} className=" rounded-circle" />
            </div>
            <div className="w-100">
                <div className="d-flex flex-row justify-content-between w-100 ">
                    <p>{name}</p>
                    <small className={`${userId === id ? 'text-white' : 'text-dark'}`}>{date}</small>
                </div>
                {/* <p>{last_message}</p> */}
            </div>
        </div>
    )
}

interface MessageProps {
    content: string;
    timestamp: string
}

const SenderMessage = (message: MessageProps) => {
    return (
        <div className="sendermessage text-end" style={{ overflowWrap: 'break-word' }}>
            <div>
                <span className="p-2 m-1 rounded" style={{ background: 'black', color: 'white' }}>{message.content}</span>
            </div>
            <div className="ms-3 m-1">
                <small className="text-muted">{message.timestamp}</small>
            </div>
        </div>
    )
}


const ReceiverMessage = (message: MessageProps) => {
    return (
        <div className="receivermessage text-start">
            <div>
                <span className="bg-light p-2 m-1 rounded">{message.content}</span>
            </div>
            <div className="ms-3 m-1">
                <small className="text-muted">{message.timestamp}</small>
            </div>
        </div>
    )
}

const searchChats = /* GraphQL */ `
  query SearchChats(
    $filter: SearchableChatFilterInput
    $sort: [SearchableChatSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableChatAggregationInput]
  ) {
    searchChats(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
         message {
        content
        id
        createdAt
      }
       buyer {
        address
        age
        name
        image
        gender
        email
      }
        __typename
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
              __typename
            }
          }
        }
        __typename
      }
      __typename
    }
  }
`;

const searchMessages = /* GraphQL */ `
  query SearchMessages(
    $filter: SearchableMessageFilterInput
    $sort: [SearchableMessageSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableMessageAggregationInput]
  ) {
    searchMessages(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        chatId
        sellerId
        buyerId
        senderReceiver
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
        __typename
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
              __typename
            }
          }
        }
        __typename
      }
      __typename
    }
  }
`;

const createMessage = /* GraphQL */ `
  mutation CreateMessage(
    $input: CreateMessageInput!
    $condition: ModelMessageConditionInput
  ) {
    createMessage(input: $input, condition: $condition) {
      id
      chatId
      chat {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
        __typename
      }
      sellerId
      seller {
        id
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        rating
        bank
        age
        gender
        industryId
        businessId
        createdAt
        updatedAt
        __typename
      }
      buyerId
      buyer {
        id
        buyerType
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
        __typename
      }
      parentMessage {
        id
        chatId
        sellerId
        buyerId
        senderReceiver
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
        __typename
      }
      sender {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
        __typename
      }
      senderReceiver
      content
      media
      readBy
      createdAt
      updatedAt
      messageParentMessageId
      messageSenderId
      __typename
    }
  }
`;

const onCreateMessage = /* GraphQL */ `
  subscription OnCreateMessage($filter: ModelSubscriptionMessageFilterInput) {
    onCreateMessage(filter: $filter) {
      id
      chatId
      chat {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
        __typename
      }
      sellerId
      seller {
        id
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        rating
        bank
        age
        gender
        industryId
        businessId
        createdAt
        updatedAt
        __typename
      }
      buyerId
      buyer {
        id
        buyerType
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
        __typename
      }
      parentMessage {
        id
        chatId
        sellerId
        buyerId
        senderReceiver
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
        __typename
      }
      sender {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
        __typename
      }
      senderReceiver
      content
      media
      readBy
      createdAt
      updatedAt
      messageParentMessageId
      messageSenderId
      __typename
    }
  }
`;
