import React from "react";
import { QRCodeCanvas } from "qrcode.react";
import { formatCancelDate, formatTicketMoney } from "../../../services/passengerTicketsApi";
import ReturnLaterInvoicePanel from "../ReturnLaterInvoicePanel";
import {
  BookedOn,
  Bad,
  Brand,
  BrandName,
  BrandSub,
  City,
  Clock,
  Columns,
  Confirmed,
  Rescheduled,
  RescheduledFrom,
  Fact,
  Facts,
  Fine,
  Foot,
  FootText,
  FootTitle,
  Generated,
  KeepNote,
  Logo,
  Journey,
  Meta,
  Mid,
  MidDate,
  MidKind,
  MidRule,
  PathBus,
  Pin,
  Note,
  Ok,
  PaidLine,
  PanelTitle,
  Place,
  PlaceLabel,
  Policy,
  QrBlock,
  Route,
  SeatClass,
  Sheet,
  Station,
  SumCell,
  SumLabel,
  SumValue,
  Summary,
  Table,
  Thanks,
  TicketBox,
  TicketLabel,
  TicketNo,
  Title,
  TitleBlock,
  Top,
} from "./ETicketDocument.styles";

const text = (value, fallback = "—") => {
  const raw = value == null ? "" : String(value).trim();
  return raw || fallback;
};

