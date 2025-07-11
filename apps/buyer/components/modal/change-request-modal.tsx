import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation } from '@apollo/client';

// Static imports
import CloseIcon from '../../assets/Close.png';
import { CHANGE_REQUEST } from '../../graphql/mutation';
import { useRouter } from 'next/navigation';

const RejectInvitedRfq = (props: any) => {
  const [changeRequest] = useMutation(CHANGE_REQUEST);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [changeReason, setChangeReason] = useState('');
  const { quoteData, type } = props;

  const cancelRfqRaised = async () => {
    try {
      setLoading(true);
      const { data } = await changeRequest({
        variables: {
          input: {
            message: changeReason,
            quoteId: props?.quoteId,
          },
        },
      });

      if (!data?.requestChange?.success)
        toast.error(data?.requestChange?.message);
      else {
        toast.success('RFQ change request submitted successfully');
        props.onClose();
        if (type === 'PPDRequest') {
          if (quoteData?.ppdId) {
            localStorage.setItem(
              'mDetails',
              JSON.stringify({
                ppdId: quoteData?.ppdId,
                name: quoteData?.ppdName,
                image: quoteData?.image,
              })
            );
            router.push('/app/message');
          }
        } else if (type === 'GOXRequest') {
            if (quoteData?.ppdId) {
            localStorage.setItem(
              'mDetails',
              JSON.stringify({
                transxId: quoteData?.ppdId,
                name: quoteData?.ppdName,
                image: quoteData?.image,
              })
            );
            router.push('/app/message');
          }
        } else {
          if (quoteData?.sellerId)
            localStorage.setItem(
              'mDetails',
              JSON.stringify({
                sellerId: quoteData?.sellerId,
                name: quoteData?.sellerName,
                image: quoteData?.sellerImage?.image,
              })
            );
          router.push('/app/message');
        }
      }

      setLoading(false);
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
                Change Request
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
                      <span className="form-label-custom">Message</span>
                    </label>
                    <textarea
                      value={changeReason}
                      name="details"
                      className="form-control"
                      id="textarea-input"
                      rows={8}
                      onChange={(e: any) => setChangeReason(e.target.value)}
                    />
                  </div>
                  <div className="w-100">
                    <button
                      type="submit"
                      onClick={(e: any) => {
                        e.preventDefault();
                        cancelRfqRaised();
                      }}
                      disabled={loading || !changeReason.length}
                      className="btn-custom mb-8 mt-6 w-100"
                      data-dismiss="modal"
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

export default RejectInvitedRfq;
