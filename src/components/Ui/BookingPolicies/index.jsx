import { useMemo } from "react";
import { useSelector } from "react-redux";
import { FaClock } from "react-icons/fa6";
import languageData from "../../../lib/lang.config.json";
import {
  CancellationDateTime,
  CancellationTimeCell,
  Container,
  EmptyState,
  NoRefundBadge,
  NoRefundRow,
  PolicyCard,
  PolicyTable,
  PolicyTitle,
  RefundBadge,
  TimeLabel,
} from "./BookingPolicies.styles.js";

const getCancellationPolicy = (tripData) => {
  const policy =
    tripData?.cancelation_policy ?? tripData?.cancellation_policy ?? null;
  if (!Array.isArray(policy) || policy.length === 0) return [];
  return policy;
};

const fillTemplate = (template, vars) =>
  Object.entries(vars).reduce(
    (text, [key, value]) =>
      text.replace(new RegExp(`\\{${key}\\}`, "g"), value),
    template
  );

const parseChargePercent = (value) => {
  const numeric = parseFloat(String(value ?? "").replace("%", "").trim());
  return Number.isNaN(numeric) ? null : numeric;
};

const chargeToRefundPercent = (charge) => {
  if (charge == null) return null;
  const refund = 100 - charge;
  if (refund <= 0) return 0;
  return Number.isInteger(refund) ? refund : parseFloat(refund.toFixed(2));
};

const formatRefundDisplay = (refund) => {
  if (refund == null) return null;
  return Number.isInteger(refund) ? String(refund) : refund.toFixed(2);
};

/** Combine journey date + departure time into a Date (matches mobile app). */
const parseDeparture = (tripData, searchInfoStore) => {
  const dateStr =
    searchInfoStore?.journeydate ||
    tripData?.journeydate ||
    tripData?.journey_date ||
    tripData?.startdate ||
    tripData?.start_date ||
    "";

  const timeStr =
    tripData?.startTime ||
    tripData?.pickup_points?.[0]?.time ||
    tripData?.start_time ||
    tripData?.departure_time ||
    "";

  if (!dateStr) return null;

  let y;
  let m;
  let d;
  const normalized = String(dateStr).trim();
  if (normalized.includes("-")) {
    [y, m, d] = normalized.split("T")[0].split("-").map(Number);
  } else if (normalized.includes("/")) {
    const parts = normalized.split("/").map(Number);
    if (parts[0] > 31) {
      [d, m, y] = parts;
    } else {
      [y, m, d] = parts;
    }
  } else {
    return null;
  }

  if (!y || !m || !d) return null;

  let hours = 0;
  let minutes = 0;
  if (timeStr) {
    const match = String(timeStr)
      .trim()
      .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (match) {
      hours = parseInt(match[1], 10);
      minutes = parseInt(match[2], 10);
      const ampm = (match[3] || "").toUpperCase();
      if (ampm === "PM" && hours < 12) hours += 12;
      if (ampm === "AM" && hours === 12) hours = 0;
    }
  }

  return new Date(y, m - 1, d, hours, minutes, 0, 0);
};

