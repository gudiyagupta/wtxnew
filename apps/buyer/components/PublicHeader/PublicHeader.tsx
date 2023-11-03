'use client';
/* eslint-disable*/
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Modal, Spinner } from '@wtx/shared/ui'
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { API, Auth } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { useDispatch } from 'react-redux';
import { storeUser } from '@wtx/helper';


const onboarding = require('../../data/onboarding.json')
type selectItemsProps = {
  buyerType: any,
  categories: number[]
}

interface CreateUserProps {
  createUser: {
    id: string,
    email: string
  }
}

interface CreateBuyerProps {
  createBuyer: {
    id: any,
    buyerType: any,
    categories: any[],
    email: any,
  }
}

interface CreateCartProps {
  createUser: {
    id: any,
    cartBuyerId: any,
  }
}

interface UpdateBuyerProps {
  updateBuyer: {
    id: any,
    buyerCartId: any,
  }
}

interface createBuyerUserProps {
  updateBuyer: {
    id: any,
    buyerId: any,
    userId: any
  }
}



//QUERIES END
function PublicHeader() {
  const router = useRouter();
  const dispatch = useDispatch()
  const [onboardingCounter, setOnboardingCounter] = useState(0)
  const [selectedItems, setSelectedItems] = useState<selectItemsProps>({
    buyerType: null,
    categories: []
  })
  const [signupModal, setSignupModal] = useState(false);
  const [signInModal, setSignInModal] = useState(false);
  const [auth, setAuth] = useState(false)
  const [userData, setUserData] = useState()
  const [authLoader, setAuthLoader] = useState(false);
  const [cartItem, setCartItem] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    phone: ""
  })

  useEffect(() => {
    const cartItemString: any = localStorage.getItem('cartItems');
    setCartItem(JSON.parse(cartItemString));
  }, []);

  
  useEffect(() => {

    const checkUser = async () => {
      const temp = await Auth.currentAuthenticatedUser();
      if (temp?.attributes) {
        setAuth(true)
      }
    }
    checkUser()
  }, [])

  const onNext = () => {
    setOnboardingCounter(onboardingCounter + 1)
  }

  const onBack = () => {
    setOnboardingCounter(onboardingCounter - 1)
  }



  const onSelectItem = (type: string, item: number) => {
    if (type === "buyerType") {
      setSelectedItems((prev) => ({ ...prev, buyerType: item }))
    } else {
      const temp = { ...selectedItems }
      setSelectedItems((prev) => ({ ...prev, [type]: [...temp?.categories, item] }))
    }
  }

  const [categories, setCategories] = useState<any>()
  useEffect(() => {
    fetchCategories()
  }, [])
  const fetchCategories = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<any>>({
        query: searchProductCategories,
      })
      setCategories(res?.data?.searchProductCategories.items)
    } catch (error) {
      console.log("error:", error)
    }
  }

  const handleSignup = async (user: any) => {
    try {
      if (!userData) {
        const res = await API.graphql<GraphQLQuery<CreateUserProps>>({
          query: createUser,
          variables: {
            input: {
              id: user?.attributes?.sub,
              email: user?.attributes?.email,
              deleted: false
            }
          }
        })
        if (res) {
          const userId: any = res?.data?.createUser?.id
          setUserData(userId)
        }
      }
      setAuthLoader(false)
    } catch (error) {
      console.log(error)
    }
  }

  const onSumit = async (user: any) => {
    setAuthLoader(true)
    try {
      if (userData) {
        const buyerType = onboarding[0]?.data[selectedItems?.buyerType].value
        const categories = []

        for (const item of selectedItems?.categories) {
          categories.push(onboarding[1]?.data[item].value)
        }

        const buyer = await API.graphql<GraphQLQuery<CreateBuyerProps>>({
          query: createBuyer,
          variables: {
            input: {
              buyerType: buyerType,
              categories: categories,
              email: user?.attributes?.email,
              name: formData?.name,
              phone: `+91${formData?.phone}`
            }
          }
        })
        const buyerId = buyer?.data?.createBuyer?.id
        if (buyerId) {
          await API.graphql<GraphQLQuery<UpdateBuyerProps>>({
            query: updateBuyer,
            variables: {
              input: {
                id: buyerId,
                buyerCartId: buyerId,
              }
            }
          })
          await API.graphql<GraphQLQuery<CreateCartProps>>({
            query: createCart,
            variables: {
              input: {
                id: buyerId,
                cartBuyerId: buyerId,
              }
            }
          })
          await API.graphql<GraphQLQuery<createBuyerUserProps>>({
            query: createBuyerUser,
            variables: {
              input: {
                buyerId: buyerId,
                userId: userData
              }
            }
          })
        }
      }
      setAuth(true)
      setAuthLoader(false)
    } catch (error) {
      console.log(error)
      setAuthLoader(false)
    }

  }

  const logout = async () => {
    try {
      await Auth.signOut();
      dispatch(storeUser({}))
      setAuth(false)
      // Additional asynchronous operations can go here
    } catch (error) {
console.log(error);

    }
  }

  const handleChange = (e: any) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }


  return (
    <div>
      <div className="border-bottom">
        <header className="py-lg-5 py-4 border-bottom border-bottom-lg-0">
          <div className="container-fluid">
            <div className="row w-100 align-items-center gx-3">
              <div className="col-xl-8 col-lg-8">
                <div className="d-flex align-items-center">
                  <Link className="navbar-brand d-none d-lg-block" href="/">
                    <img src="/img/wtx-logo.png" alt="WTX Logo" width={180} />
                  </Link>
                  <div className=" w-100 ms-4  d-none d-lg-block ">
                    <form action="#">
                      <div className="input-group ">
                        <input className="form-control rounded" type="search" placeholder="Search for products" />
                        <span className="input-group-append">
                          <button className="btn bg-white border border-start-0 ms-n10 rounded-0 rounded-end" type="button">
                            <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-search">
                              <circle cx={11} cy={11} r={8} />
                              <line x1={21} y1={21} x2="16.65" y2="16.65" />
                            </svg>
                          </button>
                        </span>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              <div className="col-xl-4 col-lg-4 d-flex align-items-center justify-content-end">
              <div className="list-inline-item me-9">
                  <Link className="text-muted position-relative " href="/app/chat" role="button" aria-controls="offcanvasRight">
                  <b><i className="bi bi-chat-left-text" style={{fontSize:"1.5rem"}}></i></b>
                  </Link>
                </div>
                <div className="list-inline-item me-9">
                  <Link className="text-muted position-relative " href="/app/cart" role="button" aria-controls="offcanvasRight">
                    <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-shopping-bag">
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <line x1={3} y1={6} x2={21} y2={6} />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark">
                      {cartItem?.length}
                      <span className="visually-hidden">unread messages</span>
                    </span>
                  </Link>
                </div>
                <div className="btn-hover-box me-4">
                  {
                    auth?
                      (<div className="list-inline-item me-5">
                        <a href="#!" className="text-muted">
                          <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-user">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx={12} cy={7} r={4} />
                          </svg>
                        </a></div>
                      )
                      : (
                        <button className="btn btn-white" style={{ border: "0.5px solid black" }}>
                          <i className="bi bi-person"></i> {'Sign In'}
                        </button>
                      )
                  }
                  <div className="btn-hover-box-dropdown p-5">
                    <span className='text-center'><h5>Welcome to WorldTradeX</h5></span>
                    <div style={{ display: "grid", placeContent: "center" }}>
                      {auth ?
                        <button className='btn btn-dark mt-2' onClick={logout} style={{ width: "12rem", height: "2.5rem", borderRadius: "5rem" }}>Logout</button>
                        :
                        <Modal open={signInModal} setIsOpen={setSignInModal} button={<button className="btn btn-dark mt-2" style={{ width: "12rem", height: "2.5rem", borderRadius: "5rem" }} >Sign In</button>}>
                          <h2>Sign In</h2>
                          <Authenticator initialState='signIn'>
                            {({ signOut, user }) => {
                              if (user) {
                                dispatch(storeUser(user?.attributes))
                                setAuth(true)
                                setSignInModal(false)
                              }
                              return <>
                                <main>
                                  <h3>User created successfully!!</h3>
                                </main>
                              </>
                            }}
                          </Authenticator>
                        </Modal>
                      }
                    </div>
                    <hr />
                    <div className='text-center'>
                      <Link href='/' ><p className='text-primary'> My WorldTradeX</p></Link>
                      <Link href='/'><p className='text-primary'> Orders</p></Link>
                      <Link href='/'><p className='text-primary '> Messages</p></Link>
                      <Link href='/'><p className='text-primary'> RFQ</p></Link>
                      <Link href='/'><p className='text-primary'> Favourites</p></Link>
                      <Link href='/profile'><p className='text-primary'> Account</p></Link>
                    </div>
                    <hr />
                    <div className='text-center'><p>Membership Program</p></div>
                  </div>
                </div>
                <div className="list-inline-item">
                  {!auth &&
                    <Modal open={signupModal} setIsOpen={setSignupModal} button={<button className="btn btn-dark d-none d-xl-block" >Sign up</button>}>
                      {onboardingCounter > 0 && <h6 className='cursor-pointer' onClick={onBack}><i className="bi bi-chevron-left"></i> Back</h6>}
                      {<>
                        <Spinner show={authLoader}>
                          <Authenticator initialState='signUp'>
                            {({ signOut, user }) => {
                              setAuthLoader(true)
                              if (user) {
                                handleSignup(user)
                              }
                              return <>
                                {onboardingCounter <= 1 && user ?
                                  <>
                                    <div>
                                      <h3 className='pb-3'>{onboarding[onboardingCounter]?.heading}</h3>
                                      <h4>{onboarding[onboardingCounter]?.subHeading}</h4>
                                      <h6 className='text-muted pb-3'>{onboarding[onboardingCounter]?.paragraph}</h6>
                                      <div>
                                        {onboarding[onboardingCounter]?.data?.map((item: any, index: number) => (
                                          <>
                                            <button type="button" className={`btn ${(onboarding[onboardingCounter].type === "buyerType") && (selectedItems?.buyerType === index) ? 'btn-dark text-white' : 'btn-outline-dark'} ${(onboarding[onboardingCounter].type === "categories") && (selectedItems?.categories.includes(index)) ? 'btn-dark text-white' : 'btn-outline-dark'} rounded-pill me-3 mb-3 `} onClick={() => onSelectItem(onboarding[onboardingCounter].type, index)}>{item?.label}</button>
                                          </>
                                        ))}
                                      </div>
                                    </div>
                                    <div className='d-flex justify-content-end'>
                                      <button className='btn btn-dark' onClick={onNext}>Next</button>
                                    </div>
                                  </>
                                  :
                                  <>
                                    <label>Name</label>
                                    <input type='text' placeholder={"Enter name"} name={"name"} value={formData?.name} className='form-control mb-3' onChange={handleChange}></input>
                                    <label>Phone Number</label>
                                    <input type='number' placeholder={"Enter phone number"} name={"phone"} value={formData?.phone} className='form-control mb-3' onChange={(e: any) => handleChange(e)}></input>
                                    <div className='d-flex justify-content-end'>
                                      <button className='btn btn-dark' onClick={() => onSumit(user)}>Complete</button>
                                    </div>
                                  </>
                                }
                              </>
                            }}
                          </Authenticator>
                        </Spinner>
                      </>}
                    </Modal>
                  }
                </div>
              </div>
            </div>
          </div>
        </header>
        <nav className="navbar navbar-expand-lg navbar-light navbar-default py-0 py-lg-4 " aria-label="Offcanvas navbar large">
          <div className="container-fluid">
            <div className="offcanvas offcanvas-start" tabIndex={-1} id="navbar-default" aria-labelledby="navbar-defaultLabel">
              <div className="offcanvas-body gap-2">
                <li className="dropdown me-3 d-none d-lg-block">
                  <button className="btn btn-dark " type="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} fill="currentColor" className="bi bi-text-left text-white me-2" viewBox="0 0 16 16">
                      <path fillRule="evenodd" d="M2 12.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm0-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5zm0-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm0-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z" />
                    </svg>
                    All Categories
                  </button>
                  <ul className="dropdown-menu dropdown-menu-lg">
                    {
                      categories?.map((cat: any, index: any) =>
                      (
                        <li className="dropdown-menu-list" key={index}>
                          <Link href={`/app/categories/${cat?.id}`} className="dropdown-item d-flex justify-content-between mb-1 py-1 ">
                            <div>
                              <img src={cat?.image} className='rounded-circle icon-shape icon-sm' />
                              <span className="ms-1">{cat?.name}</span>
                            </div>
                            <div>
                              <i className="feather-icon icon-chevron-right" />
                            </div>
                          </Link>
                          <div className="dropdown-menu-list-submenu">
                            <div>
                              <ul className="list-unstyled">
                                {
                                  cat?.productSubCategories?.items?.map((data: any, index: any) =>
                                  (
                                    <li key={index}>
                                      <Link href={`/app/subcategories/${data?.id}`} className="dropdown-item">{data?.name}</Link>
                                    </li>
                                  ))
                                }
                              </ul>
                            </div>
                            <div>
                            </div>
                          </div>
                        </li>
                      ))
                    }
                  </ul>
                </li>
                <div>
                  <ul className="navbar-nav align-items-center ">
                    <li className="nav-item dropdown w-100 w-lg-auto dropdown-fullwidth">
                      <Link className="nav-link dropdown-toggle text-primary" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        Featured Sections
                      </Link>
                      <div className=" dropdown-menu pb-0">
                        <div className="row p-2 p-lg-4">
                          <div className="col-lg-9 col-md-9">
                            <div className="row">
                              {/* CARD */}
                              <div className="col-lg-4 col-md-4" onClick={() => router.push("/top-ranking")}>
                                <div className="card text-center py-8 gap-3">
                                  <div>
                                    <img src="/img/Top-Ranking.svg" className='rounded-circle icon-shape icon-xl' />
                                  </div>
                                  <div>
                                    <h6>
                                      Top Ranking
                                    </h6>
                                  </div>
                                </div>
                              </div>
                              <div className="col-lg-4 col-md-4" onClick={() => router.push("/new-arrivals")}>
                                <div className="card text-center py-8 gap-3">
                                  <div>
                                    <img src="/img/New-Arrivals.svg" className='rounded-circle icon-shape icon-xl' />
                                  </div>
                                  <div>
                                    <h6>
                                      New Arrivals
                                    </h6>
                                  </div>
                                </div>
                              </div>
                              <div className="col-lg-4 col-md-4" onClick={() => router.push("/savings-spotlight")}>
                                <div className="card text-center py-8 gap-3">
                                  <div>
                                    <img src="/img/Savings-Spotlight.svg" className='rounded-circle icon-shape icon-xl' />
                                  </div>
                                  <div>
                                    <h6>
                                      Savings Spotlight
                                    </h6>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-lg-3 col-md-3 border-left pe-3">
                            <div className='d-flex flex-column gap-3'>
                              <Link className="dropdown-item" href='/sample-centers'>Sample Centers</Link>
                              <Link className="dropdown-item" href='/trade-shows'>Trade Shows</Link>
                              <Link className="dropdown-item" href='/tips'>Tips</Link>
                              <Link className="dropdown-item" href='/live'>Live</Link>
                              <Link className="dropdown-item" href='/global-suppiers'>Global Suppliers</Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                    <li className="nav-item dropdown w-100 w-lg-auto dropdown-fullwidth">
                      <Link className="nav-link dropdown-toggle text-primary" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        Trade Assurance
                      </Link>
                      <div className=" dropdown-menu pb-0">
                        <div className="row p-2 p-lg-4">
                          <div className="col-lg-6 col-md-6 py-6">
                            <div className='d-flex align-items-center gap-3 mb-3'>
                              <img src="/img/trade-assurance-fill.png" width={50} /><h2>Trade Assurance</h2>
                            </div>
                            <h1>Enjoy protection from payment to delivery.</h1>
                            <button className=" btn btn-dark mt-3" onClick={() => router.push("/trade-assurance")}>Learn More</button>
                          </div>
                          <div className="col-lg-6 col-md-6 py-6 ">
                            <div className="row">
                              <div className="col-lg-6 col-md-6">
                                <div className="card cursor-pointer" onClick={() => router.push("/safe-and-easy-payments")}>
                                  <div className="card-body bg-light">
                                    <div className='p-3 d-flex gap-2 align-items-center'>
                                      <img src="/img/Safe-and-easy-payments.svg" width={50} />
                                      <b>Safe and easy payments</b>
                                      <i className="bi bi-arrow-right"></i>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="col-lg-6 col-md-6">
                                <div className="card cursor-pointer" onClick={() => router.push("/money-back-policy")}>
                                  <div className="card-body bg-light">
                                    <div className='p-3 d-flex gap-2 align-items-center'>
                                      <img src="/img/Money-back-policy.svg" width={50} />
                                      <b>Money back policy</b>
                                      <i className="bi bi-arrow-right"></i>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="row mt-3">
                              <div className="col-lg-6 col-md-6">
                                <div className="card cursor-pointer" onClick={() => router.push("/shipping-and-logisitcs")}>
                                  <div className="card-body bg-light">
                                    <div className='p-3 d-flex gap-2 align-items-center'>
                                      <img src="/img/After-sales-protection.svg" width={50} />
                                      <b>Shipping & logistics service</b>
                                      <i className="bi bi-arrow-right"></i>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="col-lg-6 col-md-6">
                                <div className="card cursor-pointer" onClick={() => router.push("/after-sales-protection")}>
                                  <div className="card-body bg-light">
                                    <div className='p-3 d-flex gap-2 align-items-center'>
                                      <img src="/img/Shipping-logisitcs.svg" width={50} />
                                      <b>After sales protection</b>
                                      <i className="bi bi-arrow-right"></i>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                    <li className="nav-item dropdown w-100 w-lg-auto dropdown-fullwidth">
                      <Link className="nav-link dropdown-toggle text-primary" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        Buyer Central
                      </Link>
                      <div className=" dropdown-menu pb-0">
                        <div className="row p-2 p-lg-4">
                          <div className="col-lg-1 col-6 mb-4 mb-lg-0">
                          </div>
                          <div className="col-lg-2 col-6 mb-4 mb-lg-0">
                            <h6 className="text-primary ps-3">Get Started</h6>
                            <Link className="dropdown-item" href="/about-us">What is WorldTradeX</Link>
                          </div>
                          <div className="col-lg-2 col-6 mb-4 mb-lg-0">
                            <h6 className="text-primary ps-3">Why World Trade X</h6>
                            <Link className="dropdown-item" href="/how-sourcing-works">How sourcing works</Link>
                            <Link className="dropdown-item" href="https://seller.worldtradex.com/">Membership Program</Link>
                          </div>
                          <div className="col-lg-2 col-12 mb-4 mb-lg-0">
                            <h6 className="text-primary ps-3">Trade Services</h6>
                            <Link className="dropdown-item" href="/trade-assurance">Trade Assurance</Link>
                            <Link className="dropdown-item" href="/logistics-service">Logisitics Service</Link>
                            <Link className="dropdown-item" href="/letter-of-credit">Letter of credit</Link>
                            <Link className="dropdown-item" href="/production-monitoring">Production monitoring</Link>
                          </div>
                          <div className="col-lg-2 col-12 mb-4 mb-lg-0">
                            <h6 className="text-primary ps-3">Resources</h6>
                            <Link className="dropdown-item" href="/success-stories">Success Stories</Link>
                            <Link className="dropdown-item" href="/blogs">Blogs</Link>
                            <Link className="dropdown-item" href="/industry-reports">Industry Reports</Link>
                            <Link className="dropdown-item" href="/help-center">Help Center</Link>
                          </div>
                          <div className="col-lg-2 col-12 mb-4 mb-lg-0">
                            <h6 className="text-primary ps-3">Webinars</h6>
                            <Link className="dropdown-item" href="/overview">Overview</Link>
                            <Link className="dropdown-item" href="/meet-the-peers">Meet the peers</Link>
                            <Link className="dropdown-item" href="/academy">E-commerce academy</Link>
                            <Link className="dropdown-item" href="/how-to-source">How to source</Link>
                          </div>
                          <div className="col-lg-1 col-6 mb-4 mb-lg-0">
                          </div>
                        </div>
                      </div>
                    </li>
                    <li className="nav-item dropdown w-100 w-lg-auto dropdown-fullwidth">
                      <Link className="nav-link dropdown-toggle text-primary" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        Become a supplier
                      </Link>
                      <div className=" dropdown-menu pb-0">
                        <div className="row p-2 p-lg-4">
                          <div className="row">
                            {/* CARD */}
                            <div className='col-lg-2 col-md-2'></div>
                            <div className="col-lg-3 col-md-2">
                              <div className="card cursor-pointer text-center py-8 gap-3" onClick={() => router.push("https://seller.worldtradex.com/")}>
                                <div>
                                  <img src="/img/Partner-program.svg" className='rounded-circle icon-shape icon-xl' />
                                </div>
                                <div>
                                  <h6>
                                    Partner program
                                  </h6>
                                </div>
                              </div>
                            </div>
                            <div className="col-lg-3 col-md-4">
                              <div className="card cursor-pointer text-center py-8 gap-3" onClick={() => router.push("https://seller.worldtradex.com/")}>
                                <div>
                                  <img src="/img/outside-china.svg" className='rounded-circle icon-shape icon-xl' />
                                </div>
                                <div>
                                  <h6>
                                    For suppliers outside USA.
                                  </h6>
                                </div>
                              </div>
                            </div>
                            <div className="col-lg-3 col-md-4">
                              <div className="card cursor-pointer text-center py-8 gap-3" onClick={() => router.push("https://seller.worldtradex.com/")}>
                                <div>
                                  <img src="/img/inside-china.svg" className='rounded-circle icon-shape icon-xl' />
                                </div>
                                <div>
                                  <h6>
                                    For Suppliers based in USA.
                                  </h6>
                                </div>
                              </div>
                            </div>

                          </div>
                        </div>
                      </div>
                    </li>
                    <li className="nav-item dropdown w-100 w-lg-auto dropdown-fullwidth">
                      <Link className="nav-link dropdown-toggle text-primary" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        Help Center
                      </Link>
                      <div className=" dropdown-menu pb-0">
                        <div className="row p-2 p-lg-4">
                          <div className="col-lg-9 col-md-9">
                            <div className="row">
                              {/* CARD */}
                              <div className="col-lg-4 col-md-4">

                              </div>
                              <div className="col-lg-4 col-md-4">
                                <div className="card cursor-pointer text-center py-8 gap-3" onClick={() => router.push("/buyer-help")}>
                                  <div>
                                    <img src="/img/Buyers.svg" className='rounded-circle icon-shape icon-xl' />
                                  </div>
                                  <div>
                                    <h6>
                                      For Buyers
                                    </h6>
                                  </div>
                                </div>
                              </div>
                              <div className="col-lg-4 col-md-4">
                                <div className="card cursor-pointer text-center py-8 gap-3" onClick={() => router.push("/seller-help")}>
                                  <div>
                                    <img src="/img/suppliers.svg" className='rounded-circle icon-shape icon-xl' />
                                  </div>
                                  <div>
                                    <h6>
                                      For Suppliers
                                    </h6>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-lg-3 col-md-3 border-left pe-3">
                            <div className='d-flex flex-column gap-3'>
                              <Link className="dropdown-item" href='/open-dispute'>Open a dispute</Link>
                              <Link className="dropdown-item" href='/report-ipr'>Report IPR infringement</Link>
                              <Link className="dropdown-item" href='/report-abuse'>Report Abuse</Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                    <li className="nav-item dropdown w-100 w-lg-auto dropdown-fullwidth">
                      <Link className="nav-link dropdown-toggle text-primary" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        Get the app
                      </Link>
                      <div className=" dropdown-menu pb-0">
                        <div className="row p-2 p-lg-4">
                          <div className="col-lg-1 col-md-1">
                          </div>
                          <div className='col-lg-4'>
                            <h3>Get the WorldTradeX app</h3>
                            <p>Find products, communicate with suppliers, and manage and pay for your orders with the WorldTradeX app anytime, anywhere.</p>
                            <Link className='text-primary' href="#">See more</Link>
                          </div>
                          <div className='col-lg-3 d-flex flex-column gap-4'>
                            <Link href="#!"> <img src="	https://freshcart.codescandy.com/assets/images/appbutton/appstore-btn.svg" style={{ width: 140 }} /></Link>
                            <Link href="#!"> <img src="	https://freshcart.codescandy.com/assets/images/appbutton/googleplay-btn.svg" style={{ width: 140 }} /></Link>
                          </div>
                          <div className='col-lg-3'>
                            <img src="/img/qr.png" width={130} />
                          </div>
                          <div className='col-lg-1'>
                          </div>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}

