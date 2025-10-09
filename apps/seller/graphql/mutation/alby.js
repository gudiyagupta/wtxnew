import { gql } from "@apollo/client";

export const TOGGLE_AI = gql`
 mutation ToggleAIPromptManagement($toggle: Boolean!, $productId: String!) {
  toggleAIPromptManagement(toggle: $toggle, productId: $productId) {
    success
    message
  }
}
`;

export const ADD_PROMPT = gql`
  mutation AddPrompt($input: AddPromptInput!) {
    addPrompt(input: $input) {
      success
      message
      data {
        _id
        prompt
        response
        userId
        productId
        description
        createdAt
        updatedAt
      }
    }
  }
`;

export const DELETE_PROMPT = gql`
  mutation DeletePrompt($promptId: String!) {
    deletePrompt(promptId: $promptId) {
      success
      message
    }
  }
`;

export const GET_PROMPTS = gql`
  query Data($productId: String!) {
    getPromptsByProductId(productId: $productId) {
      success
      message
      data {
        _id
        prompt
        response
        userId
        productId
        description
        createdAt
        updatedAt
      }
    }
  }
`;