import React from "react"

export interface FieldProps {
  id?: string
  label?: string
  error?: string
  hint?: string
  required?: boolean
  className?: string
  children: React.ReactNode
}

export function Field({ id, label, error, hint, required, className = "", children }: FieldProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-bold text-muted-ink sm:text-sm">
          {label}
          {required && <span className="ml-1 text-danger">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-subtle-ink">{hint}</p>}
      {error && <p className="text-xs font-medium text-danger animate-shake">{error}</p>}
    </div>
  )
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode
  rightElement?: React.ReactNode
}

export function Input({ leftIcon, rightElement, className = "", ...props }: InputProps) {
  return (
    <div
      className={`relative flex items-center gap-2 rounded-card-sm border border-line bg-white/75 px-3 py-3 transition-all duration-200 focus-within:border-pine/50 focus-within:ring-2 focus-within:ring-sage md:gap-3 md:px-4 ${className}`}
    >
      {leftIcon && <span className="shrink-0 text-muted-ink">{leftIcon}</span>}
      <input
        className="w-full min-w-0 border-none bg-transparent text-sm font-medium text-ink placeholder:text-subtle-ink/70 focus:outline-none"
        {...props}
      />
      {rightElement}
    </div>
  )
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  leftIcon?: React.ReactNode
}

export function Textarea({ leftIcon, className = "", rows = 2, ...props }: TextareaProps) {
  return (
    <div
      className={`relative flex items-start gap-2 rounded-card-sm border border-line bg-white/75 px-3 py-3 transition-all duration-200 focus-within:border-pine/50 focus-within:ring-2 focus-within:ring-sage md:gap-3 md:px-4 ${className}`}
    >
      {leftIcon && <span className="mt-0.5 shrink-0 text-muted-ink">{leftIcon}</span>}
      <textarea
        rows={rows}
        className="w-full resize-none border-none bg-transparent text-sm font-medium text-ink placeholder:text-subtle-ink/70 focus:outline-none"
        {...props}
      />
    </div>
  )
}

export default Field
