import React from 'react';
import CloseIcon from '../../assets/Close.png';
import PineApple from '../../assets/pineapple.png';
import '../../styles/stepper.css';
const PaymentStatus = (props: any) => {
    let str = 'Step A \nHello world';

  return (
    <div className="modal-wrapper">
      <div
        className="modal show d-block"
        style={{
          background: ' #00000080',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
        }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog modal-xl modal-dialog-centered justify-content-center"
          role="document"
        >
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
            <div className="modal-header"></div>
            <div className="modal-body">
              <div className="d-flex align-items-center mb-5">
                <h2 className="mb-0 ps-3">Order ID: {props?.poId}</h2>
                <span className="order_status_box">open</span>
              </div>

              <div className="container mt-7">
                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-12">
                  <div className="col">
                    <h6 className="mb-3">Customer Details</h6>
                    <p className="mb-2">Test company</p>
                    <p className="mb-2">padmini@solulab.co</p>
                    <p className="mb-2">+919167512392</p>
                  </div>
                  <div className="col">
                    <h6 className="mb-3">Order Details</h6>
                    <p className="mb-2">
                      Order ID: <span className="fw-bold">{props?.poId}</span>
                    </p>
                    <p className="mb-2">
                      Order Date:{' '}
                      <span className="fw-bold">4-Apr-24, 20:09</span>
                    </p>
                    <p className="mb-2">
                      Order Total: <span className="fw-bold">$90</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="table-responsive mt-10">
                <table className="table table-hover table-borderless">
                  <thead className="transaction-table-head">
                    <tr>
                      <th scope="col">Products</th>
                      <th scope="col">Price</th>
                      <th scope="col">Quantity</th>
                      <th scope="col">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="align-items-center">
                      <td>
                        <div className="d-flex align-items-center">
                          <img
                            src={PineApple?.src}
                            alt="pineapple"
                            width={36}
                            height={36}
                          />
                          <p className="mb-0">Pineapple</p>
                        </div>
                      </td>
                      <td className="align-middle">$90.00</td>
                      <td className="align-middle">1 KG</td>
                      <td className="align-middle">$90.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-5">
                <ol className="stepper">
                  <li className="active">
                    <span>
                      Payment Initiated <br />
                      04/12/2024
                    </span>{' '}
                    {/* <pre>{str}</pre> */}
                  </li>
                  <li>
                    <span>
                      Payment Processing <br /> 
                      04/12/2024
                    </span>
                     {/* <pre>{str}</pre> */}
                  </li>
                  <li >
                    <span>
                      Payment In Escrow
                      <br />
                      04/12/2024
                    </span>
                     {/* <pre>{str}</pre> */}
                  </li>

                  <li>
                    <span>
                      Payment Completed <br /> 
                      04/12/2024
                    </span>
                     {/* <pre>{str}</pre> */}
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatus;
