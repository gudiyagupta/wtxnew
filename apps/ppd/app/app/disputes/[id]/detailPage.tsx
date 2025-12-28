'use client';
// third-party
import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
// custom
import { Spinner } from '@wtx/shared/ui';
import { capitalizeString } from 'apps/ppd/utils';
import { DisputeMessageCard, ReplyModal } from 'apps/ppd/components';
import styles from './detailPage.module.css';
// api
import {
  ADD_COMMENT_API,
  GET_TICKET_API,
} from 'apps/ppd/graphql/mutation/disputes';

const DetailPage = () => {
  // get ticket id from route
  const { id } = useParams();
  // states
  const [ticketDetails, setTicketDetails] = useState<any>(null);
  const [showReplyModal, setShowReplyModal] = useState<boolean>(false);
  // computed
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
  const conversationDate =
    ticketDetails?.comments?.[0]?.created_at ||
    ticketDetails?.created_at ||
    null;

  // api
  const [getTicketAction, { loading: getTicketLoading }] =
    useMutation(GET_TICKET_API);
  const [addCommentAction, { loading: addCommentLoading }] =
    useMutation(ADD_COMMENT_API);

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

  const handleGetTicketDetail = async () => {
    const { data } = await getTicketAction({
      variables: {
        ticketId: id,
      },
    });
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

  useEffect(() => {
    if (id) {
      try {
        handleGetTicketDetail();
      } catch (err: any) {
        console.log(err.message);
      }
    }
  }, [id]);

  const formatDateOnly = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
    });
  };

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
            </div>
          </div>

          <div className={styles.detailCard}>
            <div className={styles.ticketHeader}>
              <div className={styles.ticketTitleRow}>
                <span className={styles.ticketLabel}>Ticket ID: </span>
                <span className={styles.ticketValue}>
                  {ticketDetails?.id || id || 'N/A'}
                </span>
              </div>
              <div className={styles.sectionDivider} />
              <div className={styles.ticketMetaRows}>
                <div className={styles.metaRow}>
                  <span className={styles.label}>Status</span>
                  <span className={styles.value}>{formattedStatus}</span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.label}>Subject</span>
                  <span className={styles.value}>{subjectValue}</span>
                </div>
              </div>
            </div>
            <div className={styles.sectionDivider} />
          </div>

          <div className={styles.conversationCard}>
            <div className={styles.conversationHeader}>
              {conversationDate ? (
                <span className={styles.dateChip}>
                  {formatDateOnly(conversationDate)}
                </span>
              ) : null}
            </div>
            <div className={styles.messageList}>
              {ticketDetails?.comments?.length ? (
                ticketDetails?.comments?.map((item: any) => (
                  <DisputeMessageCard
                    key={item?.id}
                    from={item?.via?.channel || ''}
                    content={item?.html_body}
                    attachments={item?.attachments}
                    creationTime={item?.created_at}
                  />
                ))
              ) : (
                <p className={styles.emptyText}>No conversation yet.</p>
              )}
            </div>
          </div>

          {ticketDetails?.status !== 'solved' && (
            <div className={styles.replyRow} style={{position:"sticky", bottom:"0"}}>
              <button className={styles.replyButton} onClick={openReplyModal}>
                Reply
              </button>
            </div>
          )}
        </div>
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
