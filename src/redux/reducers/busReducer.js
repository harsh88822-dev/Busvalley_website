const getInitialLanguage = () => {
  if (typeof window !== "undefined" && localStorage.getItem("lang")) {
    return localStorage.getItem("lang");
  }
  return "en";
};

const initialState = {
  webSettingData: {
    language: getInitialLanguage(),
  },
  busLists: [],
  searchInfoStore: null,
  error: null,
};

const busReducer = (state = initialState, action) => {
  switch (action.type) {
    case "ADD_BUS_NAME": {
      const busLists = Array.isArray(action.payload) ? action.payload : [];
      return {
        ...state,
        busLists,
        error: busLists.length > 0 ? null : state.error,
      };
    }
    case "ADD_ERROR": {
      const newState = {
        ...state,
        error: action.payload || null,
      };
      return newState;
    }
    case "SEARCH_INFO-STORE": {
      const newState = {
        ...state,
        searchInfoStore: action.payload,
      };
      return newState;
    }
    case "TRICKET_TRACKING": {
      const newState = {
        ...state,
        ticketTracking: action.payload,
      };
      return newState;
    }
    case "WEB-SETTING": {
      // Always preserve language from localStorage unless explicitly set
      const lang =
        action.payload && action.payload.language
          ? action.payload.language
          : getInitialLanguage();
      const newState = {
        ...state,
        webSettingData: {
          ...action.payload,
          language: lang,
        },
      };
      return newState;
    }
    case "CONTACT-INFO": {
      const newState = {
        ...state,
        contactInfoData: action.payload,
      };
      return newState;
    }
    case "LANGUAGE": {
      const newState = {
        ...state,
        languageData: action.payload,
      };
      return newState;
    }
    case "APP-DATA-ACTION": {
      const newState = {
        ...state,
        appDataAction: action.payload,
      };
      return newState;
    }
    case "GET-REVEIW": {
      const newState = {
        ...state,
        reveiws: action.payload,
      };
      return newState;
    }

    case "REGULAR-BOOKING-INFORMATION": {
      const newState = {
        ...state,
        regularBookingInformation: action.payload,
      };
      return newState;
    }

    case "UPDATE-FARE-SUMMERY": {
      const newState = {
        ...state,
        fareSummery: action.payload,
      };
      return newState;
    }

    default: {
      return state;
    }
  }
};

export default busReducer;
