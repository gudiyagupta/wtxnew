"use client"
import { useEffect, useRef, useState } from "react"
// import ReceiverMessage from "./receiver-message"
import { API } from "aws-amplify"
import { GraphQLQuery, GraphQLSubscription, graphqlOperation } from "@aws-amplify/api"
import moment from "moment"
import { OnUpdateMessageSubscriptionVariables } from "graphql"
// import SenderMessage from "./sender-message"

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
        seller {
            id
            name
            image
          }
          buyerId
          sellerId
          createdAt
          updatedAt
      }
      total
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

const Chat = () => {
    // const [messages, setMessages] = useState<any>([])
    const [message, setMessage] = useState("")
    const [sellerChatsList, setSellerChatList] = useState([])
    const [buyerid, setBuyerId] = useState("")
    const [chatId, setChatId] = useState("")
    const [sellerId, setSellerId] = useState("")
    const [userId, setUserId] = useState("")
    const [chatItems, setChatItems] = useState([])
    const subRef = useRef<any>(null);


    useEffect(() => {
        const buyerUser = JSON.parse(window.localStorage.getItem("buyer") || '')
        setBuyerId(buyerUser?.buyerId)
        setUserId(buyerUser?.user?.id)
      }, [])
      

      useEffect(() =>{
       if(buyerid){
        getsearchChats()
       }
      }, [buyerid])

     const getsearchChats = async () =>{
        try {
            const response = await API.graphql<GraphQLQuery<any>>({
                query: searchChats,
                // variables: { filter: { buyerId: { eq: buyerid } } }
                variables: { filter: { buyerId: { eq: '12139a13-e08e-47e1-8dad-c0446616c96c' } } }
              });
              console.log(response, "response");
              
              setSellerChatList(response?.data?.searchChats?.items);
        } catch (error) {
            console.log(error);
        }
     }
      

     const handleChatId = (id:any, sellerId:any) =>{
        setChatId(id)
        setSellerId(sellerId)
     }


    useEffect(() => {
      if (chatId) {
        fetchMessages()
      }
      getCreatedMessages()
    }, [chatId])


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
            setChatItems((prev: any) => {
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

  
    const fetchMessages = async () => {
      try {
        const response = await API.graphql<GraphQLQuery<any>>({
          query: searchMessages,
          variables: { filter: { chatId: { eq: chatId } }, sort: { direction: "desc", field: "createdAt" } }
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
  

    const handleSubmit = async (e:any) =>{
        e.preventDefault()
        if (message) {
            try {
              const content =
              {
                "productQuantity": null,
                "productImage": null,
                "productId": null,
                "text": message,
                "type": "text",
                "productName": null
              }
             await API.graphql<GraphQLQuery<any>>({
                query: createMessage,
                variables: {
                  input: {
                    chatId: chatId,
                    messageSenderId: userId,
                    // senderReceiver: `${buyerid}:${sellerId}`,
                    senderReceiver: `12139a13-e08e-47e1-8dad-c0446616c96c:${sellerId}`,
                    content: JSON.stringify(content)
                  }
                }
              })
              setMessage('')
            } catch (err) {
              console.log(err)
            }
          }
      }

    
    
    console.log(sellerChatsList, "sellerChatsList");
    

  return (
    <div className="container-fluid">
            <div className="p-4 mb-5 position-relative" style={{backgroundColor: '#12121221'}} >
                
                <div className="row">
                  <div className="col-lg-3">
                  <div className="py-2 px-3 bg-white rounded w-100 mb-3" >
                        <div className="d-flex align-items-center">
                        <div>
                            <img src="https://freshcart.codescandy.com/assets/images/avatar/avatar-1.jpg" alt="" className="avatar avatar-md rounded-circle" />
                        </div>
                        <div className="ms-3 lh-1 w-100">
                            <div className="d-flex justify-content-between w-100">
                            <h6 className="mb-0">Alishia Jones</h6>
                            <i className="feather-icon icon-edit me-2 cursor-pointer"></i>
                            </div>
                        </div>
                        </div>
                        </div>
                  </div>
                  <div className="col-lg-9">
                  <div className="py-2 px-3 bg-white rounded w-100 mb-3" >
                        <div className="d-flex align-items-center">
                        <div>
                            <img src="https://freshcart.codescandy.com/assets/images/avatar/avatar-1.jpg" alt="" className="avatar avatar-md rounded-circle" />
                        </div>
                        <div className="ms-3 lh-1 w-100">
                            <div className="d-flex justify-content-between w-100">
                            <h6 className="mb-0">Alishia Jones</h6>
                           <div className="">
                           <i className="feather-icon icon-search me-2 cursor-pointer"></i>
                            <i className="feather-icon icon-heart me-2 cursor-pointer"></i>
                            <i className="feather-icon icon-bell me-2 cursor-pointer"></i>
                           </div>
                            </div>
                        </div>
                        </div>
                        </div>
                  </div>
                </div>

            <div className="row position-relative">
                <div className="col-lg-3" style={{height: '71vh', overflowY: 'scroll', scrollbarWidth: 'none'}}>
                   {sellerChatsList.map((item:any) =>{
                     const { updatedAt } = item;
                     const {id,sellerId, seller} = item;
                     const formattedUpdatedAt = moment(updatedAt).format('DD MMM YY, h:mm:ss a');
                            return <div className="py-5 px-3 bg-light rounded w-100 mb-3 cursor-pointer" onClick={()=> handleChatId(id,sellerId)}>
                            <div className="d-flex align-items-center">
                            <div>
                                <img src={seller?.image} alt="" className="avatar avatar-md rounded-circle" />
                            </div>
                            <div className="ms-3 lh-1 w-100">
                                <div className="d-flex justify-content-between w-100">
                                <h6 className="mb-0">{seller?.name}</h6>
                                <p className="mb-0">{formattedUpdatedAt}</p>
                                </div>
                            </div>
                            </div>
                            </div>
                        })}
                </div>

                
                <div className="col-lg-9 position-relative">
                    <div className="py-5 bg-white rounded w-100" style={{height: '65vh', overflowY: 'scroll', scrollbarWidth: 'none'}}>
                     <div className="d-flex flex-column justify-content-between h-100 ">
                     <div className="chats px-3">

                     <div className="senders-msg">
                      <div className="rounded mb-2 w-100" style={{ width: 'fit-content' }}>
                        {
                          chatItems?.map((message: any) => (
                            message?.senderReceiver?.split(':')[0] === '12139a13-e08e-47e1-8dad-c0446616c96c' ?
                              <div className='my-7'>
                                <div className='text-end '>
                                  <span className='bg-light rounded p-3'>{message?.content?.text}</span>
                                </div>
                              </div> :
                              <div className='my-7'>
                                <div className='text-start'>
                                  <span className='bg-light rounded p-3'>{message?.content?.text}</span>
                                </div>
                              </div>
                          )).reverse()
                        }
                      </div>
                    </div>
                     {/* <SenderMessage chatId={chatId} messages={messages} buyerId={buyerid} sellerId={sellerId} userId={userId}  /> */}
                     {/* <ReceiverMessage messages={messages} /> */}
                     </div>

                     <form onSubmit={handleSubmit} className="position-absolute bg-white rounded" style={{bottom: '4px', width: '97%', border: '1px solid #e0e0e0'}}>
                    <div className="d-flex justify-content-between align-items-center">
                    <input type="text" id="fname" className="form-control border-0" style={{outline: 'none'}} name="fname" placeholder="Enter Your First Name" value={message} 
                    onChange={(event)=> setMessage(event.target.value)} />
                    <i className="feather-icon fs-4 icon-image me-2 text-center mx-auto"></i>
                     <button className="me-2 fs-4 px-5 text-center mx-auto bg-success text-white rounded" style={{border: 'none', width: 'fit-content'}}>
                     <i className="feather-icon icon-send"></i>
                     </button>
                    </div>
                     </form>
                     </div>

                    </div>
                </div>
            </div>
            </div>
        </div>
  )
}

export default Chat