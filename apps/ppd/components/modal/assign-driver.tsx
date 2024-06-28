import React from 'react';
import { useQuery } from '@apollo/client';

// Static imports
import CloseIcon from '../../assets/Close.png';
import { GET_VEHICLE_LIST } from 'apps/ppd/graphql/queries';

const AssignDriver = (props: any) => {
  const { driverData } = props;
  const { data: vehicleData } = useQuery(GET_VEHICLE_LIST, {
    variables: {
      filter: {
        sort: null,
        vehicleType: null,
        vehicleStatus: null,
      },
      search: null,
    },
    errorPolicy: 'all',
  });

  const apiVehicleData = vehicleData?.getAllVehiclesList?.data;
  const DriverListData = driverData?.getDriversList?.data;

  console.log('DriverListData', DriverListData);

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080', zIndex: 99999 }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div>
              <h5 className="modal-header" id="exampleModalLongTitle">
                Select Vehicle Type
              </h5>

              <div className="p-8 pb-1">
                <label>Select Vehicle Type</label>
                <select
                  className="form-select cm-custom-select rounded mb-3"
                  aria-label="example"
                >
                  <option selected>Select</option>
                  {apiVehicleData?.map((vehicles: any) => (
                    <option value={vehicles?.vehicleType} key={vehicles?.id}>
                      {vehicles?.vehicleType}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                Drivers
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3">
                <form
                  className="d-flex"
                  role="search"
                  //   onSubmit={handleFormSubmit}
                >
                  <input
                    className="form-control"
                    type="search"
                    placeholder="Search"
                    aria-label="Search"
                    // onChange={handleOnChange}
                  />
                </form>
              </div>
              <div className="pb-5">
                {DriverListData?.map((item: any, index: any) => {
                  return (
                    <>
                      <div
                        key={index}
                        className="mt-3 d-flex w-100"
                        style={{ justifyContent: 'space-between' }}
                      >
                        <div className="d-flex align-items-center">
                          <img
                            className="assign-image"
                            src={item?.profilePhoto?.[0]}
                            alt="image"
                          />
                          <h2 className="assign-title">
                            {' '}
                            {item?.firstName + ' ' + item?.lastName}
                          </h2>
                        </div>
                        <div className="form-check freight-check d-flex align-items-center mb-3">
                          <input
                            className="form-check-input"
                            style={{ borderRadius: '50%' }}
                            type="radio"
                            // onChange={() =>
                            //   setFieldValue('truck_freight', !values.truck_freight)
                            // }
                            // value=""
                            id="flexCheckChecked"
                            value={''}
                            // checked={true}
                          />
                        </div>
                      </div>
                    </>
                  );
                })}

                <div className="w-100">
                  <button
                    type="submit"
                    className="btn-custom mb-8 mt-6 w-100"
                    data-dismiss="modal"
                  >
                    Assign
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignDriver;
