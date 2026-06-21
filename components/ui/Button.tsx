import { forwardRef } from 'react'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

type ButtonVariant = 'brand' | 'ghost' | 'outline' | 'danger' | 'subtle'
type ButtonSize    = 'xs' | 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:   ButtonVariant
  size?:      ButtonSize
  loading?:   boolean
  leftIcon?:  React.ReactNode
  rightIcon?: React.ReactNode
}

// ─── Style maps ───────────────────────────────────────────────────────────────

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  brand: [
    'bg-[var(--brand)] text-white',
    'hover:bg-[var(--brand-hover)]',
    'active:scale-[0.98]',
    'shadow-sm',
  ].join(' '),

  ghost: [
    'text-[var(--text-secondary)]',
    'hover:text-[var(--text-primary)]',
    'hover:bg-[var(--surface-hover)]',
  ].join(' '),

  outline: [
    'border border-[var(--border-default)]',
    'text-[var(--text-secondary)]',
    'hover:border-[var(--border-strong)]',
    'hover:text-[var(--text-primary)]',
    'hover:bg-[var(--surface-hover)]',
  ].join(' '),

  danger: [
    'bg-[var(--negative-bg)] text-[var(--negative)]',
    'border border-transparent',
    'hover:bg-red-900/20',
    'hover:border-red-900/30',
  ].join(' '),

  subtle: [
    'bg-[var(--surface-3)] text-[var(--text-secondary)]',
    'hover:bg-[var(--surface-hover)]',
    'hover:text-[var(--text-primary)]',
  ].join(' '),
}

const SIZE_CLASS: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-[11px] gap-1.5 rounded',
  sm: 'h-8 px-3   text-[12px] gap-1.5 rounded',
  md: 'h-9 px-4   text-[13px] gap-2   rounded-md',
  lg: 'h-10 px-5  text-[14px] gap-2   rounded-md',
}

const ICON_SIZE: Record<ButtonSize, number> = {
  xs: 11,
  sm: 12,
  md: 13,
  lg: 14,
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant   = 'brand',
      size      = 'md',
      loading   = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          // Base
          'inline-flex items-center justify-center font-medium transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-1',
          'disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer',
          // Variant + size
          VARIANT_CLASS[variant],
          SIZE_CLASS[size],
          className
        )}
        {...props}
      >
        {/* Left slot: spinner when loading, icon otherwise */}
        {loading ? (
          <Loader2 size={ICON_SIZE[size]} className="animate-spin shrink-0" aria-hidden />
        ) : leftIcon ? (
          <span className="shrink-0 flex items-center" aria-hidden>{leftIcon}</span>
        ) : null}

        {/* Label */}
        {children != null && <span>{children}</span>}

        {/* Right slot: hidden during loading */}
        {!loading && rightIcon && (
          <span className="shrink-0 flex items-center" aria-hidden>{rightIcon}</span>
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button
