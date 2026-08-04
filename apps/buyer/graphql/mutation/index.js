import { gql } from '@apollo/client';

export const CREATE_INVITED_RFQ = gql`
  mutation CreateInvitedRFQ($input: CreateInvitedRFQInput!) {
    createInvitedRFQ(input: $input) {
      message
      success
      isBankAdded
    }
  }
`;

export const UPDATE_EMAIL = gql`
  mutation UpdateEmail($email: String!) {
    updateEmail(email: $email) {
      message
      success
    }
  }
`;

export const VALIDATE_EMAIL = gql`
  mutation ValidateEmail($otp: String!) {
    validateEmail(otp: $otp) {
      message
      success
    }
  }
`;

export const UPDATE_BUYER = gql`
  mutation UpdateBuyer($input: BuyerUpdateInput!) {
    updateBuyer(input: $input) {
      message
      success
    }
  }
`;

export const ADD_RATING = gql`
  mutation AddFeedback($input: FeedbackInputs!) {
    addFeedback(input: $input) {
      message
      success
    }
  }
`;
export const RAISE_RFQ_PPD = gql`
  mutation RaiseRFQPPD($input: CreatePPDRFQInput!) {
    raiseRFQPPD(input: $input) {
      message
      success
      isBankAdded
    }
  }
`;
export const RAISE_RFQ_TRANSX = gql`
  mutation CreateTransxRFQ($input: CreateTransxRFQInput!) {
    createTransxRFQ(input: $input) {
      success
      message
      isBankAdded
    }
  }
`;

export const CANCEL_RFQ = gql`
  mutation CancelRFQ($input: CancelRFQInput!) {
    cancelRFQ(input: $input) {
      message
      success
    }
  }
`;
export const RAISE_RFQ_AGAIN = gql`
  mutation RaiseRFQAgain($input: RaiseRFQAgainInput!) {
    raiseRFQAgain(input: $input) {
      message
      success
    }
  }
`;
export const CHANGE_REQUEST = gql`
  mutation RequestChange($input: ChangeRequestInput!) {
    requestChange(input: $input) {
      message
      success
    }
  }
`;

export const REJECT_QUOTE = gql`
  mutation RejectQuote($input: RejectQuoteInput!) {
    rejectQuote(input: $input) {
      message
      success
    }
  }
`;
export const ACCEPT_RFQ = gql`
  mutation AcceptRFQ($input: AcceptRFQInput!) {
    acceptRFQ(input: $input) {
      data {
        id
        openRFQ
        productName
        sellerPoId
      }
      message
      success
    }
  }
`;
export const CONNECT_PO = gql`
  mutation ConnectToPPDOrder($input: ConnectToPPDOrderInput!) {
    connectToPPDOrder(input: $input) {
      success
      message
    }
  }
`;
export const SKIP_UNSKIP_PO = gql`
  mutation UpdateSellerOrderRestriction(
    $input: UpdateSellerOrderRestrictionInput!
  ) {
    updateSellerOrderRestriction(input: $input) {
      success
      message
    }
  }
`;
export const MARK_UNREAD = gql`
  mutation MarkQuoteUnread($input: MarkQuoteunreadInput!) {
    markQuoteUnread(input: $input) {
      message
      success
    }
  }
`;
export const MESSAGE_MARK_AS_READ = gql`
  mutation MarkMessagesAsRead($chatId: String!) {
    markMessagesAsRead(chatId: $chatId) {
      message
      success
    }
  }
`;
export const MARK_READ = gql`
  mutation MarkQuoteRead($input: MarkQuoteReadInput!) {
    markQuoteRead(input: $input) {
      message
      success
    }
  }
`;
export const ACCEPT_PPD_RFQ = gql`
  mutation AcceptRFQPPD($quoteId: String!, $paymentId: String!) {
    acceptRFQPPD(quoteId: $quoteId, paymentId: $paymentId) {
      message
      success
      id
    }
  }
`;
export const ACCEPT_TRANSX_RFQ = gql`
  mutation AcceptTransxRFQ($input: AcceptTransxRFQInput!) {
    acceptTransxRFQ(input: $input) {
      success
      message
    }
  }
`;

export const CREATE_CHAT = gql`
  mutation CreateChat($input: CreateChatInput!) {
    createChat(input: $input) {
      message
      success
      data {
        id
        sellerId
        ppdId
        transxId
        updatedAt
        chatMessageId
        muted {
          buyer
          seller
          ppd
          transx
        }
        unreadCount {
          buyer
          seller
          ppd
          transx
        }
        receiverUser {
          fullName
          image
        }
        lastMessage {
          id
          content {
            productQuantity
            productImage
            text
            productId
            productName
            type
          }
          media {
            url
            name
            type
          }
          readBy {
            buyer
            seller
            ppd
            transx
          }
          createdAt
          updatedAt
          sender
          mentionedRFQs {
            id
            type
          }
          mentionedPOs {
            id
            type
          }
        }
      }
    }
  }
`;

