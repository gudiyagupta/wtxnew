import {
  RESET_BUYER_DATA,
  RESET_CHOOSE_SHIPMENT_DATA,
  RESET_PACKAGE_DETAILS_DATA,
  RESET_SELECTED_SHIPMENT_DATA,
  SET_BUYER_DATA,
  SET_BUYER_SHIPMENT_DATA,
  SET_CARRIER_DATA,
  SET_CHOOSE_SHIPMENT_DATA,
  SET_PACKAGE_DETAILS_DATA,
  SET_AI_LOCAL_DATA,
  SET_PAYMENT_ID,
  SET_SELECTED_SHIPMENT_DATA,
  SET_SELECTED_TAB_INDEX,
  SET_AI_HISTORY_DATA,
} from './constant';

interface PackageDetails {
  unitPrice: number;
  additionalMeasures: string;
  numberOfPieces: number;
  quantity: number;
  quantityUnits: string;
  customsValue: number;
  countryOfManufacture: string;
  cIMarksAndNumbers: string;
  harmonizedCode: string;
  description: string;
  name: string;
  weight: number;
  partNumber: string;
  purpose: string;
  originCriterion: string;
  totalCustomsValue: number;
}
interface PackageDetailsState {
  packageDetailsData: { [uuid: string]: PackageDetails }; // Allow null
}

interface State {
  BuyerShipmentData: any[];
  CarrierData: any[];
  PaymentId: any;
  selectedTabIndex: any;
  chooseShipmentData: any;
  selectedShipmentData: any;
  buyerDetails: any;
  packageDetailsData: PackageDetailsState;
  AiQueryData:any;
  AiHistoryData:any
}

interface Action {
  type: string;
  payload: any[];
  source:any
}

const initialState: State = {
  BuyerShipmentData: [],
  CarrierData: [],
  AiQueryData:[],
  PaymentId: null,
  AiHistoryData:[],
  selectedTabIndex: '0',
  chooseShipmentData: null,
  selectedShipmentData: null,
  buyerDetails: null,
  packageDetailsData:  { packageDetailsData: {} },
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
        case SET_AI_LOCAL_DATA: {
        
          if (action?.source === 'AiQueries') {
            return {
              ...state,
              AiQueryData: [...state.AiQueryData,action.payload],
            };
          }
        
          if (action?.source === 'history') {
            return {
              ...state,
              AiQueryData: [...state.AiQueryData,...action.payload],
            };
          }};
        
    case SET_PAYMENT_ID:
      return {
        ...state,
        PaymentId: action.payload,
      };
    case SET_SELECTED_TAB_INDEX:
      return {
        ...state,
        selectedTabIndex: action.payload,
      };
    // store chose shipment data
    case SET_CHOOSE_SHIPMENT_DATA:
      return {
        ...state,
        chooseShipmentData: action?.payload,
      };
    // reset chose shipment data
    case RESET_CHOOSE_SHIPMENT_DATA:
      return {
        ...state,
        chooseShipmentData: null,
      };
    // store selected shipment data
    case SET_SELECTED_SHIPMENT_DATA:
      return {
        ...state,
        selectedShipmentData: action?.payload,
      };
    // reset selected shipment data
    case RESET_SELECTED_SHIPMENT_DATA:
      return {
        ...state,
        selectedShipmentData: null,
      };
    // store buyer data
    case SET_BUYER_DATA:
      return {
        ...state,
        buyerDetails: action?.payload,
      };
    // reset buyer data
    case RESET_BUYER_DATA:
      return {
        ...state,
        buyerDetails: null,
      };
    // store package details
    case SET_PACKAGE_DETAILS_DATA:
      const { uuid, values } = action?.payload as any;
      return {
        ...state,
        packageDetailsData: {
          ...state.packageDetailsData,
          [uuid]: values,
        },
      };
    // reset package details
    case RESET_PACKAGE_DETAILS_DATA:
      return {
        ...state,
        packageDetailsData: { packageDetailsData: {} },
      };
    default:
      return state;
  }
};

export default rootReducer;