export default PublicHeader;

// QUERIES START
const searchProductCategories = /* GraphQL */ `
query SearchProductCategories(
  $filter: SearchableProductCategoryFilterInput
  $sort: [SearchableProductCategorySortInput]
  $limit: Int
  $nextToken: String
  $from: Int
  $aggregates: [SearchableProductCategoryAggregationInput]
) {
  searchProductCategories(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
    from: $from
    aggregates: $aggregates
  ) {
    items {
      name
      image
      productType
      productSubCategories {
        items {
          id
          name
        }
      }
      id
      products {
        items {
          name
        }
      }
      createdAt
      active
    }
    total
    nextToken
  }
}
`;

const createUser = /* GraphQL */ `mutation CreateUser(
  $input: CreateUserInput!
  $condition: ModelUserConditionInput
) {
  createUser(input: $input, condition: $condition) {
    id
    name
    photo
    phone
    email
    role
    deleted
    buyers {
      nextToken
      __typename
    }
    sellers {
      nextToken
      __typename
    }
    devices {
      nextToken
      __typename
    }
    notifications {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    __typename
  }
}
`

const createBuyer = /* GraphQL */ `mutation CreateBuyer(
  $input: CreateBuyerInput!
  $condition: ModelBuyerConditionInput
) {
  createBuyer(input: $input, condition: $condition) {
    id
    buyerType
    name
    profile
    image
    taxId
    active
    verified
    phone
    email
    website
    address
    attributes
    images
    documents
    categories
    cart {
      id
      items
      subTotal
      taxTotal
      deliveryTotal
      total
      lock
      createdAt
      updatedAt
      cartBuyerId
      __typename
    }
    rating
    age
    gender
    orders {
      nextToken
      __typename
    }
    users {
      nextToken
      __typename
    }
    chats {
      nextToken
      __typename
    }
    messages {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    buyerCartId
    __typename
  }
}
`

