import styled, { createGlobalStyle, keyframes } from "styled-components";

export const TicketPrintStyle = createGlobalStyle`
  @media print {
    @page {
      size: A4 portrait;
      margin: 8mm;
    }

    html.ticket-printing,
    html.ticket-printing body {
      background: #fff !important;
      height: auto !important;
      overflow: visible !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    html.ticket-printing body * {
      visibility: hidden !important;
      overflow: visible !important;
      max-height: none !important;
    }

    html.ticket-printing #download,
    html.ticket-printing #download * {
      visibility: visible !important;
    }

    html.ticket-printing #download {
      position: absolute !important;
      left: 0 !important;
      top: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      box-shadow: none !important;
      background: #fff !important;
    }
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const InnerBody = styled.div`
  max-width: 820px;
  margin: 30px auto;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 16px 48px rgba(15, 23, 42, 0.1);
  overflow: hidden;
  animation: ${fadeIn} 0.4s ease-out;
  border: 1px solid #e2e8f0;
  width: 100%;

  ${(props) =>
    props.maxWidth &&
    `max-width: 100%;
     background: #ffffff;
     padding: 0px;
     box-shadow: none;
     border-radius: 16px;
     border: none;
    `}

  @media (max-width: 768px) {
    margin: 12px auto 20px;
    border-radius: 14px;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
  }

  @media (max-width: 480px) {
    margin: 8px auto 16px;
    border-radius: 12px;
  }
`;

export const TicketPageShell = styled.div`
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  padding: 0 12px 24px;
  box-sizing: border-box;
  background: #f1f5f9;

  @media (min-width: 769px) {
    padding: 0 16px 32px;
    background: transparent;
  }
`;

export const TicketCanvas = styled.div`
  background: #ffffff;
  overflow: visible;
`;

export const TicketHeaderWrapper = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: start;
  gap: 20px;
  padding: 28px 32px 20px;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
  border-bottom: 2px dashed #cbd5e1;
  position: relative;

  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: 52px 1fr;
    grid-template-areas:
      "logo main"
      "logo date";
    gap: 8px 12px;
    padding: 16px;
    text-align: left;
    align-items: start;
  }
`;

export const HeaderCenter = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
  width: 100%;

  @media (max-width: 768px) {
    grid-area: main;
    align-items: flex-start;
    text-align: left;
    gap: 4px;
    padding: 0;
  }
`;

export const HeaderBookDate = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  text-align: right;

  @media (max-width: 768px) {
    grid-area: date;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: 6px 12px;
    text-align: left;
    padding: 0;
    background: transparent;
    width: auto;
  }
`;

export const BookDateValue = styled.div`
  font-size: 0.92rem;
  font-weight: 700;
  color: #0f172a;

  @media (max-width: 768px) {
    font-size: 0.85rem;
  }
`;

export const LeftSide = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;

  @media (max-width: 768px) {
    grid-area: logo;
    align-items: center;
    justify-content: flex-start;
    padding: 0;
  }
`;

export const BusValleyText = styled.div`
  font-size: 0.78rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.12em;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const Logo = styled.img`
  width: 68px;
  height: 68px;
  border-radius: 14px;
  object-fit: contain;
  background: #fff;
  padding: 8px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
  border: 1px solid #e2e8f0;

  @media (max-width: 768px) {
    width: 52px;
    height: 52px;
    padding: 5px;
    border-radius: 10px;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
  }
`;

export const TicketTopMeta = styled.div`
  display: none;
`;

export const RouteBanner = styled.div`
  margin: 0 32px 16px;
  padding: 12px 18px;
  background: ${(props) => props.$accentSoft || "#eff6ff"};
  border: 1px solid ${(props) => props.$accentBorder || "#bfdbfe"};
  border-radius: 12px;
  text-align: center;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: 0 !important;
  line-height: 1.4;
  word-break: break-word;
  font-family: "Noto Naskh Arabic", "Segoe UI", Tahoma, "Arial", sans-serif;
  font-feature-settings: "liga" 1, "calt" 1;
  unicode-bidi: plaintext;
  white-space: pre-wrap;

  @media (max-width: 768px) {
    margin: 0 16px 12px;
    padding: 10px 12px;
    font-size: 0.9rem;
    border-radius: 10px;
  }
`;

export const TicketInfoCard = styled.div`
  @media (max-width: 768px) {
    margin: 0 16px 12px;
    padding: 14px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  @media (min-width: 769px) {
    display: contents;
  }
`;

export const PassengerStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin: 0 32px 12px;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr 1fr;
    margin: 0;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: 0;
    gap: 10px 14px;
  }
