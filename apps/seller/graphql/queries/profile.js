import { gql } from '@apollo/client';

export const GET_USER_DETAILS =  gql`
  query GetSellerDetailsById($sellerId: ID!) {
  getSellerDetailsById(sellerId: $sellerId) {
    data {
      id
      aboutYouInformation {
        email
        fullName
        identityDocumentNo
        position
      }
      additionalBusinessInformation {
        aboutCompany
        additionalCertificate
        businessEmailId
        businessPhone
        certificateNo
        companyWebsite
        typeOfBusiness
        typeOfIndustry
      }
      kyc {
        verification_url
        reference
        status
        retries
        event
        timestamp
      }
      address {
        addressLine1
        addressLine2
        city
        country
        countryCode
        label
        latitude
        longitude
        postalCode
        state
        stateCode
      }
      businessName
      country
      createdAt
      documents {
        id
        desc
        name
        type
        url
      }
      email
      fullName
      images {
        id
        desc
        name
        type
        url
      }
      legalRepresentation
      onboardedStatus
      phoneNo
      registeredEmail
      registrationInformation {
        businessName
        businessRegistrationNo
        city
        country
        state
        street
        zipcode
      }
      representativeInformation {
        email
        fullName
        identityDocumentNo
        position
      }
      taxInformation {
        vatGstApplicable
        vatGstRegistrationNo
      }
      updatedAt
      usdaNumber
      userStatus
      website
      image
      bankName
      accountHolderName
      accountNumber
      routingNumber
      generatedFromPPD
      zendeskUserId
      payxAccountId
      refreshAccessToken
      usdaSignUp
      isAccountAdded
    }
    success
    message
  }
}
`

export const GET_SELLER_FARM_DETAIL= gql`
query GetFarmDetails($sellerId: ID) {
  getFarmDetails(sellerId: $sellerId) {
    data {
      location {
        addressLine1
        addressLine2
        city
        country
        state
        zipCode
      }
      farmName
      farmNumber
      id
    }
  }
}
`;
export const DELETE_SELLER_FARM=gql`
mutation DeleteFarmDetails($farmId: ID!) {
  deleteFarmDetails(farmId: $farmId) {
    success
    message
  }
}
`
export const UPDATE_SELLER_PROFILE=gql`
mutation UpdateSellerDetailsById($sellerId: ID!, $input: SellerApiInput!) {
  updateSellerDetailsById(sellerId: $sellerId, input: $input) {
    success
    message
  }
}
`

// update bank details
export const UPDATE_BANK_DETAILS = gql`
mutation UpdateBankDetails($input: SellerBankDetailsInput!) {
  updateBankDetails(input: $input) {
    success
    message
  }
}
`