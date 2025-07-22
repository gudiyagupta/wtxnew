import { gql } from '@apollo/client';

export const GET_TUTORIAL_BY_ID = gql`
  query GetTutorialById($getTutorialByIdId: String!) {
    getTutorialById(id: $getTutorialByIdId) {
      data {
        title
        description
        attachments {
          id
          name
          type
          url
        }
        training_type
        isPublished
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
