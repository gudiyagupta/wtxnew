import { gql } from '@apollo/client'

export const ADD_NEW_FARM = gql`
mutation InsertFarmDetails($input: FarmInput!, $sellerId: ID!) {
  insertFarmDetails(input: $input, sellerId: $sellerId) {
    message
    success
  }
}
`;

export const CREATE_PRODUCT = gql`
mutation CreateProduct($sellerId: ID!, $input: ProductInput) {
  createProduct(sellerId: $sellerId, input: $input) {
    message
    success
  }
}`

