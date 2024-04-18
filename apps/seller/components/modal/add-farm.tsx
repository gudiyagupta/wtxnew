import React from 'react';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';
import searchICon from '../../assets/searchICon.png';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';

const libraries = ['places'];
const mapContainerStyle = {
  width: '467px',
  height: '300px',
};
const center = {
  lat: 7.2905715, // default latitude
  lng: 80.6337262, // default longitude
};


const AddFarm = (props: any) => {

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4',
        libraries,
      });
    
      if (loadError) {
        return <div>Error loading maps</div>;
      }
    
      if (!isLoaded) {
        return <div>Loading maps</div>;
      }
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
            <div className="position-absolute close_icon">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header p-6 pb-2">
              <h5 className="mt-9" id="exampleModalLongTitle">
                Farm Name
              </h5>
              <div className="">
                <h5 className="" id="exampleModalLongTitle">
                  Add New Farm
                </h5>
                <input type="text" className="form-control" />
              </div>
            </div>

            <div className="modal-body">
              <div className="container">
                <div className="row mb-3">
                  <div className="col-lg-5 mx-auto">
                    <div className="position-relative search-container">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Map Search"
                      />
                      <button className="search-button position-absolute">
                        <img src={searchICon.src} alt="search-icon" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="container">
                <div className="row mb-3">
                <div className="col-lg-12 w-50 p-0">
                    <div>
                      <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        zoom={10}
                        center={center}
                      >
                        <Marker position={center} />
                      </GoogleMap>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3">
                <form role="search">
                  <div className="row pb-3">
                    <div className="col-6">
                      <label className="form-label-custom m-0" htmlFor="name">
                        <span className="form-label-custom">
                          USDA (FSA) Farm Number
                        </span>
                      </label>
                      <p className="m-0 p-0 modal_desc">
                        (Applicable for US farms only)
                      </p>
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        id="company_description"
                        className="form-control"
                        name="farm number"
                      />
                    </div>
                  </div>
                  <div className="row pb-3">
                    <div className="col-6">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Address Line 1
                        </span>
                      </label>
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        id="company_description"
                        className="form-control"
                        name="farm number"
                      />
                    </div>
                  </div>
                  <div className="row pb-3">
                    <div className="col-6">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Address Line 2
                        </span>
                      </label>
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        id="company_description"
                        className="form-control"
                        name="farm number"
                      />
                    </div>
                  </div>
                  <div className="row pb-3">
                    <div className="col-6">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Country</span>
                      </label>
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        id="company_description"
                        className="form-control"
                        name="farm number"
                      />
                    </div>
                  </div>
                  <div className="row pb-3">
                    <div className="col-6">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">City</span>
                      </label>
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        id="company_description"
                        className="form-control"
                        name="farm number"
                      />
                    </div>
                  </div>
                  <div className="row pb-3">
                    <div className="col-6">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">State</span>
                      </label>
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        id="company_description"
                        className="form-control"
                        name="farm number"
                      />
                    </div>
                  </div>
                  <div className="row pb-3">
                    <div className="col-6">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Zip Code</span>
                      </label>
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        id="company_description"
                        className="form-control"
                        name="farm number"
                      />
                    </div>
                  </div>
                  <div className="d-flex justify-content-center align-items-center">
                    <button
                      type="submit"
                      className="btn-custom mt-6 w-30 "
                      data-dismiss="modal"
                    >
                      Save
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

export default AddFarm;
