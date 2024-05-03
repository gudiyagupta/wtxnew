import { gql } from '@apollo/client'

export const ADD_NEW_FARM = gql`
  mutation InsertFarmDetails($sellerId: ID!, $input: FarmInput) {
    insertFarmDetails(sellerId: $sellerId, input: $input) {
      message
      success
    }
  }
`;