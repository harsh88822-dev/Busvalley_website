import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import languageData from "../lib/lang.config.json";
import {
  confirmTicketEdit,
  fetchEditOptions,
  fetchEditTripDetail,
  fetchEditTrips,
  initTicketEditPayment,
  previewTicketEdit,
} from "../services/ticketEditApi";

const useEditClient = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const language = webSettingData?.language || "en";
  const [token, setToken] = useState("");

  useEffect(() => {
    setToken(localStorage.getItem("token") || "");
  }, []);

  return { token, language };
};

export function useEditOptions(bookingId) {
  const { token, language } = useEditClient();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId || !token) return undefined;
    let cancel = false;
    setLoading(true);
    fetchEditOptions({ bookingId, token, language })
      .then((next) => {
        if (!cancel) {
          setData(next);
          setError(null);
        }
      })
      .catch((nextError) => {
        if (!cancel) setError(nextError);
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, [bookingId, token, language]);

  return { data, error, loading };
}

export function useEditPreview() {
  const { token, language } = useEditClient();
  const [pending, setPending] = useState(false);

  const run = async (selection) => {
    setPending(true);
    try {
      return await previewTicketEdit({ selection, token, language });
    } finally {
      setPending(false);
    }
  };

  return { pending, run, confirm: (selection, quote) => confirmTicketEdit({ selection, quote, token, language }), trips: (bookingId, journeyDate) => fetchEditTrips({ bookingId, journeyDate, token, language }), detail: (args) => fetchEditTripDetail({ ...args, token, language }), pay: (selection) => initTicketEditPayment({ selection, token, language }), labels: languageData };
}
