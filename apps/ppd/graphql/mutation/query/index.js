import { gql } from '@apollo/client';

export const CREATE_VEHICLE_MUTATION = gql`
  mutation AddNewVehicle($input: AddNewVehicleInputs!) {
    addNewVehicle(input: $input) {
      message
      success
      errors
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
export const UPDATE_VEHICLE_MUTATION = gql`
  mutation UpdateVehicles($input: UpdateVehicleInputs!) {
    updateVehicles(input: $input) {
      errors
      message
      success
    }
  }
`;
export const MARK_AS_READ_MESSAGE = gql`
  mutation MarkMessagesAsRead($chatId: String!) {
    markMessagesAsRead(chatId: $chatId) {
      success
      message
      errors
    }
  }
`;
export const MARK_AS_READ_MUTATION = gql`
  mutation MarkNotificationAsRead($index: String) {
    markNotificationAsRead(index: $index) {
      success
      message
      errors
    }
  }
`;
export const CREATE_PUSH_NOTIFICATION = gql`
  mutation CreateUserDevice($input: CreateUserDeviceInput!) {
    createUserDevice(input: $input) {
      success
      message
      data {
        type
        token
        userId
      }
    }
  }
`;
export const DISABLE_DRIVER_MUTATION = gql`
  mutation DisablePpdDriver($input: DisableDriverInputs!) {
    disablePpdDriver(input: $input) {
      errors
      message
      success
    }
  }
`;

export const DISCONTINUE_VEHICLE_MUTATION = gql`
  mutation DiscontinueVehicleById($input: DiscontinueVehicleInput!) {
    discontinueVehicleById(input: $input) {
      errors
      message
      success
    }
  }
`;

export const REMOVE_DRIVER_MUTATION = gql`
  mutation RemovePpdDriver($removePpdDriverId: String!) {
    removePpdDriver(id: $removePpdDriverId) {
      errors
      message
      success
    }
  }
`;

export const ASSIGN_VEHICLE_FOR_ORDER = gql`
  mutation AssignVehicleForOrder($input: AssignVehicleDriverInput!) {
    assignVehicleForOrder(input: $input) {
      errors
      message
      success
    }
  }
`;

export const ADD_NEW_DRIVER = gql`
  mutation AddNewPpdDriver($input: DriverDataInput!) {
    addNewPpdDriver(input: $input) {
      errors
      message
      success
    }
  }
`;

export const UPDATE_DRIVER = gql`
  mutation UpdateDriverData($input: UpdateDriverDataInput!) {
    updateDriverData(input: $input) {
      errors
      message
      success
    }
  }
`;

export const UPDATE_DRIVER_PASSWORD = gql`
  mutation UpdateDriverPassword($input: UpdateDriverPasswordInputs!) {
    updateDriverPassword(input: $input) {
      success
      message
      errors
    }
  }
`;
export const CANCEL_ORDER = gql`
  mutation CancelOrder($cancelOrderId: String!) {
    cancelOrder(id: $cancelOrderId) {
      errors
      message
      success
    }
  }
`;

export const CHANGE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($poId: String!) {
    updateOrderStatus(poId: $poId) {
      errors
      message
      success
    }
  }
`;

// Messages Mutation Query
export const CREATE_CHAT = gql`
  mutation CreateChat($input: CreateChatInput!) {
    createChat(input: $input) {
      message
      success
      data {
        id
        sellerId
        ppdId
        updatedAt
        chatMessageId
        muted {
          buyer
          seller
          ppd
        }
        unreadCount {
          buyer
          seller
          ppd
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
            desc
            url
          }
          readBy {
            buyer
            seller
            ppd
          }
          createdAt
          updatedAt
          sender
        }
      }
    }
  }
`;
export const CREATE_MESSAGE = gql`
  mutation CreateMessage($input: CreateMessageInput!) {
    createMessage(input: $input) {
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
          desc
          url
        }
        readBy {
          buyer
          seller
          ppd
        }
        createdAt
        updatedAt
        sender
      }
      message
      success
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
    $muteBuyer: Boolean!
  ) {
    muteChat(chatId: $chatId, muteSeller: $muteSeller, muteBuyer: $muteBuyer) {
      errors
      message
      success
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
export const SEND_QUOTE_BY_PPD = gql`
  mutation SendQuotation($input: RfqSendQuotationInput!) {
    sendQuotation(input: $input) {
      errors
      message
      quoteId
      success
      isBankAdded
    }
  }
