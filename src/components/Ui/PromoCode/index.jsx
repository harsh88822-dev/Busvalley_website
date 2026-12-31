import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import TextField from "../../../bootstrap/TextField";
import languageData from "../../../lib/lang.config.json";
import { normalizeDiscountRecord } from "../../../helpers/checkoutDiscount.js";
import {
  discountRecordFromOffer,
  enrichDiscountFromOffersCatalog,
  fetchOfferByCode,
  isOfferAllowedForSubtrip,
} from "../../../helpers/offerLookup.js";
import {
  offerMeetsMinimumPassengers,
  offerMinimumPassengers,
} from "../../../helpers/checkoutDiscount.js";
import {
  Apply,
  ApplyButton,
  ApplyHeader,
  ApplySubHeader,
  ApplyWrapper,
  Container,
  CouponNotice,
} from "./PromoCode.styles";

const COUPON_MESSAGES = {
  success: {
    en: "Discount applied",
    ar: "تم تطبيق الخصم",
  },
  error: {
    en: "coupon not valid",
    ar: "كود الخصم غير صالح",
  },
};

const getCouponMessage = (type, lang = "en") => {
  const key = type === "success" ? "coupon_applied_success" : "coupon_invalid_error";
  const fallback = COUPON_MESSAGES[type][lang === "ar" ? "ar" : "en"];
  return languageData?.[key]?.[lang] || fallback;
};

