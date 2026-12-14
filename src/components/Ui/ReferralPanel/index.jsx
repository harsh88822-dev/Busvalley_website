import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import languageData from "../../../lib/lang.config.json";
import { getLangLabel } from "../../../helpers/langLabel";
import { useRTLContext } from "../../RTLProvider";
import {
  Actions,
  CodeBox,
  Help,
  List,
  Meta,
  Panel,
  PrimaryButton,
  Row,
  SecondaryButton,
  Title,
} from "./ReferralPanel.styles";

const ReferralPanel = ({ token }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const lang = webSettingData?.language || "en";
  const label = (key, fallback) => getLangLabel(languageData?.[key], lang, fallback);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const themeColor = webSettingData?.buttoncolor || "#2563eb";
  const buttonText = webSettingData?.buttontextcolor || "#fff";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/referral`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const result = await response.json();
        if (!cancelled && result?.status === "success") {
          setData(result.data);
        } else if (!cancelled) {
          toast.error(label("referral_load_failed", "Could not load referral details."));
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(label("referral_load_failed", "Could not load referral details."));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const code = data?.referral_code || "";
  const shareUrl = data?.share_url || "";
  const statusLabel = (status) =>
    label(`referral_status_${status}`, status === "credited" ? "Credited" : status === "qualified" ? "Qualified" : "Pending");

  const copyCode = async () => {
    if (!code) return;
    const copyWithSelection = () => {
      const area = document.createElement("textarea");
      area.value = code;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(area);
      return copied;
    };

    try {
      if (copyWithSelection()) {
        toast.success(label("referral_code_copied", "Code copied"));
        return;
      }
    } catch {
      // Try the async clipboard next.
    }

    try {
      await navigator.clipboard.writeText(code);
      toast.success(label("referral_code_copied", "Code copied"));
    } catch {
      toast.error(label("referral_copy_failed", "Could not copy the code"));
    }
  };

  const share = async () => {
    const text = `${label("referral_share_text", "Join BusValley with my referral code")} ${code}${
      shareUrl ? `\n${shareUrl}` : ""
    }`;
    if (navigator.share) {
      try {
        await navigator.share({ title: label("referral_title", "Refer a friend"), text, url: shareUrl || undefined });
        return;
      } catch {
        // Fall through to WhatsApp.
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  if (loading) {
    return (
      <Panel $rtl={isRTL}>
        <Help>{label("referral_loading", "Loading…")}</Help>
      </Panel>
    );
  }

  const referrals = Array.isArray(data?.referrals) ? data.referrals : [];

  return (
    <Panel $rtl={isRTL}>
      <Title>{label("referral_title", "Refer a friend")}</Title>
      <Help>
        {label(
          "referral_help",
          "Share your code. Rewards are added to the wallet after your friend completes their first paid trip."
        )}
      </Help>
      {data?.enabled === false && (
        <Help>{label("referral_disabled", "Refer a friend is currently turned off.")}</Help>
      )}
      <CodeBox>{code || "—"}</CodeBox>
      <Actions>
        <SecondaryButton type="button" onClick={copyCode} disabled={!code}>
          {label("referral_copy", "Copy code")}
        </SecondaryButton>
        <PrimaryButton type="button" $color={themeColor} $text={buttonText} onClick={share} disabled={!code}>
          {label("referral_share", "Share")}
        </PrimaryButton>
      </Actions>
      <Meta>
        {label("referral_referrer_amount", "Referrer reward")}: {data?.referrer_amount ?? 50} EGP
        <br />
        {label("referral_friend_amount", "Friend reward")}: {data?.friend_amount ?? 30} EGP
      </Meta>
      <Meta>
        {label("referral_pending", "Pending")}: {data?.pending_count ?? 0}
        {" · "}
        {label("referral_credited", "Credited")}: {data?.credited_count ?? 0}
      </Meta>
      {data?.as_friend && (
        <Meta>
          {label("referral_as_friend", "Your welcome reward")}: {data.as_friend.friend_amount} EGP
          {" · "}
          {statusLabel(data.as_friend.status)}
        </Meta>
      )}
      <Meta>{label("referral_history", "Your referrals")}</Meta>
      {referrals.length === 0 ? (
        <Help>{label("referral_empty", "No referrals yet.")}</Help>
      ) : (
        <List>
          {referrals.map((row) => (
            <Row key={row.id}>
              <span>{row.friend_email || "—"}</span>
              <span>{statusLabel(row.status)}</span>
            </Row>
          ))}
        </List>
      )}
    </Panel>
  );
};

export default ReferralPanel;
