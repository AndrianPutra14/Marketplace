// ========================
// INPUT COMPONENT (Placeholder)
// ========================

import type { InputHTMLAttributes } from "react"

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export default function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  ...props
}: InputProps) {
  // TODO: Implement styled input
  return (
    <div>
      {label && <label>{label}</label>}
      <div>
        {leftIcon}
        <input {...props} />
        {rightIcon}
      </div>
      {error && <span>{error}</span>}
      {helperText && !error && <span>{helperText}</span>}
    </div>
  )
}
