import { gql } from '@apollo/client';

export const SIGNUP_USER = gql`
  mutation sellerSignup($input: SignupInputs!) {
    sellerSignup(input: $input) {
      success
      message
    }
  }
`;

export const ONBOARDING_USER = gql`
  mutation sellerOnboarding($input: SellerOnboardingInputs!) {
    sellerOnboarding(input: $input) {
      success
      message
    }
  }
`;

export const SEND_OTP = gql`
  mutation resendOtp($input: ResentOtpInputs!) {
    resendOtp(input: $input) {
      success
      message
    }
  }
`;

export const FORGOT_PASSWORD = gql`
  mutation forgotPassword($email: String!) {
    forgotPassword(email: $email) {
      success
      message
    }
  }
`;

export const VERIFY_OTP = gql`
  mutation SignupOtpVerify($input: OtpVerifyInputs!) {
    signupOtpVerify(input: $input) {
      success
      message
      errors
      accessToken
      idToken
      refreshToken
      onboardedStatus
      userType
      userId
      isEmailVerified
      email
      userName
    }
  }
`;

export const LOGIN_USER = gql`
  mutation SellerSignin($input: SigninInputs!) {
    sellerSignin(input: $input) {
      accessToken
      refreshToken
      idToken
      deleteRequest
      success
      message
      onboardedStatus
      userId
      userName
      isEmailVerified
      email
    }
  }
`;

export const LOGOUT_USER = gql`
  mutation sellerLogout($token: String!) {
    sellerLogout(token: $token) {
      success
      message
    }
  }
`;

export const CONFIRM_NEW_PASSWORD = gql`
  mutation confirmNewPassword($input: ConfirmPasswordInputs!) {
    confirmNewPassword(input: $input) {
      success
      message
    }
  }
`;

// social signup
export const SOCIAL_SIGNUP_USER = gql`
  mutation SocialSignUp($input: SocialSignupInputs) {
    socialSignUp(input: $input) {
      accessToken
      refreshToken
      idToken
      success
      message
      onboardedStatus
      userId
      isEmailVerified
      email
      userName
      businessName
      userType
    }
  }
`;

// social login
export const SOCIAL_SIGNIN_USER = gql`
  mutation SocialLogin($input: socialLoginInputs!) {
    socialLogin(input: $input) {
      accessToken
      refreshToken
      idToken
      success
      message
      onboardedStatus
      userId
      isEmailVerified
      email
      userName
      businessName
      userType
    }
  }
`;

// api - redeem the one-time switch code for a seller session.
// the operation name has to stay GenerateAuthToken: the auth guard whitelists
// this call by operation name, so renaming it makes the request fail for a
// missing auth token - which is the token this call exists to obtain.
export const GENERATE_AUTHTOKEN_ACTION = gql`
  mutation GenerateAuthToken($input: generateAuthTokenInput!) {
    generateAuthToken(input: $input) {
      accessToken
      refreshToken
      idToken
      success
      message
      onboardedStatus
      userId
      isEmailVerified
      email
      userName
      businessName
      userType
    }
  }
`;

// api to search entity address based on entity name
export const FIND_USDA_ACTION = gql`
  query FindUSDA($input: findUSDAInput!) {
    findUSDA(input: $input) {
      success
      message
      data {
        name
        address
        streetLine1
        state
        city
        stateCode
        zipcode
        sellerId
      }
      totalCount
      page
      limit
    }
  }
`;

// step wise onboarding
export const STEP_WISE_ONBOARDING_ACTION = gql`
  mutation StepWiseOnboarding($input: StepWiseOnboardingInput!) {
    stepWiseOnboarding(input: $input) {
      success
      message
      nextStep
      currentStep
      isCompleted
    }
  }
`;

export const REVOKE_USER=gql`
mutation RevokeSSOConsent($consent: Boolean!) {
  revokeSSOConsent(consent: $consent) {
    success
    message
    data
  }
}
`
export const GET_CONSENT=gql`
query GetConsent {
  getConsent {
    success
    message
    data
  }
}
`