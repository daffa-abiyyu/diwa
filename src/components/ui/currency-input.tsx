"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  type Ref,
} from "react";
import { cn } from "cn";

// Rupiah has no minor unit in this app (amounts are integers), and the field always
// uses Indonesian grouping ("1.500.000") regardless of the interface language.
const GROUP = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
// Keeps the value inside Number.MAX_SAFE_INTEGER (16 digits) with room to spare.
const MAX_DIGITS = 13;

function formatDigits(digits: string): string {
  return digits ? GROUP.format(Number(digits)) : "";
}

function normalizeDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, MAX_DIGITS);
  return digits.replace(/^0+(?=\d)/, "");
}

/** Position in `formatted` just after the n-th digit. */
function caretForDigitCount(formatted: string, digitCount: number): number {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let index = 0; index < formatted.length; index += 1) {
    if (/\d/.test(formatted[index])) seen += 1;
    if (seen === digitCount) return index + 1;
  }
  return formatted.length;
}

/** Drops a pasted decimal part ("1500000.50" → "1500000") while keeping grouping ("1.500.000"). */
function stripPastedDecimals(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^(.*\d)[.,](\d{1,2})$/);
  if (!match) return trimmed;
  const head = match[1];
  // "1.500" / "12.345.678" are grouped thousands, not decimals.
  const looksGrouped = /^\d{1,3}([.,]\d{3})+$/.test(trimmed);
  return looksGrouped ? trimmed : head;
}

type CurrencyInputProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "prefix" | "ref" | "size"
> & {
  /** Numeric value (not a formatted string). `undefined`/`null`/NaN renders as empty. */
  value: number | null | undefined;
  /** Receives a number, or `undefined` when the field is empty. */
  onValueChange: (value: number | undefined) => void;
  /** Larger mono display used for the main amount field. */
  size?: "default" | "lg";
  /** No own border/background: for use inside an existing bordered container. */
  bare?: boolean;
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
};

/**
 * Rupiah amount input. Shows an `Rp` prefix and Indonesian thousand separators while
 * the underlying value stays a plain number, so nothing formatted reaches forms,
 * validation schemas or storage. The caret is restored after every reformat.
 */
export function CurrencyInput({
  value,
  onValueChange,
  size = "default",
  bare = false,
  invalid,
  className,
  placeholder = "0",
  ref,
  onBlur,
  ...props
}: CurrencyInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pendingCaret = useRef<number | null>(null);
  const safeValue =
    typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
  const display = safeValue === null ? "" : formatDigits(String(safeValue));

  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  useLayoutEffect(() => {
    const node = inputRef.current;
    if (node && pendingCaret.current !== null && document.activeElement === node) {
      node.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  });

  function commit(digits: string, digitsBeforeCaret: number) {
    const formatted = formatDigits(digits);
    pendingCaret.current = caretForDigitCount(formatted, Math.min(digitsBeforeCaret, digits.length));
    onValueChange(digits ? Number(digits) : undefined);
    // If the numeric value did not change (e.g. a rejected character) React will not
    // re-render, so correct the DOM text and caret directly.
    const node = inputRef.current;
    if (node && node.value !== formatted) {
      node.value = formatted;
      node.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const text = event.target.value;
    const caret = event.target.selectionStart ?? text.length;
    const digitsBeforeCaret = normalizeDigits(text.slice(0, caret)).length;
    commit(normalizeDigits(text), digitsBeforeCaret);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const node = event.currentTarget;
    const pasted = stripPastedDecimals(event.clipboardData.getData("text"));
    const start = node.selectionStart ?? node.value.length;
    const end = node.selectionEnd ?? start;
    const before = node.value.slice(0, start).replace(/\D/g, "");
    const inserted = pasted.replace(/\D/g, "");
    const after = node.value.slice(end).replace(/\D/g, "");
    event.preventDefault();
    const digits = normalizeDigits(`${before}${inserted}${after}`);
    commit(digits, normalizeDigits(`${before}${inserted}`).length);
  }

  // Backspace/Delete next to a separator should skip it instead of doing nothing.
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    props.onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const node = event.currentTarget;
    const start = node.selectionStart;
    if (start === null || start !== node.selectionEnd) return;
    if (event.key === "Backspace" && node.value[start - 1] === ".") {
      event.preventDefault();
      node.setSelectionRange(start - 1, start - 1);
    } else if (event.key === "Delete" && node.value[start] === ".") {
      event.preventDefault();
      node.setSelectionRange(start + 1, start + 1);
    }
  }

  return (
    <span
      className={cn(
        "currency-field",
        bare && "currency-bare",
        size === "lg" && "currency-lg",
        className,
      )}
      data-invalid={invalid ? "true" : undefined}
      data-disabled={props.disabled ? "true" : undefined}
    >
      <span className="currency-prefix" aria-hidden="true">
        Rp
      </span>
      <input
        {...props}
        ref={setRefs}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        enterKeyHint="done"
        value={display}
        placeholder={placeholder}
        aria-invalid={invalid ? true : props["aria-invalid"]}
        onChange={handleChange}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onBlur={onBlur}
        className="currency-control"
      />
    </span>
  );
}
