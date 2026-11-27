import { useEffect, useState } from "react";
import { Route, useHistory } from "react-router-dom";
import Skeleton from "../../../bootstrap/Skeleton";
import { logoutUser } from "../../../services/pushNotifications";

const readStoredToken = () => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("token");
  return raw && String(raw).trim() ? String(raw).trim() : null;
};

/** Validate JWT expiry when possible; allow opaque tokens (matches header behaviour). */
const isTokenValid = (rawToken) => {
  if (!rawToken) return false;

  const parts = rawToken.split(".");
  if (parts.length !== 3) {
    return true;
  }

  try {
    const payload = JSON.parse(atob(parts[1]));
    const currentTime = Date.now() / 1000;
    if (payload.exp && payload.exp < currentTime) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
};

const PrivateRoute = ({ children, ...rest }) => {
  const history = useHistory();
  const [allowed, setAllowed] = useState(() => isTokenValid(readStoredToken()));

  useEffect(() => {
    const raw = readStoredToken();
    if (!isTokenValid(raw)) {
      logoutUser().finally(() => {
        setAllowed(false);
        history.replace("/login");
      });
      return;
    }
    setAllowed(true);
  }, [history]);

  if (!allowed) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "40vh",
        }}
      >
        <Skeleton width="80px" height="80px" borderRadius="12px" />
      </div>
    );
  }

  return <Route {...rest} render={() => children} />;
};

export default PrivateRoute;
