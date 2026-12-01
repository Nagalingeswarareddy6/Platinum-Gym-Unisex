import { useCallback, useEffect, useState } from "react";
import type { ReactElement } from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

export type Countdown = { left: number; start: () => void };

export function OtpBoxes({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}): ReactElement {
  return (
    <InputOTP
      maxLength={6}
      value={value}
      onChange={onChange}
      inputMode="numeric"
      pattern="^[0-9]*$"
      autoFocus
      aria-label={label}
      autoComplete="one-time-code"
    >
      <InputOTPGroup className="gap-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <InputOTPSlot
            key={i}
            index={i}
            className="size-12 rounded-lg border text-lg first:rounded-lg last:rounded-lg"
          />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}

export function useCountdown(): Countdown {
  const [left, setLeft] = useState(0);
  const start = useCallback((): void => {
    setLeft(60);
  }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (left > 0) {
      timer = setTimeout(() => {
        setLeft((value) => value - 1);
      }, 1000);
    }
    return () => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    };
  }, [left]);
  return { left, start };
}
