'use client';
import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';

const MentionPoModal = (props: any) => {
  const { value, setValue, onClose } = props;
  const data = [
    {
      title: 'Order ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-vkrnchht5n.png',
    },
    {
      title: 'Order ID:',
      title_value: '#12345678',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-vkrnchht5n.png',
    },
    {
      title: 'Order ID:',
      title_value: '#2356',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-vkrnchht5n.png',
    },
    {
      title: 'Order ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-vkrnchht5n.png',
    },
    {
      title: 'Order ID:',
      title_value: '#xxxxxx',
      subtitle1: 'Product Name',
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: '1000Units',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-vkrnchht5n.png',
    },
  ];

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Function to handle item click and update selected index
  const handleItemClick = (index: number) => {
    setSelectedIndex(index);
  };


  const handleId = () => {
    if (selectedIndex !== null) {
      const selectedOrderId = data[selectedIndex].title_value;
      const newValue = `${value} @Order ID: ${selectedOrderId}`; // Concatenate previous content with order ID
      setValue(newValue);
    }
    onClose();
  };

  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      id="exampleModalCenter"
      role="dialog"
      aria-labelledby="exampleModalCenterTitle"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content position-relative">
          <div
            className="position-absolute"
            style={{ right: '8px', top: '10px' }}
          >
            <img
              src={CloseIcon.src}
              alt="close"
              className="cursor-pointer"
              onClick={props.onClose}
            />
          </div>
          <div className="modal-header pb-0">
            <h4 className="modal-title" id="exampleModalLongTitle">
              Orders
            </h4>
          </div>

          <form className="p-5" role="search">
            <input
              className="form-control pe-5 ps-5 rfd_message_input"
              placeholder="Search"
              aria-label="Search"
              type="search"
            />
          </form>

          <div className="modal-body" style={{ padding: '0px 30px' }}>
            <div className="flex-column d-flex">
              {data.map((item: any, index: number) => (
                <div key={index} className="d-flex align-items-center mb-3">
                  <div>
                    <img
                      className="product-img"
                      src={
                        item.image ||
                        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png'
                      }
                      alt="product"
                    />
                  </div>
                  <div className="d-flex flex-column prod-detail position-relative h-100">
                    <p className="mb-2">
                      <span
                        className={`tit-1 ${
                          item.title ? 'visible' : 'invisible'
                        }`}
                      >
                        {item.title ? item.title : 'RFQ ID: '}
                      </span>
                      <span
                        className={`tit-2 ${
                          item.title ? 'visible' : 'invisible'
                        }`}
                      >
                        {' '}
                        {item.title_value ? item.title_value : '#xxxxxx'}
                      </span>
                    </p>
                    <p className="tit-3 mb-0">
                      {item.subtitle1 ? item.subtitle1 : 'Product Name'}
                    </p>
                    <p className="rfq-title-4 mb-1">
                      {item.subtitle2 ? item.subtitle2 : 'Quantity Ordered:'}
                      {item.subtitle2_value
                        ? item.subtitle2_value
                        : '1000Units'}
                    </p>
                  </div>
                  <div className="justify-content-end align-items-center">
                    <input
                      className="form-check-input custom-check"
                      type="checkbox"
                      value=""
                      id={`flexCheckChecked-${index}`}
                      checked={selectedIndex === index}
                      onChange={() => handleItemClick(index)}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="w-100 d-flex justify-content-center">
              <button
                type="submit"
                className="btn-internal-submit-button mb-4 mt-4"
                data-dismiss="modal"
                onClick={handleId}
              >
                Select
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MentionPoModal;
