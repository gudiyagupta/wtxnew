"use client"
/* eslint-disable*/
import { useEffect, useState } from 'react';
import Layout from 'apps/buyer/components/PublicLayout/PublicLayout';
import data from "../../../data/cart.json";
export interface CartProps { }

function Cart(props: CartProps) {
  const [cartItem, setCartItem] = useState<any>([]);
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(1);
  const handleIncrement = () => {
    setCount(count + 1);
  };
  const handleDecrement = () => {
    if (count > 1) {
      setCount(count - 1);
    }
  };
  useEffect(() => {
    const cartItemString: any = localStorage.getItem('cartItems');
    setCartItem(JSON.parse(cartItemString));
  }, []);
  console.log("cartItem---->>>>", cartItem);
  return (
    <Layout>
      {step === 0 &&
        <>
          <div className="row mt-10">
            <div className="col-12">
              <div className="card py-1 border-0 mb-8">
                <div>
                  <h1 className="fw-bold">Shop Cart</h1>
                </div>
              </div>
            </div>
          </div>
          <div className="row mb-10">
            <div className="col-lg-8 col-md-7">
              <div className="py-3">
                {cartItem.map((cart: any) => (
                  <>
                    <ul className="list-group list-group-flush">
                      <li className="list-group-item py-3 py-lg-0 px-0 border-top">
                        <div className="row align-items-center">
                          <div className="col-3 col-md-2">
                            <img src={cart?.thumbnail} alt="Ecommerce" className="img-fluid" /></div>
                          <div className="col-4 col-md-5">
                            <a href="shop-single.html" className="text-inherit"><h6 className="mb-0">{cart.name}</h6></a>
                            <div className="mt-2 small lh-1"> <a href="#!" className="text-decoration-none text-inherit "> <span className="me-1 align-text-bottom">
                              <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-trash-2 text-success">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2">
                                </path>
                                <line x1={10} y1={11} x2={10} y2={17} />
                                <line x1={14} y1={11} x2={14} y2={17} />
                              </svg></span><span className="text-muted">Remove</span></a></div>
                          </div>
                          <div className="col-3 col-md-3 col-lg-2">
                            <div className="input-group input-spinner">
                              <input
                                className="button-minus btn btn-sm"
                                type="button"
                                value="-"
                                onClick={handleDecrement}
                              />
                              <input
                                className="quantity-field form-control-sm form-input"
                                type="number"
                                value={cart.quantity}
                                readOnly
                              />
                              <input
                                className="button-plus btn btn-sm"
                                type="button"
                                value="+"
                                onClick={handleIncrement}
                              />
                            </div>
                          </div>
                          <div className="col-2 text-lg-end text-start text-md-end col-md-2">
                            <span className="fw-bold">$ {cart?.price * cart?.quantity}</span>
                          </div>
                        </div>
                      </li>
                    </ul></>
                ))
                }
              </div>
            </div>
            <div className="col-12 col-lg-4 col-md-5">
              <div className="mb-5 card mt-6">
                <div className="card-body p-6">
                  <h2 className="h5 mb-4">Cart Subtotal</h2>
                  <div className="card mb-2">
                    <ul className="list-group list-group-flush">
                      {
                        data.map((cart) =>
                        (
                          <li className="list-group-item d-flex justify-content-between align-items-start">
                            <div className="me-auto">
                              <div>{cart.name}</div>
                            </div>
                            <span>{cart.price}</span>
                          </li>
                        ))
                      }

                      <li className="list-group-item d-flex justify-content-between align-items-start">
                        <div className="me-auto">
                          <div className="fw-bold">Subtotal</div>
                        </div>
                        <span className="fw-bold">$67.00</span>
                      </li>
                    </ul>
                  </div>
                  <div className="d-grid mb-1 mt-4">
                    <button className="btn btn-dark btn-lg d-flex justify-content-between align-items-center" type="submit" onClick={() => setStep(1)}>
                      Go to Checkout <span className="fw-bold">$15.51</span></button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      }
      {
        step === 1 &&
        <>
          <div className="row mt-10">
            {/* col */}
            <div className="col-12">
              <div>
                <div className="mb-8">
                  {/* text */}
                  <h1 className="fw-bold mb-0">Checkout</h1>
                </div>
              </div>
            </div>
          </div>
          <div className='mb-10'>
            <div className="row">
              <div className="col-lg-7 col-md-12">
                <div className="accordion accordion-flush" id="accordionFlushExample">
                  <div className="accordion-item py-4">
                    <div className="d-flex justify-content-between align-items-center">
                      <a href="#" className="fs-5 text-inherit text-primary h4 collapsed" data-bs-toggle="collapse" data-bs-target="#flush-collapseOne" aria-expanded="false" aria-controls="flush-collapseOne">
                        <i className="feather-icon icon-map-pin me-2 text-muted" />Add delivery address
                      </a>
                      <button type="button" className="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#exampleModalCenter">Add a new address </button>
                    </div>
                    <div>
                      {/* Modal */}
                      <div className="modal fade" id="exampleModalCenter" tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                        <div className="modal-dialog modal-dialog-centered" role="document">
                          <div className="modal-content">
                            <div className="modal-header">
                              <h5 className="modal-title" id="exampleModalCenterTitle">Add Address</h5>
                              <button type="button" className="btn-close btn-dark" data-bs-dismiss="modal" aria-label="Close">
                              </button>
                            </div>
                            <div className="modal-body">
                              <div className="row g-3">
                                <div className="col-12">
                                  <input type="text" className="form-control" placeholder="First name" aria-label="First name" required />
                                </div>
                                <div className="col-12">
                                  <input type="text" className="form-control" placeholder="Last name" aria-label="Last name" required />
                                </div>
                                <div className="col-12">
                                  <input type="text" className="form-control" placeholder="Address Line 1" />
                                </div>
                                <div className="col-12">
                                  <input type="text" className="form-control" placeholder="Address Line 2" />
                                </div>
                                <div className="col-12">
                                  <input type="text" className="form-control" placeholder="City" />
                                </div>
                                <div className="col-12">
                                  <select className="form-select">
                                    <option selected> India</option>
                                    <option value={1}>UK</option>
                                    <option value={2}>USA</option>
                                    <option value={3}>UAE</option>
                                  </select>
                                </div>
                                <div className="col-12">
                                  <select className="form-select">
                                    <option selected>Gujarat</option>
                                    <option value={1}>Northern Ireland</option>
                                    <option value={2}> Alaska</option>
                                    <option value={3}>Abu Dhabi</option>
                                  </select>
                                </div>
                                <div className="col-12">
                                  <input type="text" className="form-control" placeholder="Zip Code" />
                                </div>
                                <div className="col-12">
                                  <input type="text" className="form-control" placeholder="Business Name" />
                                </div>

                                <div className="col-12 text-end">
                                  <button className="btn btn-dark" type="button">Save Address</button>
                                </div>
                              </div>

                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div id="flush-collapseOne" className="accordion-collapse collapse" data-bs-parent="#accordionFlushExample" style={{}}>
                      <div className="mt-5">
                        <div className="row">
                          <div className="col-lg-6 col-12 mb-4">
                            <div className="card card-body p-6 ">
                              <div className="form-check mb-4">
                                <input className="form-check-input" type="radio" name="flexRadioDefault" id="homeRadio" defaultChecked />
                                <label className="form-check-label text-dark" htmlFor="homeRadio">
                                  Home
                                </label>
                              </div>
                              <address> <strong>Jitu Chauhan</strong> <br />
                                4450 North Avenue Oakland, <br />
                                Nebraska, United States,<br />
                                <abbr title="Phone">P: 402-776-1106</abbr></address>
                            </div>
                          </div>
                          <div className="col-lg-6 col-12 mb-4">
                            <div className="card card-body p-6 ">
                              <div className="form-check mb-4">
                                <input className="form-check-input" type="radio" name="flexRadioDefault" id="officeRadio" />
                                <label className="form-check-label text-dark" htmlFor="officeRadio">
                                  Office
                                </label>
                              </div>
                              <address> <strong>Nitu Chauhan</strong> <br /> 3853 Coal Road, <br />
                                Tannersville, Pennsylvania, 18372, USA,<br />
                                <abbr title="Phone">P: 402-776-1106</abbr>
                              </address>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="accordion-item py-4">
                    <a href="#" className="text-inherit h5 collapsed text-primary" data-bs-toggle="collapse" data-bs-target="#flush-collapseThree" aria-expanded="false" aria-controls="flush-collapseThree">
                      <i className="feather-icon icon-shopping-bag me-2 text-muted" />Delivery instructions </a>
                    <div id="flush-collapseThree" className="accordion-collapse collapse " data-bs-parent="#accordionFlushExample">
                      <div className="mt-5">
                        <label htmlFor="DeliveryInstructions" className="form-label  sr-only">Delivery instructions</label>
                        <textarea className="form-control" id="DeliveryInstructions" rows={3} placeholder="Write delivery instructions " defaultValue={""} />
                        <p className="form-text">Add instructions for how you want your order shopped and/or delivered</p>
                        <div className="mt-5 d-flex justify-content-end">
                          <a href="#" className="btn btn-outline-gray-400 text-muted collapsed" data-bs-toggle="collapse" data-bs-target="#flush-collapseTwo" aria-expanded="false" aria-controls="flush-collapseTwo">Prev</a>
                          <a href="#" className="btn btn-dark ms-2 collapsed" data-bs-toggle="collapse" data-bs-target="#flush-collapseFour" aria-expanded="false" aria-controls="flush-collapseFour">Next</a>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="accordion-item py-4">
                    <a href="#" className="text-inherit h5 collapsed text-primary" data-bs-toggle="collapse" data-bs-target="#flush-collapseFour" aria-expanded="false" aria-controls="flush-collapseFour">
                      <i className="feather-icon icon-credit-card me-2 text-muted" />Payment Method</a>
                    <div id="flush-collapseFour" className="accordion-collapse collapse " data-bs-parent="#accordionFlushExample">
                      <div className="mt-5">
                        <div>
                          <div className="card card-bordered shadow-none mb-2">
                            <div className="card-body p-6">
                              <div className="d-flex">
                                <div className="form-check">
                                  <input className="form-check-input" type="radio" name="flexRadioDefault" id="paypal" />
                                  <label className="form-check-label ms-2" htmlFor="paypal">
                                  </label>
                                </div>
                                <div>
                                  <h5 className="mb-1 h6"> Payment with Paypal</h5>
                                  <p className="mb-0 small">You will be redirected to PayPal website to complete your purchase
                                    securely.</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="card card-bordered shadow-none mb-2">
                            <div className="card-body p-6">
                              <div className="d-flex mb-4">
                                <div className="form-check ">
                                  <input className="form-check-input" type="radio" name="flexRadioDefault" id="creditdebitcard" />
                                  <label className="form-check-label ms-2" htmlFor="creditdebitcard">
                                  </label>
                                </div>
                                <div>
                                  <h5 className="mb-1 h6"> Credit / Debit Card</h5>
                                  <p className="mb-0 small">Safe money transfer using your bank accou k account. We support
                                    Mastercard tercard, Visa, Discover and Stripe.</p>
                                </div>
                              </div>
                              <div className="row g-2">
                                <div className="col-12">
                                  <div className="mb-3">
                                    <label className="form-label">Card Number</label>
                                    <input type="text" className="form-control" placeholder="1234 4567 6789 4321" />
                                  </div>
                                </div>
                                <div className="col-md-6 col-12">
                                  <div className="mb-3 mb-lg-0">
                                    <label className="form-label">Name on card </label>
                                    <input type="text" className="form-control" placeholder="Enter your first name" />
                                  </div>
                                </div>
                                <div className="col-md-3 col-12">
                                  <div className="mb-3  mb-lg-0 position-relative">
                                    <label className="form-label">Expiry date </label>
                                    <input className="form-control flatpickr flatpickr-input" type="text" placeholder="Select Date" />
                                    <div className="position-absolute bottom-0 end-0 p-3 lh-1">
                                      <i className="bi bi-calendar text-muted" />
                                    </div>
                                  </div>
                                </div>
                                <div className="col-md-3 col-12">
                                  <div className="mb-3  mb-lg-0">
                                    <label className="form-label">CVV code </label>
                                    <input type="password" className="form-control" placeholder="***" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="mt-5 d-flex justify-content-end">
                            <a href="#" className="btn btn-outline-gray-400 text-muted collapsed" data-bs-toggle="collapse" data-bs-target="#flush-collapseThree" aria-expanded="false" aria-controls="flush-collapseThree">Prev</a>
                            <a href="#" className="btn btn-dark ms-2">Place Order</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-12 offset-lg-1 col-lg-4">
                <div className="mt-4 mt-lg-0">
                  <div className="card shadow-sm">
                    <h5 className="px-6 py-4 bg-transparent mb-0">Order Details</h5>
                    <ul className="list-group list-group-flush">

                      {
                        data.map((cart) =>
                        (
                          <li className="list-group-item px-4 py-3">
                            <div className="row align-items-center">
                              <div className="col-2 col-md-2">
                                <img src={cart.image} alt="Ecommerce" className="img-fluid" /></div>
                              <div className="col-5 col-md-5">
                                <h6 className="mb-0">{cart.name}</h6>
                              </div>
                              <div className="col-2 col-md-2 text-center text-muted">
                                <span>1</span>
                              </div>
                              <div className="col-3 text-lg-end text-start text-md-end col-md-3">
                                <span className="fw-bold">{cart.price}</span>
                              </div>
                            </div>
                          </li>
                        ))

                      }



                      {/* list group item */}
                      <li className="list-group-item px-4 py-3">
                        <div className="d-flex align-items-center justify-content-between fw-bold">
                          <div>
                            Subtotal
                          </div>
                          <div>
                            $15.51
                          </div>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      }
    </Layout>
  );
}

export default Cart;
