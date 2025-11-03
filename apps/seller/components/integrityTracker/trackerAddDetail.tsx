import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';

import CloseIcon from '../../assets/Close.png';
import { GET_TOTAL_COST } from 'apps/seller/graphql/mutation/rfq';

const AddIntegrityTracker = (props: any) => {
  const {
    onClose,
    setOpenTracker,
    rfqDetailsID,
    productInfo,
    handleAddOrderForTracker,
  } = props;

  // tracker error state
  const [trackerDetailsError, setTrackerDetailsError] = useState('');
  // initial values for add tracker form
  const [trackerInitialValues, setTrackerInitialValues] = useState({
    noOfPallets: '',
    BoxesPerPallet: '',
    TrackerPerPallet: '',
    TrackersRequired: '',
    trackerCost: '',
    trackerFee: '',
  });

  // get total cost
  const [getTotalCost] = useMutation(GET_TOTAL_COST);

  // function to call api - get total cost
  const handleGetTotalCost = async () => {
    const { data } = await getTotalCost({
      variables: {
        input: {
          pallets: parseFloat(trackerInitialValues?.noOfPallets),
          boxesPerPallet: parseFloat(trackerInitialValues?.BoxesPerPallet),
          trackerPerPallet: parseFloat(trackerInitialValues?.TrackerPerPallet),
          trackerRequired: parseFloat(trackerInitialValues?.TrackersRequired),
        },
      },
    });
    if (data?.getTotalCost?.success) {
      setTrackerInitialValues((prev: any) => ({
        ...prev,
        trackerFee: data?.getTotalCost?.data?.trackerFee,
        trackerCost: data?.getTotalCost?.data?.totalTrackerCost,
      }));
    } else {
      toast.error(data?.getTotalCost?.message);
    }
  };

  // function to handle onSubmit - add integrity tracker
  const onSubmit = (values: any) => {
    // call api to add order
    handleAddOrderForTracker(values);
  };

  // api call - get total cost
  useEffect(() => {
    if (
      trackerInitialValues?.noOfPallets &&
      trackerInitialValues?.BoxesPerPallet &&
      trackerInitialValues?.TrackerPerPallet &&
      trackerInitialValues?.TrackersRequired
    ) {
      setTrackerDetailsError('');
      handleGetTotalCost();
    } else {
      setTrackerInitialValues((prev: any) => ({
        ...prev,
        trackerFee: '',
        trackerCost: '',
      }));
    }
  }, [
    trackerInitialValues?.noOfPallets,
    trackerInitialValues?.BoxesPerPallet,
    trackerInitialValues?.TrackerPerPallet,
    trackerInitialValues?.TrackersRequired,
  ]);

  // derive TrackersRequired = noOfPallets * TrackerPerPallet
  useEffect(() => {
    if (
      trackerInitialValues?.noOfPallets &&
      trackerInitialValues?.TrackerPerPallet
    ) {
      setTrackerInitialValues((prev: any) => ({
        ...prev,
        TrackersRequired:
          parseInt(trackerInitialValues?.noOfPallets) *
          parseInt(trackerInitialValues?.TrackerPerPallet),
      }));
    } else {
      setTrackerInitialValues((prev: any) => ({
        ...prev,
        TrackersRequired: '',
      }));
    }
  }, [
    trackerInitialValues?.noOfPallets,
    trackerInitialValues?.TrackerPerPallet,
  ]);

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
              height: '600px',
              width: '480px',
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
                onClick={props.onClose}
              />
            </div>
   <div className='d-flex align-items-center  justify-content-center gap-1'>
                                            <h5 className="text-center tracker-header mt-2"> Add details </h5> 
                                  <Tooltip>
                                      At least one tracker is required for each individual pallet.
                                  </Tooltip>
                          
                                </div>

            {/* <h5 className="text-center tracker-header mt-5"> Add details</h5> */}
            <div className='bg-secondary py-1 mx-4 px-2 rounded text-white'>Buyer has set <strong>Integrity Tracker</strong> as 'No'. If you add trackers, you will be responsible for the charges.</div>
            <Formik
              initialValues={trackerInitialValues}
              enableReinitialize
              // validationSchema={openRfqFormValidation}
              onSubmit={onSubmit}
            >
              {({ values, errors, touched, handleChange, handleSubmit }) => (
                <form onSubmit={handleSubmit}>
                  {/* add inputs */}
                  <div
                    className="modal-body mb-9 mt-6"
                    style={{ marginTop: '', padding: '0px 30px' }}
                  >
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <p className="form-label-custom-1 ">
                        PO ID #{rfqDetailsID}
                      </p>
                      <p className="form-label-custom-1 ">
                        Total Number of Boxes:{' '}
                        {productInfo?.packageDimensions[0]?.boxCount || 'N/A'}
                      </p>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <p className="form-label-custom-1 ">Number of Pallets</p>
                      <input
                        name="noOfPallets"
                        type="number"
                        className="input-tracker-box text-end"
                        value={trackerInitialValues?.noOfPallets}
                        onChange={(e) => {
                          setTrackerInitialValues((prev: any) => ({
                            ...prev,
                            noOfPallets: e.target.value,
                          }));
                        }}
                        onWheel={(e) => e.currentTarget.blur()}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <p className="form-label-custom-1 ">Boxes/Pallets</p>
                      <input
                        name="BoxesPerPallet"
                        type="number"
                        className="input-tracker-box text-end"
                        value={trackerInitialValues?.BoxesPerPallet}
                        onChange={(e) => {
                          setTrackerInitialValues((prev: any) => ({
                            ...prev,
                            BoxesPerPallet: e.target.value,
                          }));
                        }}
                        onWheel={(e) => e.currentTarget.blur()}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <p className="form-label-custom-1 ">Tracker/Pallets</p>
                      <input
                        name="TrackerPerPallet"
                        type="number"
                        className="input-tracker-box text-end"
                        value={trackerInitialValues?.TrackerPerPallet}
                        onChange={(e) => {
                          setTrackerInitialValues((prev: any) => ({
                            ...prev,
                            TrackerPerPallet: e.target.value,
                          }));
                        }}
                        onWheel={(e) => e.currentTarget.blur()}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <p className="form-label-custom-1 ">Trackers Required</p>
                      <input
                        type="TrackersRequired"
                        disabled={true}
                        className="input-tracker-box text-end"
                        value={trackerInitialValues?.TrackersRequired}
                        onChange={(e) => {
                          setTrackerInitialValues((prev: any) => ({
                            ...prev,
                            TrackersRequired: e.target.value,
                          }));
                        }}
                        onWheel={(e) => e.currentTarget.blur()}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <p className="form-label-custom-1 ">
                        Price per Pallet ($)
                      </p>
                      <p className="form-label-custom-1 ">
                        {trackerInitialValues?.trackerFee}
                      </p>
                    </div>
                    <hr />
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <p className="form-label-custom-1 ">Total Amount ($)</p>
                      <p className="form-label-custom-1 ">
                        {trackerInitialValues?.trackerCost}
                      </p>
                    </div>

                    <div
                      className="w-100 d-flex gap-4 mt-3"
                      style={{ justifyContent: 'center' }}
                    >
                      <button
                        className="btn-internal-5 mb-2 w-50"
                        // onClick={() => {
                        //   setOpenTracker(true);
                        //   onClose();
                        // }}
                        disabled={!trackerInitialValues?.trackerCost}
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddIntegrityTracker;
