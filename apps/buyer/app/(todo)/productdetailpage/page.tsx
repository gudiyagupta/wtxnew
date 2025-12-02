'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import PlaceBidModal from 'apps/buyer/components/modal/PlaceBidModal';
import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';
import {
  FETCH_BANK_LIST,
  GET_LINK_TOKEN,
  SECONDARY_PRODUCT_DETAIL,
} from 'apps/buyer/graphql/queries';
import { useMutation, useQuery } from '@apollo/client';
import { STORE_PLAID_CREDENTIALS } from 'apps/buyer/graphql/mutation';
import Loader from 'apps/buyer/components/Loader';
import BankListModal from '../../../components/modal/select-bank';
import toast from 'react-hot-toast';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import {
  CONFIRM_SECONDARY_ORDER,
  PLACE_BID,
} from 'apps/buyer/graphql/mutation/secondary-market';
import CountTimer from 'apps/buyer/components/timer/timer';
import {
  buildPayxExtraBody,
  formatDate,
  formattedAddress,
  getKycStatus,
  GetVerificationStatus,
  handleRequestKyc,
} from 'apps/buyer/utils/functions';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import {
  initializeSocketListeners,
  PayxSocketListeners,
} from 'apps/buyer/utils/SocketData';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import moment from 'moment';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_CONFIRM_SECONDARY_ORDER_FIXED_TYPE,
  BUYER_SECONDARY_ORDER_BUYNOW,
} from 'apps/buyer/constants/mix_panel_constant';
import { REQUEST_KYC } from 'apps/buyer/graphql/mutation/shufti-pro';
import AlertModal from 'apps/buyer/components/modal/AlertModal';
import Cookies from 'js-cookie';
import { useConvertedPrice } from 'apps/buyer/utils/currency';

const endTime = new Date();
endTime.setHours(endTime.getHours() + 2);

interface Profile {
  verified: boolean;
  isAccountAdded: boolean;
  businessType: string;
}

