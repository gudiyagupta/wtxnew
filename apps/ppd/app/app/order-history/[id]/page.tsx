'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import mapsIcon from '../../../../assets/mapsIcon.png';
import OpenCameraModal from 'apps/ppd/components/modal/open-camera-modal';

const page = (props: any) => {
  const [open, setOpen] = useState<boolean>(false);
  const router = useRouter();
    console.log(props?.params?.id);
  console.log(props?.searchParams?.status);

  const handleBack = () => {
    router.back(); // Handle client-side navigation
  };

  const handleTrackOrderNav = () => {
    router.push('/app/track-order');
  }

  return (
    <>
      {props?.searchParams?.status === 'delivered (ppd)' && (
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
                  <a
                  className='order-history-link'
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </a>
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
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
                  </span>
                </h5>

                <button className="btn-order-history">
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

      {props?.params?.id === 'self' && props?.searchParams?.status === 'in transit (ppd)' && (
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
                  <a
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    className='order-history-link'
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </a>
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
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
                  </span>
                </h5>

                <button className="btn-order-history">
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

              <div className="container mt-5 ps-0">
                <div className="row">
                  <div className="col-md-6">
                    <div
                      className="d-flex"
                      style={{ justifyContent: 'space-between' }}
                    >
                      <button className="btn-internal-4 mb-8">
                        Show QR for delivery
                      </button>

                      <button className="btn-internal-4 mb-8">
                        Use NFC for delivery
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


{props?.searchParams?.status === 'processing' && (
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
                  <p className="mb-1">Current Owner: PPD</p>
                  <p className="mb-1">NFT Card:</p>
                  <a
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    className='order-history-link'
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </a>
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
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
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
              <div>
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
                      <button className="btn-internal-4 mb-8">
                        Show QR for pickup
                      </button>

                      <button className="btn-internal-4 mb-8">
                        Use NFC for pickup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


{props?.searchParams?.status === 'delivered (logistics)' && (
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
                  <a
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    className='order-history-link'
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </a>
                </div>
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
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
                  </span>
                </h5>

                <button className="btn-order-history">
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
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
                  </span>
                </h5>
              </div>
            </div>
          </div>
        </div>
      )}


{props?.params?.id === 'xyz%20logistics' && props?.searchParams?.status === 'in transit (ppd)' && (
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
                  <a
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    className='order-history-link'
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </a>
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
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
                  </span>
                </h5>

                <button className="btn-order-history" onClick={handleTrackOrderNav}>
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
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
                  </span>
                </h5>
              </div>
            </div>
          </div>

          <div>
            <div className="container mt-3 mb-4">
              <h5 className="mb-3"> Vehicle and Driver details</h5>
              
              <p className='mb-2'>Vehicle Type: 48' Conestoga</p>
              <p className='mb-2'>Vehicle Number: XX12YY5468</p>
              <p className='mb-2'>Driver: Denny Mathew</p>
              <p className='mb-2'>Phone Number: +01 XXX XXXXX</p>

              <div className="container mt-5 ps-0">
                <div className="row">
                  <div className="col-md-6">
                    <div
                      className="d-flex"
                      style={{ justifyContent: 'space-between' }}
                    >
                      <button className="btn-internal-4 mb-8" onClick={() => setOpen(true)}>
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


{props?.searchParams?.status === 'ready for pickup (ppd)' && (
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
                  <p className="mb-0 status-box">Ready for Pickup from Seller</p>
                </div>
                <button className="status-box ps-3 pe-3">Cancel Order</button>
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
                  <p className="mb-1">Current Owner: Seller</p>
                  <p className="mb-1">NFT Card:</p>
                  <a
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    className='order-history-link'
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </a>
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

          <div className="container mb-3 mt-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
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
                    <a
                      href="#"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </a>
                  </span>
                </h5>
              </div>
            </div>
          </div>

          <div>
            <div className="container mt-5 mb-10">
              <h5 className="mb-2"> Assign Vehicle and Driver:</h5>
              <div>
                <div className="row align-items-center">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm cm-custom-select"
                      aria-label="Disabled select example"
                      
                      required
                    >
                      <option value="">Select Vehicle Type</option>
                      <option value="53' Dry Van">53' Dry Van </option>
                      <option value="48' Flatbed" >48' Flatbed </option>
                      <option value="48' Conestoga" selected>48' Conestoga </option>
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
                        
                        <option value="Vehicle Number: XX12YY54" selected>
                        Vehicle Number: XX12YY54{' '}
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
                      <option value="Denny Mathew" selected>Denny Mathew </option>
                      <option value="John Doe">John Doe </option>
                      <option value="Marcus Smith">Marcus Smith </option>
                      <option value="Denny Mathew">Denny Mathew </option>
                      <option value="John Doe">John Doe </option>
                      <option value="Marcus Smith">Marcus Smith </option>
                      <option value="Denny Mathew">Denny Mathew </option>
                    </select>
                  </div>


                  <div className="col-md-3 col-xs-12">
                      <button className='status-box ps-3 pe-3'>Save</button>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      )}





    </>
  );
};

export default page;
