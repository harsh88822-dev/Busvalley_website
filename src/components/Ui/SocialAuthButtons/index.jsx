/**
 * Google / Facebook / Apple sign-in buttons for the login and signup pages.
 *
 * onSuccess({ ...apiResult, token }) fires once the passenger has a JWT and,
 * when the backend asks for it (needs_mobile), a bound mobile number.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { FaApple, FaFacebook } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import {
  bindSocialMobile,
  getAppleIdToken,
  getFacebookAccessToken,
  isAppleSignInAvailable,
  isProviderConfigured,
  isSocialCancelled,
  isSocialConfigMissing,
  loadApple,
  loadFacebook,
  postSocialLogin,
  renderGoogleButton,
} from "../../../helpers/socialAuth";
import TextField from "../../../bootstrap/TextField";
import {
  ButtonSlot,
  ButtonStack,
  Divider,
  GoogleOverlay,
  MobileBox,
  MobileError,
  MobileHint,
  MobileInput,
  MobileSubmit,
  MobileTitle,
  ProviderButton,
  Wrapper,
  ReferralField,
} from "./SocialAuthButtons.styles";

const EGYPT_MOBILE_REGEX = /^0\d{10}$/;
const EMAIL_CONFLICT_CODE = "EMAIL_REGISTERED_WITH_OTHER_METHOD";

const SocialAuthButtons = ({
  onSuccess,
  onError,
  disabled = false,
  lang = "en",
  languageData = {},
  themeColor = "#2563eb",
  buttonTextColor = "#fff",
  isRTL = false,
  referralCode = "",
  showReferralField = true,
  referralFieldLabeled = true,
  onReferralChange,
}) => {
  const [localReferral, setLocalReferral] = useState(referralCode || "");

  useEffect(() => {
    if (referralCode) setLocalReferral(referralCode);
  }, [referralCode]);
  const [busyProvider, setBusyProvider] = useState(null);
  const [pendingLogin, setPendingLogin] = useState(null);
  const [mobile, setMobile] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [savingMobile, setSavingMobile] = useState(false);

  const googleSlotRef = useRef(null);
  const googleHostRef = useRef(null);
  const [googleWidth, setGoogleWidth] = useState(0);
  const [googleReady, setGoogleReady] = useState(false);
  const showApple = isAppleSignInAvailable();
  const googleConfigured = isProviderConfigured("google");

  const t = useCallback(
    (key, fallback) => languageData?.[key]?.[lang] || fallback,
    [languageData, lang]
  );

  const busy = busyProvider !== null || savingMobile;
  const locked = disabled || busy || Boolean(pendingLogin);

  const reportError = useCallback(
    (error, message) => {
      if (message) toast.error(message);
      if (typeof onError === "function") onError(error, message);
    },
    [onError]
  );

  const finish = useCallback(
    (result, token) => {
      if (typeof onSuccess === "function") {
        onSuccess({ ...result, token });
      }
    },
    [onSuccess]
  );

  /** Shared: exchange provider credentials with our backend. */
  const submitSocial = useCallback(
    async (payload) => {
      setBusyProvider(payload.provider);
      try {
        const result = await postSocialLogin({
          ...payload,
          referral_code: String(
            showReferralField ? localReferral || referralCode || "" : referralCode || ""
          ).trim().toUpperCase(),
          device_id: (await import("../../../helpers/referralDevice")).getReferralDeviceId(),
        });

        if (result?.httpStatus === 409 || result?.code === EMAIL_CONFLICT_CODE) {
          toast.error(
            result?.message ||
              t(
                "auth_email_registered_other_method",
                "This email is already registered with another sign-in method."
              )
          );
          if (typeof onError === "function") onError(result, result?.message);
          return;
        }

        if (result?.status !== "success" || !result?.data) {
          reportError(
            result,
            result?.message || t("auth_social_failed", "Social sign-in failed. Please try again.")
          );
          return;
        }

        if (result.needs_mobile) {
          setMobile("");
          setMobileError("");
          setPendingLogin(result);
          return;
        }

        finish(result, result.data);
      } catch (error) {
        console.warn("Social login failed", error);
        reportError(
          error,
          t("auth_social_failed", "Social sign-in failed. Please try again.")
        );
      } finally {
        setBusyProvider(null);
      }
    },
    [finish, onError, reportError, t, localReferral, referralCode, showReferralField]
  );

  const handleProviderError = useCallback(
    (error) => {
      if (isSocialCancelled(error)) return;
      if (isSocialConfigMissing(error)) {
        reportError(
          error,
          t("auth_social_config_missing", "This sign-in option is not available right now.")
        );
        return;
      }
      console.warn("Social provider error", error);
      reportError(
        error,
        t("auth_social_failed", "Social sign-in failed. Please try again.")
      );
    },
    [reportError, t]
  );

  /* Keep the latest Google credential handler reachable from the GIS callback. */
  const googleCredentialRef = useRef(null);
  googleCredentialRef.current = (idToken) =>
    submitSocial({ provider: "google", id_token: idToken });

  /* Preload SDKs so popups open synchronously on click. */
  useEffect(() => {
    if (isProviderConfigured("facebook")) loadFacebook().catch(() => {});
    if (showApple && isProviderConfigured("apple")) loadApple().catch(() => {});
  }, [showApple]);

  /* Track slot width for the Google overlay button (GIS needs pixel width). */
  useEffect(() => {
    const el = googleSlotRef.current;
    if (!el) return undefined;
    const update = () => setGoogleWidth(Math.round(el.getBoundingClientRect().width));
    update();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [googleConfigured, pendingLogin]);

  /* Render the real Google button invisibly over our styled one. */
  useEffect(() => {
    if (!googleConfigured || !googleHostRef.current || !googleWidth) return;
    let cancelled = false;
    googleHostRef.current.style.transform = "";
    googleHostRef.current.style.width = "";
    renderGoogleButton(googleHostRef.current, {
      width: googleWidth,
      lang,
      onCredential: (idToken) => {
        if (!cancelled) googleCredentialRef.current?.(idToken);
      },
    })
      .then(() => {
        if (cancelled) return;
        setGoogleReady(true);
        const host = googleHostRef.current;
        const slot = googleSlotRef.current;
        const gisButton = host?.querySelector('[role="button"]');
        if (!host || !slot || !gisButton) return;
        host.style.transform = "";
        host.style.width = "";
        const slotWidth = slot.getBoundingClientRect().width;
        const gisWidth = gisButton.getBoundingClientRect().width;
        if (gisWidth > 0 && Math.abs(slotWidth - gisWidth) > 1) {
          host.style.width = `${gisWidth}px`;
          host.style.transform = `scaleX(${slotWidth / gisWidth})`;
          host.style.transformOrigin = isRTL ? "right center" : "left center";
        } else {
          host.style.width = "";
          host.style.transform = "";
        }
      })
      .catch((error) => {
        if (!cancelled) setGoogleReady(false);
        console.warn("Google button failed to render", error);
      });
    return () => {
      cancelled = true;
    };
  }, [googleConfigured, googleWidth, lang, isRTL]);

  const handleGoogleFallbackClick = () => {
    // Only reached when the real Google button is not available.
    handleProviderError(
      googleConfigured
        ? new Error("Google SDK not ready")
        : Object.assign(new Error("Google not configured"), {
            code: "CONFIG_MISSING",
          })
    );
  };

  const handleFacebookClick = async () => {
    if (locked) return;
    if (!isProviderConfigured("facebook")) {
      handleProviderError(
        Object.assign(new Error("Facebook not configured"), {
          code: "CONFIG_MISSING",
        })
      );
      return;
    }
    setBusyProvider("facebook");
    try {
      const { access_token, first_name, last_name } =
        await getFacebookAccessToken();
      await submitSocial({
        provider: "facebook",
        access_token,
        first_name,
        last_name,
      });
    } catch (error) {
      setBusyProvider(null);
      handleProviderError(error);
    }
  };

  const handleAppleClick = async () => {
    if (locked) return;
    if (!isProviderConfigured("apple")) {
      handleProviderError(
        Object.assign(new Error("Apple not configured"), {
          code: "CONFIG_MISSING",
        })
      );
      return;
    }
    setBusyProvider("apple");
    try {
      const { id_token, first_name, last_name } = await getAppleIdToken();
      await submitSocial({ provider: "apple", id_token, first_name, last_name });
    } catch (error) {
      setBusyProvider(null);
      handleProviderError(error);
    }
  };

  const validateMobile = (value) => {
    if (EGYPT_MOBILE_REGEX.test(value)) return "";
    if (value && !value.startsWith("0")) {
      return t("signup_mobile_start_zero_error", "Mobile number must start with 0");
    }
    return t("signup_mobile_11_digits_error", "Mobile number must be 11 digits");
  };

  const handleMobileSave = async () => {
    if (savingMobile || !pendingLogin) return;
    const value = mobile.trim();
    const error = validateMobile(value);
    setMobileError(error);
    if (error) return;

    setSavingMobile(true);
    try {
      const result = await bindSocialMobile(pendingLogin.data, value, {
        referral_code: String(
          showReferralField ? localReferral || referralCode || "" : referralCode || ""
        ).trim().toUpperCase(),
        device_id: (await import("../../../helpers/referralDevice")).getReferralDeviceId(),
      });
      if (result?.status === "success") {
        const login = pendingLogin;
        setPendingLogin(null);
        finish({ ...login, needs_mobile: false }, login.data);
        return;
      }
      const message =
        result?.error?.login_mobile ||
        result?.errors?.login_mobile?.[0] ||
        result?.message ||
        t("auth_social_failed", "Social sign-in failed. Please try again.");
      setMobileError(Array.isArray(message) ? message[0] : String(message));
    } catch (err) {
      console.warn("Bind mobile failed", err);
      setMobileError(
        t("auth_social_failed", "Social sign-in failed. Please try again.")
      );
    } finally {
      setSavingMobile(false);
    }
  };

  const handleMobileKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleMobileSave();
    }
  };

  const handleMobileChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
    setMobile(digits);
    if (mobileError) setMobileError("");
  };

  return (
    <>
      {showReferralField && !pendingLogin && (
        <ReferralField $labeled={referralFieldLabeled}>
          {referralFieldLabeled && (
            <label htmlFor="social-referral-code">
              {t("referral_code_optional", "Referral code (optional)")}
            </label>
          )}
          <TextField
            id="social-referral-code"
            type="text"
            name="referral_code"
            value={localReferral}
            maxLength={16}
            autoCapitalize="characters"
            autoComplete="off"
            dir="ltr"
            aria-label={t("referral_code_optional", "Referral code (optional)")}
            placeholder={
              referralFieldLabeled
                ? t("referral_code_enter", "Enter referral code")
                : t("referral_code_optional", "Referral code (optional)")
            }
            onChange={(e) => {
              const next = e.target.value.toUpperCase();
              setLocalReferral(next);
              if (typeof onReferralChange === "function") onReferralChange(next);
            }}
            style={{ textTransform: "uppercase" }}
          />
          <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: "0.82rem", lineHeight: 1.4 }}>
            {t(
              "referral_code_help",
              "Optional. Enter a friend's code to receive the welcome reward after your first completed trip."
            )}
          </p>
        </ReferralField>
      )}

    <Wrapper>
      <Divider>{t("auth_or_continue_with", "Or continue with")}</Divider>

      {pendingLogin ? (
        // A div (not <form>) so this can live inside the signup <form>.
        <MobileBox>
          <MobileTitle>
            {t("auth_mobile_required_title", "Add your mobile number")}
          </MobileTitle>
          <MobileHint>
            {t(
              "auth_mobile_required_hint",
              "We need your mobile number for booking updates. Egypt numbers start with 0 and have 11 digits."
            )}
          </MobileHint>
          <MobileInput
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={11}
            placeholder="01XXXXXXXXX"
            value={mobile}
            onChange={handleMobileChange}
            onKeyDown={handleMobileKeyDown}
            $invalid={Boolean(mobileError)}
            $themeColor={themeColor}
            $rtl={isRTL}
            aria-label={t("auth_mobile_required_title", "Add your mobile number")}
            autoFocus
          />
          {mobileError && <MobileError role="alert">{mobileError}</MobileError>}
          <MobileSubmit
            type="button"
            onClick={handleMobileSave}
            disabled={savingMobile}
            $themeColor={themeColor}
            $textColor={buttonTextColor}
          >
            {t("auth_mobile_save", "Save and continue")}
          </MobileSubmit>
        </MobileBox>
      ) : (
        <ButtonStack>
          <ButtonSlot ref={googleSlotRef}>
            <ProviderButton
              type="button"
              className="google"
              $themeColor={themeColor}
              disabled={disabled || busy}
              onClick={handleGoogleFallbackClick}
              tabIndex={googleReady ? -1 : 0}
            >
              <FcGoogle aria-hidden />
              <span>{t("auth_continue_google", "Continue with Google")}</span>
            </ProviderButton>
            {googleConfigured && (
              <GoogleOverlay
                $disabled={locked || !googleReady}
                style={{ display: googleReady ? undefined : "none" }}
              >
                <div ref={googleHostRef} />
              </GoogleOverlay>
            )}
          </ButtonSlot>

          <ProviderButton
            type="button"
            className="facebook"
            $themeColor={themeColor}
            disabled={disabled || busy}
            onClick={handleFacebookClick}
          >
            <FaFacebook aria-hidden />
            <span>{t("auth_continue_facebook", "Continue with Facebook")}</span>
          </ProviderButton>

          {showApple && (
            <ProviderButton
              type="button"
              className="apple"
              $themeColor={themeColor}
              disabled={disabled || busy}
              onClick={handleAppleClick}
            >
              <FaApple aria-hidden />
              <span>{t("auth_continue_apple", "Continue with Apple")}</span>
            </ProviderButton>
          )}
        </ButtonStack>
      )}
    </Wrapper>
    </>
  );
};

export default SocialAuthButtons;
