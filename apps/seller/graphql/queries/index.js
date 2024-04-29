import { gql } from '@apollo/client'


export const VERIFY_SOCIAL_LOGIN = gql`
    query VerifySocialLogin($token: String!) {
        verifySocialLogin(token: $token) {
        message
        onboardedStatus
        success
        userId
        }
    }
`
export const GET_PRODUCTS = gql`
query GetProductsBySellerId($sellerId: ID!) {
  getProductsBySellerId(sellerId: $sellerId) {
      data {
        createdAt
        farmName
        productCategoryName
        productName
        status
        stock
        unitPrice
        unitType
        id
      }
      message
      success
    }
  }
`