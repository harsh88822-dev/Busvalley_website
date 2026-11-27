import { useState, useEffect, useRef, useCallback } from "react";
import {
  clearBookingHoldTimer,
  getHoldRemainingSeconds,
  HOLD_ACTIVE_KEY,
} from "../helpers/bookingHoldTimer.js";

/**
 * Restores and ticks the checkout hold countdown from localStorage holdExpiry.
 */
export const useBookingHoldTimer = ({ onExpired } = {}) => {
  const [holdActive, setHoldActive] = useState(false);
  const [holdTimer, setHoldTimer] = useState(0);
  const timerRef = useRef(null);
  const onExpiredRef = useRef(onExpired);
  onExpiredRef.current = onExpired;

  const activateFromStorage = useCallback(() => {
    const remaining = getHoldRemainingSeconds();
    const flagged = localStorage.getItem(HOLD_ACTIVE_KEY) === "true";
    if (flagged && remaining > 0) {
      setHoldActive(true);
      setHoldTimer(remaining);
      return true;
    }
    setHoldActive(false);
    setHoldTimer(0);
    return false;
  }, []);

  const deactivate = useCallback(() => {
    setHoldActive(false);
    setHoldTimer(0);
    clearBookingHoldTimer();
  }, []);

  useEffect(() => {
    if (!holdActive) return;

    const tick = () => {
      const remaining = getHoldRemainingSeconds();
      setHoldTimer(remaining);

      if (remaining <= 0) {
        setHoldActive(false);
        clearBookingHoldTimer();
        onExpiredRef.current?.();
        return;
      }

      timerRef.current = setTimeout(tick, 1000);
    };

    tick();

    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      const remaining = getHoldRemainingSeconds();
      setHoldTimer(remaining);
      if (remaining <= 0) {
        setHoldActive(false);
        clearBookingHoldTimer();
        onExpiredRef.current?.();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [holdActive]);

  return {
    holdActive,
    holdTimer,
    setHoldActive,
    setHoldTimer,
    activateFromStorage,
    deactivate,
  };
};
