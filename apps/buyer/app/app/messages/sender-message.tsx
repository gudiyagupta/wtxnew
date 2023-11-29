import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import React, { useEffect, useState } from 'react'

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
      }
      total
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

interface SenderMessageProps {
  chatId: string;
  messages: { msg: string }[];
  buyerId: string;
  sellerId: string;
  userId: string;
}

const SenderMessage: React.FC<SenderMessageProps> = ({ chatId, messages, buyerId, sellerId, userId }) => {

  const [chatItems, setChatItems] = useState([])

  useEffect(() => {
    fetchMessages()
  }, [chatId])

  const fetchMessages = async () => {
    try {
      const response = await API.graphql<GraphQLQuery<any>>({
        query: searchMessages,
        variables: { filter: { chatId: { eq: chatId } }, sort: { direction: "asc", field: "createdAt" } }
      });
      console.log(response, "response");

      if (response?.data?.searchMessages?.items) {
        const parsedItems = response.data.searchMessages.items.map((item: any) => ({
          ...item,
          content: JSON.parse(item.content)
        }))
        setChatItems(parsedItems)
      }
    } catch (error) {
      console.log(error);
    }
  }

  console.log(chatId, "chatId");

  // const handleSendMessage = async () => {
  //   if (sendMessage) {
  //     try {
  //       console.log("sendMessage", sendMessage)
  //       const content =
  //       {
  //         "productQuantity": null,
  //         "productImage": null,
  //         "productId": null,
  //         "text": sendMessage,
  //         "type": "text",
  //         "productName": null
  //       }
  //       const messageCreate = API.graphql<GraphQLQuery<any>>({
  //         query: createMessage,
  //         variables: {
  //           input: {
  //             chatId: chatId,
  //             messageSenderId: userId,
  //             senderReceiver: `${buyerId}:${sellerId}`,
  //             content: JSON.stringify(content)
  //           }
  //         }
  //       })
  //       // setSendMessage('')
  //     } catch (err) {
  //       console.log(err)
  //     }
  //   }
  // }

  return (
    <>
      <div className="senders-msg">
        <div className="rounded mb-2 w-100" style={{ width: 'fit-content' }}>
          {
            chatItems?.map((message: any) => (
              message?.senderReceiver?.split(':')[0] === '12139a13-e08e-47e1-8dad-c0446616c96c' ?
                <div className='my-5'>
                  <div className='text-end '>
                    <span className='bg-light rounded my-5 p-3'>{message?.content?.text}</span>
                  </div>
                </div> :
                <div className='my-5'>
                  <div className='text-start'>
                    <span className='bg-light rounded my-5 p-3'>{message?.content?.text}</span>
                  </div>
                </div>
            ))
          }
        </div>
      </div>
    </>
  )
}

export default SenderMessage