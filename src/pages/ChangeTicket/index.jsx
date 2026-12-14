import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { useHistory, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import { useRTLContext } from "../../components/RTLProvider";
import ChangeSeatMap from "../../components/Ui/ChangeSeatMap";
import GeideaDropInCheckout from "../../components/Ui/PaymentGateway/GeideaDropInCheckout";
import ThemeSelect from "../../components/Ui/ThemeSelect";
import { formatDroppingPointLabel } from "../../helpers/bookingJourney";
import fetchSeatData from "../../helpers/fetch-seat-data";
import languageData from "../../lib/lang.config.json";
import {
  cairoToday,
  cancelTicketEditPayment,
  classifyEditError,
  clearEditPaySession,
  confirmTicketEdit,
  fetchEditOptions,
  fetchEditPayStatus,
  fetchEditTripDetail,
  fetchEditTrips,
  diffSeatSelection,
  formatSeatList,
  initTicketEditPayment,
  isSeatSelectionComplete,
  pollEditPaymentStatus,
  previewTicketEdit,
  seatKey,
  unavailableForEdit,
  readEditPaySession,
  writeEditPaySession,
} from "../../services/ticketEditApi";
import {
  Area,
  Badge,
  Button,
  Card,
  ErrorText,
  FieldList,
  FieldRow,
  Label,
  JourneyDate,
  Muted,
  Page,
  Quote,
  Row,
  SeatNote,
  SeatSummary,
  SeatWarning,
  Step,
  Steps,
  Table,
  Title,
  TripCard,
  TripList,
} from "./ChangeTicket.styles";

const STEP_KEYS = [
  ["ticket_edit_step_rules", "Rules"],
  ["ticket_edit_step_date", "Date & trip"],
  ["ticket_edit_step_seats", "Stands & seats"],
  ["ticket_edit_step_note", "Note"],
  ["ticket_edit_step_review", "Review"],
];

const FIELD_LABEL_KEYS = {
  journey_date: ["ticket_edit_journey_date", "Journey date"],
  trip: ["ticket_edit_trip", "Trip"],
  pick_stand: ["ticket_edit_boarding", "Boarding point"],
  drop_stand: ["ticket_edit_dropping", "Drop point"],
  seats: ["ticket_edit_seat_number", "Seat number"],
  note: ["ticket_edit_note", "Note"],
};

const isSameEditRun = (next, ticket, journeyDate) => {
  const dateMatches =
    String(journeyDate || "").slice(0, 10) === String(ticket?.boarding_date || "").slice(0, 10);
  if (!dateMatches || !ticket) return false;
  const tripMatches =
    next?.trip_id != null && String(next.trip_id) === String(ticket.trip_id);
  const subtripMatches =
    next?.subtrip_id != null && String(next.subtrip_id) === String(ticket.subtrip_id);
  return tripMatches || subtripMatches;
};

const fieldOf = (options, name) =>
  (options?.fields || []).find((field) => field.field === name) || {
    field: name,
    allowed: false,
    reason: "",
    remaining_edits: null,
    locks_at: "",
  };

const money = (value, currency) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return `${currency ? `${currency} ` : ""}${amount.toFixed(2)}`;
};

const standText = (list, id) => {
  const stand = (list || []).find((item) => String(item.id) === String(id));
  if (!stand) return id == null || id === "" ? "—" : String(id);
  return `${stand.name}${stand.time ? ` · ${stand.time}` : ""}`;
};

const tripText = (trips, id) => {
  const trip = (trips || []).find(
    (item) => String(item.subtrip_id) === String(id) || String(item.trip_id) === String(id)
  );
  if (!trip) return id == null || id === "" ? "—" : `#${id}`;
  return [trip.pickup_time, trip.drop_time].filter(Boolean).join(" – ") || `#${trip.trip_id}`;
};

const describeChange = (field, value, ctx) => {
  if (Array.isArray(value)) return value.join(", ");
  if (value && typeof value === "object") {
    return value.name || value.label || JSON.stringify(value);
  }
  if (String(field).includes("pick")) return standText(ctx.picks, value);
  if (String(field).includes("drop")) return standText(ctx.drops, value);
  if (field === "trip" || field === "subtrip_id" || field === "trip_id") {
    return tripText(ctx.trips, value);
  }
  if (value == null || value === "") return "—";
  return String(value);
};