const PromoCode = ({ setDiscountValue }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const [promoCode, setPromoCode] = useState("");
  const [journeyDate, setJourneyDate] = useState(null);
  const [journeyInfo, setJourneyInfo] = useState(null);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [notice, setNotice] = useState(null);
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    setJourneyDate(JSON.parse(localStorage.getItem("searchInfo")));
    setJourneyInfo(JSON.parse(localStorage.getItem("journeyInfo")));
    setBookingInfo(JSON.parse(localStorage.getItem("bookingInfo")));
  }, []);

  const showCouponNotice = (type) => {
    const message = getCouponMessage(type, lang);
    setNotice({ type, message });
    if (type === "success") {
      toast.success(message);
    } else {
      toast.error(message);
    }
  };

  const persistDiscount = (stored, subtripId) => {
    setDiscountValue(stored);
    localStorage.setItem("discount", JSON.stringify(stored));
    localStorage.setItem("subtripId", JSON.stringify(subtripId));
    window.dispatchEvent(new Event("discountUpdated"));
    showCouponNotice("success");
  };

  const applyCouponResult = async (result, subtripId, code) => {
    // Always persist a normalized coupon so payment-process gets discount + offerer.
    // Merge offer catalog caps/mins so UI payable matches server fare calculation.
    let normalized =
      normalizeDiscountRecord(result, code) ||
      normalizeDiscountRecord(
        {
          ...(result || {}),
          discount: result?.discount ?? result?.data?.discount,
          discount_type: result?.discount_type ?? result?.data?.discount_type,
          offerer: code,
          source: "coupon",
        },
        code
      );

    if (!normalized) {
      showCouponNotice("error");
      return;
    }

    const enriched = await enrichDiscountFromOffersCatalog(normalized, {
      journeyDate: journeyDate?.journeydate,
      subtripId,
    });
    if (enriched === null) {
      showCouponNotice("error");
      return;
    }
    if (enriched) normalized = enriched;

    const scopedIds = normalized.allowedSubtripIds?.length
      ? normalized.allowedSubtripIds
      : subtripId != null && String(subtripId).trim() !== ""
        ? [String(subtripId)]
        : [];

    if (
      scopedIds.length &&
      subtripId != null &&
      !scopedIds.map(String).includes(String(subtripId))
    ) {
      showCouponNotice("error");
      return;
    }

    persistDiscount(
      {
        ...normalized,
        offerer: normalized.offerer || String(code || "").trim() || "0",
        source: normalized.source || "coupon",
        ...(scopedIds.length ? { allowedSubtripIds: scopedIds } : {}),
      },
      subtripId
    );
  };

  const tryApplyOffer = async (code, subtripId, date) => {
    const offer = await fetchOfferByCode(code, { journeyDate: date });
    if (!offer) return false;
    if (!isOfferAllowedForSubtrip(offer, subtripId)) return false;
    const record = discountRecordFromOffer(offer, code);
    if (!record) return false;
    const seatCount = bookingInfo?.totalseat || bookingInfo?.departure?.totalseat;
    const seatnumbers = bookingInfo?.seatnumbers || bookingInfo?.departure?.seatnumbers;
    if (
      (seatCount || seatnumbers) &&
      !offerMeetsMinimumPassengers(record, seatCount, seatnumbers)
    ) {
      const minimum = offerMinimumPassengers(record);
      const message =
        lang === "ar"
          ? `هذا العرض يتطلب ${minimum} ركاب على الأقل.`
          : `This offer requires at least ${minimum} passengers.`;
      setNotice({ type: "error", message });
      toast.error(message);
      return false;
    }
    persistDiscount(record, subtripId);
    return true;
  };

  const validateCoupon = async (code, subtripId, date) => {
    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/coupons/validation/${code}/${subtripId}/${date}`
    );
    return response.json();
  };

  const handleChange = (e) => {
    setPromoCode(e.target.value);
    if (notice) setNotice(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!promoCode?.trim()) return;

    setIsApplying(true);
    setNotice(null);

    try {
      const code = promoCode.trim();

      if (journeyInfo?.subtripId) {
        const returnResult = await validateCoupon(
          code,
          journeyInfo.subtripId,
          journeyDate?.returnDate
        );

        if (returnResult?.status === "success") {
          await applyCouponResult(returnResult, journeyInfo.subtripId, code);
          return;
        }

        const departureResult = await validateCoupon(
          code,
          bookingInfo?.subtripId,
          journeyDate?.journeydate
        );

        if (departureResult?.status === "success") {
          await applyCouponResult(departureResult, bookingInfo?.subtripId, code);
          return;
        }

        const appliedOffer =
          (await tryApplyOffer(
            code,
            journeyInfo.subtripId,
            journeyDate?.returnDate || journeyDate?.journeydate
          )) ||
          (await tryApplyOffer(
            code,
            bookingInfo?.subtripId,
            journeyDate?.journeydate
          ));
        if (!appliedOffer) showCouponNotice("error");
        return;
      }

      const result = await validateCoupon(
        code,
        bookingInfo?.subtripId,
        journeyDate?.journeydate
      );

      if (result?.status === "success") {
        await applyCouponResult(result, bookingInfo?.subtripId, code);
      } else {
        const appliedOffer = await tryApplyOffer(
          code,
          bookingInfo?.subtripId,
          journeyDate?.journeydate
        );
        if (!appliedOffer) showCouponNotice("error");
      }
    } catch (error) {
      showCouponNotice("error");
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <Container>
      <Apply>
        <ApplyHeader>
          {languageData?.side_bar_dicount_title[webSettingData?.language]}
        </ApplyHeader>
        <ApplySubHeader>
          {languageData?.side_bar_dicount_sub_title[webSettingData?.language]}
        </ApplySubHeader>
        <form onSubmit={handleSubmit}>
          <ApplyWrapper>
            <TextField
              id="promo_code"
              value={promoCode}
              type="text"
              onChange={handleChange}
              placeholder={
                languageData?.side_bar_promo_code_text[webSettingData?.language]
              }
            />
            <ApplyButton
              type="submit"
              disabled={isApplying}
              btnbgcolor={webSettingData?.buttoncolor}
              btnbghvcolor={webSettingData?.buttoncolorhover}
              btntextcolor={webSettingData?.buttontextcolor}
            >
              {languageData?.side_bar_promo_code_btn[webSettingData?.language]}
            </ApplyButton>
          </ApplyWrapper>
          {notice && (
            <CouponNotice $variant={notice.type} role="status" aria-live="polite">
              {notice.message}
            </CouponNotice>
          )}
        </form>
      </Apply>
    </Container>
  );
};

export default PromoCode;
