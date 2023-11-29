import moment from 'moment';
import React from 'react'

interface SellerChatProps {
  sellerChatMsg: {
    id: string;
    seller: {
      id: string;
      name: string;
      image: string;
    };
    updatedAt: string;
  };
}

const SellerChat: React.FC<SellerChatProps> = ({sellerChatMsg}) => {
  const { updatedAt } = sellerChatMsg;
  const {id, seller} = sellerChatMsg;
  const formattedUpdatedAt = moment(updatedAt).format('DD MMM YYYY, h:mm:ss a');
  
  console.log(seller, "seller");

  
  return (
          <div className="py-5 px-3 bg-light rounded w-100 mb-3" >
            <div className="d-flex align-items-center">
            <div>
                <img src={seller?.image} alt="" className="avatar avatar-md rounded-circle" />
            </div>
            <div className="ms-3 lh-1 w-100">
                <div className="d-flex justify-content-between w-100">
                <h6 className="mb-0">{seller?.name}</h6>
                <p className="mb-0">{formattedUpdatedAt}</p>
                </div>
                <small>Sales Manager</small>
            </div>
            </div>
            </div>
  )
}

export default SellerChat