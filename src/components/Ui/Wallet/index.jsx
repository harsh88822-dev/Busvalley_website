import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import ThemeSelect from "../ThemeSelect";
import { toast } from "react-toastify";
import { FaArrowDown, FaTicketAlt, FaUndo } from "react-icons/fa";
import languageData from "../../../lib/lang.config.json";
import { getLangLabel } from "../../../helpers/langLabel";
import { useRTLContext } from "../../RTLProvider";
import {
  cancelWalletTopup,
  confirmWalletTopup,
  fetchTicketByBookingId,
  fetchWalletBalance,
  fetchWalletStatement,
  fetchWalletTransaction,
  initWalletTopup,
} from "../../../services/passengerWalletApi";
import { resolveGeideaLanguage } from "../../../helpers/geideaLanguage.js";
import {
  TYPE_FILTER,
  STATUS_FILTER,
  WALLET_COMPANY_ID,
  bookingIdFromTxn,
  customerFullName,
  displayStatusKey,
  displayTypeKey,
  emptyWalletFilters,
  isBookedType,
  isGeideaOrderPaid,
  isOperatorTxn,
  isPendingStatus,
  isPassengerVisibleStatementRow,
  isRechargeType,
  isRefundType,
  matchesStatusFilter,
  matchesTypeFilter,
  resolveOperatorCompanyName,
  unwrapWalletTransaction,
} from "../../../helpers/walletUx.js";
import {
  frozenWalletErrorMessage,
  isFrozenWalletApiError,
  isWalletFrozen,
  isWalletTopupBlocked,
} from "../../../helpers/walletPayMethod";
import GeideaDropInCheckout from "../PaymentGateway/GeideaDropInCheckout";
import {
  AmountText,
  BalanceAmount,
  BalanceCard,
  BalanceCopy,
  BalanceLabel,
  CenterLoader,
  CustomerName,
  DetailGrid,
  DetailLabel,
  DetailValue,
  EmptyState,
  FilterBar,
  FilterField,
  FrozenNotice,
  ListFooterSpinner,
  PageIndicator,
  PaginationRow,
  PresetChip,
  PresetHint,
  PresetRow,
  RefreshHint,
  RowEnter,
  RowIcon,
  RowMain,
  StatementList,
  StatementMeta,
  StatementRow,
  StatementSectionTitle,
  StatusBadge,
  TxnStatus,
  TinySpinner,
  TopUpButton,
  TopUpForm,
  TopUpInput,
  WalletButton,
  WalletHeader,
  WalletPanel,
  WalletTitle,
} from "./Wallet.styles";

const PER_PAGE = 20;
const STATEMENT_PAGE_SIZE = 5;
const TOPUP_PRESETS = [100, 200, 500, 1000, 2000];

const formatMoney = (amount, currency = "EGP") => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "—";
  return `${Math.abs(n).toFixed(2)} ${currency}`;
};

const formatSignedMoney = (amount, currency, credit) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "—";
  const sign = credit ? "+" : "−";
  return `${sign}${Math.abs(n).toFixed(2)} ${currency}`;
};

const isCredit = (row) =>
  String(row?.direction || "").toLowerCase() === "credit";

const DIRECTION_KEYS = {
  credit: "wallet_direction_credit",
  debit: "wallet_direction_debit",
};

const REMARK_EXACT = {
  "online recharge": "wallet_remark_online_recharge",
  "online recharge pending": "wallet_remark_online_recharge_pending",
  "manual adjustment": "wallet_remark_manual_adjustment",
  "new user bonus": "wallet_remark_new_user_bonus",
  ticket: "wallet_remark_ticket",
};

const translateCode = (t, value, map) => {
  const raw = String(value || "").trim();
  if (!raw) return "—";
  const key = map[raw.toLowerCase()];
  return key ? t(key, raw) : raw;
};

const translateRemark = (t, value) => {
  const raw = String(value || "").trim();
  if (!raw) return "—";
  const lower = raw.toLowerCase();
  const exact = REMARK_EXACT[lower];
  if (exact) return t(exact, raw);
  if (lower.includes("online recharge") && lower.includes("pending")) {
    return t("wallet_remark_online_recharge_pending", raw);
  }
  if (lower.includes("online recharge")) {
    return t("wallet_remark_online_recharge", raw);
  }
  return raw;
};

