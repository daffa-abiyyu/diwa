"use client";

import { useState, type FormEvent } from "react";
import { Fingerprint, Wallet } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";
import type { DeviceLockSettings } from "@/lib/security/device-lock";

export function DeviceLockScreen({
  security,
  error,
  onBiometric,
  onPin,
}: {
  security: DeviceLockSettings;
  error: string;
  onBiometric: () => void;
  onPin: (pin: string) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const [pin, setPin] = useState("");
  const [isCheckingPin, setIsCheckingPin] = useState(false);
  const pinRequired =
    !security.biometricCredentialId || security.failedBiometricAttempts >= 3;

  async function submitPin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsCheckingPin(true);
    const accepted = await onPin(pin);
    if (!accepted) setPin("");
    setIsCheckingPin(false);
  }

  return (
    <div
      className="device-lock-screen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="device-lock-title"
    >
      <div className="device-lock-card">
        <span className="device-lock-mark">
          <Wallet size={24} />
        </span>
        <p className="settings-eyebrow">{t("lock.brand")}</p>
        <h1 id="device-lock-title">{t("lock.title")}</h1>
        <p className="device-lock-copy">{t("lock.copy")}</p>
        {error && (
          <p role="alert" className="device-lock-error">
            {error}
          </p>
        )}
        {!pinRequired && (
          <button
            type="button"
            className="primary-button mt-5 w-full justify-center"
            onClick={onBiometric}
          >
            <Fingerprint size={18} />
            {t("lock.biometric")}
          </button>
        )}
        {pinRequired && (
          <form
            className="device-lock-pin"
            onSubmit={(event) => void submitPin(event)}
          >
            <label htmlFor="unlock-pin">{t("lock.pinLabel")}</label>
            <input
              id="unlock-pin"
              autoFocus
              inputMode="numeric"
              autoComplete="current-password"
              type="password"
              pattern="[0-9]{6}"
              maxLength={6}
              value={pin}
              onChange={(event) =>
                setPin(event.target.value.replace(/\D/g, ""))
              }
            />
            <button
              type="submit"
              className="primary-button w-full justify-center"
              disabled={isCheckingPin || pin.length !== 6}
            >
              {isCheckingPin ? t("lock.checking") : t("lock.unlock")}
            </button>
          </form>
        )}
        {security.biometricCredentialId &&
          security.failedBiometricAttempts < 3 && (
            <p className="device-lock-hint">{t("lock.hint")}</p>
          )}
      </div>
    </div>
  );
}
