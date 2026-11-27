import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import languageData from "../../../lib/lang.config.json";
import {
  CANCEL_BLOCK_REASONS,
  cancelPassengerTicket,
  fetchTicketCancelPreview,
  formatTicketMoney,
  getActiveSeatsFromTicket,
  getCancelBlockReason,
  isAlreadyCancelledResponse,
  isCancelPostSuccessOrAlreadyDone,
  isCancelPreviewSuccess,
  isJourneyDateEditedTicket,
  pickPreviewSummary,
  pickPreviewTicketRow,
  previewAmountsChanged,
  resolveCancelErrorMessage,
  resolveTicketCancelIds,
} from "../../../services/passengerTicketsApi";
import {
  Box,
  BtnPrimary,
  BtnRow,
  BtnSecondary,
  DetailField,
  Disclaimer,
  LoadingWrap,
  Overlay,
  PolicySection,
  PolicyTable,
  PolicyTitle,
  RefundStatus,
  SeatActionBtn,
  SeatActions,
  SeatCheckLabel,
  SeatHint,
  SeatItem,
  SeatList,
  SeatSection,
  SeatSectionHeader,
  SeatSectionTitle,
  Subtitle,
  SuccessHighlight,
  SummaryLabel,
  SummaryTable,
  SummaryValue,
  Title,
} from "./TicketCancellation.styles";

const PREVIEW_DEBOUNCE_MS = 350;