export const CREATE_MESSAGE = gql`
  mutation CreateMessage($input: CreateMessageInput!) {
    createMessage(input: $input) {
      message
      success
      data {
        id
        content {
          productQuantity
          productImage
          text
          productId
          productName
          type
        }
        media {
          url
          name
          type
        }
        readBy {
          buyer
          seller
          ppd
          transx
        }
        createdAt
        updatedAt
        sender
        mentionedRFQs {
          id
          type
        }
        mentionedPOs {
          id
          type
        }
      }
    }
  }
`;

export const CLEAR_CHAT = gql`
  mutation ClearChat($chatId: String!) {
    clearChat(chatId: $chatId) {
      message
      success
    }
  }
`;
export const MUTE_CHAT = gql`
  mutation MuteChat(
    $chatId: String!
    $muteSeller: Boolean!
    $mutePpd: Boolean!
    $muteTransx: Boolean
  ) {
    muteChat(
      chatId: $chatId
      muteSeller: $muteSeller
      mutePPD: $mutePpd
      muteTransx: $muteTransx
    ) {
      success
      message
    }
  }
`;
export const DELETE_CHAT = gql`
  mutation DeleteChat($chatId: String!) {
    deleteChat(chatId: $chatId) {
      success
      message
    }
  }
`;
export const STORE_PLAID_CREDENTIALS = gql`
  mutation StorePlaidCredentials($publicToken: String!, $userType: UserTypes) {
    storePlaidCredentials(public_token: $publicToken, userType: $userType) {
      success
      message
    }
  }
`;
export const MAKE_TRANSFER = gql`
  mutation MakeTransfer($input: TransferInputs!, $userType: UserTypes) {
    makeTransfer(input: $input, userType: $userType) {
      paymentId
      success
      message
    }
  }
`;
export const DELETE_BANK = gql`
  mutation DeleteBankAccount($accountId: String!, $userType: UserTypes) {
    deleteBankAccount(accountId: $accountId, userType: $userType) {
      success
      message
    }
  }
`;
// CRB-native bank verification (replaces Plaid Link onboarding).
// All called with context: { clientName: 'plaid' }.
export const REGISTER_BANK_ACCOUNT = gql`
  mutation RegisterBankAccount(
    $userType: UserTypes
    $requestFrom: String
    $input: RegisterBankAccountInput!
  ) {
    registerBankAccount(
      userType: $userType
      requestFrom: $requestFrom
      input: $input
    ) {
      data {
        accountId
        routingNumber
        accountNumberLast4
        accountType
        name
        verificationStatus
        verifiedAt
      }
      success
      message
    }
  }
`;
export const CONFIRM_MICRO_DEPOSITS = gql`
  mutation ConfirmMicroDeposits(
    $userType: UserTypes
    $requestFrom: String
    $accountId: String!
    $amounts: [Int!]!
  ) {
    confirmMicroDeposits(
      userType: $userType
      requestFrom: $requestFrom
      accountId: $accountId
      amounts: $amounts
    ) {
      data {
        accountId
        verificationStatus
        verifiedAt
      }
      success
      message
    }
  }
`;
export const RESEND_MICRO_DEPOSITS = gql`
  mutation ResendMicroDeposits(
    $userType: UserTypes
    $requestFrom: String
    $accountId: String!
  ) {
    resendMicroDeposits(
      userType: $userType
      requestFrom: $requestFrom
      accountId: $accountId
    ) {
      success
      message
    }
  }
`;
// DEV/STAGE ONLY (backend-gated: non-prod + CRB_DEV_TOOLS). Reveals this account's
// micro-deposit amounts and advances it to AWAITING_USER_CONFIRMATION so it can be
// verified without the sandbox ACH webhook. Returns blocked in production.
export const PREPARE_MICRO_DEPOSIT_VERIFICATION_DEV = gql`
  mutation PrepareMicroDepositVerificationDev(
    $accountId: String!
    $userType: UserTypes
    $requestFrom: String
  ) {
    prepareMicroDepositVerificationDev(
      accountId: $accountId
      userType: $userType
      requestFrom: $requestFrom
    ) {
      success
      message
      verificationStatus
      amounts
    }
  }
`;
// order flow Integration
export const ADD_LOGISTIC = gql`
  mutation AddLogisticOrder(
    $shippingDetails: ShipmentDetails!
    $orderId: String!
    $deliveryAddress: DeliveryAddressInput
  ) {
    addLogisticOrder(
      shippingDetails: $shippingDetails
      orderId: $orderId
      deliveryAddress: $deliveryAddress
    ) {
      message
      success
    }
  }
`;
export const QR_SCAN_CONFIRM_DELIVERY = gql`
  query ConfirmDelivery($poId: String!, $senderId: String!) {
    confirmDelivery(poId: $poId, senderId: $senderId) {
      message
      success
    }
  }
`;

export const CREATE_PUSH_NOTIFICATION = gql`
  mutation CreateUserDevice($input: CreateUserDeviceInput!) {
    createUserDevice(input: $input) {
      data {
        arn
        createdAt
        id
        meta
        name
        token
        type
        updatedAt
        userId
        app
      }
      success
      message
    }
  }
`;
