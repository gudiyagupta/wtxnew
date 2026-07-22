/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
// third-party
import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
// custom
import { capitalizeString, formatDate } from 'apps/buyer/utils/functions';
import { DisputeMessageCard, ReplyModal } from 'apps/buyer/components';
import styles from './detailPage.module.css';
// api
import {
  ADD_COMMENT_API,
  GET_TICKET_API,
} from 'apps/buyer/graphql/mutation/disputes';

// skeleton shimmer building blocks
const skeletonShimmerVariants = {
  animate: {
    backgroundPosition: ['200% 0', '-200% 0'],
    transition: {
      duration: 1.4,
      repeat: Infinity,
      ease: 'linear' as const,
    },
  },
};

const skeletonShimmerStyle: React.CSSProperties = {
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 37%, #f0f0f0 63%)',
  backgroundSize: '400% 100%',
  borderRadius: '6px',
};

const Shimmer = ({
  width = '100%',
  height = 16,
  style = {},
}: {
  width?: string | number;
  height?: number;
  style?: React.CSSProperties;
}) => (
  <motion.div
    variants={skeletonShimmerVariants}
    animate="animate"
    style={{ width, height, ...skeletonShimmerStyle, ...style }}
  />
);

const DisputeDetailSkeleton = () => (
  <div className={styles.page}>
    <div className={styles.header}>
      <Shimmer width={28} height={28} style={{ borderRadius: '6px' }} />
      <Shimmer width={180} height={24} />
    </div>

    <div className={styles.detailCard}>
      <div className={styles.ticketHeader}>
        <Shimmer width={90} height={18} />
        <Shimmer width={70} height={18} />
      </div>
      <div className={styles.sectionDivider} />
      <div className={styles.infoGrid}>
        <div className={styles.infoLeft}>
          <div className={styles.infoRow}>
            <Shimmer width={64} height={14} />
            <Shimmer width={100} height={14} />
          </div>
          <div className={styles.infoRow}>
            <Shimmer width={64} height={14} />
            <Shimmer width={160} height={14} />
          </div>
        </div>
      </div>
    </div>

    <div className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <Shimmer width={130} height={18} />
      </div>
      <div className={styles.sectionDivider} />
      <div style={{ padding: '14px 16px 18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Shimmer width="30%" height={12} />
            <Shimmer width={i % 2 === 0 ? '80%' : '65%'} height={14} />
            <Shimmer width={i % 2 === 0 ? '55%' : '70%'} height={14} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

const DetailPage = () => {
  // get ticket id from route
  const { id } = useParams();
  // states
  const [ticketDetails, setTicketDetails] = useState<any>(null);
  const [showReplyModal, setShowReplyModal] = useState<boolean>(false);
  // computed data
  const requesterEmail =
    ticketDetails?.requester?.email ||
    ticketDetails?.email ||
    (typeof window !== 'undefined'
      ? window?.localStorage?.getItem('email')
      : null);
  const attachments =
    ticketDetails?.comments?.flatMap((comment: any) => comment?.attachments || []) || [];
  const formattedStatus = ticketDetails?.status
    ? capitalizeString(ticketDetails?.status?.replace(/_/g, ' '))
    : 'New';
  const subjectValue = ticketDetails?.subject || 'Order related';
  const getMessageDate = (createdAt: string) =>
    formatDate(createdAt).split(',')[0]?.trim();

  // api
  const [getTicketAction, { loading: getTicketLoading }] =
    useMutation(GET_TICKET_API);
  const [addCommentAction, { loading: addCommentLoading }] =
    useMutation(ADD_COMMENT_API);

  // opens reply modal
  const openReplyModal = () => {
    setShowReplyModal(true);
  };
  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/app/disputes';
    }
  };

  // function to handle get ticket
  const handleGetTicketDetail = async () => {
    // api call - get ticket details
    const { data } = await getTicketAction({
      variables: {
        ticketId: id,
      },
    });
    // handle response
    if (data?.getTicket?.success) {
      setTicketDetails(data?.getTicket?.data);
    } else {
      toast.error(data?.getTicket?.message);
    }
  };

  const handleReplySubmit = async (replyContent: string, uploads: string[]) => {
    try {
      const { data } = await addCommentAction({
        variables: {
          ticketId: id,
          comment: replyContent,
          uploads: uploads,
        },
      });

      if (data?.addComment?.success) {
        toast.success(data?.addComment?.message);
        setTicketDetails(data?.addComment?.data);
        setShowReplyModal(false);
        handleGetTicketDetail();
      } else {
        toast.error(data?.addComment?.message);
      }
    } catch (err: any) {
      console.log(err?.message);
    }
  };

  // check for ticket id
  useEffect(() => {
    if (id) {
      try {
        handleGetTicketDetail();
      } catch (err: any) {
        console.log(err.message);
      }
    }
  }, [id]);

  if (getTicketLoading && !ticketDetails) {
    return <DisputeDetailSkeleton />;
  }

  return (
    <>
      <>
        <div className={styles.page}>
          <div className={styles.header}>
            <span
              role="button"
              tabIndex={0}
              className={styles.backArrow}
              onClick={handleBack}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleBack();
                }
              }}
              aria-label="Back to disputes list"
            >
              &larr;
            </span>
            <div>
              <h1 className={styles.pageTitle}>Disputes Detail</h1>
            </div>
          </div>

          <div className={styles.detailCard}>
            <div className={styles.ticketHeader}>
              <span className={styles.ticketLabel}>Ticket ID:</span>
              <span className={styles.ticketValue}>
                {ticketDetails?.id || id || 'N/A'}
              </span>
            </div>
            <div className={styles.sectionDivider} />
            <div className={styles.infoGrid}>
              <div className={styles.infoLeft}>
                <div className={styles.infoRow}>
                  <span className={styles.label}>Status</span>
                  <span className={styles.value}>{formattedStatus}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.label}>Subject</span>
                  <span className={styles.value}>{subjectValue}</span>
                </div>
              </div>
              {/* <div className={styles.infoRight}>
                <div className={styles.infoRow}>
                  <span className={styles.label}>From</span>
                  <span className={styles.value}>{requesterEmail || 'N/A'}</span>
                </div>
              </div> */}
            </div>
          </div>
          {ticketDetails?.comments?.length ? (
            <div className={styles.sectionCard}>
              <h2 className={styles.sectionHeader}>Conversation</h2>
              <div className={styles.sectionDivider} />
              <div className={styles.messageList}>
                {(() => {
                  let lastDate = '';

                  return ticketDetails?.comments?.map((item: any) => {
                    const currentDate = item?.created_at
                      ? getMessageDate(item.created_at)
                      : '';
                    const showDate = !!currentDate && currentDate !== lastDate;

                    if (showDate) {
                      lastDate = currentDate;
                    }

                    return (
                      <DisputeMessageCard
                        key={item?.id}
                        from={item?.via?.channel || ''}
                        content={item?.html_body || ''}
                        creationTime={item?.created_at || ''}
                        attachments={item?.attachments || []}
                        showDate={showDate}
                      />
                    );
                  });
                })()}
              </div>
            </div>
          ) : null}

          {ticketDetails?.status !== 'solved' && (
            <div className={styles.replyRow}>
              <button className={styles.replyButton} onClick={openReplyModal}>
                Reply
              </button>
            </div>
          )}
        </div>
        {/* reply modal */}
        {showReplyModal && (
          <ReplyModal
            isLoading={addCommentLoading}
            onClose={() => setShowReplyModal(false)}
            onSubmit={(replyContent: string, uploads: string[]) =>
              handleReplySubmit(replyContent, uploads)
            }
          />
        )}
      </>
    </>
  );
};

export default DetailPage;
