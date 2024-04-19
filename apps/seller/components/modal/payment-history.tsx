/* eslint-disable  */
import React from 'react';
// Static imports
import CloseIcon from '../../assets/Close.png';
import moment from 'moment';
// @ts-ignore
import Stepper from 'react-stepper-horizontal';

const PaymentHistory = (props: any) => {

    const orderDetails = props.selectedPaymentData


    const steps = [
        {title: 'Payment Initiated', showText: false},
     {title: 'Payment Processing', showText: false}, 
     {title: 'Payment in Escrow', showText: false},
      {title: 'Payment Completed', showText: false}]


    
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="paymentHistoryModal"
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
            <div className="modal-body mt-5">
              <div className="container">
                <div className="row mb-3">
                <div className="d-md-flex justify-content-between">
                      <div className="d-flex align-items-center mb-2 mb-md-0">
                        <div className='d-block'>
                            {/* Static data */}
                          <h2 className="mb-0">Order ID: {orderDetails.id.slice(0,10)}</h2>
                        </div>
                      </div>
                    </div>
                    <div className="mt-8">
                      <div className="row">
                        <div className="col-lg-4 col-md-4 col-12">
                          <div className="mb-6">
                            <h6>Customer Details</h6>
                            <p className="mb-1 lh-lg">{orderDetails?.user?.name}<br />
                            {/* Static Data */}
                                test@solulab.co<br />
                              +919167512392</p>
                          </div>
                        </div>
                        
                        <div className='col-lg-4'></div>
                        <div className="col-lg-4 col-md-4 col-12">
                          <div className="mb-6">
                            <h6>Order Details</h6>
                            <p className="mb-1 lh-lg">Order ID: <span className="text-dark">{orderDetails.id.slice(0,10)}</span><br />
                              Order Date: <span className="text-dark">{moment(orderDetails?.orders?.items[0]?.orderDate).local().format("D-MMM-YY, HH:mm").toString()}</span><br />
                              Order Total: <span className="text-dark">${orderDetails.amount}</span></p>
                          </div>
                        </div>
                      </div>
                    </div>
                </div>
                <div className="row m-0 p-0">
                  <div className="table-responsive p-0">
                    {/* Table */}
                    <table className="table mb-0 text-nowrap table-centered">
                      {/* Table Head */}
                      <thead className="bg-light">
                        <tr>
                          <th>Products</th>
                          <th>Price</th>
                          <th>Quantity</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      {/* tbody */}
                        <tbody>
                            <tr>
                              <td>
                                <a href="#" className="text-inherit">
                                  <div className="d-flex align-items-center">
                                    <div>
                                      <img src="" className="icon-shape icon-lg" />
                                    </div>
                                    <div className="ms-lg-4 mt-2 mt-lg-0">
                                      <h5 className="mb-0 h6">
                                        Pineapple
                                      </h5>
                                    </div>
                                  </div>
                                </a>
                              </td>
                              <td><span className="text-body">$90.00</span></td>
                              <td> 1KG</td>
                              <td>$90.00</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div className='row  p-8 payment_stepper'>
                <Stepper steps={steps} activeStep={ 0 } titleFontSize={12} size={20} circleFontSize={0}/>
              </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentHistory;
