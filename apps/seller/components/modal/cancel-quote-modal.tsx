import React, { useState } from 'react';
import { useMutation } from '@apollo/client';

// Static imports
import CloseIcon from '../../assets/Close.png';
import { CANCEL_QUOTE } from 'apps/seller/graphql/mutation/direct-bank';
import toast from 'react-hot-toast';

const CancelQuoteModal = (props: any) => {
  const [cancelQuote] = useMutation(CANCEL_QUOTE);

  const [loading, setLoading] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const handleCancelQuote = async () => {
    try {
      setLoading(true);
      const { data } = await cancelQuote({
        variables: {
          input: {
            reason: cancelReason,
            quoteId: props?.quoteId,
          },
        },
      });
      if (!data?.cancelQuote?.success) {
        toast.error(data?.cancelQuote?.message);
          props.onClose();
      } else {
        toast.success(data?.cancelQuote?.message);
        props.onClose();
        if(props?.type==="detail"){
          window.location.href="/app/ongoing-rfq"
          
        }
        else{
          setTimeout(() => {
            window.location.reload()
          }, 1000);

        }
      }

      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <div className='cancel-header'>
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
                Cancel Reason
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="col-lg-3 col-md-4 col-12  mb-lg-0 w-100 mb-3">
                <form role="search">
                  <div className="mb-3">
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
                      className="btn-custom mb-8 mt-6 w-100"
                      disabled={loading || !cancelReason.length}
                      onClick={handleCancelQuote}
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

export default CancelQuoteModal;
