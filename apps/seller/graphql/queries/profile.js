import { gql } from '@apollo/client';

export const GET_USER_DETAILS = gql`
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
      kyc {
        verification_url
        reference
        status
        retries
        event
        timestamp
      }
      kycFirstApprovedAt
      payxPopupShownAt
      payxAccountId
      payxAccounts {
        payxAccount
        token
        tokenExpiredIn
        refreshAccessToken
        refreshTokenExpiresIn
        isPayxAccountLink
        email
      }
      refreshAccessToken
      usdaSignUp
      isAccountAdded
      currentOnboardingStep
      step1Completed
      step2Completed
      step3Completed
      step1Data {
        usdaNumber
        registeredBusinessName
        addresses {
          addressLine1
          addressLine2
          country
          city
          zipPostalCode
          provinceState
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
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
      ssoConsent
      isSocialSignedUp
      isStoreFrontEnabled
      wtxApprovedSeller
      wtxApprovedSellerStatus
      verificationExpiredAt
      verificationStatus
        furtherNegotiationPossible
      averageRating
      serviceLocation {
        city
        state
        country
        source
        updatedAt
      }
      recentLocations {
        city
        state
        country
        source
        updatedAt
      }
    }
    success
    message
  }
}
`;

export const GET_SELLER_FARM_DETAIL = gql`
query GetFarmDetails($sellerId: ID, $farmId: ID) {
  getFarmDetails(sellerId: $sellerId, farmId: $farmId) {
    data {
      farmNumber
      contactInfo {
        email
        phone
        personName
        emailAddress
        phoneNumber
        companyName
      }
      location {
        addressLine1
        addressLine2
        city
        country
        state
        zipCode
        latitude
        longitude
      }
      farmName
      sellerId
      createdAt
      description
      id
      wtxApprovedFarm
      wtxFarmStatus
      verificationExpiryDate
      applicationSubmitDate
    }
    success
    message
  }
}`;

export const GET_WTX_VERIFICATION_BY_FARM_ID = gql`
  query GetWtxVerificationByFarmId($farmId: String!, $filter: requestFilterInput) {
    getWtxVerificationByFarmId(farmId: $farmId, filter: $filter) {
      success
      message
      data {
        id
        sellerId
        verificationType
        farmId
        farmName
        sellerName
        status
        farmApplicationData {
          ownerShipProof
          complianceCertificate
          farmVideo
          otherDocuments
        }
        approvedBy
        expiredAt
        approvedAt
        createdAt
        updatedAt
      }
      totalCount
      farmLocation {
        addressLine1
        addressLine2
        city
        country
        state
        zipCode
        latitude
        longitude
      }
    }
  }
`;
export const DELETE_SELLER_FARM = gql`
  mutation DeleteFarmDetails($farmId: ID!) {
    deleteFarmDetails(farmId: $farmId) {
      success
      message
    }
  }
`;
export const UPDATE_SELLER_PROFILE = gql`
  mutation UpdateSellerDetailsById($sellerId: ID!, $input: SellerApiInput!) {
    updateSellerDetailsById(sellerId: $sellerId, input: $input) {
      success
      message
    }
  }
`;

// update bank details
export const UPDATE_BANK_DETAILS = gql`
  mutation UpdateBankDetails($input: SellerBankDetailsInput!) {
    updateBankDetails(input: $input) {
      success
      message
    }
  }
`;

// apply for seller verification
export const APPLY_FOR_SELLER_VERIFICATION = gql`
  mutation ApplyForSellerVerification {
    applyForSellerVerification {
      success
      message
    }
  }
`;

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
      usdaNumber
      registeredBusinessName
      addresses {
        addressLine1
        addressLine2
        city
        provinceState
        zipPostalCode
        country
      }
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
      businessRegistrationCertificate {
        url
        desc
        name
        type
      }
      additionalCertifications {
        url
        desc
        name
        type
      }
      companyLogo {
        url
        desc
        name
        type
      }
      companyImagesVideos {
        url
        desc
        name
        type
      }
      awardsRecognition {
        url
        desc
        name
        type
      }
    }
    wtxApprovedSeller
    totalSteps
    completedSteps
  }
}
`;
