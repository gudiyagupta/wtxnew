interface OrderStatusBadge {
    [key: string]: {
        name: string;
        orderCSS: string;
    };
}

export const isOwner = (role: string) => role === 'OWNER'
export const isEditor = (role: string) => role === 'EDITOR'
export const isViewer = (role: string) => role === 'VIEWER'

export const orderStatusBadge: OrderStatusBadge = {
    OPEN: { name: "Open", orderCSS: "badge bg-light-warning text-dark" },
    READY_FOR_PICKUP: { name: "Ready for Pick-up", orderCSS: "badge bg-gray-200 text-dark" },
    IN_TRANSIT: { name: "In-transit", orderCSS: "badge bg-gray-200 text-dark" },
    DELIVERED: { name: "Delivered", orderCSS: "badge bg-light-success text-dark" },
    RETURN_REQUESTED: { name: "Return Requested", orderCSS: "badge bg-light-info text-dark" },
    RETURN_ACCEPTED: { name: "Return Accepted", orderCSS: "badge bg-light-info text-dark" },
    RETURN_REJECTED: { name: "Return Rejected", orderCSS: "badge bg-light-info text-dark" },
    RETURNED: { name: "Returned", orderCSS: "badge bg-light-info text-dark" },
    CLOSED: { name: "Closed", orderCSS: "badge bg-light-danger text-dark" },
    CANCELLED: { name: "Cancelled", orderCSS: "badge bg-light-danger text-dark" }
}

export const orderPaymentBadge: OrderStatusBadge = {
    PENDING: { name: "Pending", orderCSS: "badge bg-light-warning text-dark" },
    SUCCEEDED: { name: "Success", orderCSS: "badge bg-light-success text-dark" },
    INITIATED: { name: "Initiated", orderCSS: "badge bg-light-info text-dark" },
    PROCESSING: { name: "Processing", orderCSS: "badge bg-light-info text-dark" },
    REFUND_PROCESSING: { name: "Refund Processing", orderCSS: "badge bg-light-info text-dark" },
    REFUNDED: { name: "Rfunded", orderCSS: "badge bg-light-info text-dark" },
    FAILED: { name: "Failed", orderCSS: "badge bg-light-danger text-dark" },
}

// INITIATED
// PENDING
// PROCESSING
// REFUND_PROCESSING
// REFUNDED
// SUCCEEDED
// FAILED