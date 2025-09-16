import React, { useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import { CONNECT_PO } from 'apps/buyer/graphql/mutation';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import Select from 'react-select';

const PoModal = (props: any) => {
  const {
    onClose,
    productName,
    productIndex,
    SellerPoId,
    OrderList,
    loading,
    setLoading,
  } = props;
  const [showSelect, setShowSelect] = useState<boolean>(false);
  const [PoValue, setPoValue] = useState<string>('');
  const [PoId, setPoid] = useState('');
  const [connectToPPDOrder] = useMutation(CONNECT_PO);

  const handleChange = (selectedOption: any) => {
    setPoValue(selectedOption);
    setPoid(selectedOption?.value);
  };

  const options = OrderList?.map((option: any) => ({
    value: option.id,
    label: `${option?.item?.name} ${option?.id}`,
  }));
  const AddPoData = async () => {
    try {
      setLoading(true);
      const { data } = await connectToPPDOrder({
        variables: {
          input: {
            ppdPoId: SellerPoId,
            sellerPoId: PoId,
            productIdIndex: productIndex,
          },
        },
      });
      if (data?.connectToPPDOrder?.success) {
        // setLoading(false);

        toast.success('Sub PO connected successfully');
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        toast.error(data?.connectToPPDOrder?.message);
        // setLoading(false);
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };
  const customStyles = {
    control: (base: any) => ({
      ...base,
      backgroundColor: '#f0f0f0', // Background color for the select box
      borderRadius: '5px',
      padding: '2px',
      height: '25px',
      width: '150px',
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isSelected ? '#007bff' : '#fff',
      color: state.isSelected ? '#fff' : '#000',
      '&:hover': {
        backgroundColor: '#007bff',
        color: '#fff',
      },
    }),
    menu: (base: any) => ({
      ...base,
      zIndex: 999,
    }),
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
              height: '225px',
              width: '450px',
            }}
          >
            <div
              className="position-absolute"
              style={{ right: '10px', top: '15px' }}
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
              className="connect-po-modal-body my-3 px-5"
            >
              <div className="d-flex align-content-center justify-content-between gap-9">
                <div>
                  <h2 className="table-title1 p-0">Want to procure this ?</h2>
                </div>
                <div>
                  <button
                    onClick={() => {
                      window.location.href = `/search-page/${productName}`;
                    }}
                    className='btn btn-outline-dark btn-sm'
                  >
                    Create New PO
                  </button>
                </div>
              </div>
              <div className="d-flex align-content-center justify-content-between gap-4 mt-4">
                <div>
                  <h2 className="table-title1 p-0">Have confirmed the PO ?</h2>
                </div>
                <div className="ml-5">
                  {showSelect && OrderList?.length > 0 ? (
                    <Select
                      value={PoValue}
                      onChange={handleChange}
                      options={options}
                      styles={customStyles} // Apply custom styles here
                    />
                  ) : (
                    <button
                      className='btn btn-outline-dark btn-sm'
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
