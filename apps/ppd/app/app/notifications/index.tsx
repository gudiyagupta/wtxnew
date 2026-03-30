'use client';
import React from 'react';
import { useQuery, useMutation } from '@apollo/client';
import moment from 'moment';
import { useRouter } from 'next/navigation';

import { GET_NOTIFICATIONS } from 'apps/ppd/graphql/queries';
import { MARK_AS_READ_MUTATION } from 'apps/ppd/graphql/mutation/query';
import { resolvePpdNotificationType } from 'apps/ppd/utils/notificationType';
import CenteredLoader from 'apps/ppd/components/spinner/CenteredLoader';

const Notification = () => {
  const { data, loading, refetch } = useQuery(GET_NOTIFICATIONS);
  const [markAsReadNotification] = useMutation(MARK_AS_READ_MUTATION);
  const router = useRouter();

  const list = data?.listNotifications?.notificationList;
  const isNotificationLoading = loading && !data?.listNotifications;

  const handleNotificationRedirection = (data: any) => {
    const notificationType = resolvePpdNotificationType(data);

    switch (notificationType) {
      case 'CHAT':
        return router.push('app/message');
      case 'RFQ':
        return router.push('app/rfq');
      case 'PAYMENT':
        return router.push('app/transactions');
      case 'ORDER':
        return router.push(`/app/order-history/${data?.typeId}`);

      default:
        break;
    }
  };
  const handleMarkAsRead = async (data: any, index: string) => {
    try {
      const { data: newData } = await markAsReadNotification({
        variables: {
          index: index || '',
        },
      });
      if (newData?.markNotificationAsRead?.success) {
        refetch();
        if (data) {
          handleNotificationRedirection(data);
        }
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col">
          <div className="card p-0 chat-card  ">
            <div className="border-bottom text-end">
              {list?.length && (
                <button className="bg-transparent border-0 " type="button">
                  <h6
                    className="see-all mb-0 p-3 cursor-pointer"
                    onClick={() => handleMarkAsRead(null, '')}
                  >
                    Mark All As Read
                  </h6>
                </button>
              )}
            </div>
            <div className="notification-wrapper">
              {isNotificationLoading ? (
                <CenteredLoader size="md" minHeight="240px" />
              ) : list?.length ? (
                list?.map((item: any, idx: number) => (
                  <div
                    className={`p-2 d-flex justify-content-between align-items-center cursor-pointer mb-2 ${!item?.read ? 'notification-active' : ''
                      }`}
                    key={idx}
                    onClick={() => handleMarkAsRead(item, item?.index)}
                  >
                    <div className="d-flex align-items-center w-85">
                      <div className=" me-2">
                        {' '}
                        <img
                          src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-7nt53eowbn5.png"
                          alt="bell"
                          height={24}
                          width={24}
                        />
                      </div>
                      <div className="header-main-1-a">{item?.content}</div>
                    </div>
                    <div>
                      <span>
                        {moment(item?.createdAt)?.format('MMM DD YYYY,HH:mm')}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center mb-3">Notification not found!</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;
