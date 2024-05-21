import { gql } from '@apollo/client';

export const CREATE_VEHICLE_MUTATION = gql`
mutation AddNewVehicle($input: AddNewVehicleInputs!) {
    addNewVehicle(input: $input) {
      message
      success
      errors
    }
  }
`;
