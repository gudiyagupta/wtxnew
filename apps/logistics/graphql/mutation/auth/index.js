import { gql } from '@apollo/client'

export const SIGNUP_USER = gql`
  mutation logisticsSignup($input: SignupInputs!) {
    logisticsSignup(input: $input) {
      success
      message
    }
  }
`

export const ONBOARDING_USER = gql`
  mutation logisticsOnboarding($input: LogisticsOnboardingInputs!) {
    logisticsOnboarding(input: $input) {
      success
      message
    }
  }
`

export const SEND_OTP = gql`
  mutation resendOtp($input: ResentOtpInputs!) {
    resendOtp(input: $input) {
      success
      message
    }
  }
`

export const FORGOT_PASSWORD = gql`
  mutation forgotPassword($email: String!) {
    forgotPassword(email: $email) {
      success
      message
    }
  }
`

export const VERIFY_OTP = gql`
  mutation signupOtpVerify($input: OtpVerifyInputs!) {
    signupOtpVerify(input: $input) {
      success
      message
    }
  }
`

export const LOGIN_USER = gql`
  mutation logisticsSignin($input: SigninInputs!) {
    logisticsSignin(input: $input) {
      accessToken
      refreshToken
      idToken
      success
      message
      onboardedStatus
    }
  }
`

export const LOGOUT_USER = gql`
  mutation sellerLogout($token: String!) {
    sellerLogout(token: $token) {
      success
      message
    }
  }
`

export const CONFIRM_NEW_PASSWORD = gql`
  mutation confirmNewPassword($input: ConfirmPasswordInputs!) {
    confirmNewPassword(input: $input) {
      success
      message
    }
  }
`