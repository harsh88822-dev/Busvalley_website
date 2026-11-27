import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import styled from "styled-components";
import languageData from "../../../lib/lang.config.json";
import { getLangLabel } from "../../../helpers/langLabel";
import {
  canWalletPay,
  isWalletFrozen,
} from "../../../helpers/walletPayMethod";
import { fetchWalletBalance } from "../../../services/passengerWalletApi";
import { useRTLContext } from "../../RTLProvider";

const Card = styled.div`
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  border-radius: 12px;
  background: #fff;
  padding: 16px 18px;
  margin-bottom: 16px;
  direction: ${(p) => (p.$rtl ? "rtl" : "ltr")};
  text-align: ${(p) => (p.$rtl ? "right" : "left")};
`;

const Title = styled.div`
  font-size: 0.95rem;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 6px;
`;

const BalanceRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
`;

const Amount = styled.div`
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.02em;
  unicode-bidi: isolate;
  direction: ltr;
`;

const Status = styled.span`
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  background: ${(p) => (p.$frozen ? "#fee2e2" : "#dcfce7")};
  color: ${(p) => (p.$frozen ? "#991b1b" : "#166534")};
`;

const Hint = styled.div`
  margin-top: 8px;
  font-size: 12px;
  color: #64748b;
`;

/**
 * Checkout sidebar wallet balance for logged-in passengers.
 */
const CheckoutWalletCard = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const lang = webSettingData?.language || "en";
  const token = localStorage.getItem("token") || "";

  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  const currency = useMemo(
    () =>
      getLangLabel(
        languageData?.currency_code_display,
        lang,
        webSettingData?.currency_code || "EGP"
      ),
    [lang, webSettingData?.currency_code]
  );

  const t = (key, fallback) =>
    getLangLabel(languageData?.[key], lang, fallback);

  useEffect(() => {
    if (!token) {
      setBalance(null);
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    fetchWalletBalance(0, token)
      .then((data) => {
        if (!cancelled) setBalance(data);
      })
      .catch(() => {
        if (!cancelled) setBalance(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!token) return null;

  const frozen = isWalletFrozen(balance) || !canWalletPay(balance);
  const amount = Number(balance?.balance);
  const displayAmount = Number.isFinite(amount)
    ? amount.toFixed(2)
    : loading
      ? "…"
      : "0.00";

  return (
    <Card $rtl={isRTL}>
      <Title>
        {t("checkout_sidebar_wallet_title", "BusValley Wallet")}
      </Title>
      <BalanceRow>
        <Amount>
          {displayAmount} {currency}
        </Amount>
        {!loading && balance && (
          <Status $frozen={frozen}>
            {frozen
              ? t("wallet_status_frozen", "Frozen")
              : t("wallet_status_active", "Active")}
          </Status>
        )}
      </BalanceRow>
      {frozen && (
        <Hint>
          {t(
            "wallet_checkout_frozen",
            "Wallet is frozen and cannot be used for payment."
          )}
        </Hint>
      )}
      {!loading && !balance && (
        <Hint>
          {t(
            "wallet_checkout_balance_unavailable",
            "Could not load wallet balance. Try again or use card."
          )}
        </Hint>
      )}
    </Card>
  );
};

export default CheckoutWalletCard;
