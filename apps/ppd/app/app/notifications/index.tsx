'use client';
import React from 'react';
import { useQuery, useMutation } from '@apollo/client';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

import { GET_NOTIFICATIONS } from 'apps/ppd/graphql/queries';
import { MARK_AS_READ_MUTATION } from 'apps/ppd/graphql/mutation/query';
import { resolvePpdNotificationType } from 'apps/ppd/utils/notificationType';
import CenteredLoader from 'apps/ppd/components/spinner/CenteredLoader';
import {
  pageEnterVariants,
  listSoftenVariants,
  contentRevealVariants,
  cardExitVariants,
  zeroResultsVariants,
} from 'apps/ppd/utils/motionVariants';

const Notification = () => {
  const { data, loading, refetch } = useQuery(GET_NOTIFICATIONS);
  const [markAsReadNotification] = useMutation(MARK_AS_READ_MUTATION);
  const router = useRouter();

  const list = data?.listNotifications?.notificationList;
  const unreadCount = Number(data?.listNotifications?.unreadCount ?? 0);
  const isNotificationLoading = loading && !data?.listNotifications;
  const isSoftening = loading && (list?.length ?? 0) > 0;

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
    <motion.div
      className="container mt-5"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="row">
        <div className="col">
          <div className="card p-0 chat-card  ">
            <div className="border-bottom text-end">
              {unreadCount > 0 && (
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
              <motion.div
                variants={listSoftenVariants}
                animate={isSoftening ? 'transitioning' : 'idle'}
                style={{ willChange: 'opacity' }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {isNotificationLoading ? (
                    <motion.div
                      key="notifications-loading"
                      variants={contentRevealVariants}
                      initial="hidden"
                      animate="visible"
                      exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
                    >
                      <CenteredLoader size="md" minHeight="240px" />
                    </motion.div>
                  ) : list?.length ? (
                    <motion.div key="notifications-list">
                      {list?.map((item: any, idx: number) => (
                        <motion.div
                          className={`p-2 d-flex justify-content-between align-items-center cursor-pointer mb-2 ${!item?.read ? 'notification-active' : ''
                            }`}
                          key={idx}
                          custom={idx}
                          variants={cardExitVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          layout
                          layoutId={item?.index ? String(item.index) : `notif-${idx}`}
                          style={{ willChange: 'transform, opacity' }}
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
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="notifications-empty"
                      variants={zeroResultsVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      <div className="text-center mb-3">Notification not found!</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Notification;
