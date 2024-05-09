import { gql } from '@apollo/client';
export const GET_PAYMENT_DETAILS = gql`
query GetPaymentDetailsBySellerId($sellerId: String!, $page: Int!, $limit: Int) {
    getPaymentDetailsBySellerId(sellerId: $sellerId, page: $page, limit: $limit) {
      success
      message
      data {
        product {
          id
          coverImage
          productName
          stock
          unitPrice
          unitType
          createdAt
          status
          farmName
          productCategoryName
          productname
          quantity
          unit
          weight
          price
          name
          image
          total
        }
        payment {
          id
          amount
          buyerId
          createdAt
          currency
          paymentIntent
          paymentIntentId
          status
          updatedAt
          userId
          orderNumber
        }
        order {
          ordernumber
          buyername
          productname
          status
          amount
          createdAt
          id
          date
          totalAmount
          code
        }
        buyer {
          id
          name
          email
          mobileNumber
        }
      }
    }
  }
`