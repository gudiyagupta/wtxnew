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

export const ASSIGN_VEHICLE_FOR_ORDER = gql`
  mutation AssignVehicleForOrder($input: AssignVehicleDriverInput!) {
    assignVehicleForOrder(input: $input) {
      errors
      message
      success
    }
  }
`;

export const ADD_NEW_DRIVER = gql`
mutation AddNewPpdDriver($input: DriverDataInput!) {
  addNewPpdDriver(input: $input) {
    errors
    message
    success
  }
}`