const createCart = /* GraphQL */ `mutation CreateCart(
  $input: CreateCartInput!
  $condition: ModelCartConditionInput
) {
  createCart(input: $input, condition: $condition) {
    id
    buyer {
      id
      buyerType
      name
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      categories
      rating
      age
      gender
      createdAt
      updatedAt
      buyerCartId
      __typename
    }
    items
    subTotal
    taxTotal
    deliveryTotal
    total
    lock
    createdAt
    updatedAt
    cartBuyerId
    __typename
  }
}
`
const updateBuyer = /* GraphQL */ `mutation UpdateBuyer(
  $input: UpdateBuyerInput!
  $condition: ModelBuyerConditionInput
) {
  updateBuyer(input: $input, condition: $condition) {
    id
    buyerType
    name
    profile
    image
    taxId
    active
    verified
    phone
    email
    website
    address
    attributes
    images
    documents
    categories
    cart {
      id
      items
      subTotal
      taxTotal
      deliveryTotal
      total
      lock
      createdAt
      updatedAt
      cartBuyerId
      __typename
    }
    rating
    age
    gender
    orders {
      nextToken
      __typename
    }
    users {
      nextToken
      __typename
    }
    chats {
      nextToken
      __typename
    }
    messages {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    buyerCartId
    __typename
  }
}
`


