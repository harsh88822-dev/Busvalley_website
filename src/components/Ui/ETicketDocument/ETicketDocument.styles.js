import styled from "styled-components";

const navy = "#0e3a66";
const line = "#e6edf5";

export const Sheet = styled.article`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  background: #fff;
  color: #1e293b;
  font-size: 12px;
  line-height: 1.35;
  box-sizing: border-box;
  overflow: hidden;

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  @media print {
    font-size: 11px;
    overflow: visible;
  }
`;

export const Top = styled.header`
  display: grid;
  grid-template-columns: minmax(140px, 180px) minmax(0, 1fr) minmax(220px, 260px);
  gap: 12px;
  align-items: center;
  padding: 14px 16px 10px;
  border-bottom: 1px solid ${line};

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
    padding: 12px 12px 8px;
  }

  .eticket-pdf & {
    grid-template-columns: minmax(140px, 180px) minmax(0, 1fr) minmax(220px, 260px);
    justify-items: stretch;
    text-align: start;
    padding: 14px 16px 10px;
  }

  @media print {
    grid-template-columns: minmax(140px, 180px) minmax(0, 1fr) minmax(0, 260px);
    justify-items: stretch;
    text-align: start;
    padding: 14px 16px 10px;
  }
`;

export const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

export const Logo = styled.img`
  width: 42px;
  height: 42px;
  object-fit: contain;
`;

export const BrandName = styled.div`
  font-weight: 800;
  font-size: 16px;
  color: ${navy};
  line-height: 1.15;
`;

export const BrandSub = styled.div`
  font-size: 11px;
  color: #64748b;
  font-weight: 600;
`;

export const TitleBlock = styled.div`
  text-align: center;
`;

export const Title = styled.h1`
  margin: 0;
  font-size: 22px;
  letter-spacing: 0.08em;
  color: ${navy};
  font-weight: 800;
`;

export const Confirmed = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  background: #16a34a;
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.04em;
  border-radius: 999px;
  padding: 3px 10px;
`;

export const Rescheduled = styled(Confirmed)`
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
`;

export const RescheduledFrom = styled.p`
  margin: 4px 0 0;
  font-size: 11px;
  font-weight: 700;
  color: #1d4ed8;
`;

export const Thanks = styled.p`
  margin: 6px 0 0;
  font-size: 11px;
  color: #64748b;
`;

export const TicketBox = styled.div`
  background: ${navy};
  color: #fff;
  border-radius: 10px;
  padding: 10px 14px;
  text-align: center;
  min-width: 0;
  overflow: visible;

  @media (max-width: 640px) {
    width: 100%;
    border-radius: 0;
    padding: 12px 16px;
  }

  .eticket-pdf & {
    width: auto;
    border-radius: 10px;
    padding: 10px 14px;
  }
`;

export const TicketLabel = styled.div`
  font-size: 10px;
  letter-spacing: 0.08em;
  opacity: 0.85;
`;

export const TicketNo = styled.div`
  font-size: 20px;
  font-weight: 800;
  line-height: 1.25;
  margin: 4px 0;
  letter-spacing: 0;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-all;
`;

export const BookedOn = styled.div`
  font-size: 11px;
  opacity: 0.9;
  line-height: 1.35;
  overflow-wrap: anywhere;
`;

export const Route = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 230px);
  gap: 16px;
  padding: 14px 16px;
  border-bottom: 1px solid ${line};
  align-items: start;
  min-width: 0;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    padding: 12px;
  }

  @media print {
    grid-template-columns: minmax(0, 1fr) minmax(0, 230px);
    padding: 14px 16px;
  }
`;

export const Journey = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(72px, 120px) minmax(0, 1fr);
  gap: 14px;
  align-items: start;
  direction: ltr;
  min-width: 0;
`;

export const Place = styled.div`
  min-width: 0;
  max-width: 100%;
  text-align: ${(p) => (p.$end ? "right" : "left")};
`;

export const PlaceLabel = styled.div`
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #64748b;
  margin-bottom: 2px;
