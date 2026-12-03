"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  GoogleAuthProvider,
  RecaptchaVerifier,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
  type ConfirmationResult,
} from "firebase/auth";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Image from "next/image";
import { useReducedMotion, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Landmark,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { getFirebaseClient } from "@/lib/firebase/client";
import { useTranslation } from "@/components/providers/language-provider";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import type { TranslationKey } from "@/lib/i18n/translations";

type Translate = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

type AuthMode = "login" | "register" | "reset";
type LoginMethod = "email" | "phone";
type AuthFormValues = {
  displayName?: string;
  email: string;
  password?: string;
  confirmPassword?: string;
};

function normalizePhoneNumber(value: string) {
  const compact = value.trim().replace(/[\s()-]/g, "");
  const phone = compact.startsWith("+")
    ? compact
    : compact.startsWith("62")
      ? `+${compact}`
      : `+62${compact.replace(/^0/, "")}`;
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}

function getAuthSchema(mode: AuthMode, t: Translate) {
  return z
    .object({
      displayName: z.string().trim().optional(),
      email: z.email(t("auth.err.invalidEmail")),
      password: z.string().optional(),
      confirmPassword: z.string().optional(),
    })
    .superRefine((values, context) => {
      if (
        mode !== "reset" &&
        (!values.password || values.password.length < 8)
      ) {
        context.addIssue({
          code: "custom",
          path: ["password"],
          message: t("auth.err.passwordMin"),
        });
      }
      if (mode === "register" && (values.displayName?.trim().length || 0) < 2) {
        context.addIssue({
          code: "custom",
          path: ["displayName"],
          message: t("auth.err.nameRequired"),
        });
      }
      if (mode === "register" && values.password !== values.confirmPassword) {
        context.addIssue({
          code: "custom",
          path: ["confirmPassword"],
          message: t("auth.err.passwordMismatch"),
        });
      }
    });
}

function authErrorMessage(error: unknown, t: Translate) {
  const code =
    typeof error === "object" && error && "code" in error
      ? String(error.code)
      : "";
  const map: [string, TranslationKey][] = [
    ["email-already-in-use", "auth.err.emailInUse"],
    ["invalid-credential", "auth.err.invalidCredential"],
    ["user-not-found", "auth.err.invalidCredential"],
    ["wrong-password", "auth.err.invalidCredential"],
    ["weak-password", "auth.err.weakPassword"],
    ["network-request-failed", "auth.err.network"],
    ["operation-not-allowed", "auth.err.opNotAllowed"],
    ["invalid-phone-number", "auth.err.invalidPhone"],
    ["invalid-verification-code", "auth.err.invalidCode"],
    ["code-expired", "auth.err.codeExpired"],
    ["quota-exceeded", "auth.err.quota"],
    ["too-many-requests", "auth.err.tooMany"],
    ["popup-closed-by-user", "auth.err.popupClosed"],
  ];
  const match = map.find(([fragment]) => code.includes(fragment));
  return t(match ? match[1] : "auth.err.generic");
}

export function AuthScreen({
  initialMode = "login",
  initialLoginMethod = "email",
}: {
  initialMode?: AuthMode;
  initialLoginMethod?: LoginMethod;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loginMethod, setLoginMethod] =
    useState<LoginMethod>(initialLoginMethod);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [phoneConfirmation, setPhoneConfirmation] =
    useState<ConfirmationResult | null>(null);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const recaptchaVerifier = useRef<RecaptchaVerifier | null>(null);
  const googleAuthInProgress = useRef(false);
  const reduceMotion = useReducedMotion();
  const schema = useMemo(() => getAuthSchema(mode, t), [mode, t]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(
    () => () => {
      recaptchaVerifier.current?.clear();
    },
    [],
  );
  useEffect(() => {
    if (user) router.replace("/");
  }, [router, user]);

  async function submit(values: AuthFormValues) {
    const client = getFirebaseClient();
    if (!client) return setErrorMessage(t("auth.err.noFirebase"));
    setErrorMessage("");
    setSuccessMessage("");
    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(client.auth, values.email);
        setSuccessMessage(t("auth.ok.resetSent"));
        return;
      }
      await setPersistence(client.auth, browserLocalPersistence);
      if (mode === "register") {
        const credential = await createUserWithEmailAndPassword(
          client.auth,
          values.email,
          values.password || "",
        );
        await updateProfile(credential.user, {
          displayName: values.displayName?.trim() || "",
        });
      } else {
        await signInWithEmailAndPassword(
          client.auth,
          values.email,
          values.password || "",
        );
      }
    } catch (error) {
      setErrorMessage(authErrorMessage(error, t));
    }
  }

  async function signInWithGoogle() {
    const client = getFirebaseClient();

    if (!client) {
      return setErrorMessage(t("auth.err.noFirebase"));
    }

    if (googleAuthInProgress.current) {
      return;
    }

    googleAuthInProgress.current = true;
    setErrorMessage("");

    try {
      const provider = new GoogleAuthProvider();

      provider.setCustomParameters({
        prompt: "select_account",
      });

      const isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

      const isStandalonePwa =
        window.matchMedia("(display-mode: standalone)").matches ||
        (
          navigator as Navigator & {
            standalone?: boolean;
          }
        ).standalone === true;

      // iOS PWA: gunakan redirect.
      if (isIOS && isStandalonePwa) {
        await signInWithRedirect(client.auth, provider);
        return;
      }

      // Browser biasa: gunakan popup.
      await signInWithPopup(client.auth, provider);
    } catch (error) {
      if (client.auth.currentUser) {
        console.info(
          "[DIWA GOOGLE AUTH] User already authenticated.",
          client.auth.currentUser.uid,
        );

        return;
      }

      setErrorMessage(authErrorMessage(error, t));

      console.error("[DIWA GOOGLE AUTH ERROR]", error);
    } finally {
      googleAuthInProgress.current = false;
    }
  }

  async function sendPhoneCode() {
    const client = getFirebaseClient();
    if (!client) return setErrorMessage(t("auth.err.noFirebase"));
    const normalizedPhone = normalizePhoneNumber(phoneNumber);
    if (!normalizedPhone) {
      setErrorMessage(t("auth.err.phoneFormat"));
      return;
    }
    setErrorMessage("");
    setSuccessMessage("");
    setPhoneConfirmation(null);
    recaptchaVerifier.current?.clear();
    setIsSendingCode(true);
    try {
      await setPersistence(client.auth, browserLocalPersistence);
      const verifier = new RecaptchaVerifier(
        client.auth,
        "diwa-phone-recaptcha",
        { size: "invisible" },
      );
      recaptchaVerifier.current = verifier;
      const confirmation = await signInWithPhoneNumber(
        client.auth,
        normalizedPhone,
        verifier,
      );
      setPhoneNumber(normalizedPhone);
      setPhoneConfirmation(confirmation);
      setSuccessMessage(t("auth.ok.codeSent", { phone: normalizedPhone }));
    } catch (error) {
      recaptchaVerifier.current?.clear();
      recaptchaVerifier.current = null;
      setErrorMessage(authErrorMessage(error, t));
    } finally {
      setIsSendingCode(false);
    }
  }

  async function verifyPhoneCode() {
    if (!phoneConfirmation) return;
    const code = verificationCode.replace(/\s/g, "");
    if (!/^\d{6}$/.test(code)) {
      setErrorMessage(t("auth.err.codeFormat"));
      return;
    }
    setErrorMessage("");
    setIsVerifyingCode(true);
    try {
      await phoneConfirmation.confirm(code);
      recaptchaVerifier.current?.clear();
      recaptchaVerifier.current = null;
    } catch (error) {
      setErrorMessage(authErrorMessage(error, t));
    } finally {
      setIsVerifyingCode(false);
    }
  }

  function selectLoginMethod(next: LoginMethod) {
    setLoginMethod(next);
    setPhoneConfirmation(null);
    setPhoneNumber("");
    setVerificationCode("");
    setErrorMessage("");
    setSuccessMessage("");
    recaptchaVerifier.current?.clear();
    recaptchaVerifier.current = null;
    router.push(next === "phone" ? "/login/phone" : "/login");
  }

  function switchMode(next: AuthMode) {
    setMode(next);
    setErrorMessage("");
    setSuccessMessage("");
    router.push(
      next === "register"
        ? "/register"
        : next === "reset"
          ? "/forgot-password"
          : "/login",
    );
  }
  const fieldInputClass =
    "min-w-0 flex-1 bg-transparent py-3.5 text-base font-semibold text-foreground placeholder:font-medium";
  const submitClass =
    "neo-button neo-button-default neo-button-lg w-full gap-3 text-base disabled:opacity-60";

  const errorNotice = errorMessage ? (
    <p
      role="alert"
      className="rounded-lg border-2 border-destructive bg-destructive/10 p-3 text-sm font-semibold text-destructive"
    >
      {errorMessage}
    </p>
  ) : null;
  const successNotice = successMessage ? (
    <p
      role="status"
      className="rounded-lg border-2 border-success bg-success/10 p-3 text-sm font-semibold text-success"
    >
      {successMessage}
    </p>
  ) : null;

  if (mode === "register")
    return (
      <AuthPageFrame reduceMotion={reduceMotion}>
        <BackButton
          label={t("auth.backToSignIn")}
          onClick={() => switchMode("login")}
        />
        <BrandMark compact />
        <h1 className="mt-5 text-center text-3xl font-black tracking-tight">
          {t("auth.createTitle")}
        </h1>
        <p className="mt-2 text-center text-base leading-snug text-muted-foreground">
          {t("auth.createSubtitle")}
        </p>
        <SignupIllustration label={t("auth.altSignup")} />
        <form
          onSubmit={handleSubmit(submit)}
          className="space-y-3.5"
          noValidate
        >
          <AuthField icon={<UserRound size={20} aria-hidden="true" />}>
            <input
              {...register("displayName")}
              type="text"
              autoComplete="name"
              placeholder={t("auth.fullName")}
              aria-label={t("auth.fullNameAria")}
              aria-invalid={Boolean(errors.displayName)}
              className={fieldInputClass}
            />
          </AuthField>
          {errors.displayName && (
            <FieldError>{errors.displayName.message}</FieldError>
          )}
          <AuthField icon={<Mail size={20} aria-hidden="true" />}>
            <input
              {...register("email")}
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder={t("auth.email")}
              aria-label={t("auth.emailAria")}
              aria-invalid={Boolean(errors.email)}
              className={fieldInputClass}
            />
          </AuthField>
          {errors.email && <FieldError>{errors.email.message}</FieldError>}
          <AuthField icon={<LockKeyhole size={20} aria-hidden="true" />}>
            <input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("auth.password")}
              aria-label={t("auth.password")}
              aria-invalid={Boolean(errors.password)}
              className={fieldInputClass}
            />
            <VisibilityToggle
              visible={showPassword}
              onToggle={() => setShowPassword((value) => !value)}
              showLabel={t("auth.showPassword")}
              hideLabel={t("auth.hidePassword")}
            />
          </AuthField>
          {errors.password && (
            <FieldError>{errors.password.message}</FieldError>
          )}
          <AuthField icon={<LockKeyhole size={20} aria-hidden="true" />}>
            <input
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("auth.confirmPassword")}
              aria-label={t("auth.confirmPassword")}
              aria-invalid={Boolean(errors.confirmPassword)}
              className={fieldInputClass}
            />
            <VisibilityToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((value) => !value)}
              showLabel={t("auth.showConfirmPassword")}
              hideLabel={t("auth.hideConfirmPassword")}
            />
          </AuthField>
          {errors.confirmPassword && (
            <FieldError>{errors.confirmPassword.message}</FieldError>
          )}
          <div className="flex items-center gap-4 rounded-lg border-2 border-dashed border-outline bg-muted px-4 py-3.5">
            <ShieldCheck size={32} className="shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-extrabold">{t("auth.safeTitle")}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {t("auth.safeBody")}
              </p>
            </div>
          </div>
          {errorNotice}
          <button type="submit" disabled={isSubmitting} className={submitClass}>
            {isSubmitting ? t("auth.pleaseWait") : t("auth.createAccount")}
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </form>
        <AuthDivider label={t("auth.orSignUpWith")} />
        <GoogleButton
          onClick={signInWithGoogle}
          label={t("auth.continueGoogle")}
        />
        <p className="mt-5 text-center text-sm text-muted-foreground">
          {t("auth.haveAccount")}{" "}
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="font-extrabold text-primary-ink underline underline-offset-4"
          >
            {t("auth.signIn")}
          </button>
        </p>
      </AuthPageFrame>
    );

  if (mode === "reset")
    return (
      <AuthPageFrame reduceMotion={reduceMotion}>
        <BackButton
          label={t("auth.backToSignIn")}
          onClick={() => switchMode("login")}
        />
        <BrandMark />
        <h1 className="mt-5 text-center text-4xl font-black tracking-tight">
          {t("auth.forgotTitle")}
        </h1>
        <p className="mt-2 text-center text-base leading-snug text-muted-foreground">
          {t("auth.forgotBody")}
        </p>
        <ResetIllustration label={t("auth.altReset")} />
        <form
          onSubmit={handleSubmit(submit)}
          className="space-y-3.5"
          noValidate
        >
          <AuthField icon={<Mail size={20} aria-hidden="true" />}>
            <input
              {...register("email")}
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder={t("auth.email")}
              aria-label={t("auth.emailAria")}
              aria-invalid={Boolean(errors.email)}
              className={fieldInputClass}
            />
          </AuthField>
          {errors.email && <FieldError>{errors.email.message}</FieldError>}
          {errorNotice}
          {successNotice}
          <button type="submit" disabled={isSubmitting} className={submitClass}>
            {isSubmitting ? t("auth.pleaseWait") : t("auth.sendReset")}
          </button>
        </form>
        <AuthDivider label={t("auth.or")} />
        <p className="text-center text-sm text-muted-foreground">
          {t("auth.rememberPassword")}{" "}
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="font-extrabold text-primary-ink underline underline-offset-4"
          >
            {t("auth.signIn")}
          </button>
        </p>
      </AuthPageFrame>
    );

  return (
    <AuthPageFrame reduceMotion={reduceMotion}>
      <header className="pt-2 text-center">
        <div className="brand-mark mx-auto size-16 rounded-xl shadow-brutal-sm">
          <Wallet size={34} strokeWidth={2.3} aria-hidden="true" />
        </div>
        <h1 className="mt-3 text-5xl font-black leading-none tracking-tighter">
          diwa
        </h1>
        <p className="mt-2 text-lg font-bold tracking-tight sm:text-xl">
          {t("auth.tagline")}
        </p>
      </header>

      <WalletPreview
        label={t("auth.altPreview")}
        totalLabel={t("auth.previewTotal")}
      />
      <p className="mx-auto -mt-1 max-w-sm text-center text-base font-semibold leading-snug text-muted-foreground">
        {t("auth.taglineBody")}
      </p>

      <div className="mt-6 sm:mt-8">
        <h2 className="sr-only">{t("auth.signInTo")}</h2>
        <div
          role="group"
          aria-label={t("auth.signInTo")}
          className="segmented-control segmented-control-default mb-4"
          style={{ "--segments": 2 } as CSSProperties}
        >
          {(
            [
              ["email", t("auth.methodEmail")],
              ["phone", t("auth.methodPhone")],
            ] as const
          ).map(([method, label]) => (
            <button
              key={method}
              type="button"
              aria-pressed={loginMethod === method}
              onClick={() => selectLoginMethod(method)}
              className={`neo-button segmented-control-item ${loginMethod === method ? "active bg-primary" : ""}`}
            >
              <span className="segmented-control-label">{label}</span>
            </button>
          ))}
        </div>

        {loginMethod === "email" && (
          <form
            onSubmit={handleSubmit(submit)}
            className="space-y-3.5"
            noValidate
          >
            <AuthField icon={<Mail size={20} aria-hidden="true" />}>
              <input
                {...register("email")}
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder={t("auth.emailPlaceholder")}
                aria-label={t("auth.emailLabel")}
                aria-invalid={Boolean(errors.email)}
                className={fieldInputClass}
              />
            </AuthField>
            {errors.email && <FieldError>{errors.email.message}</FieldError>}
            <AuthField icon={<LockKeyhole size={20} aria-hidden="true" />}>
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder={t("auth.password")}
                aria-label={t("auth.password")}
                aria-invalid={Boolean(errors.password)}
                className={fieldInputClass}
              />
              <VisibilityToggle
                visible={showPassword}
                onToggle={() => setShowPassword((value) => !value)}
                showLabel={t("auth.showPassword")}
                hideLabel={t("auth.hidePassword")}
              />
            </AuthField>
            {errors.password && (
              <FieldError>{errors.password.message}</FieldError>
            )}
            {errorNotice}
            {successNotice}
            <button
              type="submit"
              disabled={isSubmitting}
              className={submitClass}
            >
              {isSubmitting ? t("auth.pleaseWait") : t("auth.signIn")}
            </button>
          </form>
        )}

        {loginMethod === "phone" && (
          <div className="space-y-3.5">
            {!phoneConfirmation ? (
              <>
                <AuthField icon={<Mail size={20} aria-hidden="true" />}>
                  <input
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    placeholder="+62 812 3456 7890"
                    aria-label={t("auth.phoneAria")}
                    className={fieldInputClass}
                  />
                </AuthField>
                <p className="px-1 text-xs leading-relaxed text-muted-foreground">
                  {t("auth.phoneNote")}
                </p>
                <button
                  type="button"
                  onClick={() => void sendPhoneCode()}
                  disabled={isSendingCode}
                  className={submitClass}
                >
                  {isSendingCode ? t("auth.sendingCode") : t("auth.sendSms")}
                </button>
              </>
            ) : (
              <>
                <AuthField icon={<LockKeyhole size={20} aria-hidden="true" />}>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(event) =>
                      setVerificationCode(
                        event.target.value.replace(/\D/g, "").slice(0, 6),
                      )
                    }
                    placeholder={t("auth.codePlaceholder")}
                    aria-label={t("auth.codeAria")}
                    className={`${fieldInputClass} tracking-[0.3em] placeholder:tracking-normal`}
                  />
                </AuthField>
                <button
                  type="button"
                  onClick={() => void verifyPhoneCode()}
                  disabled={isVerifyingCode}
                  className={submitClass}
                >
                  {isVerifyingCode ? t("auth.verifying") : t("auth.verify")}
                </button>
                <div className="flex justify-between gap-3 px-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneConfirmation(null);
                      setVerificationCode("");
                      setSuccessMessage("");
                    }}
                    className="font-bold underline underline-offset-4"
                  >
                    {t("auth.changePhone")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void sendPhoneCode()}
                    disabled={isSendingCode}
                    className="font-extrabold text-primary-ink underline underline-offset-4"
                  >
                    {t("auth.resendCode")}
                  </button>
                </div>
              </>
            )}
            {errorNotice}
            {successNotice}
            <div id="diwa-phone-recaptcha" className="min-h-px" />
          </div>
        )}

        <AuthDivider label={t("auth.or")} />
        <GoogleButton
          onClick={signInWithGoogle}
          label={t("auth.continueGoogle")}
        />
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-sm text-muted-foreground">
          <span>{t("auth.noAccount")}</span>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className="font-extrabold text-primary-ink underline underline-offset-4"
          >
            {t("auth.signUpNow")}
          </button>
          <button
            type="button"
            onClick={() => switchMode("reset")}
            className="w-full pt-1 text-xs font-bold hover:underline"
          >
            {t("auth.forgotLink")}
          </button>
        </div>
      </div>
    </AuthPageFrame>
  );
}