const createBuyerUser = /* GraphQL */ `mutation CreateBuyerUser(
  $input: CreateBuyerUserInput!
  $condition: ModelBuyerUserConditionInput
) {
  createBuyerUser(input: $input, condition: $condition) {
    id
    buyerId
    buyer {
      id
      buyerType
      name
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      categories
      rating
      age
      gender
      createdAt
      updatedAt
      buyerCartId
      __typename
    }
    userId
    user {
      id
      name
      photo
      phone
      email
      role
      deleted
      createdAt
      updatedAt
      __typename
    }
    role
    productFeedbacks {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    __typename
  }
}
`

const searchUsers = /* GraphQL */ `query SearchUsers(
  $filter: SearchableUserFilterInput
  $sort: [SearchableUserSortInput]
  $limit: Int
  $nextToken: String
  $from: Int
  $aggregates: [SearchableUserAggregationInput]
) {
  searchUsers(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
    from: $from
    aggregates: $aggregates
  ) {
    items {
      id
      name
      photo
      phone
      email
      role
      deleted
      createdAt
      updatedAt
      __typename
    }
    nextToken
    total
    aggregateItems {
      name
      result {
        ... on SearchableAggregateScalarResult {
          value
        }
        ... on SearchableAggregateBucketResult {
          buckets {
            key
            doc_count
            __typename
          }
        }
      }
      __typename
    }
    __typename
  }
}
`