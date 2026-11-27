import React, { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import { getLangLabel } from "../../../helpers/langLabel";
import {
  fetchRegistrationBonusPromo,
  formatBonusAmount,
  getGuestBookingContact,
  isGuestUser,
} from "../../../helpers/registrationBonusPromo";
import {
  PromoActions,
  PromoBanner,
  PromoCopy,
  PromoCta,
  PromoDismiss,
  PromoSubtitle,
  PromoTitle,
} from "./RegistrationBonusPromo.styles";

const DISMISS_KEY = "bv_registration_bonus_promo_dismissed";

/**
 * Post-booking CTA for guests when wallet new-user bonus is active.
 * Does not hide or block the ticket.
 */
const RegistrationBonusPromo = ({ ticketData }) => {
  const history = useHistory();
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const label = (key, fallback = "") =>
    getLangLabel(languageData?.[key], lang, fallback);

  const accent = webSettingData?.buttoncolor || "#2563eb";
  const accentSoft = `${accent}18`;
  const accentBorder = `${accent}40`;
  const btnText = webSettingData?.buttontextcolor || "#ffffff";
  const siteCurrency =
    webSettingData?.currency_code ||
    webSettingData?.currency_symbol ||
    "";

  const [promo, setPromo] = useState(null);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!isGuestUser()) {
      setPromo({ active: false });
      return undefined;
    }

    let cancelled = false;
    fetchRegistrationBonusPromo(0, { currencyHint: siteCurrency }).then(
      (result) => {
        if (!cancelled) setPromo(result);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [siteCurrency]);

  if (dismissed || !promo?.active || !isGuestUser()) {
    return null;
  }

  // Display exact Wallet Settings amount (not a fixed 100).
  const amountLabel = formatBonusAmount(
    promo.amount,
    promo.currency || siteCurrency,
    lang
  );
  const title = label(
    "guest_registration_bonus_title",
    `Complete registration to earn ${amountLabel} in your wallet.`
  ).replace(/\{amount\}/g, amountLabel);
  const subtitle = label(
    "guest_registration_bonus_subtitle",
    "Create an account with the same mobile or email used for this booking to claim your bonus and find this ticket under My Tickets."
  );
  const cta = label("guest_registration_bonus_cta", "Create account");
  const dismissLabel = label("guest_registration_bonus_dismiss", "Maybe later");

  const handleRegister = () => {
    const contact = getGuestBookingContact(ticketData);
    history.push({
      pathname: "/signup",
      state: {
        fromGuestBooking: true,
        email: contact.email,
        mobile: contact.mobile,
        firstName: contact.firstName,
        lastName: contact.lastName,
        bookingId: contact.bookingId,
        registrationBonusAmount: promo.amount,
        registrationBonusCurrency: promo.currency,
      },
    });
  };

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setDismissed(true);
  };

  return (
    <PromoBanner $accentSoft={accentSoft} $accentBorder={accentBorder}>
      <PromoCopy>
        <PromoTitle>{title}</PromoTitle>
        <PromoSubtitle>{subtitle}</PromoSubtitle>
      </PromoCopy>
      <PromoActions>
        <PromoCta
          type="button"
          onClick={handleRegister}
          $bg={accent}
          $textColor={btnText}
        >
          {cta}
        </PromoCta>
        <PromoDismiss type="button" onClick={handleDismiss}>
          {dismissLabel}
        </PromoDismiss>
      </PromoActions>
    </PromoBanner>
  );
};

export default RegistrationBonusPromo;
