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
import languageData from "../../lib/lang.config.json";
import {
  canAddReturn,
  formatReturnLaterMoney,
  isValidReturnLaterDate,
  returnLaterMaxDate,
  returnLaterMinDate,
  seatCountMatches,
} from "../../helpers/returnLater.js";
import { resolveGeideaLanguage } from "../../helpers/geideaLanguage.js";
import {
  classifyReturnLaterError,
  confirmReturnLater,
  fetchReturnLaterClasses,
  fetchReturnLaterSeatmap,
  getReturnLaterByBooking,
  getReturnLaterEntitlement,
  quoteReturnLaterClass,
  searchReturnLaterTrips,
  startReturnLaterUpgradePayment,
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
  Step,
  Steps,
  Title,
  TripCard,
  TripList,
} from "./ReturnLater.styles";

const t = (lang, key, fallback) =>
  languageData?.[key]?.[lang] || fallback;

const ChooseReturn = () => {
  const { entitlementId, bookingId } = useParams();
  const history = useHistory();
  const { isRTL } = useRTLContext();
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const theme = webSettingData?.buttoncolor || "#1e40af";
  const token = localStorage.getItem("token") || "";

  const [entitlement, setEntitlement] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [step, setStep] = useState(0);
  const [returnDate, setReturnDate] = useState(null);
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [seatPayload, setSeatPayload] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [boardingOptions, setBoardingOptions] = useState([]);
  const [droppingOptions, setDroppingOptions] = useState([]);
  const [pickstand, setPickstand] = useState("");
  const [dropstand, setDropstand] = useState("");
  const [classesPayload, setClassesPayload] = useState(null);
  const [classId, setClassId] = useState("");
  const [classQuote, setClassQuote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [showPay, setShowPay] = useState(false);

  const requiredSeats = Number(
    seatPayload?.required_seat_count ??
      entitlement?.seat_count ??
      entitlement?.passenger_count ??
      0
  );

  const loadEntitlement = useCallback(async () => {
    if (!token) {
      toast.error(
        t(lang, "return_later_login_required", "Please log in to manage your return entitlement.")
      );
      history.push("/login");
      return;
    }
    setBusy(true);
    setLoadError("");
    try {
      const data = entitlementId
        ? await getReturnLaterEntitlement({
            id: entitlementId,
            token,
            language: lang,
          })
        : await getReturnLaterByBooking({
            bookingId,
            token,
            language: lang,
          });
      setEntitlement(data);
      if (!canAddReturn(data)) {
        setLoadError(
          t(lang, "return_later_status_expired", "Return entitlement expired")
        );
      }
    } catch (error) {
      setLoadError(
        error?.message ||
          t(lang, "return_later_not_found", "Return entitlement not found.")
      );
      if (classifyReturnLaterError(error) === "unauthorized") {
        history.push("/login");
      }
    } finally {
      setBusy(false);
    }
  }, [entitlementId, bookingId, token, lang, history]);

  useEffect(() => {
    loadEntitlement();
  }, [loadEntitlement]);

  const stepLabels = useMemo(
    () => [
      t(lang, "return_later_step_date", "Date"),
      t(lang, "return_later_step_trip", "Trip"),
      t(lang, "return_later_step_seats", "Seats"),
      t(lang, "return_later_step_class", "Class"),
      t(lang, "return_later_step_confirm", "Confirm"),
    ],
    [lang]
  );

  const searchTrips = async () => {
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
      setSelectedTrip(null);
      setStep(1);
    } catch (error) {
      toast.error(error?.message || "Search failed");
    } finally {
      setBusy(false);
    }
  };

  const openSeatmap = async (trip) => {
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
      setSelectedSeats([]);
      setStep(2);
    } catch (error) {
      toast.error(error?.message || "Seat map failed");
    } finally {
      setBusy(false);
    }
  };

  const loadClasses = async () => {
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
      const route = entitlement?.return_route || {};
      const data = await fetchReturnLaterClasses({
        entitlementId: entitlement.entitlement_id || entitlement.id,
        tripId: selectedTrip.trip_id || selectedTrip.tripid,
        subtripId:
          selectedTrip.subtripId || selectedTrip.subtrip_id || selectedTrip.id,
        journeyDate: dayjs(returnDate).format("YYYY-MM-DD"),
        pickLocationId: route.pick_location_id,
        dropLocationId: route.drop_location_id,
        pickstand,
        token,
        language: lang,
      });
      setClassesPayload(data);
      const first =
        data?.available_classes?.find((c) => c.has_group_capacity) ||
        data?.available_classes?.[0];
      setClassId(first ? String(first.class_id) : "");
      setStep(3);
    } catch (error) {
      toast.error(error?.message || "Classes failed");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!classId || !entitlement) return;
      try {
        const q = await quoteReturnLaterClass({
          entitlementId: entitlement.entitlement_id || entitlement.id,
          classId,
          token,
          language: lang,
        });
        if (!cancelled) setClassQuote(q);
      } catch {
        if (!cancelled) setClassQuote(null);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [classId, entitlement, token, lang]);

  const confirmBody = () => ({
    entitlement_id: entitlement.entitlement_id || entitlement.id,
    class_id: classId,
    seatnumbers: selectedSeats.join(","),
    trip_id: selectedTrip.trip_id || selectedTrip.tripid,
    subtrip_id:
      selectedTrip.subtripId || selectedTrip.subtrip_id || selectedTrip.id,
    journeyDate: dayjs(returnDate).format("YYYY-MM-DD"),
    journeydate: dayjs(returnDate).format("YYYY-MM-DD"),
    pickstand,
    dropstand,
    pay_method: "wallet",
  });

  const handleConfirm = async ({ useWallet = true } = {}) => {
    setBusy(true);
    try {
      const difference = Number(classQuote?.difference || 0);
      const needsPay =
        difference > 0 &&
        (classQuote?.adjustment === "additional_payment" || difference > 0);

      if (needsPay && !useWallet) {
        const pay = await startReturnLaterUpgradePayment(
          {
            ...confirmBody(),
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
        await confirmReturnLater({
          payload: {
            ...confirmBody(),
            pay_method: useWallet ? "wallet" : "geidea",
          },
          token,
          language: lang,
        });
        toast.success(
          t(lang, "return_later_confirm_success", "Return trip confirmed.")
        );
        history.push("/tickets");
      } catch (error) {
        if (classifyReturnLaterError(error) === "payment_required") {
          toast.info(
            t(
              lang,
              "return_later_upgrade_required",
              "Class upgrade requires additional payment."
            )
          );
          await handleConfirm({ useWallet: false });
          return;
        }
        throw error;
      }
    } catch (error) {
      toast.error(error?.message || "Confirm failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <Container>
        <Page dir={isRTL ? "rtl" : "ltr"}>
          <Title>
            {t(lang, "return_later_wizard_title", "Choose your return")}
          </Title>
          <Muted>
            {entitlement?.valid_until
              ? `${t(lang, "return_later_valid_until", "Choose return by")} ${String(
                  entitlement.valid_until
                ).slice(0, 10)}`
              : null}
          </Muted>

          {loadError ? <ErrorText>{loadError}</ErrorText> : null}

          <Steps>
            {stepLabels.map((label, index) => (
              <Step
                key={label}
                $active={step === index}
                $color={theme}
                type="button"
              >
                {index + 1}. {label}
              </Step>
            ))}
          </Steps>

          {step === 0 && entitlement ? (
            <Card>
              <Label>{t(lang, "return_later_step_date", "Date")}</Label>
              <Row>
                <JourneyDate
                  onChange={setReturnDate}
                  value={returnDate}
                  clearIcon={null}
                  format="dd/MM/yyyy"
                  minDate={returnLaterMinDate(entitlement.outbound_journey_date)}
                  maxDate={returnLaterMaxDate(entitlement.valid_until) || undefined}
                  locale="en-GB"
                />
                <Button
                  type="button"
                  $bg={theme}
                  disabled={busy || !returnDate}
                  onClick={searchTrips}
                >
                  {t(lang, "return_later_step_trip", "Trip")}
                </Button>
              </Row>
            </Card>
          ) : null}

          {step === 1 ? (
            <Card>
              <TripList>
                {trips.length === 0 ? (
                  <Muted>
                    {t(
                      lang,
                      "search_form_error_no_buses",
                      "No buses found for the selected route and date"
                    )}
                  </Muted>
                ) : (
                  trips.map((trip) => {
                    const id = trip.subtripId || trip.id || trip.trip_id;
                    return (
                      <TripCard
                        key={String(id)}
                        type="button"
                        $color={theme}
                        onClick={() => openSeatmap(trip)}
                      >
                        <strong>
                          {trip.company_name || trip.company || "Bus"}
                        </strong>
                        <div>
                          {(trip.start_time || trip.pickup_points?.[0]?.time || "") +
                            " → " +
                            (trip.end_time || trip.drop_points?.[0]?.time || "")}
                        </div>
                      </TripCard>
                    );
                  })
                )}
              </TripList>
            </Card>
          ) : null}

          {step === 2 && seatPayload ? (
            <Card>
              <SeatNote>
                {t(
                  lang,
                  "return_later_seat_count_error",
                  "Select exactly {count} seats (full group)."
                ).replace("{count}", String(requiredSeats))}
              </SeatNote>
              <Row>
                <div style={{ minWidth: 200, flex: 1 }}>
                  <Label>
                    {t(lang, "ticket_edit_boarding", "Boarding point")}
                  </Label>
                  <ThemeSelect
                    isRTL={isRTL}
                    themeColor={theme}
                    options={boardingOptions}
                    value={pickstand}
                    onChange={setPickstand}
                    placeholder="—"
                  />
                </div>
                <div style={{ minWidth: 200, flex: 1 }}>
                  <Label>
                    {t(lang, "ticket_edit_dropping", "Drop point")}
                  </Label>
                  <ThemeSelect
                    isRTL={isRTL}
                    themeColor={theme}
                    options={droppingOptions}
                    value={dropstand}
                    onChange={setDropstand}
                    placeholder="—"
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
                    if (prev.includes(key)) {
                      return prev.filter((s) => s !== key);
                    }
                    if (requiredSeats > 0 && prev.length >= requiredSeats) {
                      return prev;
                    }
                    return [...prev, key];
                  });
                }}
                onFull={() =>
                  toast.error(
                    t(
                      lang,
                      "return_later_seat_count_error",
                      "Select exactly {count} seats (full group)."
                    ).replace("{count}", String(requiredSeats))
                  )
                }
              />
              <Button
                type="button"
                $bg={theme}
                disabled={busy || !pickstand || !dropstand}
                onClick={loadClasses}
                style={{ marginTop: 12 }}
              >
                {t(lang, "return_later_step_class", "Class")}
              </Button>
            </Card>
          ) : null}

          {step === 3 && classesPayload ? (
            <Card>
              <Label>{t(lang, "return_later_step_class", "Class")}</Label>
              <ThemeSelect
                isRTL={isRTL}
                themeColor={theme}
                value={classId}
                onChange={setClassId}
                options={(classesPayload.available_classes || []).map((c) => ({
                  value: String(c.class_id),
                  label: `${c.class_name} (${c.available_seats})`,
                }))}
              />
              {classQuote ? (
                <Quote style={{ marginTop: 12 }}>
                  <div>
                    {t(lang, "return_later_locked_return_fare", "Locked return fare")}
                    :{" "}
                    {formatReturnLaterMoney(
                      classQuote.original_locked_fare ??
                        entitlement.locked_return_fare,
                      entitlement.currency
                    )}
                  </div>
                  <div>
                    Selected:{" "}
                    {formatReturnLaterMoney(
                      classQuote.selected_fare,
                      entitlement.currency
                    )}
                  </div>
                  <div>
                    {classQuote.adjustment === "wallet_credit"
                      ? t(lang, "return_later_wallet_credit", "Wallet credit")
                      : classQuote.adjustment === "additional_payment"
                        ? t(
                            lang,
                            "return_later_additional_payment",
                            "Additional payment"
                          )
                        : t(lang, "return_later_no_extra", "No extra charge")}
                    {classQuote.difference != null
                      ? `: ${formatReturnLaterMoney(
                          Math.abs(Number(classQuote.difference)),
                          entitlement.currency
                        )}`
                      : ""}
                  </div>
                </Quote>
              ) : null}
              <Button
                type="button"
                $bg={theme}
                disabled={busy || !classId}
                onClick={() => setStep(4)}
                style={{ marginTop: 12 }}
              >
                {t(lang, "return_later_step_confirm", "Confirm")}
              </Button>
            </Card>
          ) : null}

          {step === 4 ? (
            <Card>
              <Quote>
                <div>
                  {dayjs(returnDate).format("YYYY-MM-DD")} · seats{" "}
                  {selectedSeats.join(", ")}
                </div>
              </Quote>
              <Row>
                <Button
                  type="button"
                  $bg={theme}
                  disabled={busy}
                  onClick={() => handleConfirm({ useWallet: true })}
                >
                  {t(lang, "return_later_step_confirm", "Confirm")}
                </Button>
                {Number(classQuote?.difference || 0) > 0 ? (
                  <Button
                    type="button"
                    $bg="#0f766e"
                    disabled={busy}
                    onClick={() => handleConfirm({ useWallet: false })}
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

export default ChooseReturn;
