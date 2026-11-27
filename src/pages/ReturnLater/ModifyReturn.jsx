import { useCallback, useEffect, useState } from "react";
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
import languageData from "../../lib/lang.config.json";
import {
  canModifyReturn,
  formatReturnLaterMoney,
  isValidReturnLaterDate,
  returnLaterMaxDate,
  returnLaterMinDate,
  seatCountMatches,
} from "../../helpers/returnLater.js";
import { resolveGeideaLanguage } from "../../helpers/geideaLanguage.js";
import {
  classifyReturnLaterError,
  fetchReturnLaterClasses,
  fetchReturnLaterSeatmap,
  getReturnLaterByBooking,
  getReturnLaterEntitlement,
  modifyReturnLater,
  previewReturnLaterModify,
  searchReturnLaterTrips,
  startReturnLaterModifyPayment,
} from "../../services/returnLaterApi.js";
import {
  Button,
  Card,
  ErrorText,
  JourneyDate,
  Label,
  Muted,
  Page,
  Quote,
  Row,
  SeatNote,
  Title,
  TripCard,
  TripList,
} from "./ReturnLater.styles";

const t = (lang, key, fallback) =>
  languageData?.[key]?.[lang] || fallback;

const ModifyReturn = () => {
  const { entitlementId, bookingId } = useParams();
  const history = useHistory();
  const { isRTL } = useRTLContext();
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const theme = webSettingData?.buttoncolor || "#1e40af";
  const token = localStorage.getItem("token") || "";

  const [entitlement, setEntitlement] = useState(null);
  const [error, setError] = useState("");
  const [returnDate, setReturnDate] = useState(null);
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [seatPayload, setSeatPayload] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [pickstand, setPickstand] = useState("");
  const [dropstand, setDropstand] = useState("");
  const [boardingOptions, setBoardingOptions] = useState([]);
  const [droppingOptions, setDroppingOptions] = useState([]);
  const [classId, setClassId] = useState("");
  const [classOptions, setClassOptions] = useState([]);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [showPay, setShowPay] = useState(false);

  const requiredSeats = Number(entitlement?.seat_count || 0);

  const load = useCallback(async () => {
    if (!token) {
      history.push("/login");
      return;
    }
    try {
      const data = entitlementId
        ? await getReturnLaterEntitlement({ id: entitlementId, token, language: lang })
        : await getReturnLaterByBooking({ bookingId, token, language: lang });
      setEntitlement(data);
      if (!canModifyReturn(data)) {
        setError(
          t(lang, "return_later_status_used", "Return confirmed") +
            " — modify not available"
        );
      }
    } catch (err) {
      setError(err?.message || t(lang, "return_later_not_found", "Return entitlement not found."));
    }
  }, [entitlementId, bookingId, token, lang, history]);

  useEffect(() => {
    load();
  }, [load]);

  const body = () => ({
    entitlement_id: entitlement.entitlement_id || entitlement.id,
    class_id: classId,
    seatnumbers: selectedSeats.join(","),
    trip_id: selectedTrip?.trip_id || selectedTrip?.tripid,
    subtrip_id:
      selectedTrip?.subtripId || selectedTrip?.subtrip_id || selectedTrip?.id,
    journeyDate: dayjs(returnDate).format("YYYY-MM-DD"),
    journeydate: dayjs(returnDate).format("YYYY-MM-DD"),
    pickstand,
    dropstand,
    pay_method: "wallet",
  });

  const runSearch = async () => {
    if (
      !isValidReturnLaterDate({
        returnDate,
        outboundJourneyDate: entitlement?.outbound_journey_date,
        validUntil: entitlement?.valid_until,
      })
    ) {
      toast.error(
        t(
          lang,
          "return_later_date_error",
          "Return date must be after outbound and on or before {date}."
        ).replace("{date}", String(entitlement?.valid_until || "").slice(0, 10))
      );
      return;
    }
    setBusy(true);
    try {
      const result = await searchReturnLaterTrips({
        entitlementId: entitlement.entitlement_id || entitlement.id,
        journeyDate: dayjs(returnDate).format("YYYY-MM-DD"),
        token,
        language: lang,
      });
      setTrips(result.trips || []);
    } catch (err) {
      toast.error(err?.message || "Search failed");
    } finally {
      setBusy(false);
    }
  };

  const openTrip = async (trip) => {
    setSelectedTrip(trip);
    setBusy(true);
    try {
      const data = await fetchReturnLaterSeatmap({
        entitlementId: entitlement.entitlement_id || entitlement.id,
        tripId: trip.trip_id || trip.tripid,
        subtripId: trip.subtripId || trip.subtrip_id || trip.id,
        journeyDate: dayjs(returnDate).format("YYYY-MM-DD"),
        token,
        language: lang,
      });
      setSeatPayload(data);
      setBoardingOptions(
        (data?.pickup_points || data?.boardings || []).map((p) => ({
          value: String(p.id ?? p.pickid),
          label: p.stand_name || p.place || p.name || String(p.id),
        }))
      );
      setDroppingOptions(
        (data?.drop_points || data?.droppings || []).map((p) => ({
          value: String(p.id ?? p.dropid),
          label: p.stand_name || p.place || p.name || String(p.id),
        }))
      );
      const route = entitlement?.return_route || {};
      const classes = await fetchReturnLaterClasses({
        entitlementId: entitlement.entitlement_id || entitlement.id,
        tripId: trip.trip_id || trip.tripid,
        subtripId: trip.subtripId || trip.subtrip_id || trip.id,
        journeyDate: dayjs(returnDate).format("YYYY-MM-DD"),
        pickLocationId: route.pick_location_id,
        dropLocationId: route.drop_location_id,
        token,
        language: lang,
      });
      setClassOptions(
        (classes?.available_classes || []).map((c) => ({
          value: String(c.class_id),
          label: c.class_name,
        }))
      );
      setClassId(
        String(
          classes?.original_class_id ||
            classes?.available_classes?.[0]?.class_id ||
            entitlement.original_class_id ||
            ""
        )
      );
    } catch (err) {
      toast.error(err?.message || "Failed to load trip");
    } finally {
      setBusy(false);
    }
  };

  const runPreview = async () => {
    if (!seatCountMatches(selectedSeats, requiredSeats)) {
      toast.error(
        t(
          lang,
          "return_later_seat_count_error",
          "Select exactly {count} seats (full group)."
        ).replace("{count}", String(requiredSeats))
      );
      return;
    }
    setBusy(true);
    try {
      const data = await previewReturnLaterModify({
        payload: body(),
        token,
        language: lang,
      });
      setPreview(data);
    } catch (err) {
      toast.error(err?.message || "Preview failed");
    } finally {
      setBusy(false);
    }
  };

  const applyModify = async ({ payCard = false } = {}) => {
    setBusy(true);
    try {
      const delta = Number(preview?.modification_delta || 0);
      if (delta > 0 && payCard) {
        const pay = await startReturnLaterModifyPayment(
          {
            ...body(),
            pay_method: "geidea",
            callbackUrl: `${window.location.origin}/tickets`,
            dropInCheckout: true,
            UiMode: "dropin",
            language: resolveGeideaLanguage(lang),
          },
          lang
        );
        const sid = pay?.sessionId || pay?.session_id;
        if (!sid) throw new Error(pay?.message || "Payment session failed");
        setSessionId(sid);
        setShowPay(true);
        return;
      }
      try {
        await modifyReturnLater({
          payload: body(),
          token,
          language: lang,
        });
        toast.success(
          t(lang, "return_later_confirm_success", "Return trip confirmed.")
        );
        history.push("/tickets");
      } catch (err) {
        if (classifyReturnLaterError(err) === "payment_required") {
          await applyModify({ payCard: true });
          return;
        }
        throw err;
      }
    } catch (err) {
      toast.error(err?.message || "Modify failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <Container>
        <Page dir={isRTL ? "rtl" : "ltr"}>
          <Title>
            {t(lang, "return_later_modify_title", "Change return trip")}
          </Title>
          {error ? <ErrorText>{error}</ErrorText> : null}
          {entitlement ? (
            <Muted>
              {t(lang, "return_later_modify_preview", "Modification preview")} ·{" "}
              {t(lang, "return_later_valid_until", "Choose return by")}{" "}
              {String(entitlement.valid_until || "").slice(0, 10)}
            </Muted>
          ) : null}

          <Card>
            <Label>{t(lang, "return_later_step_date", "Date")}</Label>
            <Row>
              <JourneyDate
                onChange={setReturnDate}
                value={returnDate}
                clearIcon={null}
                format="dd/MM/yyyy"
                minDate={returnLaterMinDate(entitlement?.outbound_journey_date)}
                maxDate={returnLaterMaxDate(entitlement?.valid_until) || undefined}
                locale="en-GB"
              />
              <Button type="button" $bg={theme} disabled={busy} onClick={runSearch}>
                {t(lang, "return_later_step_trip", "Trip")}
              </Button>
            </Row>
          </Card>

          {trips.length > 0 ? (
            <Card>
              <TripList>
                {trips.map((trip) => {
                  const id = trip.subtripId || trip.id || trip.trip_id;
                  return (
                    <TripCard
                      key={String(id)}
                      type="button"
                      $color={theme}
                      $active={
                        String(selectedTrip?.subtripId || selectedTrip?.id) ===
                        String(id)
                      }
                      onClick={() => openTrip(trip)}
                    >
                      <strong>{trip.company_name || trip.company || "Bus"}</strong>
                    </TripCard>
                  );
                })}
              </TripList>
            </Card>
          ) : null}

          {seatPayload ? (
            <Card>
              <SeatNote>
                {t(
                  lang,
                  "return_later_seat_count_error",
                  "Select exactly {count} seats (full group)."
                ).replace("{count}", String(requiredSeats))}
              </SeatNote>
              <Row>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <Label>{t(lang, "ticket_edit_boarding", "Boarding point")}</Label>
                  <ThemeSelect
                    isRTL={isRTL}
                    themeColor={theme}
                    options={boardingOptions}
                    value={pickstand}
                    onChange={setPickstand}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <Label>{t(lang, "ticket_edit_dropping", "Drop point")}</Label>
                  <ThemeSelect
                    isRTL={isRTL}
                    themeColor={theme}
                    options={droppingOptions}
                    value={dropstand}
                    onChange={setDropstand}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <Label>{t(lang, "return_later_step_class", "Class")}</Label>
                  <ThemeSelect
                    isRTL={isRTL}
                    themeColor={theme}
                    options={classOptions}
                    value={classId}
                    onChange={setClassId}
                  />
                </div>
              </Row>
              <ChangeSeatMap
                seatMap={
                  seatPayload?.seat_map ||
                  seatPayload?.seatmap ||
                  seatPayload?.seatlayout ||
                  seatPayload
                }
                liveSeats={seatPayload}
                selectedSeats={selectedSeats}
                requiredCount={requiredSeats}
                onToggle={(seatName) => {
                  setSelectedSeats((prev) => {
                    const key = String(seatName);
                    if (prev.includes(key)) return prev.filter((s) => s !== key);
                    if (requiredSeats > 0 && prev.length >= requiredSeats) return prev;
                    return [...prev, key];
                  });
                }}
              />
              <Row>
                <Button type="button" $bg={theme} disabled={busy} onClick={runPreview}>
                  {t(lang, "return_later_modify_preview", "Modification preview")}
                </Button>
              </Row>
            </Card>
          ) : null}

          {preview ? (
            <Card>
              <Quote>
                <div>
                  {t(lang, "return_later_change_fee", "Change fee")}:{" "}
                  {formatReturnLaterMoney(
                    preview.change_fee,
                    entitlement?.currency
                  )}
                </div>
                <div>
                  Delta:{" "}
                  {formatReturnLaterMoney(
                    preview.modification_delta,
                    entitlement?.currency
                  )}
                </div>
                <div>
                  {preview.adjustment ||
                    t(lang, "return_later_no_extra", "No extra charge")}
                </div>
              </Quote>
              <Row>
                <Button
                  type="button"
                  $bg={theme}
                  disabled={busy}
                  onClick={() => applyModify({ payCard: false })}
                >
                  {t(lang, "return_later_step_confirm", "Confirm")}
                </Button>
                {Number(preview.modification_delta || 0) > 0 ? (
                  <Button
                    type="button"
                    $bg="#0f766e"
                    disabled={busy}
                    onClick={() => applyModify({ payCard: true })}
                  >
                    {t(
                      lang,
                      "return_later_additional_payment",
                      "Additional payment"
                    )}
                  </Button>
                ) : null}
              </Row>
            </Card>
          ) : null}

          {showPay && sessionId ? (
            <GeideaDropInCheckout
              sessionId={sessionId}
              onSuccess={() => {
                setShowPay(false);
                toast.success(
                  t(lang, "return_later_confirm_success", "Return trip confirmed.")
                );
                history.push("/tickets");
              }}
              onError={(err) => {
                toast.error(err?.message || "Payment failed");
                setShowPay(false);
              }}
              onCancel={() => setShowPay(false)}
            />
          ) : null}
        </Page>
      </Container>
    </Layout>
  );
};

export default ModifyReturn;
