import { gql } from '@apollo/client';

export const VERIFY_SOCIAL_LOGIN = gql`
  query VerifySocialLogin($token: String!) {
    verifySocialLogin(token: $token) {
      message
      onboardedStatus
      success
    }
  }
`;

export const GET_RFQ_LIST = gql`
  query GetRfqList(
    $status: RfqStatus!
    $search: String
    $filter: RfqFilter
    $sort: SortingKey
  ) {
    getRfqList(status: $status, search: $search, filter: $filter, sort: $sort) {
      list {
        id
        productId
        productImage
        productName
        quantity
        createdAt
        currentBids
        estimateTime
        expectedPrice
        deliveryAddress
        expiryDate
        status
        pickUpAddress
        changeRequest {
          message
        }
        poId
        sellerName
        buyerName
      }
      success
      message
    }
  }
`;

export const GET_ORDER_HISTORY = gql`
  query GetOrderHistory(
    $filter: OrderFilter
    $sort: SortingKey
    $search: String
  ) {
    getOrderHistory(filter: $filter, sort: $sort, search: $search) {
      data {
        id
        createdAt
        orderStatus
        total
        ppdPo {
          poId
        }
        seller {
          businessName
          email
        }
        item {
          name
        }
        deliveryAddress {
          assignedDriverId
          assignedDriverName
          assignedVehicleId
        }
        transportedBy
      }
      success
      message
    }
  }
`;

export const GET_RFQ_VIEW_DETAIL = gql`
  query GetRFQViewDetail($input: GetRfqDetail!) {
    getRfqViewDetail(input: $input) {
      data {
        deliveryAddress
        id
        productName
        quoteAdditionalNotes
        productImage
        category
        subCategory
        detailRequirements
        buyerName
        businessName
        businessType
        phoneNo
        since
        ordersPerYear
        expectedPrice
        estimatedDeliveryTime {
          address1
          address2
          address3
        }
        createdAt
        packageDimensions {
          boxCount
          height
          length
          measurementUnit
          unit
          weight
          width
        }
        quoteId
        additionalNotes
        overallPrice
        currentBids
        sellerName
      }

      message
      success
    }
  }
`;

export const VIEW_RFQ_ORDER_HISTORY = gql`
  query ViewOrderHistory($viewOrderHistoryId: String!) {
    viewOrderHistory(id: $viewOrderHistoryId) {
      message
      success
      data {
        id
        buyer {
          address {
            addressLine1
            addressLine2
            city
            country
            phone
            state
          }
        }
        buyerId
        createdAt
        currency
        deliveryTotal
        item {
          farmId
          image
          name
          price
          quantity
          unit
        }
        notes
        orderStatus
        paymentId
        ppd {
          registeredBusinessName
          email
          phone
        }
        ppdPo {
          date
          poId
          rfqId
          date
        }
        rfqType
        seller {
          address {
            addressLine1
            addressLine2
            city
            country
            state
          }
        }
        sellerId
        sellerPo {
          poId
          quoteId
          rfqId
          date
        }
        subTotal
        taxTotal
        total
        transportedBy
        updatedAt
        ppdId
      }
    }
  }
`;

export const GET_VEHICLE_LIST = gql`
  query GetAllVehiclesList($filter: FilterInputs, $search: String) {
    getAllVehiclesList(filter: $filter, search: $search) {
      data {
        id
        vehicleType
        vehicleNumber
        createdAt
        assignedDriverId
        previousDrivers
        driverName
        vehicleImages {
          desc
          url
        }
      }
      message
      success
    }
  }
`;

export const GET_DRIVER_LIST = gql`
  query GetDriverList($filter: FilterInputs, $search: String) {
    getDriversList(filter: $filter, search: $search) {
      data {
        id
        status
        createdAt
        firstName
        lastName
        email
        phone
        licenseNumber
        VehicleType
        assignedVehicleNumber
        profilePhoto
      }
      message
      success
    }
  }
`;