const ETicketDocument = ({
  logo,
  siteName = "BusValley",
  bookingId,
  bookingDate,
  fromCity,
  fromStation,
  fromTime,
  toCity,
  toStation,
  toTime,
  journeyDate,
  journeyWeekday,
  routeLabel,
  tripNumber,
  busType,
  company,
  operator,
  facilities,
  seatClassLabel,
  passengerName,
  phone,
  email,
  supportPhone,
  supportEmail,
  paymentMethod,
  paymentStatus,
  totalAmount,
  taxAmount,
  discount,
  refundAmount,
  seatRows = [],
  seatSummary = {},
  currencyCode = "",
  verifyUrl,
  qrUrl,
  lang = "en",
  tripKind = "single",
  rescheduledFromTripId,
  rescheduledFromDate,
  returnLaterNote = "",
  returnLater = null,
  selectReturnHref = null,
  onSelectReturn,
  selectReturnLabel = "",
}) => {
  const fromTripId = Number(rescheduledFromTripId);
  const showRescheduled = Number.isFinite(fromTripId) && fromTripId > 0;
  const isRoundTrip = tripKind === "round";
  const tripKindLabel = isRoundTrip
    ? lang === "ar"
      ? "ذهاب وعودة"
      : "Round Trip"
    : lang === "ar"
      ? "تذكرة ذهاب"
      : "Single Ticket";

  const paidLabel =
    String(paymentStatus || "").toLowerCase() === "unpaid"
      ? lang === "ar"
        ? "غير مدفوع"
        : "Unpaid"
      : String(paymentStatus || "").toLowerCase() === "partial"
        ? lang === "ar"
          ? "جزئي"
          : "Partial"
        : lang === "ar"
          ? "مدفوع"
          : "Paid";

  const summary = seatSummary || {};
  const totalSeats = summary.total_seats ?? seatRows.length;
  const cancelledSeats =
    summary.cancelled_seats ??
    seatRows.filter((row) =>
      ["cancelled", "canceled"].includes(String(row?.status || "").toLowerCase())
    ).length;
  const activeSeats =
    summary.active_seats ?? Math.max(Number(totalSeats || 0) - Number(cancelledSeats || 0), 0);
  const totalPaid = summary.total_paid ?? totalAmount;
  const discountValue = Number(discount || 0);
  const refundValue = Number(refundAmount || 0);
  const taxValue = Number(taxAmount || 0);
  const journeyWhen = [journeyWeekday, journeyDate].filter(Boolean).join(", ");

  return (
    <Sheet className="eticket-sheet">
      <Top>
        <Brand>
          {logo ? <Logo src={logo} alt="" /> : null}
          <div>
            <BrandName>{siteName}</BrandName>
            <BrandSub>{lang === "ar" ? "سفر" : "Travel"}</BrandSub>
          </div>
        </Brand>
        <TitleBlock>
          <Title>{lang === "ar" ? "تذكرة إلكترونية" : "E-TICKET"}</Title>
          <Confirmed>
            <span aria-hidden="true">✓</span>
            {lang === "ar" ? "مؤكد" : "CONFIRMED"}
          </Confirmed>
          {showRescheduled ? (
            <>
              <Rescheduled>
                <span aria-hidden="true">↻</span>
                {lang === "ar" ? "تم التعديل" : "Rescheduled"}
              </Rescheduled>
              <RescheduledFrom>
                {lang === "ar" ? "من رحلة" : "From trip"} #{fromTripId}
                {rescheduledFromDate ? ` · ${rescheduledFromDate}` : ""}
              </RescheduledFrom>
            </>
          ) : null}
          <Thanks>
            {lang === "ar"
              ? `شكراً لاختياركم ${siteName}`
              : `Thank you for choosing ${siteName}`}
          </Thanks>
        </TitleBlock>
        <TicketBox>
          <TicketLabel>{lang === "ar" ? "رقم التذكرة" : "TICKET NUMBER"}</TicketLabel>
          <TicketNo>#{text(bookingId, "")}</TicketNo>
          <BookedOn>
            {lang === "ar" ? "تاريخ الحجز" : "Booking Date"}: {text(bookingDate)}
          </BookedOn>
        </TicketBox>
      </Top>

      <Route>
        <Journey>
          <Place>
            <PlaceLabel>{lang === "ar" ? "المغادرة" : "Departure"}</PlaceLabel>
            <City>
              <Pin aria-hidden="true" />
              <span>{text(fromCity)}</span>
            </City>
            <Station>{text(fromStation, "")}</Station>
            <Clock>{text(fromTime, "")}</Clock>
          </Place>
          <Mid>
            <MidRule aria-hidden="true">
              <PathBus>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z" />
                </svg>
              </PathBus>
            </MidRule>
            <MidDate>{text(journeyWhen, "")}</MidDate>
            <MidKind $round={isRoundTrip}>{tripKindLabel}</MidKind>
          </Mid>
          <Place $end>
            <PlaceLabel>{lang === "ar" ? "الوصول" : "Arrival"}</PlaceLabel>
            <City $end>
              <span>{text(toCity)}</span>
              <Pin aria-hidden="true" />
            </City>
            <Station>{text(toStation, "")}</Station>
            <Clock>{text(toTime, "")}</Clock>
          </Place>
        </Journey>
        <Meta>
          <dt>{lang === "ar" ? "المسار" : "Route"}</dt>
          <dd>{text(routeLabel)}</dd>
          <dt>{lang === "ar" ? "رقم الرحلة" : "Trip Number"}</dt>
          <dd>{text(tripNumber)}</dd>
          <dt>{lang === "ar" ? "نوع الحافلة" : "Bus Type"}</dt>
          <dd>{text(busType)}</dd>
          <dt>{lang === "ar" ? "الشركة" : "Company"}</dt>
          <dd>{text(company)}</dd>
          <dt>{lang === "ar" ? "المشغل" : "Operator"}</dt>
          <dd>{text(operator, siteName)}</dd>
          {facilities ? (
            <>
              <dt>{lang === "ar" ? "الخدمات" : "Facility"}</dt>
              <dd>{facilities}</dd>
            </>
          ) : null}
        </Meta>
      </Route>

      <Columns>
        <div>
          <PanelTitle>{lang === "ar" ? "تفاصيل الحجز" : "BOOKING DETAILS"}</PanelTitle>
          <Facts>
            <Fact>
              <span aria-hidden="true">🚌</span>
              <dt>{lang === "ar" ? "نوع التذكرة" : "Ticket Type"}</dt>
              <dd>{tripKindLabel}</dd>
            </Fact>
            <Fact>
              <span aria-hidden="true">👤</span>
              <dt>{lang === "ar" ? "اسم الراكب" : "Passenger Name"}</dt>
              <dd>{text(passengerName)}</dd>
            </Fact>
            <Fact>
              <span aria-hidden="true">📞</span>
              <dt>{lang === "ar" ? "الهاتف" : "Phone Number"}</dt>
              <dd>{text(phone)}</dd>
            </Fact>
            <Fact>
              <span aria-hidden="true">✉️</span>
              <dt>{lang === "ar" ? "البريد" : "Email"}</dt>
              <dd>{text(email)}</dd>
            </Fact>
            <Fact>
              <span aria-hidden="true">💳</span>
              <dt>{lang === "ar" ? "طريقة الدفع" : "Payment Method"}</dt>
              <dd>{text(paymentMethod)}</dd>
            </Fact>
            <Fact>
              <span aria-hidden="true">🛡️</span>
              <dt>{lang === "ar" ? "حالة الدفع" : "Payment Status"}</dt>
              <dd>
                <Ok>{paidLabel}</Ok>
              </dd>
            </Fact>
            <Fact>
              <span aria-hidden="true">💵</span>
              <dt>{lang === "ar" ? "المبلغ" : "Total Amount"}</dt>
              <dd>{formatTicketMoney(totalAmount, currencyCode)}</dd>
            </Fact>
            {discountValue > 0 ? (
              <Fact>
                <span aria-hidden="true">🏷️</span>
                <dt>{lang === "ar" ? "الخصم" : "Discount"}</dt>
                <dd>{formatTicketMoney(discountValue, currencyCode)}</dd>
              </Fact>
            ) : null}
            {taxValue > 0 ? (
              <Fact>
                <span aria-hidden="true">%</span>
                <dt>{lang === "ar" ? "الضريبة" : "Total Tax"}</dt>
                <dd>{formatTicketMoney(taxValue, currencyCode)}</dd>
              </Fact>
            ) : null}
            {refundValue > 0 ? (
              <Fact>
                <span aria-hidden="true">↩️</span>
                <dt>{lang === "ar" ? "الاسترداد" : "Refund Amount"}</dt>
                <dd>{formatTicketMoney(refundValue, currencyCode)}</dd>
              </Fact>
            ) : null}
          </Facts>
          {!returnLater && returnLaterNote ? (
            <Note>
              <strong>{returnLaterNote}</strong>
            </Note>
          ) : null}
          <Note>
            {lang === "ar"
              ? "يرجى الوصول إلى نقطة الركوب قبل 30 دقيقة على الأقل من المغادرة."
              : "Please arrive at the pick-up point at least 30 minutes before departure."}
          </Note>
        </div>

        <div>
          <PanelTitle>{lang === "ar" ? "المقاعد المحجوزة" : "BOOKED SEATS"}</PanelTitle>
          <Table>
            <thead>
              <tr>
                <th>{lang === "ar" ? "المقعد" : "Seat No."}</th>
                <th>{lang === "ar" ? "الحالة" : "Status"}</th>
                <th>{lang === "ar" ? "السعر" : "Price"}</th>
                <th>{lang === "ar" ? "الراكب" : "Passenger"}</th>
              </tr>
            </thead>
            <tbody>
              {seatRows.map((row, index) => {
                const status = String(row?.status || "").toLowerCase();
                const cancelled = status === "cancelled" || status === "canceled";
                const cancelledLabel = row?.cancelled_at
                  ? `${lang === "ar" ? "ملغى في" : "Cancelled on"} ${formatCancelDate(
                      row.cancelled_at,
                      lang
                    )}`
                  : lang === "ar"
                    ? "ملغى"
                    : "Cancelled";
                return (
                  <tr key={`${row?.seatnumber}-${index}`}>
                    <td>{row?.seatnumber ?? "—"}</td>
                    <td>
                      {cancelled ? (
                        <Bad>{cancelledLabel}</Bad>
                      ) : (
                        <Ok>{lang === "ar" ? "مؤكد" : "Confirmed"}</Ok>
                      )}
                    </td>
                    <td>{formatTicketMoney(row?.price, currencyCode)}</td>
                    <td>{cancelled ? "—" : text(row?.passenger || passengerName)}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          {seatClassLabel ? <SeatClass>{seatClassLabel}</SeatClass> : null}
        </div>
      </Columns>

      <Summary>
        <SumCell>
          <SumLabel>{lang === "ar" ? "إجمالي المقاعد" : "TOTAL SEATS"}</SumLabel>
          <SumValue>{totalSeats || 0}</SumValue>
        </SumCell>
        <SumCell>
          <SumLabel $color="#dc2626">
            {lang === "ar" ? "المقاعد الملغاة" : "CANCELLED SEATS"}
          </SumLabel>
          <SumValue $color="#dc2626">{cancelledSeats || 0}</SumValue>
        </SumCell>
        <SumCell>
          <SumLabel $color="#15803d">
            {lang === "ar" ? "المقاعد النشطة" : "ACTIVE SEATS"}
          </SumLabel>
          <SumValue $color="#15803d">{activeSeats || 0}</SumValue>
        </SumCell>
        <SumCell>
          <SumLabel>{lang === "ar" ? "المدفوع" : "TOTAL PAID"}</SumLabel>
          <SumValue>{formatTicketMoney(totalPaid, currencyCode)}</SumValue>
        </SumCell>
      </Summary>
      <PaidLine>
        <span>{lang === "ar" ? "المبلغ المدفوع" : "Paid amount"}</span>
        <strong>{formatTicketMoney(totalPaid, currencyCode)}</strong>
      </PaidLine>
      <Fine>
        {lang === "ar" ? "شامل جميع الضرائب" : "Inclusive of all taxes"}
      </Fine>
      <Fine>
        {lang === "ar"
          ? "* تتم معالجة الاسترداد حسب سياسة الإلغاء خلال 7–3 أيام عمل."
          : "* Refund will be processed as per our cancellation policy within 7–3 working days."}
      </Fine>

      {returnLater ? (
        <ReturnLaterInvoicePanel
          returnLater={returnLater}
          passengerName={passengerName}
          passengerMobile={phone}
          passengerEmail={email}
          selectReturnHref={selectReturnHref}
          onSelectReturn={onSelectReturn}
          selectReturnLabel={selectReturnLabel}
        />
      ) : null}

      <Foot>
        <QrBlock>
          {qrUrl ? (
            <img src={qrUrl} alt="" width={88} height={88} />
          ) : verifyUrl ? (
            <QRCodeCanvas value={verifyUrl} size={88} includeMargin={false} level="M" />
          ) : null}
          <div>
            {lang === "ar" ? "امسح الرمز للتحقق" : "Scan this QR code to verify your ticket details."}
          </div>
          <strong>
            {lang === "ar" ? "رقم التذكرة" : "Ticket Number"}: #{text(bookingId, "")}
          </strong>
        </QrBlock>
        <div>
          <FootTitle>{lang === "ar" ? "تحتاج مساعدة؟" : "NEED ASSISTANCE?"}</FootTitle>
          {supportPhone ? <FootText>☎ {supportPhone}</FootText> : null}
          {supportEmail ? <FootText>✉ {supportEmail}</FootText> : null}
        </div>
        <div>
          <FootTitle>{lang === "ar" ? "سياسة الإلغاء" : "CANCELLATION POLICY"}</FootTitle>
          <Policy>
            <li>
              {lang === "ar"
                ? "قبل 24 ساعة أو أكثر: استرداد 90%"
                : "Cancel 24 hours or more before departure: 90% refund"}
            </li>
            <li>
              {lang === "ar"
                ? "من 12 إلى 24 ساعة: استرداد 50%"
                : "Cancel 12 to 24 hours before departure: 50% refund"}
            </li>
            <li>
              {lang === "ar"
                ? "أقل من 12 ساعة: لا يوجد استرداد"
                : "Cancel less than 12 hours before departure: No refund"}
            </li>
          </Policy>
          <KeepNote>
            {lang === "ar"
              ? "يرجى الاحتفاظ بهذه التذكرة الإلكترونية أثناء الرحلة. أبلغ شركة الحافلات عن أي مشكلة."
              : "Please keep this e-ticket during the journey. Report any issues to the bus company."}
          </KeepNote>
        </div>
      </Foot>
      <Generated>
        {lang === "ar" ? `تم الإنشاء بواسطة ${siteName}` : `Generated by ${siteName}`}
      </Generated>
    </Sheet>
  );
};

export default ETicketDocument;
