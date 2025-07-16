'use client';
// third-party
import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
// custom
import { Spinner } from '@wtx/shared/ui';
import { capitalizeString } from 'apps/buyer/utils/functions';
import { DisputeMessageCard, ReplyModal } from 'apps/buyer/components';
// api
import {
  ADD_COMMENT_API,
  GET_TICKET_API,
} from 'apps/buyer/graphql/mutation/disputes';

interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

const DetailPage = () => {
  // get ticket id from route
  const { id } = useParams();
  // states
  const [ticketDetails, setTicketDetails] = useState<any>(null);
  const [showReplyModal, setShowReplyModal] = useState<boolean>(false);

  // api
  const [getTicketAction, { loading: getTicketLoading }] =
    useMutation(GET_TICKET_API);
  const [addCommentAction, { loading: addCommentLoading }] =
    useMutation(ADD_COMMENT_API);

  // opens reply modal
  const openReplyModal = () => {
    setShowReplyModal(true);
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

  // adding current message to the previous messages
  // const handleReplySubmit = async (replyContent: string) => {
  //   try {
  //     const { data } = await addCommentAction({
  //       variables: {
  //         ticketId: id,
  //         comment: replyContent,
  //       },
  //     });

  //     // handle response
  //     if (data?.addComment?.success) {
  //       toast.success(data?.addComment?.message);
  //       setTicketDetails(data?.addComment?.data);
  //       setShowReplyModal(false);
  //       handleGetTicketDetail();
  //     } else {
  //       toast.error(data?.addComment?.message);
  //     }
  //   } catch (err: any) {
  //     console.log(err?.message);
  //   }
  // };
  const handleReplySubmit = async (replyContent: string, attachments: Attachment[]) => {
    try {
      const { data } = await addCommentAction({
        variables: {
          ticketId: id,
          comment: replyContent,
          attachments, // Pass the attachments to your mutation (adjust key if different)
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

  return (
    <>
      <Spinner show={getTicketLoading}>
        <div className="dispute-back-content p-3 mt-5">
          <div className="mb-2 d-flex justify-content-end">
            <button
              className="btn btn-dark"
              onClick={() => {
                window.location.href = '/app/disputes';
              }}
            >
              Back
            </button>
          </div>
          <div className="col-xl-12 col-12 mb-5">
            {/* ticket details */}
            <div className="d-flex justify-content-between py-3">
              <h5>Ticket ID : {ticketDetails?.id}</h5>
              <h5 className="text-truncate-container">
                Subject : {ticketDetails?.subject}
              </h5>
              <h5>Status : {capitalizeString(ticketDetails?.status)}</h5>
            </div>
            {/* comments */}
            {ticketDetails?.comments?.length &&
              ticketDetails?.comments?.map((item: any, index: number) => (
                <DisputeMessageCard
                  key={item?.id}
                  from={item?.via?.channel}
                  content={item?.html_body}
                  creationTime={item?.created_at}
                  attachments={item?.attachments}
                />
              ))}
            {/* reply on ticket if not solved yet */}
            {ticketDetails?.status !== 'solved' && (
              <div className="d-flex justify-content-center mt-2">
                <button className="btn btn-dark" onClick={openReplyModal}>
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
              // onSubmit={(replyContent: string) =>
              //   handleReplySubmit(replyContent)
              // }
              onSubmit={(replyContent: string, attachments: Attachment[]) =>
                handleReplySubmit(replyContent, attachments)
              }
            />
          )}
        </div>
      </Spinner>
    </>
  );
};

export default DetailPage;
