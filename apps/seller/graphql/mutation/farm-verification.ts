import { gql } from '@apollo/client';

export const APPLY_FOR_FARM_VERIFICATION = gql`
  mutation ApplyForFarmVerification($farmId: String!, $applicationInput: FarmApplicationInput) {
    applyForFarmVerification(farmId: $farmId, applicationInput: $applicationInput) {
      success
      message
    }
  }
`;