`;

export const City = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: ${(p) => (p.$end ? "flex-end" : "flex-start")};
  font-size: 18px;
  font-weight: 800;
  color: ${navy};
  line-height: 1.25;
  min-width: 0;
  overflow-wrap: anywhere;

  span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;

export const Pin = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${navy};
  box-shadow: 0 0 0 4px rgba(14, 58, 102, 0.16);
  flex-shrink: 0;
`;

export const Station = styled.div`
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
  line-height: 1.35;
  overflow-wrap: anywhere;
`;

export const Clock = styled.div`
  font-size: 16px;
  font-weight: 800;
  margin-top: 8px;
  color: #0f172a;
`;

export const Mid = styled.div`
  min-width: 0;
  text-align: center;
  color: ${navy};
  font-size: 12px;
  font-weight: 700;
  padding-top: 8px;
`;

export const MidRule = styled.div`
  position: relative;
  height: 2px;
  margin: 16px 0 14px;
  background: repeating-linear-gradient(
    90deg,
    ${navy} 0 8px,
    transparent 8px 14px
  );
`;

export const PathBus = styled.span`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid ${navy};
  display: grid;
  place-items: center;
  color: ${navy};
  transform: translate(-50%, -50%);

  svg {
    width: 18px;
    height: 18px;
    display: block;
  }
`;

export const MidDate = styled.div`
  font-size: 13px;
  font-weight: 800;
  color: #0f172a;
`;

export const MidKind = styled.div`
  margin-top: 4px;
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2px;
  color: ${(props) => (props.$round ? "#0f766e" : navy)};
  background: ${(props) => (props.$round ? "#ecfdf5" : "#eff6ff")};
  border-radius: 999px;
  padding: 2px 8px;
`;

export const Meta = styled.dl`
  margin: 0;
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(68px, max-content) minmax(0, 1fr);
  gap: 3px 8px;
  font-size: 11px;

  dt {
    margin: 0;
    color: #64748b;
  }
  dd {
    margin: 0;
    min-width: 0;
    font-weight: 700;
    text-align: end;
    overflow-wrap: anywhere;
  }

  @media (max-width: 640px) {
    grid-column: 1 / -1;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid ${line};
  }

  .eticket-pdf & {
    grid-column: auto;
    margin-top: 0;
    padding-top: 0;
    border-top: 0;
  }

  @media print {
    grid-column: auto;
    margin-top: 0;
    padding-top: 0;
    border-top: 0;
  }
`;

export const Columns = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.2fr);
  gap: 12px;
  padding: 12px 16px;
  min-width: 0;

  > div {
    min-width: 0;
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    padding: 12px;
  }

  .eticket-pdf & {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.2fr);
    padding: 12px 16px;
  }

  @media print {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.2fr);
    padding: 12px 16px;
  }
`;

export const PanelTitle = styled.h2`
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: ${navy};
  font-weight: 800;
`;

export const Facts = styled.dl`
  margin: 0;
  display: grid;
  gap: 6px;
`;

export const Fact = styled.div`
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 6px;
  align-items: start;
  font-size: 12px;
  min-width: 0;

  dt {
    margin: 0;
    grid-column: 2;
    color: #64748b;
  }
  dd {
    margin: 0;
    min-width: 0;
    font-weight: 700;
    text-align: end;
    overflow-wrap: anywhere;
  }
`;

export const Note = styled.p`
  margin: 10px 0 0;
  padding: 8px 10px;
  background: #ecfdf3;
  color: #166534;
  border-radius: 8px;
  font-size: 11px;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
  table-layout: fixed;

  th {
    background: ${navy};
    color: #fff;
    font-weight: 700;
    text-align: start;
    padding: 6px 8px;
    overflow-wrap: anywhere;
  }
  td {
    padding: 5px 8px;
    border-bottom: 1px solid ${line};
    vertical-align: top;
    overflow-wrap: anywhere;
  }

  th:nth-child(1),
  td:nth-child(1) {
    width: 16%;
  }
  th:nth-child(3),
  td:nth-child(3) {
    width: 22%;
  }
  th:nth-child(4),
  td:nth-child(4) {
    width: 24%;
  }
`;

export const Ok = styled.span`
  color: #15803d;
  font-weight: 800;
