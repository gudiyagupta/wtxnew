import React from 'react';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import toast from 'react-hot-toast';
import { findCommonDates, formatDate } from 'apps/buyer/utils/functions';
import { Spinner } from '@wtx/shared/ui';
import { DOC_ICON, PDF_ICON } from 'apps/buyer/assets';

interface ChatComponentProps {
  media: any[];
  searchMessage: any[];
  mentionedPoList: any[];
  mentionedRfqList: any[];
  startDate: any;
  endDate: any;
  customSelected: boolean;
  messageList: any[];
  chatContainerRef: React.RefObject<HTMLDivElement>;
  setSearchMessageList: (messages: any[]) => void;
  SetStartDate: (date: Date) => void;
  rfqdata: any;
  searchMessageList: any;
  router: any;
  messageLoading: boolean;
}

const ChatComponent: React.FC<ChatComponentProps> = ({
  media,
  searchMessage,
  mentionedPoList,
  mentionedRfqList,
  startDate,
  endDate,
  customSelected,
  messageList,
  chatContainerRef,
  setSearchMessageList,
  SetStartDate,
  searchMessageList,
  rfqdata,
  router,
  messageLoading,
}) => {
  const getMessageClass = () => {
    if (media?.length > 0) return 'message-fixed-height1';
    if (searchMessage?.length > 0) return '';
    if (mentionedPoList?.length || mentionedRfqList?.length)
      return 'message-fixed-height2';
    return 'message-fixed-height';
  };

  const normalizeDate = (date: Date) => moment(date).startOf('day').valueOf();
  const groupMessagesByDate = () => {
    const messagesByDate: any = {};
    const list = searchMessage?.length ? searchMessageList : messageList;
    list?.forEach((message: any) => {
      const updatedAtDate = message?.updatedAt?.split('T')[0];
      if (!messagesByDate[updatedAtDate]) {
        messagesByDate[updatedAtDate] = [];
      }
      messagesByDate[updatedAtDate].push(message);
    });
    return messagesByDate;
  };

  // Group messages by updatedAt date
  const messagesByDate = groupMessagesByDate();

  // Find common dates
  const commonDates = findCommonDates(messagesByDate);
  // Create an array of messages for each common date
  const commonMessages: any = {};
  commonDates.forEach((date) => {
    commonMessages[date] = messagesByDate[date];
  });
  const handleRFqRedirection = (item: any) => {
    const QuoteIdData = rfqdata?.mentionRFQ?.items?.filter(
      (fd: any) => fd?.id === item?.id
    );
    if (item?.type === 'Open' || item?.type === 'Invited') {
      if (QuoteIdData?.length !== 0)
        router.push(
          `/app/rfq/view-details/ongoing/quote/${item?.id}/${QuoteIdData?.[0]?.quoteId}`
        );
      else {
        window.location.href = `/app/rfq/view-details/ongoing/open/${item?.id}`;
      }
    } else {
      window.location.href = `/app/rfq/view-details/accepted/ppd/raised/${item?.id}`;
    }
  };
  return (
    <div className={`${getMessageClass()} pb-2`} ref={chatContainerRef}>
      <Spinner show={messageLoading}>
        <div className="mt-0">
          <div className="pt-2 ms-1 chat-container">
            {searchMessage?.length > 0 && (
              <div className="d-flex mt-0">
                {customSelected && (
                  <div className="p-0 add-vehicle w-20 ms-2">
                    <label className="w-100">
                      <DatePicker
                        showIcon
                        value={startDate ? formatDate(startDate, 'l') : ''}
                        placeholderText="From"
                        autoComplete="off"
                        name="startDate"
                        onChange={(e: any) => {
                          if (endDate) {
                            const currentDateStart = normalizeDate(new Date(e));
                            const currentDateEnd = normalizeDate(
                              new Date(endDate)
                            );

                            if (currentDateStart < currentDateEnd) {
                              toast.error(
                                'Start date cannot be less than End date'
                              );
                              return;
                            }

                            const updatedMessageList = messageList?.filter(
                              (item: any) =>
                                normalizeDate(new Date(item?.updatedAt)) <=
                                  currentDateEnd &&
                                normalizeDate(new Date(item?.updatedAt)) >=
                                  currentDateStart
                            );
                            setSearchMessageList(updatedMessageList);
                          }
                          SetStartDate(e);
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            <div
              className={`${
                searchMessage?.length ? 'chat-content-height' : 'chat-content'
              }`}
            >
              {messageLoading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : commonDates?.length > 0 ? (
                commonDates?.map((date: any) => (
                  <div key={date}>
                    <small className="d-block pt-1 me-1 text-center text-black mt-1">
                      {formatDate(date, 'DD/MM/YYYY')}
                    </small>
                    {commonMessages[date]?.map((message: any) => (
                      <div
                        key={message?.id}
                        className={`chat-container d-flex flex-column ${
                          message?.sender === 'buyer'
                            ? 'align-items-end'
                            : 'align-items-start'
                        }`}
                      >
                        {message?.media?.map((item: any, index: number) => (
                          <div key={index} className="mx-2 position-relative">
                            {item?.type === 'image' ? (
                              <a href={item?.url} target="_blank">
                                <img
                                  alt="product_image"
                                  src={item?.url}
                                  height={100}
                                  width={160}
                                  className="object-fit-contain cursor-pointer"
                                />
                              </a>
                            ) : item?.type === 'video' ? (
                              <a
                                href={item?.url}
                                target="_blank"
                                className="d-flex gap-2 mb-2"
                              >
                                <video
                                  autoPlay
                                  muted
                                  loop
                                  className="video-message"
                                >
                                  <source src={item?.url} type="video/mp4" />
                                </video>
                              </a>
                            ) : (
                              <a href={item?.url} target="_blank">
                                <img
                                  alt="product_image"
                                  src={
                                    item?.type.includes('word')
                                      ? DOC_ICON
                                      : PDF_ICON
                                  }
                                  height={100}
                                  width={100}
                                  className="object-fit-contain cursor-pointer"
                                />
                              </a>
                            )}
                          </div>
                        ))}

                        <p className="mb-0 text-right">
                          {(message?.mentionedPOs?.length > 0 ||
                            message?.mentionedRFQs?.length > 0) && (
                            <div>
                              <span className="mb-0 text-primary font-size-10 fw-bold">
                                Mentions -{' '}
                              </span>
                              {message?.mentionedPOs?.map((item: any) => (
                                <span
                                  key={item?.id}
                                  onClick={() => {
                                    window.location.href = `/app/rfq/view-details/accepted/${
                                      item?.type === 'Seller'
                                        ? 'seller'
                                        : 'ppd/received'
                                    }/${item?.id}`;
                                  }}
                                  className="text-info m-0 p-0 me-2 font-size-10 cursor-pointer"
                                >
                                  @PO_ID_{item?.id}{' '}
                                </span>
                              ))}
                              {message?.mentionedRFQs?.map((item: any) => (
                                <span
                                  key={item?.id}
                                  onClick={() => handleRFqRedirection(item)}
                                  className="text-info m-0 p-0 me-2 font-size-10 cursor-pointer"
                                >
                                  @RFQ_ID_{item?.id}{' '}
                                </span>
                              ))}
                            </div>
                          )}
                        </p>

                        {message?.content?.text && (
                          <div className="chat-bubble mb-2">
                            <p className="mb-0 ms-3">
                              {message?.content?.text}
                            </p>
                          </div>
                        )}

                        <small className="d-block pt-0 me-1">
                          {formatDate(message?.updatedAt, 'h:mm A')}
                        </small>
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <>
                  <span className="d-flex justify-content-center">
                    No chat found
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </Spinner>
    </div>
  );
};

export default ChatComponent;
