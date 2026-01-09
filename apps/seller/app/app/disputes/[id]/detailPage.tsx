'use client';
// third-party
import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
// custom
import { Spinner } from '@wtx/shared/ui';
import { DisputeMessageCard, ReplyModal } from 'apps/seller/components';
import { capitalizeString, formatDate } from 'apps/seller/utils/functions';
import styles from './detailPage.module.css';
// api
import {
  ADD_COMMENT_API,
  GET_TICKET_API,
} from 'apps/seller/graphql/mutation/disputes';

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

  console.log(ticketDetails)

  return (
    <>
      <Spinner show={getTicketLoading}>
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
              <p className={styles.subTitle}>
                Ticket ID: {ticketDetails?.id || id || 'N/A'}
              </p>
            </div>
          </div>

          <div className={styles.detailCard}>
            <div className={styles.statusRow}>
              <span className={styles.statusBadge}>{formattedStatus}</span>
            </div>
            <div className={styles.infoGrid}>
              <div className={styles.infoColumn}>
                <div className={styles.infoRow}>
                  <span className={styles.label}>To</span>
                  <span className={styles.value}>Support Team</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.label}>Subject</span>
                  <span className={styles.value}>{subjectValue}</span>
                </div>
              </div>
              <div className={styles.infoColumn}>
                <div className={styles.infoRow}>
                  <span className={styles.label}>From</span>
                  <span className={styles.value}>{requesterEmail || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* <div className={styles.sectionCard}>
            <div className={styles.sectionHeader}>Attachments</div>
            <div className={styles.sectionDivider} />
            <div className={styles.attachmentWrap}>
              {attachments?.length ? (
                <div className={styles.attachmentGrid}>
                  {attachments?.map((attachment: any, index: number) => {
                    const url = attachment?.content_url || attachment?.url;
                    const isImage =
                      attachment?.content_type?.startsWith('image') ||
                      (url && /\.(png|jpe?g|gif|webp)$/i.test(url));

                    return (
                      <div
                        key={attachment?.id || attachment?.file_name || index}
                        className={styles.attachmentItem}
                      >
                        {isImage && url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.previewLink}
                          >
                            <img
                              src={url}
                              alt={attachment?.file_name || 'Attachment'}
                              className={styles.attachmentImage}
                            />
                          </a>
                        ) : (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.fileLink}
                          >
                            {attachment?.file_name || 'View file'}
                          </a>
                        )}
                        {attachment?.file_name && (
                          <span className={styles.attachmentName}>
                            {attachment?.file_name}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className={styles.emptyText}>No attachments added.</p>
              )}
            </div>
          </div> */}

           {ticketDetails?.comments?.length ? (
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeader}>Conversation</div>
              <div className={styles.sectionDivider} />
              <div className={styles.messageList}>
                {ticketDetails?.comments?.map((item: any, index: number) => {
                  const datePart =
                    formatDate(item?.created_at).split(',')[0] || '';
                  const prevDate =
                    index > 0
                      ? formatDate(ticketDetails?.comments?.[index - 1]?.created_at).split(',')[0]
                      : '';
                  const showDate = datePart !== prevDate;

                  return (
                    <DisputeMessageCard
                      key={item?.id}
                      from={item?.via?.channel}
                      content={item?.html_body}
                      attachments={item?.attachments}
                      creationTime={item?.created_at}
                      showDate={showDate}
                    />
                  );
                })}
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
      </Spinner>
    </>
  );
};

export default DetailPage;
