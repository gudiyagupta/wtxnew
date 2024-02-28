import { gql } from '@apollo/client'

export const SIGNUP_USER = gql`
  mutation sellerSignup($input: SignupInputs!) {
    sellerSignup(input: $input) {
      success
      message
    }
  }
`

export const ONBOARDING_USER = gql`
  mutation sellerOnboarding($input: SellerOnboardingInputs!) {
    sellerOnboarding(input: $input) {
      success
      message
    }
  }
`