export default function ProductDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState('product-details');
  const [bankListOpen, setBankListOpen] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [PayxOpen, setPAyxOpen] = useState(false);
  const [optionMethod, setOptionMethod] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);
  const [time, setTime] = useState<any>(null);
  const [amount, setamount] = useState('');
  const [transferLoader, setTranferLoader] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [SecondaryProductDetail, setSecondaryListProductDetail] =
    useState<any>();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [modalType, setModalType] = useState<'kyc' | 'bank' | null>(null);
  const [sendamount,setsendamount]=useState('');
  const [platformfeeamount,setplatformamount]=useState('')
  const [payxResponse,setPayxResponse]=useState<any>([])
  const [open, setOpen] = useState(false);
  const currentTime = new Date();
  const pathName = usePathname();
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
     const PaXUserId = () => {
    const PayxId = Cookies.get('PayxId') || '';
    
    return PayxId;
  };
  // Called custom socket connection Hook based on path
  useSocketHook(pathName);

  const id: any = searchParams.get('id');
  let toastId: any;

  const {
    data,
    loading,
    refetch: secondaryRefetch,
  } = useQuery(SECONDARY_PRODUCT_DETAIL, {
    variables: {
      secondaryProductDetailsId: id,
    },
  });
  const [RequestKYC] = useMutation(REQUEST_KYC);

  useEffect(() => {
    if (data?.secondaryProductDetails?.data) {
      setSecondaryListProductDetail(data?.secondaryProductDetails?.data);
    }
  }, [data]);

  useEffect(() => {
    const storedProfile = window.localStorage.getItem('profile');
    if (storedProfile) {
      try {
        const parsed = JSON.parse(storedProfile);
        setProfile(parsed);

        if (getKycStatus(parsed?.kyc)) {
          setModalType('kyc');
          setShowModal(true);
        } else if (!parsed?.isAccountAdded) {
          setModalType('bank');
          setShowModal(true);
        }
      } catch (error) {
        console.error(error);
      }
    }
  }, []);

  const handleModal = async () => {
    if (modalType === 'kyc') {
      await handleRequestKyc(RequestKYC);
      setShowModal(false);
      // After KYC, chain next step if needed
      // if (profile && !profile?.isAccountAdded) {
      //   setModalType('bank');
      // } else {
      //   setShowModal(false);
      // }
    } else if (modalType === 'bank') {
      window.location.href = '/app/profile';
      setShowModal(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
  };

  // Default values
  const handleSuccess = (bidAmount: string) => {
    setIsModalOpen(false);
    setAcceptOpen(true);
  };
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const [confirmOrder] = useMutation(CONFIRM_SECONDARY_ORDER);
  const [placeBid] = useMutation(PLACE_BID);
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);

  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_BANK_LIST, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts?.length)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // Plaid logic starts here

  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      refetch();
      try {
        toastId = toast.loading('Linking bank account...');
        const { data } = await storePlaidCreds({
          variables: {
            publicToken: metadata?.public_token,
            userType: 'BUYER',
          },
        });
        if (data?.storePlaidCredentials?.success) {
          toast.success('Bank account added successfully!');
          refetchBankList();
          setBankListOpen(true);
        } else {
          toast.error(data?.storePlaidCredentials?.message);
        }
        toast.dismiss(toastId);
      } catch (err: any) {
        console.log(err.message);
        toast.dismiss(toastId);
      }
    },
    onExit: (error: any, metadata: any) => {
      existingModal && setBankListOpen(true);
    },
  };

  const { open: openPlaid, ready } = usePlaidLink(config);

  const handleConfirmOrder = async () => {
    if (
      selectedBank?.balances?.available <
      SecondaryProductDetail?.fixedPriceDetails?.price
    ) {
      toast.error('Insufficient Funds!');
      return;
    }
    toastId = toast.loading('Payment Initiated');
    setTranferLoader(true);
    try {
      const { data } = await confirmOrder({
        variables: {
          input: {
            accountId: selectedBank?.account_id,
            orderId: id,
            paymentBy: 'PLAID',
          },
        },
      });
      if (data?.confirmOrder?.success) {
        setTranferLoader(false);
        toast.dismiss(toastId);
        setOpen(true);
        setTimeout(() => {
          window.location.href = '/secondary-market';
        }, 1500);
      } else {
        toast.error(data?.confirmOrder?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };
  const handlePlaceBid = async () => {
    if (
      selectedBank?.balances?.available < parseInt(bidAmount) ||
      parseFloat(selectedBank?.balances?.available) < parseFloat(bidAmount)
    ) {
      toast.error('Insufficient Funds!');
      return;
    }
    toastId = toast.loading('Payment Initiated');
    setTranferLoader(true);
    try {
      const { data } = await placeBid({
        variables: {
          input: {
            accountId: selectedBank?.account_id,
            orderId: id,
            bidPrice: parseFloat(bidAmount),
          },
        },
      });
      if (data?.placeBid?.success) {
        setTranferLoader(false);
        toast.dismiss(toastId);
        setOpen(true);
        secondaryRefetch({
          secondaryProductDetailsId: id, // Optionally update variables here
        });
        setTimeout(() => {
          window.location.href = '/secondary-market';
        }, 1500);
      } else {
        toast.error(data?.placeBid?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };
  const HandleConfirmOrder=async(paymentId:any)=>{
      const UserId = getUserId();
        try {
          const { data: confirm } = await confirmOrder({
            variables: {
              input: {
                accountId: UserId,
                orderId: id,
                paymentBy: 'MANUAL',
                paymentId: paymentId,
              },
            },
          });
          trackMixpanelEvent(BUYER_CONFIRM_SECONDARY_ORDER_FIXED_TYPE, {
            orderId: id,
            status: confirm?.confirmOrder?.success,
          });
          if (confirm?.confirmOrder?.success) {
            setTranferLoader(false);
            toast.dismiss(toastId);
            setOpen(true);
            setTimeout(() => {
              window.location.href = '/secondary-market';
            }, 1500);
          } else {
            toast.error(confirm?.confirmOrder?.message);
            toast.dismiss(toastId);
            setTranferLoader(false);
          }
        } catch (err: any) {
          console.log(err.message);
          toast.dismiss(toastId);
          setTranferLoader(false);
      
      } 
    }
  
  const makeDirectTransferApiCall = async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    toastId = toast.loading('Payment Initiated');
    setTranferLoader(true);
    const UserId = getUserId();
    try {
      const { data } = await createPayment({
        variables: {
          input: {
            paymentBy: 'SECONDARY_ORDER',
            accountId: UserId,
            amount: parseFloat(SecondaryProductDetail?.fixedPriceDetails?.price)
              .toFixed(2)
              ?.toString(),
            receipientEmail: SecondaryProductDetail?.poDetails?.buyer?.email,
            receipientId: SecondaryProductDetail?.createdBy,
            receipientName: SecondaryProductDetail?.poDetails?.buyer?.fullName,
            receipientType: 'BUYER',
            image: receiptUrl,
            referenceId: transactionId,
          },
        },
      });
      if (data?.createPayment?.success) {
        HandleConfirmOrder(data?.createPayment?.paymentId)
        setTranferLoader(false);
      } else {
        toast.error(data?.createPayment?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };
 const PayxExtraBody = buildPayxExtraBody(
      PaXUserId(),
      SecondaryProductDetail?.createdBy,
              SecondaryProductDetail?.poDetails?.buyer?.fullName,
               'BUYER',
                 'SECONDARY_ORDER',
                  "BUYER",
                   getUserId(),
                 sendamount,
                parseFloat(SecondaryProductDetail?.fixedPriceDetails?.price)
              .toFixed(2)
              ?.toString(),
                platformfeeamount,
                SecondaryProductDetail?.poDetails?.buyer?.email,
               );
  const addBankHandler = () => {
    if (ready && fetchToken.length) {
      setAcceptOpen(false);
      if (bankList?.length) setBankListOpen(true);
      else openPlaid();
    }
  };
  useEffect(() => {
    if (PayxOpen) {
      const price =
        SecondaryProductDetail?.orderType === 'AUCTION'
          ? SecondaryProductDetail?.highestBid === '0'
            ? SecondaryProductDetail?.auctionDetails?.startingBid
            : SecondaryProductDetail?.highestBid
          : SecondaryProductDetail?.fixedPriceDetails?.price;
      // Initialize socket listeners
      const cleanup = PayxSocketListeners(
        socket,
        id,
        null,
            parseFloat(price).toFixed(2).toString(),
        
        moment(SecondaryProductDetail?.poDetails?.createdAt)
          .local()
          .format('YYYY-MM-DD')
          .toString(),
          PayxExtraBody,
          setPayxResponse
      );
      // Cleanup listeners on unmount or socket change
      return cleanup;
    }
  }, [socket, PayxOpen, SecondaryProductDetail]);
  // Using Socket Function and Update APi Data based on different Event
  useEffect(() => {
    // Initialize socket listeners
    const cleanup = initializeSocketListeners(
      socket,
      'Detail',
      setSecondaryListProductDetail
    );

    // Cleanup listeners on unmount or socket change
    return cleanup;
  }, [socket]);
  const { convertPrice } = useConvertedPrice();
  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="container py-4 mt-16 mt-md-15">
          {/* Back Button */}
          <div className="col-lg-8 col-md-6 col-12 py-4 d-flex align-items-center">
            <img
              src="/data/backButton.png"
              alt="back"
              height="15px"
              width="15px"
              className=" cursor-pointer"
              onClick={() => (window.location.href = '/secondary-market')}
            />
            <h5 className="m-0 p-0 ms-2">Back</h5>
          </div>

          {/* Content Row */}
          <div className="d-flex flex-column flex-md-row justify-content-between">
            {/* Left Side: NFT Card */}
            <div className="col-md-6 border p-4">
              <h3>
                {SecondaryProductDetail?.productName ||
                  SecondaryProductDetail?.poDetails?.item?.name}
              </h3>
              <div className="d-flex flex-row justify-content-center align-items-center">
                <div>
                  <NFTCard
                    size="large"
                    id={id}
                    name={SecondaryProductDetail?.productName}
                    quantity={SecondaryProductDetail?.poDetails?.item?.quantity}
                    unit={SecondaryProductDetail?.poDetails?.item?.unit}
                  />
                </div>
              </div>
            </div>

            {/* Right Side: Product Info */}
            <div className="d-flex justify-content-center align-items-start mt-6">
              {SecondaryProductDetail?.orderType === 'AUCTION' ? (
                // Auction Product Layout
                <div
                  className="p-6 card rounded shadow-sm d-flex flex-column gap-4"
                  style={{ width: '350px' }}
                >
                  <h5>
                    {SecondaryProductDetail?.productName ||
                      SecondaryProductDetail?.poDetails?.item?.name ||
                      'N/A'}
                  </h5>
                  <h5>
                    QTY: {SecondaryProductDetail?.poDetails?.item?.quantity}{' '}
                    {SecondaryProductDetail?.poDetails?.item?.unit}
                  </h5>
                  <div className="border-top border-bottom border-secondary py-3">
                    <h6 className="mb-2">
                      Highest Bid:{' '}
                      <span className="fw-bold">
                        
                        {convertPrice(  SecondaryProductDetail.highestBid === '0'
                          ? convertPrice(SecondaryProductDetail?.auctionDetails?.startingBid)
                          : convertPrice(SecondaryProductDetail?.highestBid) || 'N/A')}
                      </span>
                    </h6>
                    <h6 className=" mb-0">
                      Auction end date:{' '}
                      <span>
                        {SecondaryProductDetail?.auctionDetails?.endTime
                          ? formatDate(
                              SecondaryProductDetail?.auctionDetails?.endTime
                            )
                          : 'N/A'}
                      </span>
                    </h6>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn btn-primary mt-3"
                    disabled={
                      new Date(
                        SecondaryProductDetail?.auctionDetails?.endTime
                      ) < currentTime
                    }
                  >
                    Place Your Bid
                  </button>
                  <CountTimer
                    item={SecondaryProductDetail}
                    endTime={SecondaryProductDetail?.auctionDetails?.endTime}
                    startTime={
                      SecondaryProductDetail?.auctionDetails?.startTime
                    }
                  />
                </div>
              ) : (
                // Standard Product Layout
                <div
                  className="p-6 card rounded shadow-sm d-flex flex-column gap-4"
                  style={{ width: '350px' }}
                >
                  <h5>{SecondaryProductDetail?.productName || 'N/A'}</h5>
                  <h5>
                    QTY: {SecondaryProductDetail?.poDetails?.item?.quantity}{' '}
                    {SecondaryProductDetail?.poDetails?.item?.unit}
                  </h5>
                  <h5 className="border-top border-bottom border-secondary py-3">
                    Price: {convertPrice(SecondaryProductDetail?.fixedPriceDetails?.price) || 'N/A'}
                  </h5>
                  <button
                    onClick={() => {
                      setAcceptOpen(true);
                      trackMixpanelEvent(BUYER_SECONDARY_ORDER_BUYNOW, {
                        orderId: id,
                      });
                    }}
                    disabled={transferLoader}
                    className="btn btn-primary mt-3"
                  >
                    Buy Now
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tabs Section */}
          <ul className="nav nav-tabs mt-4" role="tablist">
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === 'product-details' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('product-details')}
              >
                Product Details
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === 'buyer-info' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('buyer-info')}
              >
                Buyer Info
              </button>
            </li>
            {/* <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === 'reviews' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews
              </button>
            </li> */}
          </ul>

          <div className="tab-content mt-3">
            {/* Product Details Tab */}
            {activeTab === 'product-details' && (
            <>
            <h6 className="mt-2">{SecondaryProductDetail?.description}</h6>
              <div className="tab-pane fade show active">
                <h6 className="mt-2">{SecondaryProductDetail?.description}</h6>
                <table className="table">
                  <tbody>
                    
                    {SecondaryProductDetail?.poDetails?.item?.HSNCode && (
                      <tr>
                        <td>HS Code</td>
                        <td>
                          {SecondaryProductDetail?.poDetails?.item?.HSNCode ||
                            'N/A'}
                        </td>
                      </tr>
                    )}
                    {SecondaryProductDetail?.poDetails?.item?.categoryName && (
                      <tr>
                        <td>Category</td>
                        <td>
                          {SecondaryProductDetail?.poDetails?.item
                            ?.categoryName || 'N/A'}
                        </td>
                      </tr>
                    )}
                    {SecondaryProductDetail?.poDetails?.item
                      ?.subCategoryName && (
                      <tr>
                        <td>Sub Category</td>
                        <td>
                          {SecondaryProductDetail?.poDetails?.item
                            ?.subCategoryName || 'N/A'}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td>Shell Life</td>
                      <td>{SecondaryProductDetail?.shelfLife || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>Variety</td>
                      <td>{SecondaryProductDetail?.variety || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>Quantity</td>
                      <td>{SecondaryProductDetail?.unit || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>productType</td>
                      <td>{SecondaryProductDetail?.productType || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>SKU</td>
                      <td>{SecondaryProductDetail?.sku || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td>Brand</td>
                      <td>{SecondaryProductDetail?.brand || 'N/A'}</td>
                    </tr>
                  </tbody>
                </table>
               
              </div>
            </>
            )}

            {/* Buyer Info Tab */}
            {activeTab === 'buyer-info' && (
              <div className="tab-pane fade show active">
                <table className="table">
                  <tbody>
                    <tr>
                      <td>Name</td>
                      <td>
                        {SecondaryProductDetail?.poDetails?.buyer?.fullName ||
                          'N/A'}
                      </td>
                    </tr>
                    <tr>
                      <td>Email</td>
                      <td>
                        {SecondaryProductDetail?.poDetails?.buyer?.email ||
                          'N/A'}
                      </td>
                    </tr>
                    <tr>
                      <td>Phone</td>
                      <td>
                        {SecondaryProductDetail?.poDetails?.buyer?.phone ||
                          'N/A'}
                      </td>
                    </tr>
                    <tr>
                      <td>Address</td>
                      <td>
                        {formattedAddress(
                          SecondaryProductDetail?.poDetails?.buyer?.address
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Reviews Tab */}
            {/* {activeTab === 'reviews' && (
              <div className="tab-pane fade show active">
                <p>No reviews yet.</p>
              </div>
            )} */}
          </div>
          {isModalOpen && (
            <PlaceBidModal
              successHandler={handleSuccess}
              handleClose={() => {
                setIsModalOpen(false);
                setBidAmount('');
              }}
              currentBid={
                SecondaryProductDetail.highestBid === '0'
                  ? SecondaryProductDetail?.auctionDetails?.startingBid
                  : SecondaryProductDetail?.highestBid || 'N/A'
              }
              auctionEndDate={SecondaryProductDetail?.auctionDetails?.endTime}
              bidAmount={bidAmount}
              setBidAmount={setBidAmount}
            />
          )}
          {acceptOpen && (
            <ConfirmationModal
              title="Accept Confirmation"
              subtitle={
                SecondaryProductDetail?.orderType === 'AUCTION'
                  ? 'Are you sure you want to place this bid?'
                  : 'Are you sure you want to buy this order?'
              }
              btnName1="Yes"
              btnName2="No"
              onClose={() => setAcceptOpen(false)}
              loading={loading}
              successHandler={() => {
                setOptionMethod(true);
                // addBankHandler();
              }}
            />
          )}
          {optionMethod && (
            <PayxConfirmationModal
              // title="Payment Options"
              // subtitle="Choose Your Payment Options"
              // btnName1="Plaid"
              // btnName2="PayX"
              // btnName3="Cancel"
              // btnName4="Direct Transfer"
              ordertype="secondary"
              setplatformamount={setplatformamount}
              setsendamount={setsendamount}
              setamount={setamount}
              orderAmount={parseFloat(
                
                SecondaryProductDetail?.fixedPriceDetails?.price
              ).toFixed(2)}
              integrityTracker={false}
              onClose={() => {
                setOptionMethod(false);
                setAcceptOpen(false);
              }}
              loading={loading}
              successHandler={() => {
                addBankHandler();
              }}
              PayxSuccessHandler={() => {
                setPAyxOpen(true);
                setAcceptOpen(false);
                setOptionMethod(false);
              }}
              DirectBankSuccessHandler={() => {
                setDirectOpen(true);
                setAcceptOpen(false);
                setOptionMethod(false);
              }}
            />
          )}
          {PayxOpen && (
            <PayXPaymentModal
            payxResponse={payxResponse}
              onClose={() => {
                setPAyxOpen(false);
                setOptionMethod(false);
              }}
             
               acceptOrder={(transactionId: string) => HandleConfirmOrder(transactionId)}
            
              animation={false}
            />
          )}
          {DirectOpen && (
            <DirectBankModal
              onClose={() => {
                setDirectOpen(false);
                setOptionMethod(false);
              }}
              country={SecondaryProductDetail?.country}
              onSubmit={makeDirectTransferApiCall}
            />
          )}
          {bankListOpen && (
            <BankListModal
              banks={bankList}
              loading={bankLoader}
              addBank={() => {
                setBankListOpen(false);
                setExistingModal(true);
                ready && fetchToken.length && openPlaid();
              }}
              onClose={() => {
                setBankListOpen(false);
                setExistingModal(false);
              }}
              successHandler={() => {
                SecondaryProductDetail?.orderType === 'AUCTION'
                  ? handlePlaceBid()
                  : handleConfirmOrder();
                setPAyxOpen(false);
                setDirectOpen(false);
                setOptionMethod(false);
              }}
              selectedBank={selectedBank}
              setSelectedBank={setSelectedBank}
            />
          )}
          {open && (
            <RejectInvitedRfq
              title={
                SecondaryProductDetail?.orderType === 'AUCTION'
                  ? 'Congratulations! Your bid has been placed successfully!'
                  : 'Congratulations! Your payment has been initiated successfully!'
              }
              btnName="Close"
              successHandler={() => {
                setOpen(false);
                router.back();
              }}
            />
          )}
          {showModal && modalType && (
            <AlertModal
              successHandler={handleModal}
              handleClose={handleClose}
              title={
                modalType === 'kyc'
                  ? 'Complete KYC/KYB Verification'
                  : 'Add Bank Account'
              }
              subtitle={
                modalType === 'kyc'
                  ? `Please complete your ${GetVerificationStatus(
                      profile?.businessType
                    )} verification
                                    to access all features.`
                  : 'Add your bank account to start with payments.'
              }
              btnName={modalType === 'kyc' ? 'Verify Now' : 'Add Bank Account'}
            />
          )}
        </div>
      )}
    </>
  );
}
