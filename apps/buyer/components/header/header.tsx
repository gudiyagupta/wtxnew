'use client';
/* eslint-disable*/
import { GraphQLQuery } from '@aws-amplify/api';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { storeUser } from '@wtx/helper';
import { Modal, Spinner } from '@wtx/shared/ui';
import { API, Auth } from 'aws-amplify';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';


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
function Header() {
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
                  <a className="navbar-brand d-none d-lg-block" href="/">
                    <img src="/img/wtx-logo.png" alt="WTX Logo" width={180} />
                  </a>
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
                  <a className="text-muted position-relative " href="/app/cart" role="button" aria-controls="offcanvasRight">
                    <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-shopping-bag">
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <line x1={3} y1={6} x2={21} y2={6} />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark">
                      <span className="visually-hidden">unread messages</span>
                    </span>
                  </a>
                </div>
                <div className="btn-hover-box me-4">
                  {
                    auth ?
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
                          {/* <Authenticator initialState='signIn'>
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
                          </Authenticator> */}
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
      </div>
    </div>
  );
}

export default Header;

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