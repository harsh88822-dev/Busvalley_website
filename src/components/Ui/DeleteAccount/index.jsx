import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { useRTLContext } from "../../RTLProvider";
import languageData from "../../../lib/lang.config.json";
import TextField from "../../../bootstrap/TextField";
import { toast } from "react-toastify";
import { logoutUser } from "../../../services/pushNotifications";
import styled from "styled-components";
import {
  FormWrapper,
  Title,
  Description,
  RadioGroup,
  RadioOption,
  RadioInput,
  RadioLabel,
  RadioText,
  OtherReasonWrapper,
  SubmitButton,
  WarningText,
} from "./DeleteAccount.styles";

/* ── Confirm modal ─────────────────────────────────────────────── */
const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.55);
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ModalBox = styled.div`
  background: #ffffff;
  border-radius: 14px;
  padding: 32px 28px 24px;
  width: 90%;
  max-width: 450px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  text-align: center;
`;

const ModalTitle = styled.h3`
  font-size: 19px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 10px 0;
  line-height: 1.4;
`;

const ModalSubtitle = styled.p`
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 24px 0;
  line-height: 1.5;
`;

const ModalBtnRow = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
`;

const BtnBase = styled.button`
  padding: 11px 28px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: opacity 0.15s;
  &:hover:not(:disabled) {
    opacity: 0.85;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const CancelBtn = styled(BtnBase)`
  background: #e5e7eb;
  color: #374151;
`;

const DeleteBtn = styled(BtnBase)`
  background: ${(p) => p.bg || "#dc2626"};
  color: #fff;
`;

const EmptyReasons = styled.div`
  text-align: center;
  padding: 24px 12px;
  color: #6b7280;
  font-size: 14px;
`;

const RetryBtn = styled.button`
  margin-top: 12px;
  padding: 8px 16px;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  background: #fff;
  cursor: pointer;
  font-weight: 600;
`;

/** API returns English `reason` strings; map them to lang.config keys for i18n. */
const DELETION_REASON_I18N_RULES = [
  {
    key: "delete_account_reason_not_many_trips",
    test: (s) => /many trips/i.test(s),
  },
  {
    key: "delete_account_reason_too_complicated",
    test: (s) => /complicated|difficult to use/i.test(s),
  },
  {
    key: "delete_account_reason_too_many_notifications",
    test: (s) =>
      /notifications|emails/i.test(s) &&
      (/too many|receiving/i.test(s) || /many notifications/i.test(s)),
  },
  {
    key: "delete_account_reason_no_longer_need",
    test: (s) => /no longer need/i.test(s),
  },
  {
    key: "delete_account_reason_performance_slow",
    test: (s) => /performance.*slow|too slow/i.test(s),
  },
  {
    key: "delete_account_reason_other",
    test: (s) =>
      /^other\b/i.test(s) ||
      /\bother\s*\(/i.test(s) ||
      /other.*specify/i.test(s),
  },
];

function normalizeDeletionReasonText(reasonText) {
  return String(reasonText || "")
    .trim()
    .replace(/^\s*\.\s*/, "")
    .replace(/\s+/g, " ");
}

function getLocalizedDeletionReason(reasonText, lang) {
  const normalized = normalizeDeletionReasonText(reasonText);
  const lng = lang || "en";
  for (const { key, test } of DELETION_REASON_I18N_RULES) {
    if (test(normalized)) {
      return (
        languageData?.[key]?.[lng] ||
        languageData?.[key]?.en ||
        reasonText
      );
    }
  }
  return reasonText;
}

const isActiveReasonStatus = (status) =>
  status === 1 || status === "1" || status === true;

const isOtherReasonRow = (reason) =>
  String(reason?.reason || "")
    .toLowerCase()
    .includes("other");

const DeleteAccount = ({ token, userProfileInfo }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const uiLang = webSettingData?.language || "en";
  const { isRTL } = useRTLContext();
  const t = useCallback(
    (key, fallback) => languageData?.[key]?.[uiLang] || fallback,
    [uiLang]
  );

  const [selectedReason, setSelectedReason] = useState("");
  const [otherReason, setOtherReason] = useState("");
  const [deletionReasons, setDeletionReasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchDeletionReasons = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/deletion-reasons`
      );
      const result = await response.json();
      if (result?.status === "success" && Array.isArray(result?.data)) {
        const filtered = result.data
          .filter((r) => isActiveReasonStatus(r.status))
          .sort(
            (a, b) =>
              (parseInt(a.sort_order, 10) || 0) - (parseInt(b.sort_order, 10) || 0)
          )
          .map((r) => ({ ...r, id: String(r.id) }));
        setDeletionReasons(filtered);
      } else {
        setDeletionReasons([]);
        toast.error(
          result?.message ||
            t("delete_account_error_load_reasons", "Failed to load deletion reasons")
        );
      }
    } catch (err) {
      console.error("Error fetching deletion reasons:", err);
      setDeletionReasons([]);
      toast.error(
        t("delete_account_error_load_reasons", "Failed to load deletion reasons")
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchDeletionReasons();
  }, [fetchDeletionReasons]);

  const selectedRow = deletionReasons.find((x) => x.id === selectedReason);
  const otherSelected = isOtherReasonRow(selectedRow);

  const handleReasonChange = (id) => {
    setSelectedReason(String(id));
    const r = deletionReasons.find((x) => x.id === String(id));
    if (!isOtherReasonRow(r)) setOtherReason("");
  };

  const canSubmit =
    Boolean(selectedReason) &&
    (!otherSelected || Boolean(otherReason.trim())) &&
    !submitting;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) {
      if (!selectedReason) {
        toast.error(
          t(
            "delete_account_select_valid_reason_error",
            "Please select a valid reason"
          )
        );
      } else if (otherSelected && !otherReason.trim()) {
        toast.error(
          t(
            "delete_account_other_required_error",
            "Please specify your reason."
          )
        );
      }
      return;
    }
    const userId = userProfileInfo?.user_id || userProfileInfo?.id;
    if (!userId) {
      toast.error(
        t("delete_account_user_id_missing_error", "User ID not found.")
      );
      return;
    }
    if (!token) {
      toast.error(
        t("delete_account_login_required", "Please log in again to delete your account.")
      );
      return;
    }
    setShowConfirm(true);
  };

  const performDelete = async () => {
    const userId = userProfileInfo?.user_id || userProfileInfo?.id;
    if (!userId || !selectedRow) {
      setShowConfirm(false);
      return;
    }

    setSubmitting(true);
    const payload = { reason_id: parseInt(selectedRow.id, 10) };
    if (isOtherReasonRow(selectedRow) && otherReason.trim()) {
      payload.custom_reason = otherReason.trim();
    }

    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/delete/${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const result = await res.json().catch(() => ({}));
      if (result?.status === "success") {
        setShowConfirm(false);
        toast.success(
          t(
            "delete_account_submit_success",
            "Account deletion request submitted successfully"
          )
        );
        setTimeout(() => {
          logoutUser().finally(() => {
            window.location.href = "/";
          });
        }, 1500);
      } else {
        toast.error(
          result?.message ||
            t(
              "delete_account_submit_failed",
              "Failed to submit deletion request"
            )
        );
      }
    } catch (err) {
      console.error(err);
      toast.error(
        t("common_try_again_error", "An error occurred. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <FormWrapper onSubmit={handleSubmit} isRTL={isRTL}>
        <Title isRTL={isRTL}>{t("delete_account_title", "Delete Account")}</Title>
        <Description isRTL={isRTL}>
          {t(
            "delete_account_description",
            "We're sorry to see you go. Please let us know why you're deleting your account so we can improve our service."
          )}
        </Description>
        <WarningText isRTL={isRTL}>
          {t(
            "delete_account_warning",
            "⚠️ Warning: This action cannot be undone. All your data will be permanently deleted."
          )}
        </WarningText>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
            {t("delete_account_loading_reasons", "Loading deletion reasons...")}
          </div>
        ) : deletionReasons.length === 0 ? (
          <EmptyReasons>
            <div>
              {t(
                "delete_account_no_reasons",
                "No deletion reasons available right now."
              )}
            </div>
            <RetryBtn type="button" onClick={fetchDeletionReasons}>
              {t("delete_account_retry_btn", "Try again")}
            </RetryBtn>
          </EmptyReasons>
        ) : (
          <>
            <RadioGroup isRTL={isRTL}>
              {deletionReasons.map((reason) => (
                <RadioOption
                  key={reason.id}
                  isRTL={isRTL}
                  buttonColor={webSettingData?.buttoncolor}
                  onClick={() => handleReasonChange(reason.id)}
                  style={{
                    borderColor:
                      selectedReason === reason.id
                        ? webSettingData?.buttoncolor || "#2563eb"
                        : undefined,
                  }}
                >
                  <RadioInput
                    type="radio"
                    id={`reason_${reason.id}`}
                    name="delete_reason"
                    value={reason.id}
                    checked={selectedReason === reason.id}
                    onChange={() => handleReasonChange(reason.id)}
                    isRTL={isRTL}
                    buttonColor={webSettingData?.buttoncolor}
                  />
                  <RadioLabel htmlFor={`reason_${reason.id}`} isRTL={isRTL}>
                    <RadioText dir="auto">
                      {getLocalizedDeletionReason(reason.reason, uiLang)}
                    </RadioText>
                  </RadioLabel>
                </RadioOption>
              ))}
            </RadioGroup>

            {otherSelected && (
              <OtherReasonWrapper isRTL={isRTL}>
                <TextField
                  id="other_reason"
                  name="other_reason"
                  type="text"
                  placeholder={t(
                    "delete_account_other_placeholder",
                    "Please specify your reason..."
                  )}
                  value={otherReason}
                  onChange={(e) => setOtherReason(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "1px solid #e0e0e0",
                    borderRadius: "8px",
                    fontSize: "16px",
                  }}
                />
              </OtherReasonWrapper>
            )}
          </>
        )}

        <SubmitButton
          type="submit"
          btnbgcolor={webSettingData?.buttoncolor}
          btnbghvcolor={webSettingData?.buttoncolorhover}
          btntextcolor={webSettingData?.buttontextcolor}
          disabled={!canSubmit || deletionReasons.length === 0}
          isRTL={isRTL}
        >
          {submitting
            ? t("delete_account_submitting", "Submitting…")
            : t("delete_account_submit_btn", "Submit")}
        </SubmitButton>
      </FormWrapper>

      {showConfirm && (
        <Overlay onClick={() => !submitting && setShowConfirm(false)}>
          <ModalBox onClick={(e) => e.stopPropagation()}>
            <ModalTitle>
              {t(
                "delete_account_confirm_title",
                "Are you sure you want to permanently delete your account?"
              )}
            </ModalTitle>
            <ModalSubtitle>
              {t(
                "delete_account_confirm_subtitle",
                "This action cannot be undone. All your data will be permanently deleted."
              )}
            </ModalSubtitle>
            <ModalBtnRow>
              <CancelBtn
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirm(false)}
              >
                {t("delete_account_confirm_cancel", "Cancel")}
              </CancelBtn>
              <DeleteBtn
                type="button"
                bg={webSettingData?.buttoncolor || "#dc2626"}
                disabled={submitting}
                onClick={performDelete}
              >
                {submitting
                  ? t("delete_account_submitting", "Submitting…")
                  : t(
                      "delete_account_confirm_confirm",
                      "Yes, delete my account"
                    )}
              </DeleteBtn>
            </ModalBtnRow>
          </ModalBox>
        </Overlay>
      )}
    </div>
  );
};

export default DeleteAccount;
