import type { ButtonHTMLAttributes, ReactNode, TextareaHTMLAttributes, InputHTMLAttributes } from "react";
import { PLATFORM_LABEL, PLATFORMS, type Platform } from "@/lib/types";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const buttonClass = {
  primary:
    "inline-flex h-11 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg transition-opacity duration-150 hover:opacity-90 disabled:opacity-50",
  ghost:
    "inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-bg disabled:opacity-50",
  quiet:
    "inline-flex h-11 items-center justify-center rounded-md px-3 text-sm font-medium text-muted hover:text-ink disabled:opacity-50",
  danger:
    "inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface px-4 text-sm font-medium text-danger disabled:opacity-50",
} as const;

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof buttonClass }) {
  return <button type="button" className={cx(buttonClass[variant], className)} {...props} />;
}

export const fieldClass =
  "w-full rounded-md border border-line bg-bg px-3 text-sm text-ink placeholder:text-muted";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-ink">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(fieldClass, "h-11", props.className)} />;
}

export function Area(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(fieldClass, "py-2 leading-normal", props.className)} />;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <article className={cx("rounded-xl border border-line bg-surface p-4", className)}>
      {children}
    </article>
  );
}

export function Banner({ tone, children }: { tone: "ok" | "danger"; children: ReactNode }) {
  return (
    <p
      role="alert"
      className={cx(
        "mt-4 rounded-md border border-line bg-surface px-3 py-2 text-sm",
        tone === "danger" ? "text-danger" : "text-ok",
      )}
    >
      {children}
    </p>
  );
}

export function PlatformPicker({
  value,
  onToggle,
}: {
  value: Platform[];
  onToggle: (platform: Platform) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {PLATFORMS.map((platform) => {
        const on = value.includes(platform);
        return (
          <label
            key={platform}
            className={cx(
              "inline-flex h-11 items-center gap-2 rounded-md border px-3 text-sm",
              on ? "border-ink bg-surface text-ink" : "border-line bg-surface text-muted",
            )}
          >
            <input
              type="checkbox"
              className="h-4 w-4 accent-ink"
              checked={on}
              onChange={() => onToggle(platform)}
            />
            {PLATFORM_LABEL[platform]}
          </label>
        );
      })}
    </div>
  );
}
