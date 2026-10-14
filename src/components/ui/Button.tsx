import React from "react"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "danger-soft" | "subtle" | "ghost"
  size?: "sm" | "md" | "lg" | "icon"
  fullWidth?: boolean
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-pine text-white shadow-pine hover:bg-pine-deep hover:shadow-card-hover active:scale-[0.98] disabled:bg-pine/60",
  secondary:
    "border border-line bg-paper text-muted-ink hover:bg-sage hover:text-ink active:scale-[0.98] disabled:opacity-50",
  danger:
    "bg-danger text-white shadow-danger hover:bg-danger-deep active:scale-[0.98] disabled:bg-danger/60",
  "danger-soft":
    "border border-danger-line bg-danger-soft text-danger hover:bg-danger-line/40 active:scale-[0.98] disabled:opacity-50",
  subtle:
    "bg-sage text-pine hover:bg-pine-tint hover:text-pine-deep active:scale-95 disabled:opacity-50",
  ghost:
    "bg-transparent text-muted-ink hover:bg-sage/70 hover:text-ink active:scale-95 disabled:opacity-50",
}

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs rounded-button gap-1.5",
  md: "h-10 px-4 text-sm rounded-button gap-2",
  lg: "h-12 px-5 text-sm font-bold tracking-widest rounded-button gap-2.5",
  icon: "size-10 rounded-tile p-0 grid place-items-center",
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading

  return (
    <button
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-bold transition-all duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 disabled:cursor-not-allowed ${
        variantStyles[variant]
      } ${sizeStyles[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="size-4 shrink-0 rounded-full border-2 border-current border-t-transparent animate-spin" />
      ) : (
        leftIcon
      )}
      {children}
      {!isLoading && rightIcon}
    </button>
  )
}
export default Button
