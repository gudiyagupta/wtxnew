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

export const SEARCH_PRODUCTS = gql`
    query SearchProducts($sort: SortInput) {
        searchProducts(sort: $sort) {
        items {
            id
            image
            listPrice
            name
            unitType
            createdAt
            rating
        }
        message
        success
        }
    }
`