function AuthPageFrame({
  children,
  reduceMotion,
}: {
  children: ReactNode;
  reduceMotion: boolean | null;
}) {
  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-[calc(env(safe-area-inset-top)+1.25rem)] text-foreground sm:px-8 sm:py-10">
      <motion.section
        className="relative z-10 mx-auto flex w-full max-w-md flex-col rounded-2xl sm:border-2 sm:border-outline sm:bg-card sm:p-8 sm:shadow-brutal-lg"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
      >
        <div className="absolute right-0 top-0 z-20 sm:right-4 sm:top-4">
          <LanguageSwitcher compact idPrefix="auth-language-pill" />
        </div>
        {children}
      </motion.section>
    </main>
  );
}

function BackButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="icon-button absolute left-0 top-0 z-20 sm:left-4 sm:top-4"
    >
      <ArrowLeft size={20} aria-hidden="true" />
    </button>
  );
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`text-center ${compact ? "mt-12" : "mt-16"}`}>
      <div className="brand-mark mx-auto size-16 rounded-xl shadow-brutal-sm">
        <Wallet size={34} strokeWidth={2.3} aria-hidden="true" />
      </div>
      <p
        className={`${compact ? "mt-2 text-3xl" : "mt-3 text-5xl"} font-black leading-none tracking-tighter`}
      >
        diwa
      </p>
    </div>
  );
}

