import { gql } from '@apollo/client';

export const SIGNUP_USER = gql`
  mutation buyerSignup($input: SignupInputs!) {
    buyerSignup(input: $input) {
      success
      message
    }
  }
`;

export const ONBOARDING_USER = gql`
  mutation BuyerOnboarding($input: BuyerOnboardingInputs!) {
    buyerOnboarding(input: $input) {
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
  mutation BuyerSignin($input: SigninInputs!) {
    buyerSignin(input: $input) {
      userId
      accessToken
      refreshToken
      deleteRequest
      idToken
      success
      message
      onboardedStatus
      isEmailVerified
      email
      userType
      businessName
      userName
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

// social login
export const SOCIAL_SIGNIN_USER = gql`
  mutation SocialLogin($input: socialLoginInputs!) {
    socialLogin(input: $input) {
      userId
      accessToken
      refreshToken
      idToken
      success
      message
      onboardedStatus
      isEmailVerified
      email
      userType
      businessName
      userName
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
      businessName
      userType
      userName
    }
  }
`;

export const BUYER_CHANGE_PASSWORD = gql`
  mutation ChangePassword($input: ChangePasswordInputs!) {
    changePassword(input: $input) {
      success
      message
    }
  }
`;
