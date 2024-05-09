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

export const UPDATE_PRODCUT = gql`
mutation UpdateProduct($sellerId: ID!, $productId: ID!, $input: ProductInput) {
  updateProduct(sellerId: $sellerId, productId: $productId, input: $input) {
    success
    message
  }
}`