`;

export const Bad = styled.span`
  color: #dc2626;
  font-weight: 800;
`;

export const Summary = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 0 16px 12px;
  border: 1px solid ${line};
  border-radius: 8px;
  overflow: hidden;

  @media (max-width: 640px) {
    grid-template-columns: repeat(3, 1fr);
    margin: 0 12px 8px;
  }

  .eticket-pdf & {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin: 0 16px 12px;
  }

  @media print {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin: 0 16px 12px;
  }
`;

export const SumCell = styled.div`
  text-align: center;
  padding: 8px 4px;
  border-inline-end: 1px solid ${line};

  &:last-child {
    border-inline-end: 0;
    background: #f8fafc;
  }

  @media (max-width: 640px) {
    &:nth-child(3) {
      border-inline-end: 0;
    }
    &:last-child {
      grid-column: 1 / -1;
      border-top: 1px solid ${line};
    }
  }

  .eticket-pdf & {
    grid-column: auto;
    border-top: 0;
    border-inline-end: 1px solid ${line};
  }

  .eticket-pdf &:last-child {
    border-inline-end: 0;
  }

  @media print {
    grid-column: auto;
    border-top: 0;
    border-inline-end: 1px solid ${line};

    &:nth-child(3) {
      border-inline-end: 1px solid ${line};
    }

    &:last-child {
      grid-column: auto;
      border-top: 0;
      border-inline-end: 0;
    }
  }
`;

export const SumLabel = styled.div`
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: ${(p) => p.$color || "#64748b"};
  overflow-wrap: anywhere;
`;

export const SumValue = styled.div`
  font-size: 18px;
  font-weight: 800;
  color: ${(p) => p.$color || navy};
`;

export const Fine = styled.p`
  margin: 0 16px 10px;
  font-size: 10px;
  color: #64748b;

  @media (max-width: 640px) {
    margin: 0 12px 10px;
  }
`;

export const SeatClass = styled.p`
  margin: 8px 0 0;
  font-size: 12px;
  font-weight: 700;
  color: ${navy};
  overflow-wrap: anywhere;
`;

export const PaidLine = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 0 16px 4px;
  padding: 8px 10px;
  border: 1px solid ${line};
  border-radius: 8px;
  font-size: 12px;
  font-weight: 800;
  color: ${navy};

  strong {
    overflow-wrap: anywhere;
  }

  @media (max-width: 640px) {
    margin: 0 12px 4px;
  }
`;

export const Foot = styled.footer`
  display: grid;
  grid-template-columns: 150px 1fr 1fr;
  gap: 12px;
  padding: 10px 16px 14px;
  border-top: 1px solid ${line};
  align-items: start;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
    padding: 12px;
  }

  .eticket-pdf & {
    grid-template-columns: 150px 1fr 1fr;
    justify-items: stretch;
    text-align: start;
    padding: 10px 16px 14px;
  }

  @media print {
    grid-template-columns: 150px minmax(0, 1fr) minmax(0, 1fr);
    justify-items: stretch;
    text-align: start;
    padding: 10px 16px 14px;
  }
`;

export const QrBlock = styled.div`
  text-align: center;
  font-size: 10px;
  color: #64748b;

  canvas,
  img {
    width: 88px !important;
    height: 88px !important;
  }
`;

export const FootTitle = styled.h3`
  margin: 0 0 4px;
  font-size: 12px;
  color: ${navy};
`;

export const FootText = styled.p`
  margin: 0;
  font-size: 11px;
  color: #334155;
`;

export const Policy = styled.ul`
  margin: 0;
  padding-inline-start: 16px;
  font-size: 11px;
  color: #334155;

  @media (max-width: 640px) {
    text-align: start;
  }
`;

export const KeepNote = styled.p`
  margin: 8px 0 0;
  font-size: 11px;
  color: #334155;
`;

export const Generated = styled.p`
  margin: 0;
  padding: 0 16px 14px;
  text-align: center;
  font-size: 11px;
  font-weight: 800;
  color: #15803d;

  @media (max-width: 640px) {
    padding: 0 12px 14px;
  }
`;
