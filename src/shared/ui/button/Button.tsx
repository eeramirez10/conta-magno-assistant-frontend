import type { ReactNode } from 'react'

type ButtonProps = {
  children: ReactNode
  size?: 'sm' | 'md'
  variant?: 'primary' | 'outline' | 'danger'
  startIcon?: ReactNode
  endIcon?: ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit' | 'reset'
}

const sizeClasses = {
  sm: 'px-2 py-1 text-sm',
  md: 'px-5 py-3 text-sm',
}

const variantClasses = {
  primary: 'bg-blue-600 text-white shadow-xs hover:bg-blue-700',
  outline: 'bg-surface text-ink-secondary ring-1 ring-inset ring-edge-strong hover:bg-surface-hover',
  danger: 'bg-rose-700 text-white shadow-xs hover:bg-rose-800',
}

export default function Button({
  children,
  size = 'md',
  variant = 'primary',
  startIcon,
  endIcon,
  onClick,
  className = '',
  disabled = false,
  type = 'button',
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition ${className} ${sizeClasses[size]} ${variantClasses[variant]} ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {startIcon ? <span className="flex items-center">{startIcon}</span> : null}
      {children}
      {endIcon ? <span className="flex items-center">{endIcon}</span> : null}
    </button>
  )
}
