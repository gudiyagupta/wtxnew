import { gql } from '@apollo/client';

// get onboarding progress
export const GET_ONBOARDING_PROGRESS = gql`
  query GetOnboardingProgress {
    getOnboardingProgress {
      success
      message
      currentStep
      step1Completed
      step2Completed
      step3Completed
      step1Data {
        registeredBusinessName
        addressLine
        country
        provinceState
        city
        zipPostalCode
        serviceProvidedIn
        businessAssociationNumber
      }
      step2Data {
        businessRegistrationNumber
        typeOfBusiness
        typeOfIndustry
        businessEmailId
        businessPhoneNumber
        companyWebsite
        aboutCompany
      }
      step3Data {
        additionalCertificateName
        businessRegistrationCertificate {
          url
          desc
          name
          type
          id
        }
        additionalCertifications {
          url
          desc
          name
          type
          id
        }
        companyLogo {
          url
          desc
          name
          type
          id
        }
        companyImagesVideos {
          url
          desc
          name
          type
          id
        }
        awardsRecognition {
          url
          desc
          name
          type
          id
        }
      }
      totalSteps
      completedSteps
    }
  }
`;
