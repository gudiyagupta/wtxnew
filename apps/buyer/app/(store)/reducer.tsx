import {
  SET_BUYER_SHIPMENT_DATA,
  SET_CARRIER_DATA,
  SET_PAYMENT_ID,
} from './constant';

interface State {
  BuyerShipmentData: any[];
  CarrierData: any[];
  PaymentId: any;
}

interface Action {
  type: string;
  payload: any[];
}

const initialState: State = {
  BuyerShipmentData: [],
  CarrierData: [],
  PaymentId: null,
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

    default:
      return state;
  }
};

export default rootReducer;