/** cutoff = departure − hours; format dd/MM/yyyy, hh:mma */
const formatCutoff = (departure, hours) => {
  if (!departure || hours <= 0) return null;
  const cutoff = new Date(departure.getTime() - hours * 3600000);
  const pad = (n) => String(n).padStart(2, "0");
  const h = cutoff.getHours();
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${pad(cutoff.getDate())}/${pad(cutoff.getMonth() + 1)}/${cutoff.getFullYear()}, ${pad(h12)}:${pad(cutoff.getMinutes())}${ampm}`;
};

const getRefundVariant = (refundPercent) => {
  if (refundPercent == null || refundPercent <= 0) return "low";
  if (refundPercent >= 80) return "high";
  if (refundPercent >= 50) return "medium";
  return "low";
};

/**
 * Mirrors mobile app: lib/pages/booking_process/widgets/trip_cancellation_policy_view.dart
 * - hours >= 1000 → primary tier (refund only; display uses anchorHours from first standard tier)
 * - standard tiers sorted desc (24, 12, 8)
 * - final row: less than half of smallest standard tier — no refund
 */
const buildCancellationRows = (policies, departure, label) => {
  let primaryTier = null;
  const standardTiers = [];

  for (const p of policies) {
    const hours = parseInt(p?.hours, 10);
    if (hours <= 0) continue;
    const charge = parseChargePercent(p?.charges);
    if (charge != null && charge >= 100) continue;
    if (hours >= 1000) primaryTier = p;
    else standardTiers.push(p);
  }

  standardTiers.sort(
    (a, b) => parseInt(b?.hours, 10) - parseInt(a?.hours, 10)
  );

  const anchorHours = standardTiers.length
    ? parseInt(standardTiers[0].hours, 10)
    : 24;

  const rows = [];

  if (primaryTier) {
    const refund = chargeToRefundPercent(parseChargePercent(primaryTier.charges));
    rows.push({
      key: `anchor-${anchorHours}`,
      timeLabel: fillTemplate(
        label("booking_page_cancel_hours_before_until", "{hours}h before departure"),
        { hours: String(anchorHours) }
      ),
      cutoffHours: anchorHours,
      refundPercent: refund,
    });
  }

  for (const p of standardTiers) {
    const h = parseInt(p.hours, 10);
    const refund = chargeToRefundPercent(parseChargePercent(p.charges));
    rows.push({
      key: `less-${h}-${p.charges}`,
      timeLabel: fillTemplate(
        label(
          "booking_page_cancel_less_than_until",
          "less than {hours}h before departure"
        ),
        { hours: String(h) }
      ),
      cutoffHours: h,
      refundPercent: refund,
    });
  }

  const smallest = standardTiers.length
    ? parseInt(standardTiers[standardTiers.length - 1].hours, 10)
    : 4;
  const noRefundHours = smallest <= 4 ? smallest : Math.floor(smallest / 2);

  rows.push({
    key: `no-refund-${noRefundHours}`,
    timeLabel: fillTemplate(
      label(
        "booking_page_cancel_less_than_until",
        "less than {hours}h before departure"
      ),
      { hours: String(noRefundHours) }
    ),
    cutoffHours: noRefundHours,
    refundPercent: 0,
    isNoRefund: true,
  });

  return rows.map((row) => {
    const cutoffText = formatCutoff(departure, row.cutoffHours) || "—";
    const isNoRefund = Boolean(row.isNoRefund);
    let refundText;

    if (isNoRefund || row.refundPercent === 0) {
      refundText = label("booking_page_no_refund", "No refund");
    } else if (row.refundPercent != null) {
      refundText = fillTemplate(
        label("booking_page_refund_percent", "{percent}% Refund"),
        { percent: formatRefundDisplay(row.refundPercent) }
      );
    } else {
      refundText = "—";
    }

    return {
      ...row,
      dateTime: cutoffText,
      refundText,
      isNoRefund,
    };
  });
};

const buildPolicyRows = (policy, tripData, searchInfoStore, label) => {
  const departure = parseDeparture(tripData, searchInfoStore);
  return buildCancellationRows(policy, departure, label);
};

const BookingPolicies = ({ tripData }) => {
  const { webSettingData, searchInfoStore } = useSelector(
    (state) => state.busLists
  );
  const lang = webSettingData?.language || "en";
  const accent = webSettingData?.buttoncolor || "#2563eb";

  const label = (key, fallback) =>
    languageData?.[key]?.[lang] || fallback;

  const cancellationPolicy = useMemo(
    () => getCancellationPolicy(tripData),
    [tripData]
  );

  const policyRows = useMemo(
    () =>
      buildPolicyRows(cancellationPolicy, tripData, searchInfoStore, label),
    [cancellationPolicy, tripData, searchInfoStore, lang]
  );

  if (!policyRows.length) {
    return (
      <Container>
        <EmptyState>
          {label(
            "booking_page_no_cancellation_policy",
            "No cancellation policy available for this trip."
          )}
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container>
      <PolicyTitle $accent={accent}>
        {label("booking_page_cancellation_policy_title", "Cancellation policy")}
      </PolicyTitle>
      <PolicyCard>
        <PolicyTable $accent={accent}>
          <thead>
            <tr>
              <th>
                {label(
                  "booking_page_cancellation_time_col",
                  "Cancellation Time"
                )}
              </th>
              <th>
                {label(
                  "booking_page_refund_percentage_col",
                  "Refund percentage"
                )}
              </th>
            </tr>
          </thead>
          <tbody>
            {policyRows.map((row) => {
              const RowComponent = row.isNoRefund ? NoRefundRow : "tr";
              return (
                <RowComponent key={row.key}>
                  <td>
                    <CancellationTimeCell>
                      <TimeLabel>{row.timeLabel}</TimeLabel>
                      <CancellationDateTime $accent={accent}>
                        <FaClock aria-hidden="true" />
                        {row.dateTime}
                      </CancellationDateTime>
                    </CancellationTimeCell>
                  </td>
                  <td>
                    {row.isNoRefund ? (
                      <NoRefundBadge>{row.refundText}</NoRefundBadge>
                    ) : (
                      <RefundBadge
                        $variant={getRefundVariant(row.refundPercent)}
                      >
                        {row.refundText}
                      </RefundBadge>
                    )}
                  </td>
                </RowComponent>
              );
            })}
          </tbody>
        </PolicyTable>
      </PolicyCard>
    </Container>
  );
};

export default BookingPolicies;
