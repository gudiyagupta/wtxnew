'use client';
import { useQuery, useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

import { GET_NOTIFICATION_LIST } from 'apps/seller/graphql/queries/notifications';
import { MARK_AS_READ_NOTIFICATION } from 'apps/seller/graphql/mutation/notifications';
import { formatDate } from 'apps/seller/utils/functions';
import { resolveSellerNotificationType } from 'apps/seller/utils/notificationType';

// import './index.css';

const Notifications = () => {
  const router = useRouter();
  // api - get notification list
  const {
    data: notificationData,
    loading: notificationListLoading,
    refetch: refetchNotification,
  } = useQuery(GET_NOTIFICATION_LIST);

  const notificationList =
    notificationData?.listNotifications?.notificationList;
  const unreadCount = Number(
    notificationData?.listNotifications?.unreadCount ?? 0
  );

  // api - mark as read
  const [markAsReadAction] = useMutation(MARK_AS_READ_NOTIFICATION);

  // function to call api - mark as read all notification
  const handleMarkAsRead = async (index?: string) => {
    // Mark-all sends an empty index rather than omitting the argument — the API
    // returns success: false when the `index` key is absent from the payload.
    const variables = index ? { index: index } : { index: '' };
    try {
      const { data } = await markAsReadAction({ variables });
      if (data?.markNotificationAsRead?.success) {
        if (!index) toast.success(data?.markNotificationAsRead?.message);
        refetchNotification();
      } else {
        toast.error(data?.markNotificationAsRead?.message);
      }
    } catch (error: any) {
      console.log(error);
    }
  };

  // redirection route
  const getRedirectionRoute = (type: string) => {
    switch (type) {
      case 'RFQ':
        return '/app/new-rfq';
      case 'CHAT':
        return '/app/message';
      case 'QUOTE':
        return '/app/new-rfq';
      case 'PAYMENT':
        return '/app/payment';
      case 'ORDER':
        return '/app/active-order';
      case 'PRODUCT':
        return '/app/product';
      default:
        return (window.location.href = '/app/notifications');
    }
  };

  // function to handle message redirection
  const handleMessageRedirection = (type: string) => {
    if (type !== '' && type !== 'OTHER') {
      const route = getRedirectionRoute(type);
      router.push(route);
    }
  };

  return (
    <div className="">
      <div className="">
        <div className="">
          <div className="p-2 d-flex align-items-center justify-content-between">
            {/* title */}
            <div>

              <h2 className="header-main-2">Notifications</h2>
            </div>
            {/* Mark as all read */}
            {unreadCount > 0 && (
              <div
                className="cursor-pointer mb-3"
                onClick={() => handleMarkAsRead()}
              >
                <span>
                  <img
                    src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kouc5tc75p.png"
                    alt="tick"
                  />
                </span>
                <span> Mark as all read</span>
              </div>
            )}
          </div>

          {/* notification list */}
          <div className="bg-white rounded-2">
            {notificationListLoading ? (
              <>
                <div
                  className="d-flex justify-content-center align-items-center"
                  style={{ height: '30rem' }}
                >
                  <div className="spinner-border primary" role="status"></div>
                </div>
              </>
            ) : (
              <>
                {notificationList ? (
                  notificationList?.length > 0 &&
                  notificationList?.map((item: any) => (
                    <div
                      key={item?.typeId}
                      className={`${!item?.read ? 'bg-light-info' : ''
                        } d-flex justify-content-between align-items-center cursor-pointer nots-container p-3 flex-wrap`}
                      onClick={() => {
                        const notificationType = resolveSellerNotificationType(item);
                        if (notificationType) handleMessageRedirection(notificationType);
                        if (!item?.read) handleMarkAsRead(item?.index);
                      }}
                    >
                      {/* content + dot */}
                      <div className="d-flex align-items-center flex-grow-1">
                        {!item?.read && <span className="message-dot me-2"></span>}
                        <h2 className="header-main-1-a m-0">{item?.content}</h2>
                      </div>

                      {/* time */}
                      <div className="text-muted ms-3 mt-2 mt-md-0 text-md-end">
                        <span>{formatDate(item?.createdAt, 'lll')}</span>
                      </div>
                    </div>


                  ))
                ) : (
                  <>
                    <div className="d-flex align-items-center justify-content-center h100px">
                      No notifications found
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
