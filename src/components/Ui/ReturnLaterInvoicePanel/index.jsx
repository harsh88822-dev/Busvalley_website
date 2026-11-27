import React from "react";
import { formatReturnLaterMoney, moneyAmount } from "../../../helpers/returnLater.js";
import {
  Bi,
  Cta,
  CtaWrap,
  Grid,
  Label,
  Lede,
  Panel,
  Row,
  RowWide,
  Sep,
  Stat,
  StatCancel,
  Stats,
  StatTotal,
  Title,
  Value,
} from "./ReturnLaterInvoicePanel.styles";

const textOrDash = (value) => {
  const raw = value == null ? "" : String(value).trim();
  return raw || "—";
};

const bi = (en, ar) => (
  <Bi>
    <span lang="en" dir="ltr">
      {en}
    </span>
    <Sep aria-hidden="true"> / </Sep>
    <span lang="ar" dir="rtl">
      {ar}
    </span>
  </Bi>
);

/**
 * Prepaid return-amount invoice — mirrors admin
 * invoice/partials/return-later-invoice.blade.php field set.
 */
const ReturnLaterInvoicePanel = ({
  returnLater,
  passengerName = "",
  passengerMobile = "",
  passengerEmail = "",
  hidePrice = false,
  selectReturnHref = null,
  onSelectReturn,
  selectReturnLabel,
}) => {
  if (!returnLater || typeof returnLater !== "object") return null;

  const currency = String(returnLater.currency || "EGP");
  const returnFrom = textOrDash(returnLater.return_from);
  const returnTo = textOrDash(returnLater.return_to);
  const returnAmount = moneyAmount(returnLater.locked_return_fare);
  const outboundAmount = moneyAmount(returnLater.locked_outbound_fare);
  const rtDiscount = moneyAmount(returnLater.roundtrip_discount);
  let totalPaid = moneyAmount(returnLater.total_paid);
  if (totalPaid <= 0) {
    totalPaid = outboundAmount + returnAmount - rtDiscount;
  }
  const pending =
    String(returnLater.entitlement_status || "").toLowerCase() === "pending";
  const statusNode = pending ? (
    bi("Pending — date not selected yet", "قيد الانتظار — لم يُحدد التاريخ بعد")
  ) : (
    <>
      {textOrDash(returnLater.entitlement_status)}
      {returnLater.return_booking_id
        ? ` · #${returnLater.return_booking_id}`
        : ""}
    </>
  );

  const showCta = Boolean(selectReturnHref || onSelectReturn);

  return (
    <Panel aria-label="Return amount invoice">
      <Title>{bi("Return amount invoice", "فاتورة مبلغ العودة")}</Title>
      <Lede>
        {bi(
          "Prepaid return fare for the reverse journey. The return date is chosen later.",
          "أجرة العودة مدفوعة مسبقًا للرحلة العكسية. يتم اختيار تاريخ العودة لاحقًا."
        )}
      </Lede>

      <Grid>
        <Row>
          <Label>{bi("From", "من")}</Label>
          <Value dir="auto">{returnFrom}</Value>
        </Row>
        <Row>
          <Label>{bi("To", "إلى")}</Label>
          <Value dir="auto">{returnTo}</Value>
        </Row>
        {!hidePrice ? (
          <Row>
            <Label>{bi("Return amount", "مبلغ العودة")}</Label>
            <Value dir="ltr">
              {currency} {formatReturnLaterMoney(returnAmount)}
            </Value>
          </Row>
        ) : null}
        <Row>
          <Label>{bi("Customer name", "اسم العميل")}</Label>
          <Value>{textOrDash(passengerName)}</Value>
        </Row>
        <Row>
          <Label>{bi("Customer mobile", "جوال العميل")}</Label>
          <Value dir="ltr">{textOrDash(passengerMobile)}</Value>
        </Row>
        {passengerEmail ? (
          <Row>
            <Label>{bi("Customer email", "بريد العميل")}</Label>
            <Value dir="ltr">{passengerEmail}</Value>
          </Row>
        ) : null}
        <Row>
          <Label>{bi("Return selection valid until", "آخر موعد لتحديد العودة")}</Label>
          <Value dir="ltr">{textOrDash(returnLater.valid_until)}</Value>
        </Row>
        <RowWide>
          <Label>{bi("Return status", "حالة العودة")}</Label>
          <Value>{statusNode}</Value>
        </RowWide>
      </Grid>

      {!hidePrice ? (
        <Stats $cols={rtDiscount > 0 ? 4 : 3}>
          <Stat>
            <Label>{bi("Outbound fare", "أجرة الذهاب")}</Label>
            <Value dir="ltr">{formatReturnLaterMoney(outboundAmount)}</Value>
          </Stat>
          <Stat>
            <Label>{bi("Prepaid return", "أجرة العودة المدفوعة")}</Label>
            <Value dir="ltr">{formatReturnLaterMoney(returnAmount)}</Value>
          </Stat>
          {rtDiscount > 0 ? (
            <StatCancel>
              <Label>{bi("Round-trip discount", "خصم ذهاب وإياب")}</Label>
              <Value dir="ltr">-{formatReturnLaterMoney(rtDiscount)}</Value>
            </StatCancel>
          ) : null}
          <StatTotal>
            <Label>{bi("Total paid", "إجمالي المدفوع")}</Label>
            <Value dir="ltr">
              {currency} {formatReturnLaterMoney(totalPaid)}
            </Value>
          </StatTotal>
        </Stats>
      ) : null}

      {showCta ? (
        <CtaWrap>
          <Cta
            type="button"
            onClick={() => {
              if (typeof onSelectReturn === "function") {
                onSelectReturn();
                return;
              }
              if (selectReturnHref && typeof window !== "undefined") {
                window.location.assign(selectReturnHref);
              }
            }}
          >
            {selectReturnLabel || "Select return date / اختر تاريخ العودة"}
          </Cta>
        </CtaWrap>
      ) : null}
    </Panel>
  );
};

export default ReturnLaterInvoicePanel;
