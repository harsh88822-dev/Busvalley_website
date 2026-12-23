import React, { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import languageData from "../../../lib/lang.config.json";
import { QrImage, QrWrapper } from "./TicketQr.styles";

const ticketQrLabel = () => {
  let lang = "en";
  try {
    lang = localStorage.getItem("lang") || "en";
  } catch (error) {
    lang = "en";
  }
  return languageData?.ticket_qr_code?.[lang] || "Ticket QR code";
};

const pickString = (...values) => {
  for (const value of values) {
    if (value != null && String(value).trim() !== "") {
      return String(value).trim();
    }
  }
  return "";
};

const getQrPixelSize = () => {
  if (typeof window === "undefined") return 200;
  const width = window.innerWidth || 1024;
  if (width <= 480) return 160;
  if (width <= 768) return 180;
  return 200;
};

/**
 * Ticket QR — uses API `qr_url`, or generates from `verify_url`.
 * Placed above journey details; responsive 160–200px.
 */
const TicketQr = ({ ticket }) => {
  const [size, setSize] = useState(getQrPixelSize);

  useEffect(() => {
    const onResize = () => setSize(getQrPixelSize());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!ticket || typeof ticket !== "object") return null;

  const qrUrl = pickString(ticket.qr_url, ticket.qrUrl, ticket.qr);
  const verifyUrl = pickString(
    ticket.verify_url,
    ticket.verifyUrl,
    ticket.verification_url
  );

  if (!qrUrl && !verifyUrl) return null;

  return (
    <QrWrapper aria-label={ticketQrLabel()}>
      {qrUrl ? (
        <QrImage
          src={qrUrl}
          alt={ticketQrLabel()}
          width={size}
          height={size}
        />
      ) : (
        <QRCodeCanvas
          value={verifyUrl}
          size={size}
          includeMargin
          level="M"
        />
      )}
    </QrWrapper>
  );
};

export default TicketQr;