`;

export const PassengerField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;

  strong,
  span {
    font-size: 0.95rem;
    font-weight: 700;
    color: #0f172a;
    word-break: break-word;
  }

  span {
    font-weight: 600;
    color: #334155;
  }

  @media (max-width: 768px) {
    align-items: flex-start;
    text-align: left;
    padding: 0;
    border: none;

    &:nth-child(3) {
      grid-column: 1 / -1;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
    }

    strong,
    span {
      font-size: 0.88rem;
    }
  }
`;

export const PassengerStripFooter = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: flex;
    justify-content: flex-start;
    padding-top: 8px;
    border-top: 1px solid #e2e8f0;
    margin-top: 2px;
  }

  @media (min-width: 769px) {
    display: none;
  }
`;

export const TicketIdBadge = styled.div`
  display: inline-flex;
  align-self: flex-start;
  padding: 5px 10px;
  border-radius: 8px;
  background: ${(props) => props.$accent || "#2563eb"};
  color: #fff;
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  word-break: break-all;

  @media (max-width: 768px) {
    align-self: flex-start;
    font-size: 0.76rem;
    padding: 5px 10px;
  }
`;

export const StatusRow = styled.div`
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 32px 16px;
  padding-bottom: 4px;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const RightSide = styled.ul`
  padding: 0;
  margin: 0;
  list-style: none;
  display: none;
`;

export const RightSideItem = styled.li``;

export const ETicketTitle = styled.div`
  text-align: center;

  span {
    align-items: center;
  }

  @media (max-width: 768px) {
    text-align: left;

    span {
      align-items: flex-start;
    }
  }
`;

const statusBadgeStyles = {
  cancelled: { background: "#fee2e2", color: "#dc2626", border: "#fecaca" },
  refunded: { background: "#dbeafe", color: "#2563eb", border: "#bfdbfe" },
  paid: { background: "#dcfce7", color: "#166534", border: "#bbf7d0" },
  unpaid: { background: "#fef3c7", color: "#92400e", border: "#fde68a" },
  partial: { background: "#fed7aa", color: "#c2410c", border: "#fdba74" },
};

export const StatusBadge = styled.div`
  padding: 8px 14px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.78rem;
  background: ${(props) => statusBadgeStyles[props.$variant]?.background || "#f1f5f9"};
  color: ${(props) => statusBadgeStyles[props.$variant]?.color || "#334155"};
  border: 1px solid ${(props) => statusBadgeStyles[props.$variant]?.border || "#e2e8f0"};
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
  display: inline-flex;

  @media (max-width: 768px) {
    padding: 5px 12px;
    font-size: 0.72rem;
  }
`;

export const RightSideProperty = styled.span`
  text-transform: capitalize;
  color: #94a3b8;
  font-weight: 500;
`;

export const LocationName = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: #334155;
`;

export const BookingId = styled.h4`
  padding: 6px 12px;
  margin: 0;
  font-size: 0.85rem;
  font-weight: 700;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
  border-radius: 6px;
  display: inline-block;
  letter-spacing: 0.5px;
`;

export const PaymentStatus = styled.div`
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: 20px;
  display: inline-block;
  background: ${(props) => (props.status === "paid" ? "#dcfce7" : "#fef3c7")};
  color: ${(props) => (props.status === "paid" ? "#166534" : "#92400e")};
`;

export const TermAndConditionWrapper = styled.div`
  border-top: 1px solid #e2e8f0;
  padding: 24px 32px;
  background: #f8fafc;

  @media (max-width: 768px) {
    padding: 20px;
  }
`;

export const DownloadButtonWrapper = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 24px 32px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;

  @media (max-width: 768px) {
    padding: 16px;
    gap: 10px;
    flex-direction: column;
  }
`;

export const TicketActionNote = styled.p`
  flex: 1 1 100%;
  margin: 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.45;
  text-align: center;
`;

export const DownloadButton = styled.button`
  text-transform: capitalize;
  background: ${(props) => props.btnBgColor || "#3b82f6"};
  color: ${(props) => props.btnTextColor || "#fff"};
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  padding: 12px 28px;
  border-radius: 12px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);

  &:hover {
    background: ${(props) => props.btnBgHvColor || "#2563eb"};
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.7;
    cursor: wait;
    transform: none;
  }

  @media (max-width: 768px) {
    width: 100%;
    padding: 14px 20px;
    font-size: 0.92rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

    &:hover {
      transform: none;
    }
  }
`;

export const PaymentButton = styled.button`
  text-transform: capitalize;
  background: linear-gradient(135deg, #10b981, #059669);
  color: #fff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  padding: 12px 28px;
  border-radius: 12px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3);

  &:hover {
    background: linear-gradient(135deg, #059669, #047857);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    width: 100%;
  }
`;
