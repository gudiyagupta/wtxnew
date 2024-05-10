'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import mapsIcon from '../../../../assets/mapsIcon.png';
import OpenCameraModal from 'apps/ppd/components/modal/open-camera-modal';
import QRCodeModal from 'apps/ppd/components/modal/qr-code-modal';
import Link from 'next/link';

const page = (props: any) => {
  const [open, setOpen] = useState<boolean>(false);
  const [open1, setOpen1] = useState<boolean>(false);
  const [openQRModal, setOpenQRModal] = useState<boolean>(false);
  const [openQRModal1, setOpenQRModal1] = useState<boolean>(false);
  const [open2, setOpen2] = useState<boolean>(false);
  const [openQRModal2, setOpenQRModal2] = useState<boolean>(false);
  const [open3, setOpen3] = useState<boolean>(false);

  // ORDER STATUS: Ready for Pick Up
  const [vehicleType, setVehicleType] = useState<string>('');
  const [vehicle, setVehicle] = useState<string>('');
  const [vehicleNumbers, setVehicleNumbers] = useState<string[]>([]);
  const [drivers, setDrivers] = useState<string[]>([]);
  const [driver, setDriver] = useState<string>('');
  const [isDataShow, setIsDataShow] = useState<boolean>(false);

  // ORDER STATUS: OPEN
  const [openvehicleType, setOpenVehicleType] = useState<string>('');
  const [openvehicle, setOpenVehicle] = useState<string>('');
  const [openvehicleNumbers, setOpenVehicleNumbers] = useState<string[]>([]);
  const [opendrivers, setOpenDrivers] = useState<string[]>([]);
  const [opendriver, setOpenDriver] = useState<string>('');
  const [openisDataShow, setOpenIsDataShow] = useState<boolean>(false);

  const router = useRouter();
  // console.log(props?.params?.id);
  // console.log(props?.searchParams?.status);

  const deliveredBy = props?.params?.id;
  console.log(deliveredBy);

  const handleBack = () => {
    router.back();
  };

  const handleTrackOrderNav = () => {
    router.push('/app/track-order');
  };

  // ORDER STATUS: Ready for Pick Up
  const handleVehicleTypeChange = (e: any) => {
    const selectedType = e.target.value;
    setVehicleType(selectedType);

    // Mock data for vehicle numbers and drivers based on selected vehicle type
    let mockVehicleNumbers: string[] = [];
    let mockDrivers: string[] = [];

    if (selectedType === "53' Dry Van") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedType === "48' Flatbed") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedType === "48' Conestoga") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedType === "48' Step Deck") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedType === "53' Reefer") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedType === "53' Flatbed") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedType === "53' Conestoga") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedType === "53' Step Deck") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    }
    // Add more conditions for other vehicle types if needed

    setVehicleNumbers(mockVehicleNumbers);
    setDrivers(mockDrivers);
  };

  // ORDER STATUS: OPEN
  const handleOpenVehicleTypeChange = (e: any) => {
    const selectedOpenType = e.target.value;
    setOpenVehicleType(selectedOpenType);

    // Mock data for vehicle numbers and drivers based on selected vehicle type
    let mockVehicleNumbers: string[] = [];
    let mockDrivers: string[] = [];

    if (selectedOpenType === "53' Dry Van") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedOpenType === "48' Flatbed") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedOpenType === "48' Conestoga") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedOpenType === "48' Step Deck") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedOpenType === "53' Reefer") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedOpenType === "53' Flatbed") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedOpenType === "53' Conestoga") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    } else if (selectedOpenType === "53' Step Deck") {
      mockVehicleNumbers = [
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
        'XX12YY',
      ];
      mockDrivers = ['John Doe', 'Marcus Smith', 'Denny Mathew'];
    }
    // Add more conditions for other vehicle types if needed

    setOpenVehicleNumbers(mockVehicleNumbers);
    setOpenDrivers(mockDrivers);
  };

  return (
    <>
      {props?.searchParams?.status === 'delivered (ppd)' && deliveredBy === 'self' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={handleBack}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="d-flex align-items-center">
                <h2 className="mb-0">PO ID: #12323</h2>
                <p className="mb-0 status-box">Delivered</p>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <div>
                  <h5>Seller Details</h5>
                  <p className="mb-1">Seller Name: Rush Farms</p>
                  <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                  <p>Phone Number: +01XXXXXXXXXX</p>
                </div>
              </div>
              <div className="col-md-4 col-xs-12">
                <div>
                  <h5>Order Details</h5>
                  <p className="mb-1">PO ID: #12323</p>
                  <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                  <p>Total Amount: $1000</p>
                </div>
              </div>
              <div className="col-md-4 col-xs-12">
                <div>
                  <h5>NFT Card Details</h5>
                  <p className="mb-1">Current Owner: Buyer</p>
                  <p className="mb-1">NFT Card:</p>
                  <Link
                    className="order-history-link"
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#XXXXXX</td>
                  <td>Fresh Onions</td>
                  <td>$10</td>
                  <td>50 Tons</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center justify-content-between">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                      Click here to view
                    </Link>
                  </span>
                </h5>

                <button
                  className="btn-order-history"
                  onClick={handleTrackOrderNav}
                >
                  <img
                    src={mapsIcon?.src}
                    alt="map_icon"
                    width={32}
                    height={32}
                  />
                  Track Order
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="container mt-3 mb-16">
              <h5 className="mb-2"> Buyer Delivery Details</h5>
              <div>
                <p>Address 1, City, State, Country, Zip Code</p>
                <div className="row">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="48' Flatbed">48' Flatbed </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Denny Mathew">Denny Mathew </option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <p>Address 2, City, State, Country, Zip Code</p>
                <div className="row">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="53' Reefer">53' Reefer </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY
                      </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="John Doe">John Doe </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {deliveredBy === 'self' &&
        props?.searchParams?.status === 'in transit (ppd)' && (
          <div className="card mt-5 p-4">
            <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
              <div
                className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
                onClick={() => router.back()}
              >
                <i
                  className="fa fa-angle-left back-arrow"
                  style={{
                    fontSize: '25px',
                    marginRight: '10px',
                    color: '#010101',
                  }}
                  aria-hidden="true"
                ></i>
                <h4 className="back-button m-0">Order Details</h4>
              </div>
            </div>

            <div className="container">
              <div className="row">
                <div className="col d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center">
                    <h2 className="mb-0">PO ID: #12323</h2>
                    <p className="mb-0 status-box">In Transit (PPD)</p>
                  </div>
                  <button className="status-box ps-3 pe-3">Cancel Order</button>
                </div>
              </div>
            </div>

            <div className="container mt-4">
              <div className="row">
                <div className="col-md-4 col-xs-12">
                  <h5>Seller Details</h5>
                  <p className="mb-1">Seller Name: Rush Farms</p>
                  <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                  <p>Phone Number: +01XXXXXXXXXX</p>
                </div>
                <div className="col-md-4 col-xs-12">
                  <h5>Order Details</h5>
                  <p className="mb-1">PO ID: #12323</p>
                  <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                  <p>Total Amount: $1000</p>
                </div>
                <div className="col-md-4 col-xs-12">
                  <h5>NFT Card Details</h5>
                  <p className="mb-1">Current Owner: PPD</p>
                  <p className="mb-1">NFT Card:</p>
                  <Link
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    className="order-history-link"
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </Link>
                </div>
              </div>
            </div>

            <div className="table-responsive mt-4">
              <table className="table table-striped table-hover table-bordered">
                <thead>
                  <tr>
                    <th scope="col">Product ID</th>
                    <th scope="col">Product</th>
                    <th scope="col">Price</th>
                    <th scope="col">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>#XXXXXX</td>
                    <td>Fresh Onions</td>
                    <td>$10</td>
                    <td>50 Tons</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="container mb-3">
              <div className="row">
                <div className="d-flex align-items-center justify-content-between">
                  <h5 className="mb-0">
                    Seller Purchase Order:{' '}
                    <span>
                      <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                        Click here to view
                      </Link>
                    </span>
                  </h5>

                  <button
                    className="btn-order-history"
                    onClick={handleTrackOrderNav}
                  >
                    <img
                      src={mapsIcon?.src}
                      alt="map_icon"
                      width={32}
                      height={32}
                    />
                    Track Order
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="container mt-3 mb-4">
                <h5 className="mb-2"> Buyer Delivery Details</h5>

                <p>Address 1, City, State, Country, Zip Code</p>
                <div className="row">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="48' Flatbed">48' Flatbed </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Denny Mathew">Denny Mathew </option>
                    </select>
                  </div>
                </div>
                <div className="mt-3">
                  <p>Address 2, City, State, Country, Zip Code</p>
                  <div className="row">
                    <div className="col-md-3 col-xs-12">
                      <select
                        className="form-select form-select-sm"
                        aria-label="Disabled select example"
                        disabled
                      >
                        <option value="53' Reefer">53' Reefer </option>
                      </select>
                    </div>
                    <div className="col-md-3 col-xs-12">
                      <select
                        className="form-select form-select-sm"
                        aria-label="Disabled select example"
                        disabled
                      >
                        <option value="Vehicle Number: XX12YY">
                          Vehicle Number: XX12YY
                        </option>
                      </select>
                    </div>
                    <div className="col-md-3 col-xs-12">
                      <select
                        className="form-select form-select-sm"
                        aria-label="Disabled select example"
                        disabled
                      >
                        <option value="John Doe">John Doe </option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="container mt-5 ps-0">
                  <div className="row">
                    <div className="col-md-6">
                      <div
                        className="d-flex"
                        style={{ justifyContent: 'space-between' }}
                      >
                        <button
                          className="btn-internal-4 mb-8"
                          onClick={() => setOpenQRModal(true)}
                        >
                          Show QR for delivery
                        </button>

                        <button
                          className="btn-internal-4 mb-8"
                          onClick={() => setOpen1(true)}
                        >
                          Use NFC for delivery
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {openQRModal && (
              <QRCodeModal onClose={() => setOpenQRModal(false)} />
            )}
            {open1 && <OpenCameraModal onClose={() => setOpen1(false)} />}
          </div>
        )}

      {props?.searchParams?.status === 'processing' && deliveredBy === 'self' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="col d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <h2 className="mb-0">PO ID: #12323</h2>
                  <p className="mb-0 status-box">Processing</p>
                </div>
                <button className="status-box ps-3 pe-3">Cancel Order</button>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <h5>Seller Details</h5>
                <p className="mb-1">Seller Name: Rush Farms</p>
                <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                <p>Phone Number: +01XXXXXXXXXX</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>Order Details</h5>
                <p className="mb-1">PO ID: #12323</p>
                <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                <p>Total Amount: $1000</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>NFT Card Details</h5>
                <p className="mb-1">Current Owner: PPD</p>
                <p className="mb-1">NFT Card:</p>
                <Link
                  href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                  target="_blank"
                  className="order-history-link"
                >
                  https://etherscan.io/token/0xf4ecc1c74d120649f6598
                  c7a217abafdf76cd4f
                </Link>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#XXXXXX</td>
                  <td>Fresh Onions</td>
                  <td>$10</td>
                  <td>50 Tons</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center justify-content-between">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                      Click here to view
                    </Link>
                  </span>
                </h5>

                {/* <button className="btn-order-history">
                  <img
                    src={mapsIcon?.src}
                    alt="map_icon"
                    width={32}
                    height={32}
                  />
                  Track Order
                </button> */}
              </div>
            </div>
          </div>

          <div>
            <div className="container mt-3 mb-4">
              <h5 className="mb-2"> Buyer Delivery Details</h5>

              <p>Address 1, City, State, Country, Zip Code</p>
              <div className="row">
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                    required
                  >
                    <option value="">Select Vehicle Type</option>
                    <option value="53' Dry Van">53' Dry Van </option>
                    <option value="48' Flatbed">48' Flatbed </option>
                    <option value="48' Conestoga">48' Conestoga </option>
                    <option value="48' Step Deck">48' Step Deck </option>
                    <option value="53' Reefer">53' Reefer </option>
                    <option value="53' Flatbed">53' Flatbed </option>
                    <option value="53' Conestoga">53' Conestoga </option>
                    <option value="53' Step Deck">53' Step Deck </option>
                  </select>
                </div>
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                    required
                  >
                    <option value="">Select Vehicle</option>
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                  </select>
                </div>
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                    required
                  >
                    <option value="">Select Driver</option>
                    <option value="John Doe">John Doe </option>
                    <option value="Marcus Smith">Marcus Smith </option>
                    <option value="Denny Mathew">Denny Mathew </option>
                    <option value="John Doe">John Doe </option>
                    <option value="Marcus Smith">Marcus Smith </option>
                    <option value="Denny Mathew">Denny Mathew </option>
                    <option value="John Doe">John Doe </option>
                    <option value="Marcus Smith">Marcus Smith </option>
                    <option value="Denny Mathew">Denny Mathew </option>
                  </select>
                </div>
              </div>
              <div className="mt-3">
                <p>Address 2, City, State, Country, Zip Code</p>
                <div className="row">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm cm-custom-select"
                      aria-label="Disabled select example"
                      required
                    >
                      <option value="">Select Vehicle Type</option>
                      <option value="53' Dry Van">53' Dry Van </option>
                      <option value="48' Flatbed">48' Flatbed </option>
                      <option value="48' Conestoga">48' Conestoga </option>
                      <option value="48' Step Deck">48' Step Deck </option>
                      <option value="53' Reefer">53' Reefer </option>
                      <option value="53' Flatbed">53' Flatbed </option>
                      <option value="53' Conestoga">53' Conestoga </option>
                      <option value="53' Step Deck">53' Step Deck </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm cm-custom-select"
                      aria-label="Disabled select example"
                      required
                    >
                      <option value="">Select Vehicle</option>
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm cm-custom-select"
                      aria-label="Disabled select example"
                      required
                    >
                      <option value="">Select Driver</option>
                      <option value="John Doe">John Doe </option>
                      <option value="Marcus Smith">Marcus Smith </option>
                      <option value="Denny Mathew">Denny Mathew </option>
                      <option value="John Doe">John Doe </option>
                      <option value="Marcus Smith">Marcus Smith </option>
                      <option value="Denny Mathew">Denny Mathew </option>
                      <option value="John Doe">John Doe </option>
                      <option value="Marcus Smith">Marcus Smith </option>
                      <option value="Denny Mathew">Denny Mathew </option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="container mt-5 ps-0">
                <div className="row">
                  <div className="col-md-6">
                    <div
                      className="d-flex"
                      style={{ justifyContent: 'space-between' }}
                    >
                      <button
                        className="btn-internal-4 mb-8"
                        onClick={() => setOpenQRModal1(true)}
                      >
                        Show QR for pickup
                      </button>

                      <button
                        className="btn-internal-4 mb-8"
                        onClick={() => setOpen2(true)}
                      >
                        Use NFC for pickup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {openQRModal1 && <QRCodeModal onClose={() => setOpenQRModal1(false)} />}
          {open2 && <OpenCameraModal onClose={() => setOpen2(false)} />}
        </div>
      )}

      {props?.searchParams?.status === 'delivered (logistics)' && deliveredBy == 'logistics' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={handleBack}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="d-flex align-items-center">
                <h2 className="mb-0">PO ID: #12323</h2>
                <p className="mb-0 status-box">Delivered</p>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <h5>Seller Details</h5>
                <p className="mb-1">Seller Name: Rush Farms</p>
                <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                <p>Phone Number: +01XXXXXXXXXX</p>
              </div>

              <div className="col-md-4 col-xs-12">
                <h5>Order Details</h5>
                <p className="mb-1">PO ID: #12323</p>
                <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                <p>Total Amount: $1000</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>NFT Card Details</h5>
                <p className="mb-1">Current Owner: Buyer</p>
                <p className="mb-1">NFT Card:</p>
                <Link
                  href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                  target="_blank"
                  className="order-history-link"
                >
                  https://etherscan.io/token/0xf4ecc1c74d120649f6598
                  c7a217abafdf76cd4f
                </Link>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4 p-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#XXXXXX</td>
                  <td>Fresh Onions</td>
                  <td>$10</td>
                  <td>50 Tons</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center justify-content-between">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                      Click here to view
                    </Link>
                  </span>
                </h5>

                <button
                  className="btn-order-history"
                  onClick={handleTrackOrderNav}
                >
                  <img
                    src={mapsIcon?.src}
                    alt="map_icon"
                    width={32}
                    height={32}
                  />
                  Track Order
                </button>
              </div>
            </div>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Logistics Purchase Order:{' '}
                  <span>
                    <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>
        </div>
      )}

      {deliveredBy === 'logistics' &&
        props?.searchParams?.status === 'in transit (ppd)' && (
          <div className="card mt-5 p-4">
            <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
              <div
                className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
                onClick={() => router.back()}
              >
                <i
                  className="fa fa-angle-left back-arrow"
                  style={{
                    fontSize: '25px',
                    marginRight: '10px',
                    color: '#010101',
                  }}
                  aria-hidden="true"
                ></i>
                <h4 className="back-button m-0">Order Details</h4>
              </div>
            </div>

            <div className="container">
              <div className="row">
                <div className="col d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center">
                    <h2 className="mb-0">PO ID: #12323</h2>
                    <p className="mb-0 status-box">In Transit (PPD)</p>
                  </div>
                  <button className="status-box ps-3 pe-3">Cancel Order</button>
                </div>
              </div>
            </div>

            <div className="container mt-4">
              <div className="row">
                <div className="col-md-4 col-xs-12">
                  <h5>Seller Details</h5>
                  <p className="mb-1">Seller Name: Rush Farms</p>
                  <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                  <p>Phone Number: +01XXXXXXXXXX</p>
                </div>
                <div className="col-md-4 col-xs-12">
                  <h5>Order Details</h5>
                  <p className="mb-1">PO ID: #12323</p>
                  <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                  <p>Total Amount: $1000</p>
                </div>

                <div className="col-md-4 col-xs-12">
                  <h5>NFT Card Details</h5>
                  <p className="mb-1">Current Owner: Buyer</p>
                  <p className="mb-1">NFT Card:</p>
                  <Link
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    // target="_blank"
                    className="order-history-link"
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </Link>
                </div>
              </div>
            </div>

            <div className="table-responsive mt-4">
              <table className="table table-striped table-hover table-bordered">
                <thead>
                  <tr>
                    <th scope="col">Product ID</th>
                    <th scope="col">Product</th>
                    <th scope="col">Price</th>
                    <th scope="col">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>#XXXXXX</td>
                    <td>Fresh Onions</td>
                    <td>$10</td>
                    <td>50 Tons</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="container mb-3">
              <div className="row">
                <div className="d-flex align-items-center justify-content-between">
                  <h5 className="mb-0">
                    Seller Purchase Order:{' '}
                    <span>
                      <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                        Click here to view
                      </Link>
                    </span>
                  </h5>

                  <button
                    className="btn-order-history"
                    onClick={handleTrackOrderNav}
                  >
                    <img
                      src={mapsIcon?.src}
                      alt="map_icon"
                      width={32}
                      height={32}
                    />
                    Track Order
                  </button>
                </div>
              </div>
            </div>

            <div className="container mb-3">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h5 className="mb-0">
                    Logistics Purchase Order:{' '}
                    <span>
                      <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                        Click here to view
                      </Link>
                    </span>
                  </h5>
                </div>
              </div>
            </div>

            <div>
              <div className="container mt-3 mb-4">
                <h5 className="mb-3"> Vehicle and Driver details</h5>

                <p className="mb-2">Vehicle Type: 48' Conestoga</p>
                <p className="mb-2">Vehicle Number: XX12YY5468</p>
                <p className="mb-2">Driver: Denny Mathew</p>
                <p className="mb-2">Phone Number: +01 XXX XXXXX</p>

                <div className="container mt-5 ps-0">
                  <div className="row">
                    <div className="col-md-6">
                      <div
                        className="d-flex"
                        style={{ justifyContent: 'space-between' }}
                      >
                        <button
                          className="btn-internal-4 mb-8"
                          onClick={() => setOpen(true)}
                        >
                          Show QR from driver
                        </button>

                        <button className="btn-internal-4 mb-8">
                          Use NFC from driver
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {open && <OpenCameraModal onClose={() => setOpen(false)} />}
          </div>
        )}

      {props?.searchParams?.status === 'ready for pickup (ppd)' || props?.searchParams?.status === 'readyforpickup' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="col d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <h2 className="mb-0">PO ID: #12323</h2>
                  <p className="mb-0 status-box">
                    Ready for Pickup from Seller
                  </p>
                </div>
                <button className="status-box ps-3 pe-3">Cancel Order</button>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <h5>Seller Details</h5>
                <p className="mb-1">Seller Name: Rush Farms</p>
                <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                <p>Phone Number: +01XXXXXXXXXX</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>Order Details</h5>
                <p className="mb-1">PO ID: #12323</p>
                <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                <p>Total Amount: $1000</p>
              </div>

              <div className="col-md-4 col-xs-12">
                <h5>NFT Card Details</h5>
                <p className="mb-1">Current Owner: Seller</p>
                <p className="mb-1">NFT Card:</p>
                <Link
                  href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                  target="_blank"
                  className="order-history-link"
                >
                  https://etherscan.io/token/0xf4ecc1c74d120649f6598
                  c7a217abafdf76cd4f
                </Link>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#XXXXXX</td>
                  <td>Fresh Onions</td>
                  <td>$10</td>
                  <td>50 Tons</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3 mt-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Logistics Purchase Order:{' '}
                  <span>
                    <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>
          {vehicleType == '' ? (
            <div className="ps-4 mt-4">
              <h5>Buyer Delivery Details</h5>
              <p>Address 1, City, State, Country, Zip Code</p>
              <p>Address 2, City, State, Country, Zip Code</p>
            </div>
          ) : (
            ''
          )}

          <div className="container mt-5 mb-10">
            <h5 className="mb-2">
              {vehicleType == ''
                ? ' Assign Vehicle:'
                : ' Assign Vehicle and Driver:'}
            </h5>

            <div className="row align-items-center">
              <div className="col-md-3 col-xs-12">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  value={vehicleType}
                  onChange={handleVehicleTypeChange}
                  required
                >
                  <option value="">Select Vehicle Type</option>
                  <option value="53' Dry Van">53' Dry Van </option>
                  <option value="48' Flatbed">48' Flatbed </option>
                  <option value="48' Conestoga">48' Conestoga </option>
                  <option value="48' Step Deck">48' Step Deck </option>
                  <option value="53' Reefer">53' Reefer </option>
                  <option value="53' Flatbed">53' Flatbed </option>
                  <option value="53' Conestoga">53' Conestoga </option>
                  <option value="53' Step Deck">53' Step Deck </option>
                </select>
              </div>
              <div className="col-md-3 col-xs-12">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  required
                  disabled={vehicleType !== '' ? false : true}
                  onChange={(e: any) => setVehicle(e.target.value)}
                >
                  <option value="">Select Vehicle</option>

                  {vehicleNumbers?.map((number: any, index: number) => (
                    <option key={index} value={`Vehicle Number: ${number}`}>
                      Vehicle Number: {number}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 col-xs-12">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  required
                  disabled={vehicleType !== '' ? false : true}
                  onChange={(e: any) => setDriver(e.target.value)}
                >
                  <option value="">Select Driver</option>

                  {drivers?.map((driver: any, index: number) => (
                    <option key={index} value={driver}>
                      {driver}
                    </option>
                  ))}
                </select>
              </div>

              {vehicleType !== '' && driver !== '' && vehicle !== '' ? (
                <>
                  {isDataShow ? (
                    <div className="col-md-3 col-xs-12">
                      <button
                        className="status-box ps-3 pe-3"
                        onClick={() => setIsDataShow(false)}
                      >
                        Update
                      </button>
                    </div>
                  ) : (
                    <div className="col-md-3 col-xs-12">
                      <button
                        className="status-box ps-3 pe-3"
                        onClick={() => setIsDataShow(true)}
                      >
                        Save
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="container mt-5 ps-3">
                  <div className="row">
                    <div className="col-md-6">
                      <div
                        className="d-flex"
                        style={{ justifyContent: 'space-between' }}
                      >
                        <button
                          className="btn-internal-4 fs-6"
                          onClick={() => setOpenQRModal2(true)}
                        >
                          Show QR for pickup from seller
                        </button>

                        <button
                          className="btn-internal-4 fs-6"
                          onClick={() => setOpen3(true)}
                        >
                          Use NFC to pickup from seller
                        </button>
                      </div>
                    </div>
                  </div>

                  {openQRModal2 && (
                    <QRCodeModal onClose={() => setOpenQRModal2(false)} />
                  )}
                  {open3 && <OpenCameraModal onClose={() => setOpen3(false)} />}
                </div>
              )}

              {isDataShow &&
              vehicleType !== '' &&
              vehicle !== '' &&
              driver !== '' ? (
                <div className="mt-4">
                  {} <p className="mb-2">Vehicle Type: {vehicleType}</p>
                  <p className="mb-2">{vehicle}</p>
                  <p className="mb-2">Driver: {driver}</p>
                </div>
              ) : (
                ''
              )}
            </div>
          </div>
        </div>
      )}

      {props?.searchParams?.status === 'open' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="col d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <h2 className="mb-0">PO ID: #12323</h2>
                  <p className="mb-0 status-box">OPEN</p>
                </div>
                <button className="status-box ps-3 pe-3">Cancel Order</button>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <h5>Seller Details</h5>
                <p className="mb-1">Seller Name: Rush Farms</p>
                <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                <p>Phone Number: +01XXXXXXXXXX</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>Order Details</h5>
                <p className="mb-1">PO ID: #12323</p>
                <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                <p>Total Amount: $1000</p>
              </div>

              <div className="col-md-4 col-xs-12">
                <h5>NFT Card Details</h5>
                <p className="mb-1">Current Owner: Seller</p>
                <p className="mb-1">NFT Card:</p>
                <Link
                  href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                  target="_blank"
                  className="order-history-link"
                >
                  https://etherscan.io/token/0xf4ecc1c74d120649f6598
                  c7a217abafdf76cd4f
                </Link>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#XXXXXX</td>
                  <td>Fresh Onions</td>
                  <td>$10</td>
                  <td>50 Tons</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3 mt-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Logistics Purchase Order:{' '}
                  <span>
                    <Link href="/app/rfq-details/applied" className="fs-6 order-history-link">
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>

          <div className="container mt-5 mb-10">
            <h5 className="mb-2">
              {openvehicleType == ''
                ? ' Assign Vehicle:'
                : ' Assign Vehicle and Driver:'}
            </h5>

            <div className="row align-items-center">
              <div className="col-md-3 col-xs-12 mt-3">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  value={openvehicleType}
                  onChange={handleOpenVehicleTypeChange}
                  required
                >
                  <option value="">Select Vehicle Type</option>
                  <option value="53' Dry Van">53' Dry Van </option>
                  <option value="48' Flatbed">48' Flatbed </option>
                  <option value="48' Conestoga">48' Conestoga </option>
                  <option value="48' Step Deck">48' Step Deck </option>
                  <option value="53' Reefer">53' Reefer </option>
                  <option value="53' Flatbed">53' Flatbed </option>
                  <option value="53' Conestoga">53' Conestoga </option>
                  <option value="53' Step Deck">53' Step Deck </option>
                </select>
              </div>
              <div className="col-md-3 col-xs-12 mt-3">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  required
                  disabled={openvehicleType !== '' ? false : true}
                  onChange={(e: any) => setOpenVehicle(e.target.value)}
                >
                  <option value="">Select Vehicle</option>

                  {openvehicleNumbers?.map((number: any, index: number) => (
                    <option key={index} value={`Vehicle Number: ${number}`}>
                      Vehicle Number: {number}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 col-xs-12 mt-3">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  required
                  disabled={openvehicleType !== '' ? false : true}
                  onChange={(e: any) => setOpenDriver(e.target.value)}
                >
                  <option value="">Select Driver</option>

                  {opendrivers?.map((driver: any, index: number) => (
                    <option key={index} value={driver}>
                      {driver}
                    </option>
                  ))}
                </select>
              </div>

              {openvehicleType !== '' &&
              opendriver !== '' &&
              openvehicle !== '' ? (
                <>
                  {openisDataShow ? (
                    <div className="col-md-3 col-xs-12 mt-4">
                      <button
                        className="status-box ps-3 pe-3"
                        onClick={() => setOpenIsDataShow(false)}
                      >
                        Update
                      </button>
                    </div>
                  ) : (
                    <div className="col-md-3 col-xs-12">
                      <button
                        className="status-box ps-3 pe-3"
                        onClick={() => setOpenIsDataShow(true)}
                      >
                        Save
                      </button>
                    </div>
                  )}
                </>
              ) : (
                ''
              )}

              {openisDataShow &&
              openvehicleType !== '' &&
              openvehicle !== '' &&
              opendriver !== '' ? (
                <div className="mt-4">
                  {} <p className="mb-2">Vehicle Type: {openvehicleType}</p>
                  <p className="mb-2">{openvehicle}</p>
                  <p className="mb-2">Driver: {opendriver}</p>
                </div>
              ) : (
                ''
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default page;