export const VIEW_ORDER_HISTORY = gql`
  query ViewOrderHistory($viewOrderHistoryId: String!) {
    viewOrderHistory(id: $viewOrderHistoryId) {
      data {
        id
        seller {
          businessName
          email
          phone
        }
        orderStatus
        createdAt
        total
        ppd {
          registeredBusinessName
        }
        ppdPo {
          poId
        }
        item {
          id
          name
          price
          unit
        }
        deliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          pincode
          assignedDriverId
          assignedDriverName
          assignedVehicleId
        }
      }
      message
      success
    }
  }
`;

export const GET_BUYER_VEHICLE_LIST = gql`
  query GetAllVehiclesList($filter: FilterInputs) {
    getAllVehiclesList(filter: $filter) {
      data {
        id
        vehicleType
        vehicleNumber
        driverName
        assignedDriverId
      }
      message
      success
    }
  }
`;

export const GET_BANK_DETAILS = gql`
  query GetBankDetails($ppdId: ID!) {
    getBankDetails(ppdId: $ppdId) {
      data {
        recipientName
        addressOfRecipient
        bankName
        bankCode
        branchName
        accountType
        accountNumber
      }
      message
      success
    }
  }
`;

export const GET_USER_DATA = gql`
  query GetUser($getUserId: String!) {
    getUser(id: $getUserId) {
      data {
        aboutYouInformation {
          fullName
          email
          identityDocumentNo
          position
        }
        additionalBusinessInformation {
          additionalCertificate
          aboutCompany
          businessEmailId
          businessPhone
          certificateNo
          companyWebsite
          typeOfBusiness
          typeOfIndustry
        }
        businessAssociationNumber
        businessName
        companywebsite
        country
        documents {
          url
          desc
        }
        email
        id
        fullName
        images {
          url
          desc
        }
        legalRepresentation
        password
        phone
        registrationInformation {
          businessName
          country
          state
          city
          street
          zipcode
          businessRegistrationNo
        }
        representativeInformation {
          fullName
          position
          email
          identityDocumentNo
        }
        serviceProvidedIn
        taxInformation {
          vatGstApplicable
          vatGstRegistrationNo
        }
      }
    }
  }
`;

export const GET_VEHICLE_DETAILS_BY_ID = gql`
  query GetVehicleDetailById($getVehicleDetailById: String!) {
    getVehicleDetailById(id: $getVehicleDetailById) {
      data {
        vehicleDocuments {
          desc
          url
        }
        vehicleImages {
          url
          desc
        }
        vehicleNumber
        vehicleType
        id
        driverName
        discontinueReason
        discontinueDescription
        createdAt
        assignedDriverId
      }
      message
      success
  }
}
`;

export const GET_DRIVER_DETAILS = gql`
  query GetDriverData($getDriverDataId: String!) {
    getDriverData(id: $getDriverDataId) {
      data {
        assignedVehicleNumber
        city
        createdAt
        dateofBirth
        country
        disableDescription
        disableReason
        email
        experience
        firstName
        lastName
        id
        license
        licenseNumber
        phone
        password
        ppdUser
        profilePhoto
        status
        state
        type
        updatedAt
        VehicleType
        previousVehicles
        addressLine1
        addressLine2
      }
      message
      success
    }
  }
`;

export const GET_ORDERS_BY_DRIVER_ID = gql`
  query GetOrdersByDriverId($getOrdersByDriverId: String!) {
    getOrdersByDriverId(id: $getOrdersByDriverId) {
      data {
        id
        assignedDriverId
        assignedVehicleId
        orderStatus
        item {
          quantity
          price
          name
          image
          id
          unit
        }
        seller {
          businessName
        }
        deliveryAddress {
          assignedDriverName
          city
          state
        }
        pickupAddress {
          city
          state
        }
        deliveryDate
      }
    }
  }
`;

export const GET_ORDERS_BY_VEHICLE_ID = gql`
  query GetOrdersByVehicleId($getOrdersByVehicleId: String!) {
    getOrdersByVehicleId(id: $getOrdersByVehicleId) {
      data {
        id
        assignedDriverId
        assignedVehicleId
        orderStatus
        item {
          quantity
          price
          name
          image
          id
          unit
        }
        seller {
          businessName
        }
        deliveryAddress {
          assignedDriverName
          city
          state
        }
        pickupAddress {
          city
          state
        }
        deliveryDate
      }
    }
  }
`;
