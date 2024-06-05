import { gql } from '@apollo/client';

export const GET_USER_DETAILS =  gql`
query getSellerDetailsById($sellerId: ID!){
  getSellerDetailsById(sellerId: $sellerId) {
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
      password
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