const rowMotion = (row, rtl) => {
  if (isPendingStatus(row)) {
    return {
      anim: "wallet-row-in",
      icon: isRechargeType(row) ? FaArrowDown : FaTicketAlt,
      bg: "#fef3c7",
      color: "#b45309",
    };
  }
  if (isRechargeType(row)) {
    return { anim: "wallet-drop-in", icon: FaArrowDown, bg: "#dcfce7", color: "#166534" };
  }
  if (isRefundType(row)) {
    return { anim: "wallet-spin-in", icon: FaUndo, bg: "#ffedd5", color: "#c2410c" };
  }
  if (isBookedType(row)) {
    return {
      anim: rtl ? "wallet-slide-in-rtl" : "wallet-slide-in",
      icon: FaTicketAlt,
      bg: "#dbeafe",
      color: "#1d4ed8",
    };
  }
  return { anim: "wallet-row-in", icon: FaTicketAlt, bg: "#f1f5f9", color: "#475569" };
};

const WalletPanelView = ({ token, initialView = "home", customerName = "" }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const lang = webSettingData?.language || "en";
  const isArabic = lang === "ar" || isRTL;
  const btnColor = webSettingData?.buttoncolor || "#2563eb";
  const btnText = webSettingData?.buttontextcolor || "#fff";
  const currency = getLangLabel(
    languageData?.currency_code_display,
    lang,
    webSettingData?.currency_code || "EGP"
  );
  const typeStatusSep = isArabic ? " – " : " · ";

  const t = useCallback(
    (key, fallback) =>
      getLangLabel(languageData?.[key], lang, fallback),
    [lang]
  );

  const [view, setView] = useState(
    initialView === "topup" ? "topup" : "home"
  );
  const [balance, setBalance] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statement, setStatement] = useState([]);
  const [statementMeta, setStatementMeta] = useState({ page: 1, lastPage: 1 });
  const [listPage, setListPage] = useState(1);
  const [paging, setPaging] = useState(false);
  const [txnDetail, setTxnDetail] = useState(null);
  const [txnFallback, setTxnFallback] = useState(null);
  const [txnLoading, setTxnLoading] = useState(false);
  const [topupAmount, setTopupAmount] = useState("");
  const [topupLoading, setTopupLoading] = useState(false);
  const [geideaSessionId, setGeideaSessionId] = useState(null);
  const [topupReference, setTopupReference] = useState("");
  const [filters, setFilters] = useState(emptyWalletFilters);
  const [operatorNames, setOperatorNames] = useState({});
  const confirmLock = useRef(false);

  const displayName =
    customerName ||
    customerFullName(
      (() => {
        try {
          return JSON.parse(localStorage.getItem("userProfileInfo") || "null");
        } catch {
          return null;
        }
      })()
    );

  useEffect(() => {
    if (initialView === "topup") setView("topup");
  }, [initialView]);

  const frozen = isWalletFrozen(balance);

  // Never stay on top-up when wallet cannot recharge (frozen / can_recharge=false).
  useEffect(() => {
    if (!balance) return;
    if (view === "topup" && isWalletTopupBlocked(balance) && !geideaSessionId) {
      setView("home");
      toast.error(
        t("wallet_frozen_no_topup", "Wallet is frozen. Top-up is unavailable.")
      );
    }
  }, [balance, view, geideaSessionId, t]);

  const parseStatementRows = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data?.data)) return data.data.data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.items)) return data.items;
    return [];
  };

  const loadBalance = useCallback(
    async ({ silent } = {}) => {
      const data = await fetchWalletBalance(WALLET_COMPANY_ID, token);
      setBalance(data);
      return data;
    },
    [token]
  );

  const loadStatementPage = useCallback(
    async (page = 1) => {
      const data = await fetchWalletStatement({
        page,
        perPage: PER_PAGE,
        companyId: WALLET_COMPANY_ID,
        token,
      });
      const rows = parseStatementRows(data);
      if (!rows.length && page > 1) {
        setStatementMeta((prev) => ({
          page: Math.max(1, page - 1),
          lastPage: Math.max(1, page - 1),
        }));
        return loadStatementPage(page - 1);
      }
      setStatement(rows);
      const fullList = rows.length > PER_PAGE;
      const current = fullList
        ? 1
        : Number(data?.current_page || data?.page || page) || page;
      const explicitLast = Number(data?.last_page || data?.lastPage);
      const total = Number(data?.total);
      const lastFromTotal =
        Number.isFinite(total) && total >= 0
          ? Math.max(1, Math.ceil(total / PER_PAGE))
          : null;
      const last = fullList
        ? 1
        : Number.isFinite(explicitLast) && explicitLast > 0
          ? explicitLast
          : lastFromTotal || (rows.length < PER_PAGE ? current : current + 1);
      setStatementMeta({ page: current, lastPage: Math.max(1, last) });
      setListPage(1);
      return rows;
    },
    [token]
  );

  const hydrateOperators = useCallback(async (rows) => {
    const needed = rows.filter(
      (row) => isOperatorTxn(row) && bookingIdFromTxn(row)
    );
    if (!needed.length) return;
    const updates = {};
    await Promise.all(
      needed.map(async (row) => {
        const id = bookingIdFromTxn(row);
        const name = await resolveOperatorCompanyName(id, fetchTicketByBookingId);
        updates[id] = name;
      })
    );
    setOperatorNames((prev) => ({ ...prev, ...updates }));
  }, []);

  const bootstrap = useCallback(async () => {
    if (!token) return;
    const hasData = Boolean(balance) || statement.length > 0;
    if (!hasData) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const [, rows] = await Promise.all([
        loadBalance(),
        loadStatementPage(1),
      ]);
      hydrateOperators(rows || []);
    } catch (error) {
      if (!hasData) {
        toast.error(
          error?.message ||
            t("wallet_balance_load_error", "Could not load wallet balance.")
        );
      }
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [token, balance, statement.length, loadBalance, loadStatementPage, hydrateOperators, t]);

  useEffect(() => {
    bootstrap();
    // first visit only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const operatorNameFor = (row) => {
    if (!isOperatorTxn(row)) return "";
    const id = bookingIdFromTxn(row);
    return (id && operatorNames[id]) || "";
  };

  const companyOptions = useMemo(() => {
    const names = new Set();
    statement.forEach((row) => {
      const name = operatorNameFor(row);
      if (name) names.add(name);
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b, lang));
  }, [statement, operatorNames, lang]);

  const filteredStatement = useMemo(
    () =>
      statement.filter((row) => {
        if (!isPassengerVisibleStatementRow(row)) return false;
        if (!matchesTypeFilter(row, filters.type)) return false;
        if (!matchesStatusFilter(row, filters.status)) return false;
        if (filters.company !== "all") {
          return operatorNameFor(row) === filters.company;
        }
        return true;
      }),
    [statement, filters, operatorNames]
  );

  const clientPageCount = Math.max(
    1,
    Math.ceil(filteredStatement.length / STATEMENT_PAGE_SIZE)
  );
  const clientPage = Math.min(listPage, clientPageCount);
  const pagedStatement = filteredStatement.slice(
    (clientPage - 1) * STATEMENT_PAGE_SIZE,
    clientPage * STATEMENT_PAGE_SIZE
  );
  const serverHasMore = statementMeta.lastPage > 1;
  const showStatementPager = clientPageCount > 1 || serverHasMore;

  useEffect(() => {
    setListPage(1);
  }, [filters.type, filters.company, filters.status]);

  const goToStatementPage = async (page) => {
    if (paging || page < 1 || page > statementMeta.lastPage) return;
    if (page === statementMeta.page) return;
    setPaging(true);
    try {
      const rows = await loadStatementPage(page);
      hydrateOperators(rows || []);
    } catch (error) {
      toast.error(
        error?.message ||
          t("wallet_statement_load_error", "Could not load statement.")
      );
    } finally {
      setPaging(false);
    }
  };

  const openDetail = async (row) => {
    const transactionId = row?.transaction_id || row?.id;
    if (!transactionId) return;
    setView("detail");
    setTxnFallback(row);
    setTxnDetail(null);
    try {
      setTxnLoading(true);
      const data = await fetchWalletTransaction(transactionId, token);
      const txn = unwrapWalletTransaction(data, row);
      setTxnDetail(txn);
      const bookingId = bookingIdFromTxn(txn || row);
      if (bookingId && isOperatorTxn(txn || row) && !operatorNames[bookingId]) {
        const name = await resolveOperatorCompanyName(
          bookingId,
          fetchTicketByBookingId
        );
        setOperatorNames((prev) => ({ ...prev, [bookingId]: name }));
      }
    } catch (error) {
      setTxnDetail(row);
      toast.error(
        error?.message ||
          t("wallet_txn_load_error", "Could not load transaction.")
      );
    } finally {
      setTxnLoading(false);
    }
  };

  const closeGeidea = () => {
    setGeideaSessionId(null);
  };

  const failTopup = async () => {
    if (!topupReference || confirmLock.current) {
      closeGeidea();
      return;
    }
    confirmLock.current = true;
    try {
      // Prefer dedicated cancel — works even when client confirm is disabled.
      await cancelWalletTopup({
        reference: topupReference,
        token,
      });
    } catch {
      try {
        await confirmWalletTopup({
          reference: topupReference,
          gatewayStatus: "failed",
          token,
        });
      } catch {
        /* already closed / confirm disabled */
      }
    } finally {
      confirmLock.current = false;
      setTopupReference("");
      closeGeidea();
      toast.error(
        t(
          "wallet_topup_not_credited",
          "Payment was not completed. Your wallet was not credited."
        )
      );
      await loadStatementPage(1);
      await loadBalance({ silent: true });
    }
  };

  const startTopupPayment = async () => {
    const amount = Number(topupAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error(t("wallet_topup_invalid_amount", "Enter a valid amount."));
      return;
    }
    // Fresh check — never silently start top-up when frozen / can_recharge=false.
    let liveBalance = balance;
    try {
      liveBalance = await fetchWalletBalance(WALLET_COMPANY_ID, token);
      setBalance(liveBalance);
    } catch {
      /* use cached balance */
    }
    if (isWalletTopupBlocked(liveBalance)) {
      toast.error(
        t("wallet_frozen_no_topup", "Wallet is frozen. Top-up is unavailable.")
      );
      setView("home");
      return;
    }
    try {
      setTopupLoading(true);
      confirmLock.current = false;
      const data = await initWalletTopup({
        amount,
        companyId: WALLET_COMPANY_ID,
        paymentMethod: "geidea",
        language: resolveGeideaLanguage(lang),
        token,
      });
      const sessionId = data?.geidea?.sessionId;
      const reference =
        data?.reference ||
        data?.transaction?.transaction_id ||
        data?.geidea?.merchantReferenceId ||
        "";
      if (!sessionId) {
        throw new Error(
          t("wallet_topup_session_error", "Could not start payment session.")
        );
      }
      setTopupReference(String(reference));
      setGeideaSessionId(sessionId);
    } catch (error) {
      if (isFrozenWalletApiError(error)) {
        toast.error(
          frozenWalletErrorMessage(
            error,
            t("wallet_frozen_no_topup", "Wallet is frozen. Top-up is unavailable.")
          )
        );
        setView("home");
      } else {
        toast.error(
          error?.message ||
            t("wallet_topup_init_error", "Top-up failed to start.")
        );
      }
    } finally {
      setTopupLoading(false);
    }
  };

  const finishTopupSuccess = async (gatewayData) => {
    if (confirmLock.current) return;
    if (!isGeideaOrderPaid(gatewayData)) {
      await failTopup();
      return;
    }
    confirmLock.current = true;
    try {
      const result = await confirmWalletTopup({
        reference: topupReference,
        gatewayStatus: "success",
        token,
      });
      const txn = unwrapWalletTransaction(result);
      const status = String(txn?.status || result?.transaction?.status || "")
        .toLowerCase();
      if (status !== "completed") {
        toast.error(
          t(
            "wallet_topup_confirm_failed",
            "Payment was not confirmed. Balance was not changed."
          )
        );
      } else {
        toast.success(
          t("wallet_topup_success", "Wallet topped up successfully.")
        );
      }
    } catch (error) {
      if (isFrozenWalletApiError(error)) {
        toast.error(
          frozenWalletErrorMessage(
            error,
            t("wallet_frozen_no_topup", "Wallet is frozen. Top-up is unavailable.")
          )
        );
      } else {
        toast.error(
          error?.message ||
            t(
              "wallet_topup_confirm_failed",
              "Payment was not confirmed. Balance was not changed."
            )
        );
      }
    } finally {
      confirmLock.current = false;
      setGeideaSessionId(null);
      setTopupReference("");
      setTopupAmount("");
      setView("home");
      await loadBalance({ silent: true });
      await loadStatementPage(1);
    }
  };

  if (initialLoading && !balance) {
    return (
      <WalletPanel $rtl={isArabic} dir={isArabic ? "rtl" : "ltr"} lang={lang}>
        <CenterLoader>{t("wallet_loading", "Loading wallet…")}</CenterLoader>
      </WalletPanel>
    );
  }

  if (view === "topup") {
    return (
      <WalletPanel $rtl={isArabic} dir={isArabic ? "rtl" : "ltr"} lang={lang}>
        <WalletHeader>
          <WalletTitle>{t("wallet_topup_title", "Top up wallet")}</WalletTitle>
          <WalletButton
            type="button"
            $outline
            $color={btnColor}
            onClick={() => {
              if (geideaSessionId) {
                failTopup();
              }
              setView("home");
            }}
          >
            {t("wallet_back_btn", "Back")}
          </WalletButton>
        </WalletHeader>

        {geideaSessionId ? (
          <GeideaDropInCheckout
            key={geideaSessionId}
            sessionId={geideaSessionId}
            onSuccess={finishTopupSuccess}
            onError={failTopup}
            onCancel={failTopup}
            onClose={failTopup}
          />
        ) : (
          <TopUpForm
            onSubmit={(e) => {
              e.preventDefault();
              startTopupPayment();
            }}
          >
            <label htmlFor="wallet-topup-amount">
              {t("wallet_topup_amount_label", "Amount")}
            </label>
            <PresetHint $rtl={isArabic}>
              {t(
                "wallet_topup_preset_hint",
                "Choose a quick amount or enter your own"
              )}
            </PresetHint>
            <PresetRow $rtl={isArabic}>
              {TOPUP_PRESETS.map((amount) => {
                const selected = Number(topupAmount) === amount;
                return (
                  <PresetChip
                    key={amount}
                    type="button"
                    $active={selected}
                    $color={btnColor}
                    onClick={() => setTopupAmount(String(amount))}
                  >
                    {amount} {currency}
                  </PresetChip>
                );
              })}
            </PresetRow>
            <TopUpInput
              id="wallet-topup-amount"
              type="number"
              min="1"
              step="0.01"
              value={topupAmount}
              onChange={(e) => setTopupAmount(e.target.value)}
              placeholder="0.00"
            />
            <WalletButton
              type="submit"
              $color={btnColor}
              $text={btnText}
              disabled={topupLoading}
            >
              {topupLoading
                ? t("wallet_topup_starting", "Starting…")
                : t("wallet_topup_pay_btn", "Pay with Geidea")}
            </WalletButton>
          </TopUpForm>
        )}
      </WalletPanel>
    );
  }

  if (view === "detail") {
    const txn = txnDetail || txnFallback;
    const bookingId = bookingIdFromTxn(txn);
    const companyName = operatorNameFor(txn);
    const showCompany = isOperatorTxn(txn) && companyName;
    return (
      <WalletPanel $rtl={isArabic} dir={isArabic ? "rtl" : "ltr"} lang={lang}>
        <WalletHeader>
          <WalletTitle>
            {t("wallet_txn_detail_title", "Transaction detail")}
          </WalletTitle>
          <WalletButton
            type="button"
            $outline
            $color={btnColor}
            onClick={() => setView("home")}
          >
            {t("wallet_back_btn", "Back")}
          </WalletButton>
        </WalletHeader>
        {txnLoading && !txn ? (
          <CenterLoader>{t("wallet_loading", "Loading wallet…")}</CenterLoader>
        ) : !txn ? (
          <EmptyState>{t("wallet_txn_load_error", "Could not load transaction.")}</EmptyState>
        ) : (
          <DetailGrid>
            <DetailLabel>{t("wallet_field_id", "Transaction")}</DetailLabel>
            <DetailValue>{txn.transaction_id || txn.id || "—"}</DetailValue>
            <DetailLabel>{t("wallet_field_type", "Type")}</DetailLabel>
            <DetailValue>{t(displayTypeKey(txn), txn.type)}</DetailValue>
            <DetailLabel>{t("wallet_field_direction", "Direction")}</DetailLabel>
            <DetailValue>
              {translateCode(t, txn.direction, DIRECTION_KEYS)}
            </DetailValue>
            <DetailLabel>{t("wallet_field_amount", "Amount")}</DetailLabel>
            <DetailValue>
              <AmountText
                $pending={isPendingStatus(txn)}
                $credit={isCredit(txn)}
              >
                {formatSignedMoney(txn.amount, currency, isCredit(txn))}
              </AmountText>
            </DetailValue>
            <DetailLabel>{t("wallet_field_status", "Status")}</DetailLabel>
            <DetailValue>
              <TxnStatus
                $pending={isPendingStatus(txn)}
                $rejected={displayStatusKey(txn) === "wallet_status_rejected"}
              >
                {t(displayStatusKey(txn), txn.status)}
              </TxnStatus>
            </DetailValue>
            {showCompany ? (
              <>
                <DetailLabel>{t("wallet_field_company", "Company")}</DetailLabel>
                <DetailValue>{companyName}</DetailValue>
              </>
            ) : null}
            {bookingId ? (
              <>
                <DetailLabel>{t("wallet_field_booking", "Booking")}</DetailLabel>
                <DetailValue>{bookingId}</DetailValue>
              </>
            ) : null}
            <DetailLabel>{t("wallet_field_reference", "Reference")}</DetailLabel>
            <DetailValue>{txn.reference_number || "—"}</DetailValue>
            <DetailLabel>{t("wallet_field_remarks", "Remarks")}</DetailLabel>
            <DetailValue>{translateRemark(t, txn.remarks)}</DetailValue>
            <DetailLabel>{t("wallet_field_created", "Created")}</DetailLabel>
            <DetailValue>{txn.created_at || "—"}</DetailValue>
          </DetailGrid>
        )}
      </WalletPanel>
    );
  }

  return (
    <WalletPanel $rtl={isArabic} dir={isArabic ? "rtl" : "ltr"} lang={lang}>
      <WalletHeader>
        <WalletTitle>{t("wallet_home_title", "My Wallet")}</WalletTitle>
        <WalletButton
          type="button"
          $outline
          $color={btnColor}
          disabled={refreshing}
          onClick={bootstrap}
        >
          {t("wallet_refresh_btn", "Refresh")}
          {refreshing ? <RefreshHint $color={btnColor} /> : null}
        </WalletButton>
      </WalletHeader>

      <BalanceCard $bg="#f0f7ff" $border="#bfdbfe">
        <BalanceCopy>
          {displayName ? <CustomerName>{displayName}</CustomerName> : null}
          <BalanceLabel>
            {t("wallet_balance_label", "Available balance")}
          </BalanceLabel>
          <BalanceAmount>
            {formatMoney(balance?.balance ?? 0, currency)}
          </BalanceAmount>
          <StatusBadge $frozen={frozen} $rtl={isArabic}>
            {frozen
              ? t("wallet_status_frozen", "Frozen")
              : t("wallet_status_active", "Active")}
          </StatusBadge>
          {frozen && (
            <FrozenNotice>
              {t(
                "wallet_frozen_notice",
                "Your wallet is frozen. You can view balance and statement, but payments and top-ups are disabled."
              )}
            </FrozenNotice>
          )}
        </BalanceCopy>
        {!frozen && !isWalletTopupBlocked(balance) && (
          <TopUpButton
            type="button"
            $color={btnColor}
            $text={btnText}
            onClick={() => {
              setGeideaSessionId(null);
              setView("topup");
            }}
          >
            {t("wallet_topup_btn", "Top up")}
          </TopUpButton>
        )}
      </BalanceCard>

      <StatementSectionTitle>
        {t("wallet_statement_title", "Statement")}
      </StatementSectionTitle>

      <FilterBar>
        <FilterField>
          {t("wallet_filter_type", "Type")}
          <ThemeSelect
            isRTL={isArabic}
            themeColor={btnColor}
            value={filters.type}
            onChange={(next) =>
              setFilters((prev) => ({ ...prev, type: next }))
            }
            options={[
              { value: TYPE_FILTER.all, label: t("wallet_filter_all", "All") },
              { value: TYPE_FILTER.recharge, label: t("wallet_type_recharge", "Recharge") },
              { value: TYPE_FILTER.booked, label: t("wallet_type_booked", "Booked") },
              { value: TYPE_FILTER.refund, label: t("wallet_type_refund", "Refund") },
            ]}
          />
        </FilterField>
        <FilterField>
          {t("wallet_filter_company", "Company")}
          <ThemeSelect
            isRTL={isArabic}
            themeColor={btnColor}
            value={filters.company}
            onChange={(next) =>
              setFilters((prev) => ({ ...prev, company: next }))
            }
            options={[
              { value: "all", label: t("wallet_filter_all", "All") },
              ...companyOptions.map((name) => ({ value: name, label: name })),
            ]}
          />
        </FilterField>
        <FilterField>
          {t("wallet_filter_status", "Status")}
          <ThemeSelect
            isRTL={isArabic}
            themeColor={btnColor}
            value={filters.status}
            onChange={(next) =>
              setFilters((prev) => ({ ...prev, status: next }))
            }
            options={[
              { value: STATUS_FILTER.all, label: t("wallet_filter_all", "All") },
              { value: STATUS_FILTER.completed, label: t("wallet_status_completed", "Completed") },
              { value: STATUS_FILTER.rejected, label: t("wallet_status_rejected", "Rejected") },
              { value: STATUS_FILTER.canceled, label: t("wallet_status_canceled", "Canceled") },
            ]}
          />
        </FilterField>
        <WalletButton
          type="button"
          $outline
          $color={btnColor}
          onClick={() => setFilters(emptyWalletFilters())}
        >
          {t("wallet_filter_reset", "Reset")}
        </WalletButton>
      </FilterBar>

      {filteredStatement.length === 0 ? (
        <EmptyState>
          {t("wallet_statement_empty", "No wallet transactions yet.")}
        </EmptyState>
      ) : (
        <>
          <StatementList>
            {pagedStatement.map((row, index) => {
              const id = row.transaction_id || row.id || `row-${index}`;
              const motion = rowMotion(row, isArabic);
              const Icon = motion.icon;
              const companyName = operatorNameFor(row);
              return (
                <RowEnter key={id} $delay={`${Math.min(index, 8) * 40}ms`}>
                  <StatementRow type="button" onClick={() => openDetail(row)}>
                    <RowMain>
                      <RowIcon
                        $anim={motion.anim}
                        $delay={`${Math.min(index, 8) * 40}ms`}
                        $bg={motion.bg}
                        $color={motion.color}
                      >
                        <Icon />
                      </RowIcon>
                      <div>
                        <div style={{ fontWeight: 600 }}>
                          {t(displayTypeKey(row), row.type)}
                          {typeStatusSep}
                          <TxnStatus
                            $pending={isPendingStatus(row)}
                            $rejected={
                              displayStatusKey(row) === "wallet_status_rejected"
                            }
                          >
                            {t(displayStatusKey(row), row.status)}
                          </TxnStatus>
                        </div>
                        <StatementMeta>
                          {[
                            isOperatorTxn(row) ? companyName : null,
                            translateRemark(t, row.remarks),
                            row.created_at,
                          ]
                            .filter((v) => v && v !== "—")
                            .join(typeStatusSep)}
                        </StatementMeta>
                      </div>
                    </RowMain>
                    <AmountText
                      $pending={isPendingStatus(row)}
                      $credit={isCredit(row)}
                    >
                      {formatSignedMoney(row.amount, currency, isCredit(row))}
                    </AmountText>
                  </StatementRow>
                </RowEnter>
              );
            })}
          </StatementList>
          {showStatementPager ? (
            <PaginationRow>
              <WalletButton
                type="button"
                $outline
                $color={btnColor}
                disabled={paging || (clientPage <= 1 && statementMeta.page <= 1)}
                onClick={() => {
                  if (clientPage > 1) setListPage(clientPage - 1);
                  else goToStatementPage(statementMeta.page - 1);
                }}
              >
                {t("wallet_prev_page", "Previous")}
              </WalletButton>
              <PageIndicator>
                {t("wallet_page_of", "Page {page} of {pages}")
                  .replace(
                    "{page}",
                    String(clientPageCount > 1 ? clientPage : statementMeta.page)
                  )
                  .replace(
                    "{pages}",
                    String(clientPageCount > 1 ? clientPageCount : statementMeta.lastPage)
                  )}
              </PageIndicator>
              <WalletButton
                type="button"
                $outline
                $color={btnColor}
                disabled={
                  paging ||
                  (clientPage >= clientPageCount &&
                    statementMeta.page >= statementMeta.lastPage)
                }
                onClick={() => {
                  if (clientPage < clientPageCount) setListPage(clientPage + 1);
                  else goToStatementPage(statementMeta.page + 1);
                }}
              >
                {t("wallet_next_page", "Next")}
              </WalletButton>
            </PaginationRow>
          ) : null}
          {paging ? (
            <ListFooterSpinner>
              <TinySpinner $color={btnColor} />
            </ListFooterSpinner>
          ) : null}
        </>
      )}
    </WalletPanel>
  );
};

export default WalletPanelView;
