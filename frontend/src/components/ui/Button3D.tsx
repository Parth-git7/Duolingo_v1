import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "danger" | "super" | "outline" | "locked";

/**
 * Each variant = face colour + darker "edge" colour (the 4px bottom border).
 * On press the edge collapses and the button moves down, faking a physical key.
 */
const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-feather text-white border-feather-dark hover:brightness-105",
  secondary:
    "bg-macaw text-white border-macaw-dark hover:brightness-105",
  danger:
    "bg-cardinal text-white border-cardinal-dark hover:brightness-105",
  super:
    "bg-beetle text-white border-beetle-dark hover:brightness-105",
  outline:
    "bg-surface text-macaw border-line border-2 hover:bg-surface-2",
  locked:
    "bg-swan text-hare border-hare/60 cursor-not-allowed dark:bg-surface-2 dark:text-ink-soft",
};

export interface Button3DProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  full?: boolean;
}

export const Button3D = forwardRef<HTMLButtonElement, Button3DProps>(
  ({ variant = "primary", full, className, disabled, ...props }, ref) => {
    const v = disabled ? "locked" : variant;
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          "select-none rounded-duo px-5 py-3 text-[15px] font-extrabold uppercase tracking-wider",
          "border-b-4 transition-[transform,filter] duration-75",
          "active:translate-y-[4px] active:border-b-0 active:mb-[4px]",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macaw",
          VARIANTS[v],
          full && "w-full",
          className,
        )}
        {...props}
      />
    );
  },
);
Button3D.displayName = "Button3D";
