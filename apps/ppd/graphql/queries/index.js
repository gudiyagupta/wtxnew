import { gql } from '@apollo/client'


export const VERIFY_SOCIAL_LOGIN = gql`
    query VerifySocialLogin($token: String!) {
        verifySocialLogin(token: $token) {
        message
        onboardedStatus
        success
        }
    }
`