import {
  SET_PPD_PAYMENT_ID,
  SET_PPD_CARRIER_DATA,
  SET_PPD_SHIPMENT_DATA,
  SET_PPD_DELIVERY_ADDRESS,
  SET_LOGISTIC_ID

} from './constant';

interface State {
  PpdShipmentData: any[];
  PpdCarrierData: any[];
  PpdPaymentId: any;
  PpdDeliveryAddress:any,
  logisticOrderId:any
}

interface Action {
  type: string;
  payload: any[];
}

const initialState: State = {
  PpdShipmentData: [],
  PpdCarrierData: [],
  PpdPaymentId: null,
  PpdDeliveryAddress:null,
  logisticOrderId:null,
};

const rootReducer = (state: State = initialState, action: Action): State => {
  switch (action.type) {
    case SET_PPD_SHIPMENT_DATA:
      return {
        ...state,
        PpdShipmentData: action.payload,
      };

    case SET_PPD_CARRIER_DATA:
      return {
        ...state,
        PpdCarrierData: action.payload,
      };
    case SET_PPD_PAYMENT_ID:
      return {
        ...state,
        PpdPaymentId: action.payload,
      };
      case SET_LOGISTIC_ID:
        return {
          ...state,
          logisticOrderId: action.payload,
        };
      case SET_PPD_DELIVERY_ADDRESS:
        return {
          ...state,
          PpdDeliveryAddress: action.payload,
        };

    default:
      return state;
  }
};

export default rootReducer;
