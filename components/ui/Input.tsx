import { forwardRef, useId } from 'react'
import { cn } from '@/lib/utils'

// ─── Shared inline styles ─────────────────────────────────────────────────────

const FIELD_BASE: React.CSSProperties = {
  height: 36,
  width: '100%',
  backgroundColor: 'var(--surface-2)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 6,
  paddingLeft: 12,
  paddingRight: 12,
  fontSize: 13,
  color: 'var(--text-primary)',
  outline: 'none',
  transition: 'border-color 120ms, box-shadow 120ms',
}

const FIELD_ERROR: React.CSSProperties = {
  borderColor: 'var(--negative)',
}

// ─── Field wrapper ────────────────────────────────────────────────────────────

interface FieldProps {
  label?:    string
  error?:    string
  hint?:     string
  required?: boolean
  htmlFor?:  string
  children:  React.ReactNode
  className?: string
}

function Field({ label, error, hint, required, htmlFor, children, className }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--text-muted)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {label}
          {required && (
            <span style={{ color: 'var(--negative)', marginLeft: 2 }} aria-hidden>
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error && (
        <p role="alert" style={{ fontSize: 11, color: 'var(--negative)', marginTop: -2 }}>
          {error}
        </p>
      )}
      {hint && !error && (
        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: -2 }}>{hint}</p>
      )}
    </div>
  )
}

// ─── Input ────────────────────────────────────────────────────────────────────

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:           string
  hint?:            string
  error?:           string
  leftElement?:     React.ReactNode
  rightElement?:    React.ReactNode
  wrapperClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      leftElement,
      rightElement,
      wrapperClassName,
      className,
      id: idProp,
      required,
      style,
      ...props
    },
    ref
  ) => {
    const generated = useId()
    const id = idProp ?? (label ? generated : undefined)

    return (
      <Field
        label={label}
        hint={hint}
        error={error}
        required={required}
        htmlFor={id}
        className={wrapperClassName}
      >
        <div className="relative flex items-center">
          {leftElement && (
            <span
              className="absolute left-2.5 flex items-center pointer-events-none"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden
            >
              {leftElement}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            required={required}
            className={cn(
              // Focus state via Tailwind arbitrary values — CSS-var compatible
              'focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_15%,transparent)]',
              'hover:border-[var(--border-default)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'placeholder:text-[var(--text-muted)]',
              leftElement  && 'pl-8',
              rightElement && 'pr-8',
              className
            )}
            style={{
              ...FIELD_BASE,
              ...(error ? FIELD_ERROR : {}),
              ...style,
            }}
            {...props}
          />

          {rightElement && (
            <span
              className="absolute right-2.5 flex items-center"
              style={{ color: 'var(--text-muted)' }}
            >
              {rightElement}
            </span>
          )}
        </div>
      </Field>
    )
  }
)
Input.displayName = 'Input'

// ─── Select ───────────────────────────────────────────────────────────────────

// Chevron encoded as a data URI; stroke color matches --text-muted (#8B90A7)
const CHEVRON_BG =
  "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238B90A7' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\") no-repeat right 10px center"

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?:            string
  hint?:             string
  error?:            string
  wrapperClassName?: string
  children:          React.ReactNode
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      hint,
      error,
      wrapperClassName,
      className,
      id: idProp,
      required,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const generated = useId()
    const id = idProp ?? (label ? generated : undefined)

    return (
      <Field
        label={label}
        hint={hint}
        error={error}
        required={required}
        htmlFor={id}
        className={wrapperClassName}
      >
        <select
          ref={ref}
          id={id}
          required={required}
          className={cn(
            'appearance-none cursor-pointer',
            'focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_15%,transparent)]',
            'hover:border-[var(--border-default)]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            className
          )}
          style={{
            ...FIELD_BASE,
            paddingRight: 32,
            background: `var(--surface-2) ${CHEVRON_BG}`,
            ...(error ? FIELD_ERROR : {}),
            ...style,
          }}
          {...props}
        >
          {children}
        </select>
      </Field>
    )
  }
)
Select.displayName = 'Select'

// ─── Textarea ─────────────────────────────────────────────────────────────────

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?:            string
  hint?:             string
  error?:            string
  wrapperClassName?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      hint,
      error,
      wrapperClassName,
      className,
      id: idProp,
      required,
      style,
      ...props
    },
    ref
  ) => {
    const generated = useId()
    const id = idProp ?? (label ? generated : undefined)

    return (
      <Field
        label={label}
        hint={hint}
        error={error}
        required={required}
        htmlFor={id}
        className={wrapperClassName}
      >
        <textarea
          ref={ref}
          id={id}
          required={required}
          className={cn(
            'focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_15%,transparent)]',
            'hover:border-[var(--border-default)]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'placeholder:text-[var(--text-muted)]',
            'resize-y',
            className
          )}
          style={{
            width: '100%',
            minHeight: 80,
            backgroundColor: 'var(--surface-2)',
            border: `1px solid ${error ? 'var(--negative)' : 'var(--border-subtle)'}`,
            borderRadius: 6,
            paddingLeft: 12,
            paddingRight: 12,
            paddingTop: 8,
            paddingBottom: 8,
            fontSize: 13,
            color: 'var(--text-primary)',
            outline: 'none',
            transition: 'border-color 120ms, box-shadow 120ms',
            ...style,
          }}
          {...props}
        />
      </Field>
    )
  }
)
Textarea.displayName = 'Textarea'
