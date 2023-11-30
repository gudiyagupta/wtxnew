"use client"
import { useEffect, useRef, useState } from "react"
// import ReceiverMessage from "./receiver-message"
import { API, Storage } from "aws-amplify"
import { GraphQLQuery, GraphQLSubscription, graphqlOperation } from "@aws-amplify/api"
import moment from "moment"
import { OnUpdateMessageSubscriptionVariables } from "graphql"
import toast from "react-hot-toast"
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
    const [assets, setAssets] = useState<any[]>([]);

    console.log(assets, "assets");
    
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
                variables: { filter: { buyerId: { eq: buyerid } } }
              });              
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
                      media: JSON.parse(value?.data?.onCreateMessage?.media),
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
  
        if (response?.data?.searchMessages?.items) {
          const parsedItems = response.data.searchMessages.items.map((item: any) => ({
            ...item,
            content: JSON.parse(item.content),
            media: JSON.parse(item.media)
          }))
          setChatItems(parsedItems)
        }
      } catch (error) {
        console.log(error);
      }
    }
  
    const handleFileChange = async (e:any, type:any) =>{
      console.log(e, "event");
      

      if (e.target.files) {
       const file = e.target.files[0]
       const stored = await Storage.put(`WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]}`, file, { contentType: file.type });
       const url = await Storage.get(stored.key, { level: 'public' })
       let ImageUrl = url.split('?')[0]
       
       if(ImageUrl){
        const parts = ImageUrl.split('/');
        const filename = parts[parts.length - 1];
        const id = filename.split('.')[0];
        const name = filename
        const updatedAssets  = [...assets, {url: ImageUrl, type, id, name} ]
        setAssets(updatedAssets)
        // const assetsJsonString = JSON.stringify(updatedAssets);
        // console.log("Assets JSON:", assetsJsonString);
       }

     }
     }

     const handleRemoveItem = (indexToRemove: number) =>{
     const updatedAssets =assets.filter((_, index) => index != indexToRemove)
     setAssets(updatedAssets)
     }
     

    const handleSubmit = async (e:any) =>{
        e.preventDefault()
        const assetsJsonString = JSON.stringify(assets); 
        // const trimmedMessage = message.trim();
        // if (trimmedMessage.length === 0 && (!assets || assets.length === 0)) {
        //   return; 
        // }
        if (message?.trim() || assets?.length > 0) {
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
                    senderReceiver: `${buyerid}:${sellerId}`,
                    content: JSON.stringify(content),
                    media: assetsJsonString,
                  }
                }
                
              })
              setMessage('')
              setAssets([])
              toast.success('success')
            } catch (err) {
              console.log(err)
            }
          }else {
            toast.error('please enter valid message')
        }
      }
    

      console.log(chatItems, "assets.length");
      
     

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
                        return <div className={`py-5 px-3 rounded w-100 mb-3 cursor-pointer ${chatId === id ? 'bg-dark text-white' : 'bg-light'}`} onClick={()=> handleChatId(id,sellerId)}>
                        <div className="d-flex align-items-center">
                        <div>
                            <img src={seller?.image} alt={seller?.name ? seller?.name : 'worldtradex'} className="avatar avatar-md rounded-circle" />
                        </div>
                        <div className="ms-3 lh-1 w-100">
                            <div className="w-100">
                            <h6 className={`mb-0 ${chatId === id && 'text-white'}`}>{seller?.name}</h6>
                            <p className="mb-0 mt-2">{formattedUpdatedAt}</p>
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
                            message?.senderReceiver?.split(':')[0] === `${buyerid}` ?
                              <div className='my-7'>
                                <div className='text-end '>
                                  <span className='bg-light rounded p-3'>{message?.content && message?.content?.text}</span>
                                </div>
                                <div className="text-end my-7">
                                {message?.media && message?.media?.map((item:any) => <img src={item?.url} style={{width: '100px'}} className="rounded" alt="" /> )}
                                </div>
                              </div> :
                              <div className='my-7'>
                                <div className='text-start'>
                                  <span className='bg-light rounded p-3'>{message?.content && message?.content?.text}</span>
                                  <img src={message?.media} alt="" className="img-fluid" />
                                </div>
                                <div className="text-start my-7">
                                {message?.media && message?.media?.map((item:any) => <img src={item?.url} style={{width: '100px'}} className="rounded" alt="" /> )}
                                </div>
                              </div>
                          )).reverse()
                        }
                      </div>
                    </div>
                     </div>

                  {/* card */}
                 {chatId && assets.length > 0 && <div className="mx-4">
                  <div className="card mb-3 card-lift w-auto">
                    <div className="card-body text-center py-6 text-center d-flex justify-content-start flex-wrap">
                    {assets?.map((item, index) => {
                  return (
                    <div className="position-relative me-3" key={index}>
                      {item.type === 'Image' && (
                        <img src={item?.url} alt="image" className="img-fluid" style={{ width: '75px' }} />
                      )}
                      {item.type === 'Video' && (
                        <video autoPlay muted loop className='d-block ' style={{ width: '100px', height: '100px' }}>
                        <source src={item?.url} type='video/mp4' />
                    </video>
                      )}
                      {item.type === 'Document' && (
                        <div className="document-display">
                          <img src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png" alt="" className="img-fluid" style={{ width: '75px' }} />
                        </div>
                      )}
                      <div className="position-absolute bg-dark p-1 rounded cursor-pointer" onClick={()=> handleRemoveItem(index)} style={{ top: '0', right: '0' }}>
                        <i className="bi bi-x-circle"></i>
                      </div>
                    </div>
                  );
                })}
                    </div>
                  </div>
                  </div>} 


                     {chatId ?  <form onSubmit={handleSubmit} className="position-absolute bg-white rounded" style={{bottom: '4px', width: '97%', border: '1px solid #e0e0e0'}}>
                    <div className="d-flex justify-content-between align-items-center">
                    <input type="text" id="fname" className="form-control border-0" style={{outline: 'none'}} name="fname" placeholder="Enter Your First Name" value={message} 
                    onChange={(event)=> setMessage(event.target.value)} />
                    {/* <i className="feather-icon fs-4 icon-paperclip me-2 text-center mx-auto cursor-pointer"></i> */}

                    <div className="btn-group dropup-center">
                          <button type="button" className="btn btn-secondary" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                              <i className="bi bi-paperclip"></i>
                          </button>
                          <div className="dropdown-menu">
                              <div className="file-input">
                                  <input type="file" accept="image/*" name="file-input" typeof="" id="file-input" className="file-input__input"
                                      onChange={(e) => handleFileChange(e, 'Image')} />
                                  <label className="file-input__label" htmlFor="file-input">
                                      <i className="bi bi-image primary"></i>
                                      <span className="ms-1">Image</span>
                                      </label>
                              </div>
                              <br />

                              <div className="file-input">
                                  <input type="file" accept="video/*" name="file-input" id="file-input" className="file-input__input"
                                      onChange={(e) => handleFileChange(e, 'Video')} />
                                  <label className="file-input__label" htmlFor="file-input">
                                      <i className="bi bi-play-btn primary"></i>
                                      <span className="ms-1">Video</span></label>
                              </div>
                              <br />

                              <div className="file-input">
                                  <input type="file" name="file-input" id="file-input" className="file-input__input"
                                      accept=".doc, .docx, .pdf, .txt, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/pdf, text/plain"
                                      onChange={(e) => handleFileChange(e, 'Document')}
                                  />
                                  <label className="file-input__label" htmlFor="file-input">
                                      <i className="bi bi-file-earmark primary"></i>
                                      <span className="ms-1">Document</span></label>
                              </div>
                          </div>
                      </div>

                    <button type="submit" className="btn btn-primary"> send </button>
                    </div>
                     </form> : 
                     <div className="card mb-3 card-lift">
                      <div className="card-body text-center py-6 text-center">
                        <div>Select Seller to start conversation</div>
                      </div>
                    </div>
                     }
                     </div>
                    </div>
                </div>
            </div>
            </div>
        </div>
  )
}

export default Chat