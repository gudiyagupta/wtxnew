import React, { useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import { CONNECT_PO } from 'apps/buyer/graphql/mutation';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';

const PoModal = (props: any) => {
  const { onClose, productName, productIndex, SellerPoId, OrderList } = props;
  const [showSelect, setShowSelect] = useState<boolean>(false);
  const [PoValue, setPoValue] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [connectToPPDOrder] = useMutation(CONNECT_PO);
  const AddPoData = async () => {
    setLoading(true);
    try {
      const { data } = await connectToPPDOrder({
        variables: {
          input: {
            ppdPoId: SellerPoId,
            sellerPoId: PoValue,
            productIdIndex: productIndex,
          },
        },
      });
      if (data?.connectToPPDOrder?.success) {
        setLoading(false);
        toast.success(data?.connectToPPDOrder?.message);
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        toast.error(data?.connectToPPDOrder?.message);
        setLoading(false);
      }
    } catch (err: any) {
      console.log(err);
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
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div
            className="modal-content position-relative"
            style={{
              height: '250px',
              width: '450px',
            }}
          >
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon?.src}
                alt="close"
                className="cursor-pointer"
                onClick={() => {
                  onClose();
                  setShowSelect(false);
                }}
              />
            </div>

            <h5 className="text-center mt-5"> Connect Sub PO</h5>

            <div
              className="modal-body mb-9 mt-5"
              style={{ marginTop: '', padding: '0px 20px' }}
            >
              <div className="d-flex align-content-center gap-9">
                <div>
                  <h2 className="table-title1 p-0">Want to procure this ?</h2>
                </div>
                <div>
                  <button
                    style={{ marginLeft: '16px' }}
                    onClick={() => {
                      window.location.href = `/search-page/${productName}`;
                    }}
                  >
                    Create New PO
                  </button>
                </div>
              </div>
              <div className="d-flex align-content-center gap-4 mt-4">
                <div>
                  <h2 className="table-title1 p-0">Have confirmed the PO ?</h2>
                </div>
                <div>
                  {showSelect && OrderList?.length > 0 ? (
                    <select
                      className="input-group-text"
                      id="PoValue"
                      value={PoValue}
                      onChange={(e) => setPoValue(e.target.value)}
                    >
                      {OrderList?.map((option: any, index: any) => (
                        <option key={index} value={option.id}>
                          Sub Po # {option.id}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <button
                      style={{ marginLeft: '10px' }}
                      onClick={() => {
                        setShowSelect(true);
                      }}
                    >
                      Connect Existing
                    </button>
                  )}
                </div>
              </div>
              <div
                className="w-100 d-flex gap-4 mt-3"
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-filled w-100 w-sm-20"
                  disabled={loading}
                  onClick={() => {
                    AddPoData();
                    onClose();

                    setShowSelect(false);
                  }}
                >
                  {!loading ? (
                    '   Save'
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoModal;