`;
export const UPDATE_QUOTE_BY_PPD = gql`
  mutation UpdateQuotation($input: updateQuotationInput!) {
    updateQuotation(input: $input) {
      success
      message
      errors
      quoteId
      isBankAdded
    }
  }
`;
export const GENERATE_QR_FOR_PPD = gql`
  mutation GenerateQRDataPPD($poId: String!) {
    generateQRDataPPD(poId: $poId) {
      data {
        id
        senderId
      }
      message
      success
    }
  }
`;
export const VERIFY_QR_FOR_PPD = gql`
  mutation VerifyQRPPD($poId: String!, $senderId: String!) {
    verifyQRPPD(poId: $poId, senderId: $senderId) {
      errors
      message
      success
    }
  }
`;
export const TRACK_ORDER_HISTORY = gql`
  query TrackOrderHistory($trackOrderHistoryId: String!) {
    trackOrderHistory(id: $trackOrderHistoryId) {
      data {
        message
        timestamp
        userId
      }
      message
      success
    }
  }
`;
export const SET_TEMPERATURE_ALERT = gql`
  mutation SetAlert($input: SetAlertInput!) {
    setAlert(input: $input) {
      message
      success
    }
  }
`;

// storefront

export const PUBLISH_THEME = gql`
  mutation PublishTheme($input: StoreFrontThemeInput!) {
    publishTheme(input: $input) {
      success
      message
      data {
        aboutUs
        media {
          id
          url
          name
          type
        }
        colorTheme
        layout
        userId
      }
    }
  }
`;

export const TOGGLE_STOREFRONT = gql`
  mutation ToggleStoreFront($enabled: Boolean!) {
    toggleStoreFront(enabled: $enabled) {
      success
      message
    }
  }
`;

export const CREATE_PPD_SERVICE = gql`
  mutation CreatePpdService($input: CreatePpdServiceInput!) {
    createPpdService(input: $input) {
      success
      message
      errors
    }
  }
`;

export const ADD_STEP1_ADDRESS = gql`
  mutation AddStep1Address($input: AddStep1AddressInput!) {
    addStep1Address(input: $input) {
      success
      message
      errors
      data {
        registeredBusinessName
        addresses {
          addressLine1
          addressLine2
          country
          state
          city
          zipCode
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        businessAssociationNumber
        serviceProvidedIn
      }
    }
  }
`;

export const DELETE_STEP1_ADDRESS = gql`
  mutation DeleteStep1Address($input: DeleteStep1AddressInput!) {
    deleteStep1Address(input: $input) {
      success
      message
      errors
    }
  }
`;

export const GET_TOTAL_COST = gql`
  mutation GetTotalCost($input: GetTotalCostInput!) {
    getTotalCost(input: $input) {
      data {
        trackerFee
        totalTrackerCost
      }
      message
      success
    }
  }
`;

// order tracker in bulk
export const ORDER_TRACKER_IN_BULK = gql`
  mutation OrderTrackerInBulk(
    $quantity: Int!
    $trackerDeliveryAddress: String
  ) {
    orderTrackerInBulk(
      quantity: $quantity
      trackerDeliveryAddress: $trackerDeliveryAddress
    ) {
      success
      message
      orderId
    }
  }
`;

// mark tracker order as delivered
export const MARK_TRACKER_ORDER_AS_DELIVERED = gql`
  mutation MarkTrackerOrderAsDelivered($orderId: String!) {
    markTrackerOrderAsDelivered(orderId: $orderId) {
      success
      message
      orderId
    }
  }
`;
