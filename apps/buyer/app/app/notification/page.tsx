'use client';

import { useMutation, useQuery } from '@apollo/client';
import moment from 'moment';

import { GET_NOTIFICATIONS, READ_NOTIFICATION } from '../../../graphql/queries';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { resolveBuyerNotificationType } from 'apps/buyer/utils/notificationType';

const Notification = () => {
  const router = useRouter();
  const { data, loading, refetch:listapi } = useQuery(GET_NOTIFICATIONS);
  const [markNotificationAsRead] = useMutation(READ_NOTIFICATION);
  const list = data?.listNotifications?.notificationList;
  const CountNumber = Number(data?.listNotifications?.unreadCount);
  const MarkNotificationRead = async (
    AllRead: any,
    indexId?: any,
    read?: boolean,
    typeId?: any,
    type?: any,
    title?: any,
    content?: any,
    app?: any
  ) => {
    const notificationType = resolveBuyerNotificationType({
      type,
      title,
      content,
      app,
    });

    if (read) {
      notificationType === 'CHAT'
        ? router.push('app/message')
        : notificationType === 'RFQ'
        ? router.push('app/new-rfq')
        : notificationType === 'PAYMENT'
        ? router.push('app/transactions')
        : notificationType === 'ORDER'
        ? router.push(`app/active-order/track-order/${typeId}`)
        : notificationType === 'QUOTE'
        ? router.push('app/new-rfq')
        : '';
      return; // Exit the function to avoid making the API call
    }
    try {
      const { data } = await markNotificationAsRead({
        variables: {
          index: AllRead === 'allread' ? undefined : indexId,
        },
      });
      if (data?.markNotificationAsRead?.success) {
        toast.success(data?.markNotificationAsRead?.message);
        
        notificationType === 'CHAT'
          ? router.push('app/message')
          : notificationType === 'RFQ'
          ? router.push('app/new-rfq')
          : notificationType === 'PAYMENT'
          ? router.push('app/transactions')
          : notificationType === 'ORDER'
          ? router.push(`app/active-order/track-order/${typeId}`)
          :  notificationType === 'QUOTE'
        ? router.push('app/new-rfq'):'';
        listapi()
      } else {
       toast.error(data?.markNotificationAsRead?.message);
        
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };
  return (
    <div className="">
      <div className="">
        <div className="">
          <div className="p-2 d-flex align-items-center justify-content-between">
            <h2 className="header-main-2">Notifications</h2>
            {CountNumber > 0 && (
              <div
                onClick={() => MarkNotificationRead('allread')}
                className="cursor-pointer "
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
          {list?.length > 0 ? (
            <>
              {list?.map((item: any) => (
                <div
                  key={item?.typeId}
                  className="d-flex justify-content-between cursor-pointer nots-container"
                >
                  <div
                    className="d-flex w-100"
                    onClick={() =>
                      MarkNotificationRead(
                        'read',
                        item?.index,
                        item?.read,
                        item?.typeId,
                        item?.type,
                        item?.title,
                        item?.content,
                        item?.app
                      )
                    }
                  >
                    {item?.read ? (
                      <span className="read-dot"></span>
                    ) : (
                      <span className="message-dot"></span>
                    )}

                    <h2 className="header-main-1-a">{item?.content}</h2>
                  </div>
                  <div className="w-15">
                    <span>{moment(item?.createdAt)?.format('lll')}</span>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              {' '}
              <div className="text-center mt-4"> No Notification Found</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notification;
