import { gql } from '@apollo/client';

export const DELETE_PPD_SERVICE = gql`
  mutation DeletePpdService($deletePpdServiceId: ID!) {
    deletePpdService(id: $deletePpdServiceId) {
      success
      message
      errors
      item {
        id
        ppdId
        title
        shortDescription
        detailedDescription
        slug
        publicUrl
        status
        isDeleted
        deletedAt
        useCases {
          id
          serviceId
          ppdId
          title
          productTypes
          orderSizeRange
          marketGeography
          description
          displayOrder
          createdAt
          updatedAt
        }
        serviceMedia {
          id
          url
          name
          type
          size
          mimeType
          thumbnailUrl
          durationSeconds
          displayOrder
          uploadedAt
        }
        complianceDocuments {
          id
          url
          name
          type
          size
          mimeType
          thumbnailUrl
          durationSeconds
          displayOrder
          uploadedAt
        }
        createdAt
        updatedAt
      }
    }
  }
`;

export const UPDATE_PPD_SERVICE = gql`
  mutation UpdatePpdService($input: UpdatePpdServiceInput!) {
    updatePpdService(input: $input) {
      success
      message
      errors
    }
  }
`;

export const TOGGLE_PPD_SERVICE_STATUS = gql`
  mutation TogglePpdServiceStatus($togglePpdServiceStatusId: ID!, $status: PpdServiceStatus!) {
    togglePpdServiceStatus(id: $togglePpdServiceStatusId, status: $status) {
      success
      message
      errors
      item {
        id
        ppdId
        title
        shortDescription
        detailedDescription
        slug
        publicUrl
        status
        isDeleted
        deletedAt
        useCases {
          id
          serviceId
          ppdId
          title
          productTypes
          orderSizeRange
          marketGeography
          description
          displayOrder
          createdAt
          updatedAt
        }
        serviceMedia {
          id
          url
          name
          type
          size
          mimeType
          thumbnailUrl
          durationSeconds
          displayOrder
          uploadedAt
        }
        complianceDocuments {
          id
          url
          name
          type
          size
          mimeType
          thumbnailUrl
          durationSeconds
          displayOrder
          uploadedAt
        }
        createdAt
        updatedAt
      }
    }
  }
`;
