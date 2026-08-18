import { gql } from '@apollo/client';

export const SIGNUP_USER = gql`
  mutation ppdSignup($input: SignupInputs!) {
    ppdSignup(input: $input) {
      success
      message
      errors
    }
  }
`;
export const SOCIAL_SIGNUP_USER = gql`
  mutation SocialSignUp($input: SocialSignupInputs) {
    socialSignUp(input: $input) {
      success
      message
      errors
      userType
      userId
      refreshToken
      onboardedStatus
      isEmailVerified
      idToken
      email
      accessToken
      userName
    }
  }
`;

export const SOCIAL_SIGNIN_USER = gql`
  mutation SocialLogin($input: socialLoginInputs!) {
    socialLogin(input: $input) {
      userType
      userId
      success
      refreshToken
      onboardedStatus
      message
      isEmailVerified
      idToken
      errors
      email
      accessToken
      userName
    }
  }
`;

export const UPDATE_USER_DATA = gql`
  mutation UpdateProfile($input: ProfileInputs!) {
    updateProfile(input: $input) {
      success
      message
      errors
    }
  }
`;
export const ONBOARDING_USER = gql`
  mutation ppdOnboarding($input: PpdOnboardingInputs!) {
    ppdOnboarding(input: $input) {
      success
      message
      errors
    }
  }
`;

export const SEND_OTP = gql`
  mutation SendMobileOtp($input: MobileOtpInputs!) {
    sendMobileOtp(input: $input) {
      message
      success
      errors
    }
  }
`;

export const RESEND_OTP = gql`
  mutation ResendOtp($input: ResentOtpInputs!) {
    resendOtp(input: $input) {
      success
      message
      errors
    }
  }
`;

export const FORGOT_PASSWORD = gql`
  mutation forgotPassword($email: String!) {
    forgotPassword(email: $email) {
      success
      message
      errors
    }
  }
`;

export const VERIFY_OTP = gql`
  mutation signupOtpVerify($input: OtpVerifyInputs!) {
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
  mutation PpdSignin($input: SigninInputs!) {
    ppdSignin(input: $input) {
      accessToken
      refreshToken
      idToken
      success
      deleteRequest
      message
      onboardedStatus
      errors
      userType
      userId
      isEmailVerified
      email
      userName
    }
  }
`;

export const LOGOUTFCMTOEKN = gql`
  mutation DeleteUserDevice($deleteUserDeviceId: String!) {
    deleteUserDevice(id: $deleteUserDeviceId) {
      success
      message
    }
  }
`;
export const LOGOUT_USER = gql`
  mutation sellerLogout($token: String!) {
    sellerLogout(token: $token) {
      success
      message
      errors
    }
  }
`;

export const CONFIRM_NEW_PASSWORD = gql`
  mutation confirmNewPassword($input: ConfirmPasswordInputs!) {
    confirmNewPassword(input: $input) {
      success
      message
      errors
    }
  }
`;

export const CHANGE_PASSWORD = gql`
  mutation ChangePassword($input: ChangePasswordInputs!) {
    changePassword(input: $input) {
      errors
      message
      success
    }
  }
`;

// api - redeem the one-time switch code for a PPD session.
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
      errors
      userType
      userId
      isEmailVerified
      email
      userName
      businessName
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