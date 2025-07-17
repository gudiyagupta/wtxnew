// authorization
export const TRACK_AUTH_LOGIN = 'seller_auth_signIn';
export const TRACK_AUTH_SIGNUP = 'seller_auth_signUp';
export const TRACK_LOGOUT = 'seller_auth_logout';
export const TRACK_FORGOT_PASSWORD = 'seller_auth_forgotPassword';
export const TRACK_RESET_PASSWORD = 'seller_auth_resetPassword';
export const TRACK_VERIFY_OTP = 'seller_auth_verifyOtp';
export const TRACK_RESEND_OTP = 'seller_auth_resendOtp';
export const TRACK_ONBOARDED = 'seller_auth_onboarded';
// language
export const TRACK_PREFERRED_LANGUAGE = 'seller_preferred_language';
//Products
export const TRACK_PRODUCT_CREATE_CLICK =
  'seller_product_createProduct_clicked';
export const TRACK_PRODUCT_BULK_UPLOAD_CLICK =
  'seller_product_bulkUpload_clicked';
export const TRACK_PRODUCT_EDIT_PRODUCT_CLICK =
  'seller_product_editProduct_clicked';
export const TRACK_PRODUCT_SEARCH = 'seller_product_search';
export const TRACK_PRODUCT_FILTER = 'seller_product_filter';
export const TRACK_PRODUCT_CREATED = 'seller_product_created';
export const TRACK_PRODUCT_REQUEST_CUSTOM_PRODUCT =
  'seller_product_requestCustomProduct';
export const TRACK_PRODUCT_UPDATED = 'seller_product_updated';
export const TRACK_PRODUCT_DOWNLOAD_PRODUCTS_FARMS_CSV =
  'seller_product_downloadExistingProductsAndFarmsCsv'; // modified
export const TRACK_PRODUCT_DOWNLOAD_SAMPLE_CSV =
  'seller_product_bulkUploadDownloadSampleCsv';
export const TRACK_PRODUCT_BULK_UPLOAD_FILE_UPLOAD =
  'seller_product_bulkUploadCsvFileUploaded';
export const TRACK_PRODUCT_BULK_UPLOAD_VALIDATE_CSV =
  'seller_product_bulkUploadValidateCsvFile';
export const TRACK_PRODUCT_BULK_UPLOAD_CONFIRM =
  'seller_product_bulkUploadConfirm'; // can be removed
export const TRACK_PRODUCT_BULK_UPLOAD_DOWNLOAD_INVALID_PRODUCT_CSV =
  'seller_product_bulkUploadDownloadInvalidProductsCsv';

//Product Details
// export const PRODUCT_DETAILS_PUBLISHED =
//   'seller_product_detailsPublished_clicked';
// export const PRODUCT_DETAILS_UNPUBLISHED =
//   'seller_product_detailsUnpublished_clicked';
export const TRACK_PRODUCT_DETAILS_UPDATE_STATUS =
  'seller_product_details_updateStatus';
export const TRACK_PRODUCT_DETAILS_PRODUCT_DETAILS_TAB_VIEW =
  'seller_product_detailsProductDetailsTabView'; // modified
export const TRACK_PRODUCT_DETAILS_SELLER_DETAILS_TAB_VIEW =
  'seller_product_detailsSellerDetailsTabView'; // modified

// Order
export const TRACK_ORDER_SEARCH = 'seller_order_search';
export const TRACK_ORDER_FILTER = 'seller_order_filter';
export const TRACK_ORDER_READY_FOR_PICKUP_CLICKED =
  'seller_order_readyForPickup_clicked';
export const TRACK_ORDER_DETAILS_MESSAGE_CLICKED =
  'seller_order_detailsMessage_clicked';
export const TRACK_ORDER_DETAILS_VIEW_NFT_CARD_CLICKED =
  'seller_order_details_viewNFTCardClicked';
export const TRACK_ORDER_DETAILS_SHOW_QR_CLICKED =
  'seller_order_detailsShowQrForPickup_clicked';
export const TRACK_ORDER_DETAILS_ASSIGN_TRACKER_CLICKED =
  'seller_order_detailsAssignTrackers_clicked';
export const TRACK_ORDER_DETAILS_TRACKER_DETAILS_CLICKED =
  'seller_order_details_TrackersDetails_clicked';

// training
export const TRACK_TRAINING_SEARCH = 'seller_training_search';
export const TRACK_TRAINING_FILTER = 'seller_training_filter';

// RFQ events
export const TRACK_RFQ_OPEN_TAB_VIEW = 'seller_rfq_openTabView';
export const TRACK_RFQ_INVITED_TAB_VIEW = 'seller_rfq_invitedTabView';
export const TRACK_RFQ_ONGOING_TAB_VIEW = 'seller_rfq_ongoingTabView';
export const TRACK_RFQ_ACCEPTED_TAB_VIEW = 'seller_rfq_acceptedTabView';
export const TRACK_RFQ_REJECTED_TAB_VIEW = 'seller_rfq_rejectedTabView';

// Open RFQ
export const TRACK_OPEN_RFQ_SEARCH = 'seller_rfq_openRfqSearch';
export const TRACK_OPEN_RFQ_FILTER = 'seller_rfq_openRfqFilter';
export const TRACK_OPEN_RFQ_QUOTE_SUBMIT = 'seller_rfq_openRfqQuoteSubmit';

// invited RFQ
export const TRACK_INVITED_RFQ_SEARCH = 'seller_rfq_invitedRfqSearch';
export const TRACK_INVITED_RFQ_FILTER = 'seller_rfq_invitedRfqFilter';
export const TRACK_INVITED_RFQ_QUOTE_SUBMIT =
  'seller_rfq_invitedRfqQuoteSubmit';

// ongoing RFQ
export const TRACK_ONGOING_RFQ_SEARCH = 'seller_rfq_ongoingRfqSearch';
export const TRACK_ONGOING_RFQ_FILTER = 'seller_rfq_ongoingRfqFilter';
export const TRACK_ONGOING_RFQ_QUOTE_UPDATE =
  'seller_rfq_ongoingRfqUpdateQuote';

// accepted RFQ
export const TRACK_ACCEPTED_RFQ_SEARCH = 'seller_rfq_acceptedRfqSearch';
export const TRACK_ACCEPTED_RFQ_FILTER = 'seller_rfq_acceptedRfqFilter';
export const TRACK_ACCEPTED_RFQ_TRACKER_ORDER_CLICKED =
  'seller_rfq_acceptedRfqTrackerOrderClicked';
export const TRACK_ACCEPTED_RFQ_TRACKER_ORDER_PLACED =
  'seller_rfq_acceptedRfqTrackerOrderPlaced';
export const TRACK_ACCEPTED_RFQ_TRACKER_ORDER_DETAILS_VIEW =
  'seller_rfq_acceptedRfqTrackerOrderDetailsView';

// rejected RFQ
export const TRACK_REJECTED_RFQ_SEARCH = 'seller_rfq_rejectedRfqSearch';
export const TRACK_REJECTED_RFQ_FILTER = 'seller_rfq_rejectedRfqFilter';
export const TRACK_REJECTED_RFQ_QUOTE_DETAILS =
  'seller_rfq_rejectedRfqViewDetails';

// RFQ Download Events
// static const String rfqDownloadAttachment = 'seller_rfq_downloadAttachment';

// RFQ Tracker Events
// static const String rfqTrackerCostCalculated =
//     'seller_rfq_trackerCostCalculated';
