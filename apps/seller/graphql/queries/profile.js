import { gql } from '@apollo/client';

export const GET_USER_DETAILS =  gql`
query GetSellerDetailsById($sellerId: ID!) {
  getSellerDetailsById(sellerId: $sellerId) {
    success
    data {
      id
      aboutYouInformation {
        fullname
        email
        position
        registeredOn
        identityDocument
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
      businessName
      country
      createdAt
      documents {
        desc
        url
      }
      email
      fullName
      images {
        desc
        url
      }
      legalRepresentation
      onboardedStatus
      phoneNo
      registeredEmail
      registrationInformation {
        addressLine1
        addressLine2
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
      userStatus
      usdaNumber
      updatedAt
    }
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