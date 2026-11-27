/**
 * Redux actions for bus booking app.
 * Covers: app/config, web settings, language, contact, search, booking, fare, reviews, ticket tracking.
 */

export const addBusName = (payload) => {
  return {
    type: "ADD_BUS_NAME",
    payload,
  };
};

export const addError = (payload) => {
  return {
    type: "ADD_ERROR",
    payload,
  };
};

/** Clear stale triplist error so a new search can render results. */
export const clearBusSearchError = () => addError(null);

export const SearchInfoStore = (payload) => {
  return {
    type: "SEARCH_INFO-STORE",
    payload,
  };
};

export const ticketTracking = (payload) => {
  return {
    type: "TRICKET_TRACKING",
    payload,
  };
};

export const webSetting = (payload) => {
  const lang =
    payload && payload.language
      ? payload.language
      : typeof window !== "undefined" && localStorage.getItem("lang")
      ? localStorage.getItem("lang")
      : "en";
  return {
    type: "WEB-SETTING",
    payload: {
      ...payload,
      language: lang,
    },
  };
};

export const contactInfo = (payload) => {
  return {
    type: "CONTACT-INFO",
    payload,
  };
};

export const language = (payload) => {
  return {
    type: "LANGUAGE",
    payload,
  };
};

export const appDataAction = (payload) => {
  return {
    type: "APP-DATA-ACTION",
    payload,
  };
};
export const getReveiw = (payload) => {
  return {
    type: "GET-REVEIW",
    payload,
  };
};

export const regularBookingInformation = (payload) => {
  return {
    type: "REGULAR-BOOKING-INFORMATION",
    payload,
  };
};

export const updateFareSummery = (payload) => {
  return {
    type: "UPDATE-FARE-SUMMERY",
    payload,
  };
};