function AuthField({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="auth-field">
      <span className="shrink-0 text-muted-foreground">{icon}</span>
      {children}
    </label>
  );
}

function FieldError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="px-1 text-xs font-bold text-destructive">
      {children}
    </p>
  );
}

function VisibilityToggle({
  visible,
  onToggle,
  showLabel,
  hideLabel,
}: {
  visible: boolean;
  onToggle: () => void;
  showLabel: string;
  hideLabel: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? hideLabel : showLabel}
      aria-pressed={visible}
      className="-mr-2 grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      {visible ? (
        <EyeOff size={20} aria-hidden="true" />
      ) : (
        <Eye size={20} aria-hidden="true" />
      )}
    </button>
  );
}

function AuthDivider({ label }: { label: string }) {
  return (
    <div className="my-4 flex items-center gap-4 text-sm font-bold text-muted-foreground">
      <span className="h-0.5 flex-1 bg-border" />
      {label}
      <span className="h-0.5 flex-1 bg-border" />
    </div>
  );
}

function GoogleButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="neo-button neo-button-outline neo-button-lg w-full gap-3 text-base"
    >
      <Image
        src="/images/auth/google.svg"
        alt=""
        width={22}
        height={22}
        aria-hidden="true"
        unoptimized
      />
      {label}
    </button>
  );
}