const renderPolicyTable = (policy) => {
  if (!policy) return null;
  if (Array.isArray(policy) && policy.length > 0) {
    const columns = Object.keys(policy[0] || {});
    if (!columns.length) return null;
    return (
      <PolicyTable>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {policy.map((row, idx) => (
            <tr key={idx}>
              {columns.map((col) => (
                <td key={col}>{row[col] != null ? String(row[col]) : "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </PolicyTable>
    );
  }
  if (typeof policy === "object") {
    return (
      <PolicyTable>
        <tbody>
          {Object.entries(policy).map(([key, value]) => (
            <tr key={key}>
              <th>{key}</th>
              <td>{value != null ? String(value) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </PolicyTable>
    );
  }
  return null;
};

const SummaryBlock = ({ summary, currencyCode, lang }) => {
  if (!summary) return null;
  const t = (key, fallback) => languageData?.[key]?.[lang] || fallback;
  return (
    <SummaryTable>
      <SummaryLabel>{t("tickets_cancel_amount_paid", "Amount paid")}</SummaryLabel>
      <SummaryValue>{formatTicketMoney(summary.ticket_amount, currencyCode)}</SummaryValue>
      <SummaryLabel>{t("tickets_cancel_fee", "Cancellation fee")}</SummaryLabel>
      <SummaryValue>{formatTicketMoney(summary.cancel_fee, currencyCode)}</SummaryValue>
      <SummaryLabel>{t("tickets_cancel_refund", "Refund amount")}</SummaryLabel>
      <SummaryValue>{formatTicketMoney(summary.refund_amount, currencyCode)}</SummaryValue>
    </SummaryTable>
  );
};

const TicketCancellationModal = ({
  open,
  onClose,
  ticket,
  token,
  currencyCode = "",
  lang = "en",
  buttonColor = "#dc2626",
  onCancelled,
}) => {
  const history = useHistory();
  const [step, setStep] = useState("preview");
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewPayload, setPreviewPayload] = useState(null);
  const [firstSummary, setFirstSummary] = useState(null);
  const [latestSummary, setLatestSummary] = useState(null);
  const [cancelResult, setCancelResult] = useState(null);
  const [detail, setDetail] = useState("");
  const [feeUpdatedSeen, setFeeUpdatedSeen] = useState(false);
  const [selectableSeats, setSelectableSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [canCancel, setCanCancel] = useState(true);
  const [blockReason, setBlockReason] = useState(null);
  const previewSeq = useRef(0);
  const skipDebounceOnce = useRef(true);

  const t = useCallback(
    (key, fallback) => languageData?.[key]?.[lang] || fallback,
    [lang]
  );

  const { bookingId, ticketId } = resolveTicketCancelIds(ticket);

  const selectedKey = useMemo(
    () => selectedSeats.slice().sort().join("|"),
    [selectedSeats]
  );

  const resetState = useCallback(() => {
    setStep("preview");
    setPreviewPayload(null);
    setFirstSummary(null);
    setLatestSummary(null);
    setCancelResult(null);
    setDetail("");
    setFeeUpdatedSeen(false);
    setLoading(false);
    setPreviewLoading(false);
    setSelectableSeats([]);
    setSelectedSeats([]);
    setCanCancel(true);
    setBlockReason(null);
    previewSeq.current += 1;
    skipDebounceOnce.current = true;
  }, []);

  useEffect(() => {
    if (!open) {
      resetState();
    }
  }, [open, resetState]);

  // Product rule: journey-date-edited tickets are never cancellable.
  useEffect(() => {
    if (!open || !ticket) return;
    if (!isJourneyDateEditedTicket(ticket)) return;
    setCanCancel(false);
    setBlockReason(CANCEL_BLOCK_REASONS.journey_date_edited);
    toast.error(
      t(
        "tickets_cancel_error_journey_date_edited",
        "Tickets with a changed journey date are not eligible for cancellation."
      )
    );
    onClose();
  }, [open, ticket, onClose, t]);

  const handleAuthFailure = () => {
    toast.error(t("tickets_cancel_error_login", "Please log in to cancel your booking."));
    onClose();
    history.push("/login");
  };

  const finishAlreadyCancelled = useCallback(() => {
    toast.success(t("tickets_cancel_success", "Ticket cancelled"));
    if (typeof onCancelled === "function") {
      onCancelled();
    }
    onClose();
  }, [onCancelled, onClose, t]);

  const applyPreviewData = useCallback(
    (data, { seedFirstSummary } = {}) => {
      const summary = pickPreviewSummary(data);
      const row = pickPreviewTicketRow(data, ticketId);
      const fromApi =
        Array.isArray(row?.selectable_seats) && row.selectable_seats.length > 0
          ? row.selectable_seats.map((s) => String(s))
          : null;

      if (fromApi) {
        setSelectableSeats(fromApi);
        setSelectedSeats((prev) => {
          const kept = prev.filter((s) => fromApi.includes(s));
          return kept.length ? kept : fromApi;
        });
      }

      setPreviewPayload(data);
      setLatestSummary(summary);
      if (seedFirstSummary || !firstSummary) {
        setFirstSummary(summary);
      }
      if (isJourneyDateEditedTicket(ticket)) {
        setCanCancel(false);
        setBlockReason(CANCEL_BLOCK_REASONS.journey_date_edited);
      } else {
        setCanCancel(data?.can_cancel !== false);
        setBlockReason(getCancelBlockReason(data));
      }
    },
    [ticketId, firstSummary, ticket]
  );

  const loadPreviewForSeats = useCallback(
    async (seats, { seedFirstSummary = false, closeOnHardFail = false } = {}) => {
      if (!token || !bookingId || !ticketId) {
        toast.error(
          t("tickets_cancel_error_generic", "Could not cancel the ticket. Please try again.")
        );
        if (closeOnHardFail) onClose();
        return null;
      }

      if (!Array.isArray(seats) || seats.length < 1) {
        setLatestSummary(null);
        setCanCancel(false);
        setBlockReason("no_seats_selected");
        return null;
      }

      const seq = ++previewSeq.current;
      setPreviewLoading(true);
      try {
        const { response, body } = await fetchTicketCancelPreview(
          token,
          bookingId,
          ticketId,
          seats
        );
        if (seq !== previewSeq.current) return null;

        if (response.status === 401) {
          handleAuthFailure();
          return null;
        }

        if (isAlreadyCancelledResponse(body, response.status)) {
          finishAlreadyCancelled();
          return null;
        }

        if (!isCancelPreviewSuccess(body)) {
          toast.error(
            resolveCancelErrorMessage({
              httpStatus: response.status,
              body,
              lang,
              languageData,
              blockReason: getCancelBlockReason(body?.data),
            })
          );
          if (closeOnHardFail) onClose();
          return null;
        }

        applyPreviewData(body.data, { seedFirstSummary });
        return body.data;
      } catch {
        if (seq !== previewSeq.current) return null;
        toast.error(
          t("tickets_cancel_error_generic", "Could not cancel the ticket. Please try again.")
        );
        if (closeOnHardFail) onClose();
        return null;
      } finally {
        if (seq === previewSeq.current) {
          setPreviewLoading(false);
        }
      }
    },
    [
      token,
      bookingId,
      ticketId,
      lang,
      onClose,
      t,
      finishAlreadyCancelled,
      applyPreviewData,
    ]
  );

  // Seed seats from ticket, then load preview for selection.
  useEffect(() => {
    if (!open) return undefined;

    const initial = getActiveSeatsFromTicket(ticket);
    if (!initial.length) {
      // Fall back: open with empty selection and ask API without seats for selectable list.
      (async () => {
        setPreviewLoading(true);
        try {
          const { response, body } = await fetchTicketCancelPreview(
            token,
            bookingId,
            ticketId
          );
          if (response.status === 401) {
            handleAuthFailure();
            return;
          }
          if (isAlreadyCancelledResponse(body, response.status)) {
            finishAlreadyCancelled();
            return;
          }
          if (!isCancelPreviewSuccess(body)) {
            toast.error(
              resolveCancelErrorMessage({
                httpStatus: response.status,
                body,
                lang,
                languageData,
                blockReason: getCancelBlockReason(body?.data),
              })
            );
            onClose();
            return;
          }
          const row = pickPreviewTicketRow(body.data, ticketId);
          const seats = (row?.selectable_seats || []).map(String);
          setSelectableSeats(seats);
          setSelectedSeats(seats);
          if (seats.length) {
            await loadPreviewForSeats(seats, {
              seedFirstSummary: true,
              closeOnHardFail: true,
            });
          } else {
            applyPreviewData(body.data, { seedFirstSummary: true });
          }
        } catch {
          toast.error(
            t("tickets_cancel_error_generic", "Could not cancel the ticket. Please try again.")
          );
          onClose();
        } finally {
          setPreviewLoading(false);
        }
      })();
      return undefined;
    }

    setSelectableSeats(initial);
    setSelectedSeats(initial);
    skipDebounceOnce.current = true;
    loadPreviewForSeats(initial, { seedFirstSummary: true, closeOnHardFail: true });
    return undefined;
    // Only on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Re-preview when selection changes (after initial seed).
  useEffect(() => {
    if (!open || step !== "preview") return undefined;
    if (!selectableSeats.length) return undefined;
    if (skipDebounceOnce.current) {
      skipDebounceOnce.current = false;
      return undefined;
    }

    const timer = setTimeout(() => {
      loadPreviewForSeats(selectedSeats, { seedFirstSummary: false });
    }, PREVIEW_DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey, open, step]);

  const toggleSeat = (seat) => {
    skipDebounceOnce.current = false;
    setSelectedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat]
    );
    setFeeUpdatedSeen(false);
  };

  const selectAllSeats = () => {
    skipDebounceOnce.current = false;
    setSelectedSeats(selectableSeats.slice());
    setFeeUpdatedSeen(false);
  };

  const clearSeats = () => {
    skipDebounceOnce.current = false;
    setSelectedSeats([]);
    setLatestSummary(null);
    setCanCancel(false);
    setBlockReason("no_seats_selected");
    setFeeUpdatedSeen(false);
  };

  const executeCancel = async (summaryForDisplay, seats) => {
    setLoading(true);
    try {
      const { response, body } = await cancelPassengerTicket(token, {
        bookingId,
        ticketId,
        detail,
        seats,
      });

      if (response.status === 401) {
        handleAuthFailure();
        return;
      }

      if (!isCancelPostSuccessOrAlreadyDone(body, response.status)) {
        toast.error(
          resolveCancelErrorMessage({
            httpStatus: response.status,
            body,
            lang,
            languageData,
            blockReason: getCancelBlockReason(body?.data),
          })
        );
        return;
      }

      const alreadyDone = isAlreadyCancelledResponse(body, response.status);
      setCancelResult({
        ...(body?.data ?? {}),
        already_cancelled: alreadyDone,
      });
      setLatestSummary(summaryForDisplay);
      setStep("success");
      if (typeof onCancelled === "function") {
        onCancelled();
      }
      toast.success(
        body?.data?.is_partial
          ? t("tickets_cancel_partial_success", "Selected seats cancelled")
          : t("tickets_cancel_success", "Ticket cancelled")
      );
    } catch {
      toast.error(t("tickets_cancel_error_generic", "Could not cancel the ticket. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewYes = async () => {
    if (isJourneyDateEditedTicket(ticket)) {
      toast.error(
        resolveCancelErrorMessage({
          httpStatus: 400,
          body: previewPayload,
          lang,
          languageData,
          blockReason: CANCEL_BLOCK_REASONS.journey_date_edited,
        })
      );
      return;
    }
    if (selectedSeats.length < 1) {
      toast.error(
        t("tickets_cancel_select_one_seat", "Please select at least one seat to cancel.")
      );
      return;
    }
    if (!canCancel) {
      toast.error(
        resolveCancelErrorMessage({
          httpStatus: 400,
          body: previewPayload,
          lang,
          languageData,
          blockReason: blockReason || "journey_passed",
        })
      );
      return;
    }

    setLoading(true);
    try {
      const data = await loadPreviewForSeats(selectedSeats, { seedFirstSummary: false });
      if (!data) return;

      if (data.can_cancel === false) {
        const reason = getCancelBlockReason(data);
        if (reason === "already_cancelled") {
          finishAlreadyCancelled();
          return;
        }
        toast.error(
          resolveCancelErrorMessage({
            httpStatus: 400,
            body: { data },
            lang,
            languageData,
            blockReason: reason,
          })
        );
        return;
      }

      const summary = pickPreviewSummary(data);
      setLatestSummary(summary);

      if (previewAmountsChanged(firstSummary, summary) && !feeUpdatedSeen) {
        setFeeUpdatedSeen(true);
        setStep("fee-updated");
        return;
      }

      await executeCancel(summary, selectedSeats);
    } catch {
      toast.error(t("tickets_cancel_error_generic", "Could not cancel the ticket. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleFeeUpdatedConfirm = async () => {
    if (selectedSeats.length < 1 || !canCancel) return;
    await executeCancel(latestSummary, selectedSeats);
  };

  if (!open || typeof document === "undefined") return null;

  const policyTable = renderPolicyTable(previewPayload?.global_cancellation_policy);
  const confirmDisabled =
    loading ||
    previewLoading ||
    selectedSeats.length < 1 ||
    !canCancel;

  const modalContent = (
    <Overlay
      role="presentation"
      onClick={() => {
        if (!loading && step !== "success") onClose();
      }}
    >
      <Box
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-cancel-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {step === "preview" && (
          <>
            <Title id="ticket-cancel-modal-title">
              {t("tickets_cancel_modal_title", "Cancel ticket")}
            </Title>
            <Subtitle>
              {t(
                "tickets_cancel_select_seats_message",
                "Select the seats you want to cancel, then review the refund amounts."
              )}
            </Subtitle>

            <SeatSection>
              <SeatSectionHeader>
                <SeatSectionTitle>
                  {t("tickets_cancel_active_seats", "Active seats")}
                </SeatSectionTitle>
                <SeatActions>
                  <SeatActionBtn
                    type="button"
                    disabled={loading || previewLoading || !selectableSeats.length}
                    onClick={selectAllSeats}
                  >
                    {t("tickets_cancel_select_all", "Select all")}
                  </SeatActionBtn>
                  <SeatActionBtn
                    type="button"
                    disabled={loading || previewLoading || !selectedSeats.length}
                    onClick={clearSeats}
                  >
                    {t("tickets_cancel_clear_seats", "Clear")}
                  </SeatActionBtn>
                </SeatActions>
              </SeatSectionHeader>
              {selectableSeats.length > 0 ? (
                <SeatList>
                  {selectableSeats.map((seat) => {
                    const checked = selectedSeats.includes(seat);
                    return (
                      <SeatItem key={seat}>
                        <SeatCheckLabel $checked={checked}>
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={loading}
                            onChange={() => toggleSeat(seat)}
                          />
                          {seat}
                        </SeatCheckLabel>
                      </SeatItem>
                    );
                  })}
                </SeatList>
              ) : (
                <SeatHint>
                  {previewLoading
                    ? t("tickets_cancel_loading_preview", "Loading…")
                    : t("tickets_cancel_no_active_seats", "No active seats to cancel.")}
                </SeatHint>
              )}
              {selectedSeats.length < 1 && selectableSeats.length > 0 && (
                <SeatHint>
                  {t(
                    "tickets_cancel_select_one_seat",
                    "Please select at least one seat to cancel."
                  )}
                </SeatHint>
              )}
            </SeatSection>

            {previewLoading && !latestSummary ? (
              <LoadingWrap>{t("tickets_cancel_loading_preview", "Loading…")}</LoadingWrap>
            ) : (
              <>
                {latestSummary && (
                  <SummaryBlock
                    summary={latestSummary}
                    currencyCode={currencyCode}
                    lang={lang}
                  />
                )}
                {!canCancel && blockReason && selectedSeats.length > 0 && (
                  <Disclaimer>
                    {resolveCancelErrorMessage({
                      httpStatus: 400,
                      body: previewPayload,
                      lang,
                      languageData,
                      blockReason,
                    })}
                  </Disclaimer>
                )}
                <Disclaimer>
                  {t(
                    "tickets_cancel_disclaimer",
                    "Fees depend on time remaining at trip depart; waiting may increase the cancellation fee."
                  )}
                </Disclaimer>
                {policyTable && (
                  <PolicySection>
                    <PolicyTitle>
                      {t("tickets_cancel_policy_title", "Cancellation policy")}
                    </PolicyTitle>
                    {policyTable}
                  </PolicySection>
                )}
                <DetailField
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  placeholder={t(
                    "tickets_cancel_detail_placeholder",
                    "Optional note (optional)"
                  )}
                  disabled={loading}
                />
                <BtnRow>
                  <BtnSecondary type="button" disabled={loading} onClick={onClose}>
                    {t("tickets_cancel_confirm_no", "No, keep booking")}
                  </BtnSecondary>
                  <BtnPrimary
                    type="button"
                    $bg={buttonColor}
                    disabled={confirmDisabled}
                    onClick={handlePreviewYes}
                  >
                    {loading
                      ? t("tickets_cancel_submitting", "Cancelling…")
                      : t("tickets_cancel_confirm_yes", "Yes, cancel selected seats")}
                  </BtnPrimary>
                </BtnRow>
              </>
            )}
          </>
        )}

        {step === "fee-updated" && (
          <>
            <Title id="ticket-cancel-modal-title">
              {t("tickets_cancel_fee_updated_title", "Fee updated")}
            </Title>
            <Subtitle>
              {t(
                "tickets_cancel_fee_updated_message",
                "The cancellation fee or refund amount has changed. Please review the updated amounts."
              )}
            </Subtitle>
            <SummaryBlock summary={latestSummary} currencyCode={currencyCode} lang={lang} />
            <BtnRow>
              <BtnSecondary type="button" disabled={loading} onClick={onClose}>
                {t("tickets_cancel_confirm_no", "No, keep booking")}
              </BtnSecondary>
              <BtnPrimary
                type="button"
                $bg={buttonColor}
                disabled={loading || !canCancel || selectedSeats.length < 1}
                onClick={handleFeeUpdatedConfirm}
              >
                {t("tickets_cancel_confirm_final", "Confirm cancellation")}
              </BtnPrimary>
            </BtnRow>
          </>
        )}

        {step === "success" && (
          <>
            <Title id="ticket-cancel-modal-title">
              {cancelResult?.is_partial
                ? t("tickets_cancel_partial_success", "Selected seats cancelled")
                : t("tickets_cancel_success", "Ticket cancelled")}
            </Title>
            <SuccessHighlight>
              {cancelResult?.already_cancelled
                ? t(
                    "tickets_cancel_already_done",
                    "This ticket was already cancelled."
                  )
                : cancelResult?.is_partial
                  ? t(
                      "tickets_cancel_partial_success_detail",
                      "The selected seats have been cancelled. Remaining seats stay active."
                    )
                  : t("tickets_cancel_success_detail", "Your ticket has been cancelled.")}
            </SuccessHighlight>
            <SummaryTable style={{ marginTop: 16 }}>
              <SummaryLabel>{t("tickets_cancel_fee", "Cancellation fee")}</SummaryLabel>
              <SummaryValue>
                {formatTicketMoney(cancelResult?.cancel_fee, currencyCode)}
              </SummaryValue>
              <SummaryLabel>{t("tickets_cancel_refund", "Refund amount")}</SummaryLabel>
              <SummaryValue>
                {formatTicketMoney(cancelResult?.refund_amount, currencyCode)}
              </SummaryValue>
            </SummaryTable>
            {cancelResult?.refund_status != null &&
              cancelResult.refund_status !== "" &&
              (String(cancelResult.refund_status).toLowerCase() === "done" ? (
                <RefundStatus>
                  {t(
                    "tickets_cancel_refund_wallet_done",
                    "Refund has been credited to your wallet."
                  )}
                </RefundStatus>
              ) : (
                <RefundStatus>
                  {t(
                    "tickets_cancel_refund_pending",
                    "Refund is pending and will be processed shortly."
                  )}{" "}
                  ({t("tickets_cancel_refund_status", "Refund status")}:{" "}
                  {String(cancelResult.refund_status)})
                </RefundStatus>
              ))}
            <BtnRow>
              <BtnPrimary type="button" $bg={buttonColor} onClick={onClose}>
                {t("tickets_cancel_done_btn", "Done")}
              </BtnPrimary>
            </BtnRow>
          </>
        )}
      </Box>
    </Overlay>
  );

  return createPortal(modalContent, document.body);
};

export default TicketCancellationModal;
