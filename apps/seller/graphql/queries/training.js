import { gql } from '@apollo/client';

export const GET_TRAINING_LIST = gql`
  query getTutorialDetails($filter: TutorialFilter) {
    getTutorialDetails(filter: $filter) {
      data {
        id
        title
        createdBy
        description
        attachments {
          id
          name
          type
          url
        }
        isPublished
        createdAt
        updatedAt
        platforms
        excerpt
        thumbnail {
          id
          name
          type
          url
        }
      }
      success
      message
    }
  }
`;
