import React, { useState } from 'react';
import { useMutation } from '@apollo/client';

// Static imports
import CloseIcon from '../../assets/Close.png';
import { CANCEL_RFQ, REJECT_QUOTE } from '../../graphql/mutation';
import toast from 'react-hot-toast';

const CancelOpenRfq = (props: any) => {
  const [cancelRFQ] = useMutation(CANCEL_RFQ);
  const [rejectQuote] = useMutation(REJECT_QUOTE);

  const [loading, setLoading] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const cancelRfqRaised = async () => {
    try {
      setLoading(true);
      const { data } = await cancelRFQ({
        variables: {
          input: {
            cancelReason,
            rfqId: props?.rfqId,
            rfqType: props?.rfqType,
          },
        },
      });
      if (!data?.cancelRFQ?.success) {
        toast.error(data?.cancelRFQ?.message);
      } else {
        toast.success(
          props?.type === 'reject_cancel'
            ? 'RFQ Rejected Successfully!'
            : 'RFQ Cancelled Successfully!'
        );
        window.location.href = '/app/rfq';
        // setTimeout(() => {
        //   window.location.reload();
        // }, 200);
        props.onClose();
        // props.refetch();
      }

      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  const rejectQuoteHandler = async () => {
    try {
      setLoading(true);
      const { data } = await rejectQuote({
        variables: {
          input: {
            quoteId: props?.quoteId,
            reason: cancelReason,
          },
        },
      });
      if (!data?.rejectQuote?.success) {
        toast.error(data?.rejectQuote?.message);
        setLoading(false);
      } else {
        toast.success(data?.rejectQuote?.message);
        if (props?.type === 'reject_cancel') {
          cancelRfqRaised();
        } else {
          props.onClose();
          props.refetch();
          if (props?.redirectUrl) {
            window.location.href = props.redirectUrl;
          } else if (props?.quoteType === 'Open') {
            window.location.href = `/app/rfq/view-details/ongoing/open/${props?.rfqId}`;
          } else if (props?.quoteType === 'ppd') {
            window.location.href = `/app/rfq/view-details/accepted/ppd/raised/${props?.rfqId}`;
            window.localStorage.setItem('rfqTabIndex', '1');
          } else if (props?.quoteType === 'transx') {
            window.location.href = `/app/rfq`;
            window.localStorage.setItem('rfqTabIndex', '1');
          } else {
            window.location.href = `/app/rfq/`;
            window.localStorage.setItem('rfqTabIndex', '1');
          }

          setLoading(false);
        }
      }
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div
              className="position-absolute"
              style={{ right: '20px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                {props?.type === 'reject' || props?.type === 'reject_cancel'
                  ? 'Reject'
                  : 'Cancel'}
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3">
                <form role="search">
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">
                        {' '}
                        {props?.type === 'reject' ||
                        props?.type === 'reject_cancel'
                          ? 'Reject'
                          : 'Cancel'}{' '}
                        Reason
                      </span>
                    </label>
                    <textarea
                      name="details"
                      className="form-control"
                      id="textarea-input"
                      rows={5}
                      required
                      value={cancelReason}
                      onChange={(e: any) => setCancelReason(e.target.value)}
                    />
                  </div>
                  <div className="w-100">
                    <button
                      // type="submit"
                      className="btn-custom mb-8 mt-6 w-100"
                      // data-dismiss="modal"
                      disabled={loading || !cancelReason.length}
                      onClick={
                        props?.type === 'reject' ||
                        props?.type === 'reject_cancel'
                          ? rejectQuoteHandler
                          : cancelRfqRaised
                      }
                    >
                      {!loading ? (
                        'Submit'
                      ) : (
                        <>
                          <span
                            className="spinner-border spinner-border-sm loader-btn"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          <span className="sr-only"> Loading...</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CancelOpenRfq;