function SignupIllustration({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative mx-auto my-4 flex h-36 w-full max-w-72 items-center justify-center"
    >
      <div className="relative flex h-28 w-48 -rotate-3 items-end justify-center rounded-xl border-2 border-outline bg-card px-5 pb-3 shadow-brutal">
        <div className="absolute inset-x-0 top-0 h-4 rounded-t-[inherit] border-b-2 border-outline bg-primary" />
        <div className="flex h-16 items-end gap-2" aria-hidden="true">
          {[40, 62, 50, 90].map((height, index) => (
            <span
              key={index}
              className="w-6 rounded-sm border-2 border-outline bg-chart-1"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
      <span className="absolute bottom-8 left-[6%] grid size-11 place-items-center rounded-full border-2 border-outline bg-success text-success-foreground shadow-brutal-xs">
        <ArrowRight
          className="-rotate-90"
          size={22}
          strokeWidth={3}
          aria-hidden="true"
        />
      </span>
      <span className="absolute bottom-1 left-[18%] grid size-9 place-items-center rounded-full border-2 border-outline bg-destructive text-destructive-foreground shadow-brutal-xs">
        <ArrowRight
          className="rotate-90"
          size={20}
          strokeWidth={3}
          aria-hidden="true"
        />
      </span>
    </div>
  );
}

function ResetIllustration({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative mx-auto my-5 flex h-40 w-full max-w-72 items-center justify-center"
    >
      <div className="relative grid h-28 w-44 place-items-center rounded-xl border-2 border-outline bg-primary text-primary-foreground shadow-brutal">
        <Mail size={56} strokeWidth={1.8} aria-hidden="true" />
        <span className="absolute -right-4 -top-4 grid size-11 place-items-center rounded-full border-2 border-outline bg-warning text-warning-foreground shadow-brutal-xs">
          <LockKeyhole size={20} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function WalletPreview({
  label,
  totalLabel,
}: {
  label: string;
  totalLabel: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative mx-auto my-6 flex w-full max-w-72 justify-center"
    >
      <div className="w-56 -rotate-3 rounded-xl border-2 border-outline bg-card p-4 shadow-brutal-lg">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-muted" />
        <p className="text-micro font-bold text-muted-foreground">
          {totalLabel}
        </p>
        <p className="mt-1 text-lg font-black tracking-tight">Rp 12.750.000</p>
        <div className="mt-3 space-y-2.5">
          <PreviewAccount
            icon={<Landmark size={15} />}
            label="Bank Mandiri"
            balance="Rp 5.000.000"
            tone="bg-warning text-warning-foreground"
          />
          <PreviewAccount
            icon={<Wallet size={15} />}
            label="BCA"
            balance="Rp 4.250.000"
            tone="bg-primary text-primary-foreground"
          />
          <PreviewAccount
            icon={<ShieldCheck size={15} />}
            label="DANA"
            balance="Rp 2.000.000"
            tone="bg-info text-info-foreground"
          />
        </div>
      </div>
    </div>
  );
}

function PreviewAccount({
  icon,
  label,
  balance,
  tone,
}: {
  icon: ReactNode;
  label: string;
  balance: string;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`flex size-7 shrink-0 items-center justify-center rounded-md border-2 border-outline ${tone}`}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-micro font-bold">{label}</span>
        <span className="block text-micro font-medium text-muted-foreground">
          {balance}
        </span>
      </span>
    </div>
  );
}
