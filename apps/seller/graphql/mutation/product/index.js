import { gql } from '@apollo/client';

export const ADD_NEW_FARM = gql`
  mutation InsertFarmDetails($input: FarmInput!, $sellerId: ID!) {
    insertFarmDetails(input: $input, sellerId: $sellerId) {
      message
      success
    }
  }
`;
export const SELLER_CHANGE_PASSWORD = gql`
  mutation ChangePassword($input: ChangePasswordInputs!) {
    changePassword(input: $input) {
      success
      message
    }
  }
`;

export const CREATE_PRODUCT = gql`
  mutation CreateProduct($sellerId: ID!, $input: ProductInput) {
    createProduct(sellerId: $sellerId, input: $input) {
      message
      success
    }
  }
`;
export const CHECK_PRODUCT_DUPLICATION=gql`
mutation CheckProductDuplication($sellerId: ID!, $input: CheckProductInput) {
  checkProductDuplication(sellerId: $sellerId, input: $input) {
    success
    message
    warning
    data {
      id
    }
  }
}
`
export const UPDATE_PRODCUT = gql`
  mutation UpdateProduct($productId: ID!, $input: ProductInput) {
    updateProduct(productId: $productId, input: $input) {
      success
      message
    }
  }
`;

// create product request
export const PRODUCT_REQUEST_ACTION = gql`
  mutation CreateProductRequest($input: ProductRequestInput) {
    createProductRequest(input: $input) {
      success
      message
    }
  }
`;

// upload product CSV
export const UPLOAD_CSV_ACTION = gql`
  mutation UploadCSV($doc: Upload!) {
    uploadCSV(doc: $doc) {
      message
      success
      data
      invalidData
      existingProducts
      errors
    }
  }
`;
