import { gql } from '@apollo/client';

export const GET_USER_DETAILS =  gql`
query GetSellerDetailsById($sellerId: ID!) {
    getSellerDetailsById(sellerId: $sellerId) {
      success
      message
      data {
        id
        farmsDetails
        companyRegistrationCertificate
        companyLogo
        companyImagesVideos
        companyDetails {
          fullname
          emailid
          position
          registerdon
          identityDocument
        }
        businessDetails {
          name
          registeredNumber
          registeredAddress
          typeOfBusiness
          typeOfIndustry
          businessEmail
          businessContactNumber
          companyWebsite
        }
        bankDetails
        awardsAndRecognition
        additionalCertificates
        aboutCompany
      }
    }
  }
`