const countdown = (expiresAt, now) => {
  const end = Date.parse(String(expiresAt || "").replace(" ", "T"));
  if (!Number.isFinite(end)) return "";
  const seconds = Math.max(0, Math.floor((end - now) / 1000));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
};

const ChangeTicket = () => {
  const { bookingId } = useParams();
  const history = useHistory();
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const lang = webSettingData?.language || "en";
  const rtl = lang === "ar";
  const color = webSettingData?.buttoncolor || "#1e40af";
  const currency = webSettingData?.currency_code || "";
  const token = typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";
  const t = useCallback(
    (key, fallback) => languageData?.[key]?.[lang] || languageData?.[key]?.en || fallback,
    [lang]
  );
  const fieldLabel = useCallback(
    (field) => {
      const spec = FIELD_LABEL_KEYS[field];
      return spec ? t(spec[0], spec[1]) : field;
    },
    [t]
  );
  const reasonText = useCallback(
    (reason) => {
      const text = String(reason || "").trim();
      if (!text) return "";
      if (text === "The edit limit for this field has been reached.") {
        return t("ticket_edit_reason_limit", text);
      }
      if (text === "This field cannot be changed.") {
        return t("ticket_edit_reason_disabled", text);
      }
      if (text.startsWith("The trip has already departed")) {
        return t("ticket_edit_reason_departed", text);
      }
      if (text.startsWith("Cancelled or refunded")) {
        return t("ticket_edit_reason_cancelled", text);
      }
      const locked = text.match(/^This field is locked (\d+) hours before departure\.$/);
      if (locked) {
        return t("ticket_edit_reason_locked_hours", text).replace(":hours", locked[1]);
      }
      return text;
    },
    [t]
  );

  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [journeyDate, setJourneyDate] = useState("");
  const [trips, setTrips] = useState([]);
  const [tripsEmpty, setTripsEmpty] = useState(false);
  const [subtripId, setSubtripId] = useState("");
  const [detail, setDetail] = useState(null);
  const [liveSeats, setLiveSeats] = useState(null);
  const [pickStandId, setPickStandId] = useState("");
  const [dropStandId, setDropStandId] = useState("");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatsFull, setSeatsFull] = useState(false);
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState(null);
  const [geideaSessionId, setGeideaSessionId] = useState("");
  const [holdExpiresAt, setHoldExpiresAt] = useState("");
  const [payReference, setPayReference] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  const ticket = options?.ticket;
  const dateField = fieldOf(options, "journey_date");
  const tripField = fieldOf(options, "trip");
  const pickField = fieldOf(options, "pick_stand");
  const dropField = fieldOf(options, "drop_stand");
  const seatField = fieldOf(options, "seats");
  const noteField = fieldOf(options, "note");
  const requiredSeats = ticket?.seats?.length || 0;

  const selectedTrip = useMemo(
    () => trips.find((trip) => String(trip.subtrip_id) === String(subtripId)) || null,
    [trips, subtripId]
  );

  const seatDiff = useMemo(
    () => diffSeatSelection(ticket?.seats, selectedSeats, detail?.seat_map?.seats),
    [ticket, selectedSeats, detail]
  );
  const seatChangeText = t("ticket_edit_seat_changing", "Changing {released} → {added}")
    .replace("{released}", formatSeatList(seatDiff.released))
    .replace("{added}", formatSeatList(seatDiff.added));

  useEffect(() => {
    setSeatsFull(false);
  }, [step, subtripId, pickStandId]);

  const pickOptions = useMemo(() => {
    const picks = detail?.stands?.pick || [];
    const eligible = new Set((selectedTrip?.eligible_pick_stand_ids || []).map(String));
    if (!eligible.size) return picks;
    const filtered = picks.filter((stand) => eligible.has(String(stand.id)));
    return filtered.length ? filtered : picks;
  }, [detail, selectedTrip]);

  useEffect(() => {
    let cancel = false;
    const load = async () => {
      setBusy(true);
      try {
        const data = await fetchEditOptions({ bookingId, token, language: lang });
        if (cancel) return;
        setOptions(data);
        setJourneyDate(data?.ticket?.boarding_date || cairoToday());
        setNote(data?.ticket?.note || "");
        setSelectedSeats(data?.ticket?.seats || []);
      } catch (error) {
        if (!cancel) setLoadError(error.message);
      } finally {
        if (!cancel) setBusy(false);
      }
    };
    load();
    return () => {
      cancel = true;
    };
  }, [bookingId, token, lang]);

  useEffect(() => {
    if (!options?.editable || !journeyDate) return undefined;
    let cancel = false;
    const load = async () => {
      try {
        const list = await fetchEditTrips({
          bookingId,
          journeyDate,
          token,
          language: lang,
        });
        if (cancel) return;
        setTrips(list);
        setTripsEmpty(list.length === 0);
        const booked = list.find(
          (trip) => String(trip.subtrip_id) === String(ticket?.subtrip_id)
        );
        const current = booked || list.find((trip) => trip.is_current) || list[0];
        if (!tripField.allowed && current) {
          setSubtripId(current.subtrip_id);
        } else if (current && !list.some((trip) => String(trip.subtrip_id) === String(subtripId))) {
          setSubtripId(current.subtrip_id);
        }
      } catch (error) {
        if (!cancel) toast.error(error.message);
      }
    };
    load();
    return () => {
      cancel = true;
    };
  }, [options?.editable, journeyDate, bookingId, token, lang, tripField.allowed]);

  useEffect(() => {
    if (!subtripId || !journeyDate) return undefined;
    let cancel = false;
    const load = async () => {
      const trip = trips.find((item) => String(item.subtrip_id) === String(subtripId));
      const eligible = (trip?.eligible_pick_stand_ids || []).map(String);
      const ticketStand = ticket?.pick_stand_id;
      const preferred =
        ticketStand != null &&
        (eligible.length === 0 || eligible.includes(String(ticketStand)))
          ? ticketStand
          : eligible[0] || ticketStand;
      const standId = preferred || "";
      if (!standId) return;
      setPickStandId(standId);
      setLiveSeats(null);
      try {
        const next = await fetchEditTripDetail({
          bookingId,
          journeyDate,
          subtripId,
          pickStandId: standId,
          token,
          language: lang,
        });
        if (cancel) return;
        const sameRun = isSameEditRun(next, ticket, journeyDate);
        const unavailable = unavailableForEdit({
          unavailable: next.unavailable_seats,
          ticketSeats: ticket?.seats,
          sameRun,
        });
        setDetail({ ...next, unavailable_seats: unavailable, same_run: sameRun });
        const drops = next.stands.drop || [];
        const currentDrop = drops.find((stand) => String(stand.id) === String(ticket?.drop_stand_id));
        setDropStandId(currentDrop ? currentDrop.id : drops[0]?.id || "");
        const blocked = new Set(unavailable.map(seatKey));
        const kept = (ticket?.seats || []).map(String).filter((seat) => !blocked.has(seatKey(seat)));
        setSelectedSeats(seatField.allowed ? kept : ticket?.seats || []);
        try {
          const live = await fetchSeatData(journeyDate, subtripId, standId);
          if (!cancel) setLiveSeats(live);
        } catch {
          if (!cancel) setLiveSeats(null);
        }
      } catch (error) {
        if (!cancel) toast.error(error.message);
      }
    };
    load();
    return () => {
      cancel = true;
    };
  }, [subtripId, journeyDate, bookingId, token, lang]);

  const reloadDetailForStand = async (nextPick) => {
    setPickStandId(nextPick);
    setLiveSeats(null);
    setBusy(true);
    try {
      const next = await fetchEditTripDetail({
        bookingId,
        journeyDate,
        subtripId,
        pickStandId: nextPick,
        token,
        language: lang,
      });
      const sameRun = isSameEditRun(next, ticket, journeyDate);
      const unavailable = unavailableForEdit({
        unavailable: next.unavailable_seats,
        ticketSeats: ticket?.seats,
        sameRun,
      });
      setDetail({ ...next, unavailable_seats: unavailable, same_run: sameRun });
      const blocked = new Set(unavailable.map(seatKey));
      setSelectedSeats((current) => current.filter((seat) => !blocked.has(seatKey(seat))));
      try {
        setLiveSeats(await fetchSeatData(journeyDate, subtripId, nextPick));
      } catch {
        setLiveSeats(null);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const selection = {
    bookingId,
    journeyDate,
    subtripId,
    pickStandId,
    dropStandId,
    seats: selectedSeats,
    note,
  };

  const applyTerminal = (payload) => {
    clearEditPaySession();
    setGeideaSessionId("");
    const payment = payload?.payment || {};
    const message = payment.message || payload?.message || "";
    setStatusMessage(message);
    if (payment.status === "applied") {
      setResult({
        ticket: payment.ticket || payload.ticket || null,
        charged: payment.amount,
        refunded: 0,
        wallet_balance: payment.wallet_balance,
        message,
      });
      setStep(5);
      return;
    }
    if (payment.status === "failed" && Number(payment.wallet_credited) > 0) {
      toast.error(message || t("ticket_edit_paid_to_wallet", "The payment was added to your wallet."));
      return;
    }
    if (message) toast.error(message);
  };

  const resumePayment = useCallback(
    async (reference, expiresAt) => {
      setBusy(true);
      try {
        const payload = await pollEditPaymentStatus({
          reference,
          token,
          language: lang,
          holdExpiresAt: expiresAt,
        });
        applyTerminal(payload);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setBusy(false);
      }
    },
    [token, lang]
  );

  useEffect(() => {
    const saved = readEditPaySession();
    if (!saved || String(saved.booking_id) !== String(bookingId)) return undefined;
    setPayReference(saved.reference);
    setHoldExpiresAt(saved.hold_expires_at || "");
    resumePayment(saved.reference, saved.hold_expires_at);
    return undefined;
  }, [bookingId, resumePayment]);

  useEffect(() => {
    if (!holdExpiresAt) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [holdExpiresAt]);

  const runPreview = async () => {
    if (busy) return;
    if (!isSeatSelectionComplete(selectedSeats, requiredSeats)) {
      toast.error(
        t("ticket_edit_choose_seats", "Choose {n} seats").replace("{n}", String(requiredSeats))
      );
      return;
    }
    setBusy(true);
    setPreviewError(null);
    try {
      const data = await previewTicketEdit({ selection, token, language: lang });
      setPreview(data);
      if (data.ok === false) {
        setPreviewError({ message: "", errors: data.errors });
      }
      setStep(4);
    } catch (error) {
      const classified = classifyEditError(error);
      setPreviewError(classified);
      toast.error(classified.message);
    } finally {
      setBusy(false);
    }
  };

  const showEditError = (error) => {
    const classified = classifyEditError(error);
    toast.error(classified.message);
    if (classified.kind === "price_changed") {
      runPreview();
    }
    return classified;
  };

  const confirmWallet = async () => {
    if (busy || !preview?.changed_fields?.length) return;
    setBusy(true);
    try {
      const data = await confirmTicketEdit({
        selection,
        quote: preview.quote,
        token,
        language: lang,
      });
      setResult(data);
      setStep(5);
    } catch (error) {
      showEditError(error);
    } finally {
      setBusy(false);
    }
  };

  const startCard = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const data = await initTicketEditPayment({ selection, token, language: lang });
      const sessionId = data?.geidea?.sessionId;
      const reference = data?.payment?.reference;
      if (!sessionId || !reference) {
        throw new Error(t("ticket_edit_pay_start_failed", "Could not start card payment."));
      }
      writeEditPaySession({
        booking_id: bookingId,
        reference,
        hold_expires_at: data?.payment?.hold_expires_at || "",
      });
      setPayReference(reference);
      setHoldExpiresAt(data?.payment?.hold_expires_at || "");
      setGeideaSessionId(sessionId);
    } catch (error) {
      const classified = classifyEditError(error);
      toast.error(classified.message);
      if (classified.kind === "gateway") {
        toast.error(t("ticket_edit_use_wallet", "Card payment is unavailable. Pay from your wallet."));
      }
      if (classified.code === 422) {
        confirmWallet();
      }
    } finally {
      setBusy(false);
    }
  };

  const closeCard = async () => {
    const reference = payReference;
    setGeideaSessionId("");
    if (!reference) return;
    setBusy(true);
    try {
      const data = await cancelTicketEditPayment({ reference, token, language: lang });
      clearEditPaySession();
      toast.error(data?.message || t("ticket_edit_pay_cancelled", "Card payment was cancelled."));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const afterCard = async () => {
    setGeideaSessionId("");
    if (!payReference) return;
    const latest = await fetchEditPayStatus({ reference: payReference, token, language: lang });
    if (latest?.payment?.status && latest.payment.status !== "pending") {
      applyTerminal(latest);
      return;
    }
    resumePayment(payReference, holdExpiresAt);
  };

  const toggleSeat = (label) => {
    if (!seatField.allowed) return;
    setSeatsFull(false);
    setSelectedSeats((current) => {
      const has = current.map(String).includes(String(label));
      if (has) return current.filter((seat) => String(seat) !== String(label));
      if (current.length >= requiredSeats) return current;
      return [...current, String(label)];
    });
  };

  const ctx = {
    picks: detail?.stands?.pick || [],
    drops: detail?.stands?.drop || [],
    trips,
  };

  const quote = preview?.quote;
  const toCollect = Number(quote?.to_collect) || 0;
  const shortfall = Number(preview?.payment?.shortfall) || 0;
  const nothingChanged = preview && (preview.changed_fields || []).length === 0;

  return (
    <Layout>
      <Container>
        <Page $rtl={rtl}>
          <Title>{t("ticket_edit_title", "Modify Booking")}</Title>
          <Steps>
            {STEP_KEYS.map(([key, fallback], index) => (
              <Step key={key} $active={step === index} $color={color}>
                {index + 1}. {t(key, fallback)}
              </Step>
            ))}
          </Steps>

          {busy && !options && !loadError ? <Muted>{t("common_loading", "Loading...")}</Muted> : null}
          {loadError ? <ErrorText>{loadError}</ErrorText> : null}
          {options && !options.editable ? (
            <Card>
              <p>{reasonText(options.reason)}</p>
              <Button type="button" $color={color} onClick={() => history.push("/tickets")}>
                {t("ticket_edit_back_tickets", "Back to my tickets")}
              </Button>
            </Card>
          ) : null}

          {options?.editable && step === 0 && (
            <Card>
              <p>
                <strong>{ticket?.booking_id}</strong>
                {" · "}
                {ticket?.boarding_date}
                {" · "}
                {(ticket?.seats || []).join(", ")}
              </p>
              <Muted>
                {ticket?.pick_stand_name} → {ticket?.drop_stand_name}
              </Muted>
              {ticket?.rescheduled_from_trip_id ? (
                <Muted>
                  {t("ticket_edit_rescheduled", "Rescheduled")}
                  {" · "}
                  {t("ticket_edit_rescheduled_from", "from Trip")} #{ticket.rescheduled_from_trip_id}
                  {ticket.rescheduled_from_date ? `, ${ticket.rescheduled_from_date}` : ""}
                </Muted>
              ) : null}
              <FieldList>
                {(options.fields || []).map((field) => (
                  <FieldRow key={field.field}>
                    <div>
                      <strong>{fieldLabel(field.field)}</strong>
                      {!field.allowed && field.reason ? <Muted>{reasonText(field.reason)}</Muted> : null}
                      {field.locks_at ? (
                        <Muted>
                          {t("ticket_edit_locks_at", "Locks at")} {field.locks_at}
                        </Muted>
                      ) : null}
                    </div>
                    <div>
                      <Badge $ok={field.allowed}>
                        {field.allowed
                          ? t("ticket_edit_editable", "Editable")
                          : t("ticket_edit_locked", "Locked")}
                      </Badge>
                      {field.remaining_edits != null ? (
                        <Muted>
                          {t("ticket_edit_changes_left", "{n} changes left").replace(
                            "{n}",
                            String(field.remaining_edits)
                          )}
                        </Muted>
                      ) : null}
                    </div>
                  </FieldRow>
                ))}
              </FieldList>
              <p>
                {t("ticket_edit_fee", "Change fee")}: {money(options.fee?.fee_if_changed_now, currency)}
                {options.fee?.mode === "fixed"
                  ? ` (${t("ticket_edit_fee_fixed", "Fixed")})`
                  : ""}
              </p>
              {options.fee?.mode === "percent" && options.fee.tiers.length > 0 ? (
                <Table>
                  <thead>
                    <tr>
                      <th>{t("ticket_edit_hours", "Hours before departure")}</th>
                      <th>%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {options.fee.tiers.map((tier) => (
                      <tr key={`${tier.hours}-${tier.charges_percent}`}>
                        <td>{tier.hours}</td>
                        <td>{tier.charges_percent}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : null}
              <Muted>{t("ticket_edit_refund_wallet", "Refunds go to your wallet")}</Muted>
              <Row>
                <Button type="button" $color={color} onClick={() => setStep(1)}>
                  {t("ticket_edit_continue", "Continue")}
                </Button>
              </Row>
            </Card>
          )}

          {options?.editable && step === 1 && (
            <Card>
              <Label>
                {t("ticket_edit_journey_date", "Journey date")}
                <JourneyDate
                  onChange={(date) => {
                    if (!date) return;
                    setJourneyDate(dayjs(date).format("YYYY-MM-DD"));
                  }}
                  value={journeyDate ? dayjs(journeyDate).toDate() : null}
                  clearIcon={null}
                  calendarIcon={null}
                  format="dd/MM/yyyy"
                  minDate={dayjs(cairoToday()).toDate()}
                  locale="en-GB"
                  calendarType="ISO 8601"
                  disabled={!dateField.allowed || busy}
                />
              </Label>
              {!dateField.allowed && dateField.reason ? <Muted>{reasonText(dateField.reason)}</Muted> : null}
              {tripsEmpty ? <Muted>{t("ticket_edit_no_trips", "No trips on this date.")}</Muted> : null}
              <TripList>
                {trips.map((trip) => {
                  const lockedTrip = !tripField.allowed && !trip.is_current;
                  return (
                    <TripCard
                      key={trip.subtrip_id}
                      type="button"
                      $color={color}
                      $selected={String(trip.subtrip_id) === String(subtripId)}
                      $current={trip.is_current}
                      disabled={lockedTrip}
                      onClick={() => setSubtripId(trip.subtrip_id)}
                    >
                      <strong>
                        {trip.pickup_time} – {trip.drop_time}
                      </strong>
                      <Muted>
                        #{trip.subtrip_id}
                        {trip.is_current ? ` · ${t("ticket_edit_current_trip", "Current trip")}` : ""}
                        {trip.adult_fair != null ? ` · ${money(trip.adult_fair, currency)}` : ""}
                      </Muted>
                    </TripCard>
                  );
                })}
              </TripList>
              <Row>
                <Button type="button" $ghost onClick={() => setStep(0)}>
                  {t("ticket_edit_back", "Back")}
                </Button>
                <Button type="button" $color={color} disabled={!subtripId} onClick={() => setStep(2)}>
                  {t("ticket_edit_continue", "Continue")}
                </Button>
              </Row>
            </Card>
          )}

          {options?.editable && step === 2 && (
            <Card>
              <Label>
                {t("ticket_edit_boarding", "Boarding point")}
                <ThemeSelect
                  id="change-boarding"
                  name="change-boarding"
                  isRTL={isRTL}
                  themeColor={color}
                  value={String(pickStandId || "")}
                  disabled={!pickField.allowed || busy}
                  onChange={(next) => reloadDetailForStand(next)}
                  options={pickOptions.map((stand) => ({
                    value: String(stand.id),
                    label: formatDroppingPointLabel(stand, stand.name),
                  }))}
                />
              </Label>
              <Label>
                {t("ticket_edit_dropping", "Drop point")}
                <ThemeSelect
                  id="change-dropping"
                  name="change-dropping"
                  isRTL={isRTL}
                  themeColor={color}
                  value={String(dropStandId || "")}
                  disabled={!dropField.allowed || busy}
                  onChange={(next) => setDropStandId(next)}
                  options={(detail?.stands?.drop || []).map((stand) => ({
                    value: String(stand.id),
                    label: formatDroppingPointLabel(stand, stand.name),
                  }))}
                />
              </Label>
              {seatField.allowed ? (
                <SeatNote>
                  {t(
                    "ticket_edit_seat_one_go",
                    "Change all the seats you need in one go. Each change counts as 1 seat edit, however many seats you move."
                  )}
                  {seatField.remaining_edits != null ? (
                    <>
                      {" "}
                      <strong>
                        {t("ticket_edit_seat_edits_left", "Seat edits left: {n}").replace(
                          "{n}",
                          String(seatField.remaining_edits)
                        )}
                      </strong>
                    </>
                  ) : null}
                </SeatNote>
              ) : null}
              <ChangeSeatMap
                journeyDate={journeyDate}
                subtripId={subtripId}
                pickStandId={pickStandId}
                seatMap={detail?.seat_map}
                unavailableSeats={detail?.unavailable_seats || []}
                liveSeats={liveSeats}
                ownSeats={ticket?.seats || []}
                sameRun={Boolean(detail?.same_run)}
                selectedSeats={selectedSeats}
                requiredCount={requiredSeats}
                locked={!seatField.allowed}
                onToggle={toggleSeat}
                onFull={() => setSeatsFull(true)}
                chooseLabel={t("ticket_edit_choose_seats", "Choose {n} seats").replace(
                  "{n}",
                  String(requiredSeats)
                )}
                labels={{
                  available: t("ticket_edit_seat_available", "Available"),
                  underBooking: t("ticket_edit_seat_under_booking", "Under booking"),
                  unavailable: t("ticket_edit_seat_unavailable", "Unavailable"),
                  booked: t("ticket_edit_seat_booked", "Booked"),
                  otherClass: t("ticket_edit_seat_other_class", "Other class"),
                  otherClassBooking: t("ticket_edit_seat_other_class_booking", "Other class booking"),
                  door: t("ticket_edit_seat_door", "Door"),
                  wc: t("ticket_edit_seat_wc", "WC"),
                  front: t("ticket_edit_seat_front", "FRONT"),
                }}
              />
              {seatsFull ? (
                <SeatWarning role="status">
                  {t(
                    "ticket_edit_seat_all_picked",
                    "All {n} seats are picked. Tap one of your picked seats to release it, then choose the new seat."
                  ).replace("{n}", String(requiredSeats))}
                </SeatWarning>
              ) : null}
              {seatField.allowed ? (
                <SeatSummary aria-live="polite">
                  {t("ticket_edit_seat_selected_count", "{selected}/{required} selected")
                    .replace("{selected}", String(selectedSeats.length))
                    .replace("{required}", String(requiredSeats))}
                  {seatDiff.changed ? ` · ${seatChangeText}` : ""}
                </SeatSummary>
              ) : null}
              <Row>
                <Button type="button" $ghost onClick={() => setStep(1)}>
                  {t("ticket_edit_back", "Back")}
                </Button>
                <Button
                  type="button"
                  $color={color}
                  disabled={!isSeatSelectionComplete(selectedSeats, requiredSeats) || !dropStandId}
                  onClick={() => setStep(3)}
                >
                  {t("ticket_edit_continue", "Continue")}
                </Button>
              </Row>
            </Card>
          )}

          {options?.editable && step === 3 && (
            <Card>
              <Label>
                {t("ticket_edit_note", "Note")}
                <Area
                  value={note}
                  disabled={!noteField.allowed || busy}
                  onChange={(event) => setNote(event.target.value)}
                />
              </Label>
              {!noteField.allowed && noteField.reason ? <Muted>{reasonText(noteField.reason)}</Muted> : null}
              <Row>
                <Button type="button" $ghost onClick={() => setStep(2)}>
                  {t("ticket_edit_back", "Back")}
                </Button>
                <Button type="button" $color={color} disabled={busy} onClick={runPreview}>
                  {t("ticket_edit_step_review", "Review")}
                </Button>
              </Row>
            </Card>
          )}

          {options?.editable && step === 4 && preview && (
            <Card>
              {nothingChanged ? <p>{t("ticket_edit_nothing_changed", "Nothing changed")}</p> : null}
              {!nothingChanged ? (
                <Table>
                  <tbody>
                    {(preview.changed_fields || []).map((field) => {
                      const change = preview.changes?.[field] || {};
                      return (
                        <tr key={field}>
                          <th>{fieldLabel(field)}</th>
                          <td>
                            {describeChange(field, change.from, ctx)} → {describeChange(field, change.to, ctx)}
                            {field === "seats" && seatDiff.changed ? <Muted>{seatChangeText}</Muted> : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              ) : null}
              <Quote>
                <dt>{t("ticket_edit_old_total", "Old total")}</dt>
                <dd>{money(quote?.old_total, currency)}</dd>
                <dt>{t("ticket_edit_new_total", "New total")}</dt>
                <dd>{money(quote?.new_total, currency)}</dd>
                <dt>{t("ticket_edit_fare_difference", "Fare difference")}</dt>
                <dd>{money(quote?.fare_difference, currency)}</dd>
                <dt>{t("ticket_edit_fee", "Change fee")}</dt>
                <dd>{money(quote?.change_fee, currency)}</dd>
                <dt>
                  {toCollect > 0
                    ? t("ticket_edit_to_pay", "Amount to pay")
                    : t("ticket_edit_to_refund", "Refund to wallet")}
                </dt>
                <dd>{money(toCollect > 0 ? quote?.to_collect : quote?.to_refund, currency)}</dd>
                <dt>{t("ticket_edit_offer_kept", "Offer kept")}</dt>
                <dd>
                  {quote?.offer_kept
                    ? t("ticket_edit_yes", "Yes")
                    : t("ticket_edit_no", "No")}
                </dd>
                <dt>{t("ticket_edit_wallet_balance", "Wallet balance")}</dt>
                <dd>{money(preview.payment?.wallet_balance, currency)}</dd>
              </Quote>
              {previewError?.message ? <ErrorText>{previewError.message}</ErrorText> : null}
              {(previewError?.errors || []).map((item) => (
                <ErrorText key={String(item)}>{String(item)}</ErrorText>
              ))}
              {(preview.errors || []).map((item) => (
                <ErrorText key={String(item)}>{String(item)}</ErrorText>
              ))}
              {holdExpiresAt ? (
                <Muted>
                  {t("ticket_edit_hold", "Seats held until")} {countdown(holdExpiresAt, now)}
                </Muted>
              ) : null}
              {geideaSessionId ? (
                <GeideaDropInCheckout
                  sessionId={geideaSessionId}
                  onSuccess={afterCard}
                  onError={afterCard}
                  onCancel={closeCard}
                  onClose={closeCard}
                />
              ) : null}
              <Row>
                <Button type="button" $ghost disabled={busy} onClick={() => setStep(3)}>
                  {t("ticket_edit_back", "Back")}
                </Button>
                {toCollect <= 0 ? (
                  <Button type="button" $color={color} disabled={busy || nothingChanged} onClick={confirmWallet}>
                    {t("ticket_edit_confirm", "Confirm change")}
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      $color={color}
                      disabled={busy || nothingChanged || shortfall > 0}
                      onClick={confirmWallet}
                    >
                      {t("ticket_edit_pay_wallet", "Pay from wallet")}
                    </Button>
                    {shortfall > 0 ? (
                      <Button
                        type="button"
                        $ghost
                        onClick={() => history.push("/tickets?panel=wallet&view=topup")}
                      >
                        {t("ticket_edit_topup", "Top up wallet")}
                      </Button>
                    ) : null}
                    <Button type="button" $ghost disabled={busy || nothingChanged} onClick={startCard}>
                      {t("ticket_edit_pay_card", "Pay by card")}
                    </Button>
                  </>
                )}
              </Row>
            </Card>
          )}

          {step === 5 && result && (
            <Card>
              <p>{statusMessage || t("ticket_edit_done", "Your ticket was changed.")}</p>
              <p>
                {result.ticket?.boarding_date || journeyDate}
                {" · "}
                {(result.ticket?.seats || selectedSeats).join(", ")}
              </p>
              <Muted>
                {t("ticket_edit_charged", "Charged")} {money(result.charged, currency)}
                {" · "}
                {t("ticket_edit_refunded", "Refunded")} {money(result.refunded, currency)}
              </Muted>
              <Muted>
                {t("ticket_edit_wallet_balance", "Wallet balance")} {money(result.wallet_balance, currency)}
              </Muted>
              <Row>
                <Button type="button" $color={color} onClick={() => history.push("/tickets")}>
                  {t("ticket_edit_back_tickets", "Back to my tickets")}
                </Button>
              </Row>
            </Card>
          )}
        </Page>
      </Container>
    </Layout>
  );
};

export default ChangeTicket;
