import React from "react";
import styled from "styled-components";
import BilingualLabel from "../BilingualLabel";
import {
  formatCancelDate,
  formatTicketMoney,
} from "../../../services/passengerTicketsApi";

const Wrap = styled.div`
  margin: 16px 0 8px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  margin-top: 10px;

  th,
  td {
    border: 1px solid #e2e8f0;
    padding: 10px 12px;
    text-align: start;
    vertical-align: top;
  }

  th {
    background: #f8fafc;
    font-weight: 700;
    color: #334155;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }

  td {
    color: #0f172a;
  }
`;

const StatusConfirmed = styled.span`
  color: #15803d;
  font-weight: 700;
`;

const StatusCancelled = styled.span`
  color: #dc2626;
  font-weight: 700;
`;

const SummaryGrid = styled.dl`
  margin: 14px 0 0;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 16px;
  font-size: 14px;
`;

const SummaryDt = styled.dt`
  margin: 0;
  color: #64748b;
  font-weight: 500;
`;

const SummaryDd = styled.dd`
  margin: 0;
  font-weight: 700;
  color: #0f172a;
  text-align: end;
`;

const RefundNote = styled.p`
  margin: 10px 0 0;
  padding: 10px 12px;
  font-size: 13px;
  line-height: 1.45;
  color: #166534;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 8px;
`;

/**
 * Signal Bus–style seat status table for e-ticket / ticket detail.
 * Uses server seat_rows + seat_summary only (no client fee math).
 */
const TicketSeatStatusTable = ({
  seatRows,
  seatSummary,
  currencyCode = "",
  lang = "en",
  accent = "#2563eb",
}) => {
  if (!Array.isArray(seatRows) || seatRows.length === 0) return null;

  const summary = seatSummary || {};
  const refundAmount = Number(summary.refund_amount ?? 0);

  return (
    <Wrap>
      <BilingualLabel
        labelKey="ticket_seat_table_title"
        fallbackEn="Seat details"
        color={accent}
        size="sm"
      />
      <Table>
        <thead>
          <tr>
            <th>
              <BilingualLabel
                labelKey="ticket_seat_col_number"
                fallbackEn="Seat No"
                color="#334155"
                size="sm"
              />
            </th>
            <th>
              <BilingualLabel
                labelKey="ticket_seat_col_status"
                fallbackEn="Status"
                color="#334155"
                size="sm"
              />
            </th>
            <th>
              <BilingualLabel
                labelKey="ticket_seat_col_price"
                fallbackEn="Price"
                color="#334155"
                size="sm"
              />
            </th>
            <th>
              <BilingualLabel
                labelKey="ticket_seat_col_passenger"
                fallbackEn="Passenger"
                color="#334155"
                size="sm"
              />
            </th>
          </tr>
        </thead>
        <tbody>
          {seatRows.map((row, idx) => {
            const status = String(row?.status || "").toLowerCase();
            const isCancelled = status === "cancelled" || status === "canceled";
            const cancelledLabel = row?.cancelled_at
              ? `${
                  lang === "ar" ? "ملغى في" : "Cancelled on"
                } ${formatCancelDate(row.cancelled_at, lang)}`
              : lang === "ar"
                ? "ملغى"
                : "Cancelled";

            return (
              <tr key={`${row?.seatnumber}-${idx}`}>
                <td>{row?.seatnumber ?? "—"}</td>
                <td>
                  {isCancelled ? (
                    <StatusCancelled>{cancelledLabel}</StatusCancelled>
                  ) : (
                    <StatusConfirmed>
                      {lang === "ar" ? "مؤكد" : "Confirmed"}
                    </StatusConfirmed>
                  )}
                </td>
                <td>{formatTicketMoney(row?.price, currencyCode)}</td>
                <td>{row?.passenger || "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      {(summary.total_seats != null ||
        summary.active_seats != null ||
        summary.cancelled_seats != null ||
        summary.total_paid != null) && (
        <SummaryGrid>
          {summary.total_seats != null && (
            <>
              <SummaryDt>
                <BilingualLabel
                  labelKey="ticket_seat_summary_total"
                  fallbackEn="Total seats"
                  color="#64748b"
                  size="sm"
                />
              </SummaryDt>
              <SummaryDd>{summary.total_seats}</SummaryDd>
            </>
          )}
          {summary.cancelled_seats != null && (
            <>
              <SummaryDt>
                <BilingualLabel
                  labelKey="ticket_seat_summary_cancelled"
                  fallbackEn="Cancelled seats"
                  color="#64748b"
                  size="sm"
                />
              </SummaryDt>
              <SummaryDd>{summary.cancelled_seats}</SummaryDd>
            </>
          )}
          {summary.active_seats != null && (
            <>
              <SummaryDt>
                <BilingualLabel
                  labelKey="ticket_seat_summary_active"
                  fallbackEn="Active seats"
                  color="#64748b"
                  size="sm"
                />
              </SummaryDt>
              <SummaryDd>{summary.active_seats}</SummaryDd>
            </>
          )}
          {summary.total_paid != null && (
            <>
              <SummaryDt>
                <BilingualLabel
                  labelKey="ticket_seat_summary_paid"
                  fallbackEn="Total paid"
                  color="#64748b"
                  size="sm"
                />
              </SummaryDt>
              <SummaryDd>
                {formatTicketMoney(summary.total_paid, currencyCode)}
              </SummaryDd>
            </>
          )}
        </SummaryGrid>
      )}

      {refundAmount > 0 && (
        <RefundNote>
          <BilingualLabel
            labelKey="ticket_seat_refund_note"
            fallbackEn="Refund amount"
            color="#166534"
            size="sm"
          />
          : {formatTicketMoney(summary.refund_amount, currencyCode)}
        </RefundNote>
      )}
    </Wrap>
  );
};

export default TicketSeatStatusTable;
