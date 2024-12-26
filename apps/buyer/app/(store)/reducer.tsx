import {
  SET_BUYER_SHIPMENT_DATA,
  SET_CARRIER_DATA,
  SET_CHOOSE_SHIPMENT_DATA,
  SET_PAYMENT_ID,
  SET_SELECTED_TAB_INDEX, 
} from './constant';

interface State {
  BuyerShipmentData: any[];
  CarrierData: any[];
  PaymentId: any;
  selectedTabIndex: any,
  chooseShipmentData: any
}

interface Action {
  type: string;
  payload: any[];
}

const initialState: State = {
  BuyerShipmentData: [],
  CarrierData: [],
  PaymentId: null,
  selectedTabIndex: '0', 
  chooseShipmentData: null
};

const rootReducer = (state: State = initialState, action: Action): State => {
  switch (action.type) {
    case SET_BUYER_SHIPMENT_DATA:
      return {
        ...state,
        BuyerShipmentData: action.payload,
      };

    case SET_CARRIER_DATA:
      return {
        ...state,
        CarrierData: action.payload,
      };
    case SET_PAYMENT_ID:
      return {
        ...state,
        PaymentId: action.payload,
      };
      case SET_SELECTED_TAB_INDEX: 
      return {
        ...state,
        selectedTabIndex: action.payload
      }
      case SET_CHOOSE_SHIPMENT_DATA:
        return {
          ...state,
          chooseShipmentData: action?.payload,
        };
    default:
      return state;
  }
};

export default rootReducer;
